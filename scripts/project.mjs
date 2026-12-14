export const schema = {
  "1": [
    [
      "01 每日行程",
      "行程ID",
      "日期 開始時間 城市 名稱 日文名稱 狀態"
    ]
  ],
  "2": [
    [
      "02 交通",
      "交通ID",
      "日期 類型 起點 終點 班次 出發時間 抵達時間 狀態 同行範圍"
    ]
  ],
  "3": [
    [
      "03 住宿",
      "住宿ID",
      "入住日期 退房日期 城市 中文名稱 日文名稱 狀態 英文名稱 地址 Google Maps 入住時間 退房時間 最晚入住 房型 早餐 晚餐 溫泉 停車 洗衣 烘衣 電梯 廚房"
    ]
  ],
  "4": [
    [
      "04 景點",
      "景點ID",
      "中文名稱 日文名稱 地區 狀態"
    ]
  ],
  "5": [
    [
      "05 美食",
      "美食ID",
      "名稱 日文名稱 地區 料理類型 狀態 預計用餐日期 餐別 招牌餐點 推薦理由 營業時間 年末年始營業 Google Maps 官方連結 位置 候選分組"
    ]
  ],
  "6": [
    [
      "07 冬季自駕",
      "自駕ID",
      "日期 起點 終點 雪胎 四輪驅動 ETC 距離km 冬季車程分鐘 狀態"
    ]
  ],
  "7": [
    [
      "10 行前準備",
      "待辦ID",
      "項目 類別 待辦狀態 清單類型"
    ]
  ],
  "9": [["16 同行旅客","旅客ID","顯示名稱"]],
  "11": [["09 購物","購物ID","商品 購買地點 待辦狀態 備註"]],
  "12": [["19 地方文化","文化ID","中文名稱 推薦體驗／購買 參考連結"]],
  "10": [["02 交通","交通ID","交通群組ID 班次 出發時間 抵達時間 備註 官方連結"]],
  "8": [
    [
      "17 每日餐食",
      "餐食ID",
      "day_id 餐別 覓食區域 美食ID 狀態"
    ]
  ]
};
const transferGroups={T002:'G005',T012:'G006'};
const toMinutes=time=>/^\d{2}:\d{2}$/.test(time)?Number(time.slice(0,2))*60+Number(time.slice(3)):NaN;
export function project(workbook) {
  const [travelerTab, , travelerField] = schema[9][0];
  const [travelerHeaders = [], ...travelerRows] = workbook[travelerTab] ?? [];
  const publicTravelers=travelerRows.filter(row=>row[travelerHeaders.indexOf('公開範圍')]==='公開');
  const publicTravelerNames = publicTravelers
    .map(row => String(row[travelerHeaders.indexOf(travelerField)] ?? '').trim())
    .filter(Boolean);
  const namesById=new Map(publicTravelers.map(row=>[row[travelerHeaders.indexOf('旅客ID')],row[travelerHeaders.indexOf(travelerField)]]));
  const publicData=Object.fromEntries(Object.entries(schema).map(([page, tabs]) => [page, tabs.flatMap(([tab, id, list]) => {
    const [headers, ...rows] = workbook[tab] ?? [];
    const fields = list.match(/Google Maps|[^ ]+/g);
    if (!headers || [id, '公開範圍', ...fields].some(key => headers.filter(h => h === key).length !== 1)) {
      throw new Error('Unexpected columns: ' + tab);
    }
    const approved = rows.filter(row => row[headers.indexOf('公開範圍')] === '公開');
    const ids = approved.map(row => row[headers.indexOf(id)]);
    if (ids.some(value => !value) || new Set(ids).size !== ids.length) throw new Error('Invalid approved IDs: ' + tab);
    return approved.flatMap(row => {
      const values = fields.map(field => clean(tab, field, row[headers.indexOf(field)], row[headers.indexOf(id)]));
      if (page === '2' || page === '10') {
        const group = row[headers.indexOf('交通群組ID')];
        const isTransferOption = Object.values(transferGroups).includes(group) && row[headers.indexOf('狀態')] === '候選';
        if (isTransferOption !== (page === '10')) return [];
      }
      if(page==='2'){
        const url=String(row[headers.indexOf('官方連結')]??'').trim();
        const note=String(row[headers.indexOf('公開補充')]??(row[headers.indexOf(id)]==='T010'?row[headers.indexOf('備註')]:'')??'').trim();
        const links=String(row[headers.indexOf('道路來源')]??'').split('\n').map(line=>line.split('｜')).filter(([title,link])=>title&&link?.startsWith('https://'));
        values.push({id:row[headers.indexOf(id)],url,note,...(links.length?{links}:{})});
      }
      if(page==='10'&&['G005','G006'].includes(values[0])){
        const duration=toMinutes(values[3])-toMinutes(values[2]);
        if(duration>0)values.push(duration);
      }
      const includeTiming=page==='1'&&values[0]>='2026-12-24'&&values[0]<='2027-01-03';
      const eventMeta={};
      if(includeTiming){
        const type=row[headers.indexOf('類型')];
        const durationNote=String(row[headers.indexOf('移動時長補充')]??'').trim();
        eventMeta.order=Number(row[headers.indexOf('順序')]);
        eventMeta.minutes=Number(row[headers.indexOf('移動分鐘')])||undefined;
        eventMeta.durationNote=durationNote.replace(/^自駕\s*/,'')||undefined;
        if(type==='自駕'||durationNote.startsWith('自駕'))eventMeta.driving=true;
        if(type==='餐飲')eventMeta.meal=true;
      }
      if (page === '1') {
        const spotIds=String(row[headers.indexOf('景點ID')]??'').split(/[,、\n]/).map(value=>value.trim()).filter(Boolean);
        if(spotIds.length)eventMeta.spotIds=spotIds;
        for(const [field,key] of [['文化ID','cultureIds'],['購物ID','shoppingIds']]){
          const ids=String(row[headers.indexOf(field)]??'').split(/[,、\n]/).map(value=>value.trim()).filter(Boolean);
          if(ids.length)eventMeta[key]=ids;
        }
        if(row[headers.indexOf('行程範圍')]==='僅導覽')eventMeta.guideOnly=true;
        if(['2026-12-26','2026-12-27','2026-12-30','2026-12-31'].includes(values[0]))eventMeta.weatherNote=String(row[headers.indexOf('雨雪備案')]??'').trim()||undefined;
        eventMeta.id=row[headers.indexOf(id)];
        eventMeta.kind=row[headers.indexOf('類型')]??undefined;
        if(eventMeta.kind==='餐飲')eventMeta.meal=true;
        const guests=String(row[headers.indexOf('適用旅客ID')]??'').split(',').map(value=>value.trim()).filter(id=>namesById.has(id));
        if(guests.length)eventMeta.guests=guests;
        const pendingGuests=String(row[headers.indexOf('待確認旅客ID')]??'').split(',').map(value=>value.trim()).filter(id=>namesById.has(id)&&!guests.includes(id));
        if(pendingGuests.length)eventMeta.pendingGuests=pendingGuests;
        const publicNote=String(row[headers.indexOf('公開補充')]??'').trim();
        if(publicNote)eventMeta.publicNote=publicNote;
        const statusReason=String(row[headers.indexOf('公開待確認事項')]??'').trim();
        if(statusReason)eventMeta.statusReason=statusReason;
        eventMeta.foodId=String(row[headers.indexOf('美食ID')]??'').trim()||undefined;
        eventMeta.stayId=String(row[headers.indexOf('住宿ID')]??'').trim()||undefined;
        eventMeta.transportId=String(row[headers.indexOf('交通ID')]??'').trim()||undefined;
        eventMeta.end=String(row[headers.indexOf('結束時間')]??'').trim()||undefined;
        const suggestedStart=String(row[headers.indexOf('公開建議開始時間')]??'').trim();
        const suggestedEnd=String(row[headers.indexOf('公開建議結束時間')]??'').trim();
        if(suggestedStart){
          values[1]=suggestedStart;
          eventMeta.end=suggestedEnd||undefined;
        }
        const navLabel=String(row[headers.indexOf('公開導航標籤')]??'').trim();
        const navUrl=String(row[headers.indexOf('Google Maps')]??'').trim();
        if(navLabel&&/^https:\/\//.test(navUrl))eventMeta.navigation={label:navLabel,url:navUrl};
        const related=String(row[headers.indexOf('公開關聯行程')]??'').trim();
        const match=/^D(0[1-9]|1[01]):(I\d+)｜(.+)$/.exec(related);
        if(match)eventMeta.relatedEvent={url:`#day-${match[1]}-event-${match[2]}`,label:match[3]};
      }
      if (page === '1' && values[0] === '2026-12-24') {
        const travelers = String(row[headers.indexOf('適用旅客ID')] ?? '').split(',').map(code => code.trim()).filter(Boolean);
        if (!travelers.length) return [];
        const transfer = transferGroups[row[headers.indexOf('交通ID')]];
        const lane=travelers.includes('P001')&&travelers.includes('P002')?'aomori':travelers.includes('P001')?'mine':'friends';
        values.push({...eventMeta,lane,transfer});
      }
      if (page === '1' && values[0] === '2026-12-25') {
        const plan=row[headers.indexOf('行程方案')];
        if(['A','B','共通'].includes(plan))values.push({...eventMeta,plan,end:String(row[headers.indexOf('結束時間')]??'').trim()});
      }
      if(page==='1'&&values.length===6&&Object.keys(eventMeta).length){
        values.push(eventMeta);
      }
      if (page === '3') {
        const names = String(row[headers.indexOf('備註')] ?? '').split(/[&＆\r\n]+/).map(name => name.trim()).filter(Boolean);
        // Roster order conveys neither room assignments nor who paid.
        values.push([...new Set(publicTravelerNames)].filter(name => names.includes(name)),row[headers.indexOf(id)]);
        const official=String(row[headers.indexOf('官方連結')]??'').trim();
        const overview=String(row[headers.indexOf('旅宿特色')]??'').trim();
        if(official||overview)values.push({official,overview});
      }
      if(page==='11'&&row[headers.indexOf(id)]!=='SH001'){
        if(row[headers.indexOf('用途')]!=='行程購物導覽')return [];
        const fields=['一般營業','年末營業','停留分鐘','官方連結','搭配','查核日期'];
        if(row[headers.indexOf('商店類別')])fields.push('商店類別');
        values.push({id:row[headers.indexOf(id)],...Object.fromEntries(fields.map(field=>[field,String(row[headers.indexOf(field)]??'').trim()]))});
      }
      if(page==='12'&&!['LC022','LC010','LC028','LC029','LC030','LC032','LC034','LC040','LC041','LC042','LC043','LC044','LC045','LC046'].includes(row[headers.indexOf(id)]))return [];
      if(page==='12'){
        values.push(row[headers.indexOf(id)]);
        if(row[headers.indexOf(id)]!=='LC022')values.push(String(row[headers.indexOf('文化背景與特色')]??'').trim());
      }
      if(page==='8'&&values[0]==='D02'&&values[2]==='青森市（Plan B）'){
        const fields=['午餐營業','午餐預算','午餐亮點','午餐推薦料理'];
        values.push(Object.fromEntries(fields.map(field=>[field,String(row[headers.indexOf(field)]??'').trim()])));
      }
      if(page==='8'&&['D04','D05'].includes(values[0])){
        const travelers=String(row[headers.indexOf('適用旅客ID')]??'').split(',').map(id=>namesById.get(id.trim())).filter(Boolean);
        values.push({travelers,bookingNote:String(row[headers.indexOf('晚餐備註')]??'').trim()||undefined});
      }
      if(page==='4'){
        const fields=['類型','特色','歷史文化','Highlights','停留分鐘','營業時間','門票','預約需求','官方連結','Google Maps','冬季注意事項','集合位置','裝備提醒'];
        if(row[headers.indexOf('類型')]==='節慶活動')fields.push('參觀方式','攝影位置','推薦程度');
        fields.push(...['推薦美食ID','樓層指南'].filter(field=>row[headers.indexOf(field)]));
        values.push({id:row[headers.indexOf(id)],...Object.fromEntries(fields.map(field=>[field,String(row[headers.indexOf(field)]??'').trim()]))});
      }
      if(page==='6'&&row[headers.indexOf(id)]?.startsWith('RS-'))return [];
      if (page === '5') {
        values.push(row[headers.indexOf(id)]);
        const fields=['Tabelog評價','價格區間','訂位方式','價位星級','特色標籤','亮點','食べログ連結','吸菸資訊','快速選擇'];
        if(['盛岡午餐','秋田鄉土午餐','大晦日午餐','仙台元旦午餐','東京同學聚餐','東京元旦晚餐'].includes(values[14]))fields.push('停車','查核狀態','官方補充連結');
        for (const field of ['推薦程度','電話','查核狀態','官方補充連結','Google評價','Tabelog評論人數','百名店及得獎紀錄','查核日期']) {
          if(row[headers.indexOf(field)]&&!fields.includes(field))fields.push(field);
        }
        values.push(Object.fromEntries(fields.map(field=>[field,String(row[headers.indexOf(field)]??'').trim()])));
      }
      if (page === '7' || page === '9') values.push(row[headers.indexOf(id)]);
      if(page==='7'){
        const note=String(row[headers.indexOf('備註')]??'').trim();
        if(note)values.push(note);
      }
      return [values];
    });
  })]));
  publicData[13]=projectImageIndex(workbook['14 圖片索引'],publicData);
  publicData[14]=projectOverview(workbook['00 旅程總覽']);
  publicData.routeRestStops=projectRestStops(workbook['07 冬季自駕']);
  return publicData;
}

export function projectRestStops(tab){
  const [headers=[],...rows]=tab??[];
  const routes={},stops={};
  let pass;
  for(const row of rows){
    const field=name=>String(row[headers.indexOf(name)]??'').trim();
    const id=field('自駕ID');
    const value=field('道之驛');
    if(field('公開範圍')!=='公開'||field('狀態')==='已取消'||!value.startsWith('{'))continue;
    const details=JSON.parse(value);
    const url=field('官方連結');
    if(id.startsWith('RS-')){
      stops[id.slice(3)]={...details,name:field('起點'),type:field('終點'),url};
    }else if(id==='DR001'){
      pass=details;
    }else{
      const {links,options}=details;
      const route={from:field('起點'),to:field('終點'),road:field('高速公路'),url,options};
      for(const link of links)routes[link]=route;
    }
  }
  for(const route of Object.values(routes)){
    route.options=route.options.map(option=>({...option,stops:option.stops.map(stop=>typeof stop==='string'?{id:stop}:stop).filter(stop=>stops[stop.id])}));
  }
  return {routes,stops,pass};
}

export function projectOverview(tab){
  if(!tab)return [];
  const [headers,...rows]=tab;
  const fields=['day_id','日期','每日旅行主題','首頁旅行摘要','主要地區','Banner 圖片關聯'];
  const indexes=fields.map(field=>headers.indexOf(field));
  if(indexes.some(index=>index===-1))throw new Error('Unexpected columns: 00 旅程總覽');
  const seen=new Set();
  return rows.filter(row=>row[indexes[2]]).map(row=>{
    const entry=indexes.map(index=>String(row[index]??'').trim());
    const [day,date,title,summary,region,banner]=entry;
    if(!/^D(?:0[1-9]|1[01])$/.test(day)||seen.has(day)||!/^20\d{2}-\d{2}-\d{2}$/.test(date)||!title||!summary||!region){
      throw new Error('Invalid overview row: '+day);
    }
    if(banner&&!/^\/day-\d{2}-[a-z0-9-]+\.webp$/.test(banner))throw new Error('Invalid overview banner: '+day);
    seen.add(day);
    if(['D07','D08','D09','D10','D11'].includes(day)){
      const introduction=String(row[headers.indexOf('每日行程介紹')]??'').trim();
      const highlights=String(row[headers.indexOf('今日 Highlights')]??'').split('\n').map(value=>value.trim()).filter(Boolean);
      if(introduction||highlights.length)entry.push({introduction,highlights});
    }
    return entry;
  }).sort((a,b)=>a[0].localeCompare(b[0]));
}

function imageUrl(value){
  if(/^\/(?!\/)[a-z0-9/_-]+\.(webp|png|jpe?g|avif)$/i.test(value))return value;
  try{
    const url=new URL(value);
    if(url.protocol==='https:'&&!url.username&&!url.password)return url.href;
  }catch{}
  return '';
}

export function projectImageIndex(tab,publicData){
  const [headers=[],...rows]=tab??[];
  if(!headers.length)return {};
  const fields=['image_key','owner_id','用途','目前網址','自訂網址','位置','狀態','公開範圍'];
  if(fields.some(field=>headers.filter(header=>header===field).length!==1))throw new Error('Unexpected columns: 14 圖片索引');
  const owners=new Set([
    ...publicData[3].map(row=>row[22]),
    ...publicData[4].map(row=>row[4]?.id),
    ...publicData[5].map(row=>row[15]),
    ...publicData[12].map(row=>row[3]),
  ].filter(Boolean));
  const index={};
  const imageKeys=new Set();
  for(const row of rows){
    const get=field=>String(row[headers.indexOf(field)]??'').trim();
    const owner=get('owner_id');
    const purpose=get('用途');
    const status=get('狀態');
    if(get('公開範圍')!=='公開'||!owners.has(owner)||!['料理照','代表照'].includes(purpose))continue;
    if(!['已查核','來源待確認','待補','已確認'].includes(status))continue;
    const key=get('image_key');
    if(!key||imageKeys.has(key)||index[owner]?.[purpose])throw new Error('Duplicate approved image: '+owner+' '+purpose);
    imageKeys.add(key);
    const image=imageUrl(get('自訂網址')||get('目前網址'));
    const localSelection=status==='已確認'&&image.startsWith('/');
    const src=status==='已查核'||status==='待補'||localSelection?image:'';
    const sourceUrl=imageUrl(get('圖片來源'));
    const source=localSelection&&sourceUrl.startsWith('https://drive.google.com/')?'':sourceUrl;
    if(!src&&!source)continue;
    index[owner]??={};
    index[owner][purpose]={
      src,source,alt:get('Alt Text'),credit:get('圖片署名'),
      license:get('授權資訊'),licenseUrl:imageUrl(get('授權連結')),
    };
  }
  return index;
}

const safeNames = {
  "I045": "分組交通｜往東京，車票待訂",
  "I047": "分組交通｜前往仙台空港",
  "I048": "分組航班｜仙台→名古屋國內線"
};
function clean(tab, field, value, id) {
  return tab === '01 每日行程' && field === '名稱' && Object.hasOwn(safeNames,id)
    ? safeNames[id] : String(value ?? '').trim();
}
