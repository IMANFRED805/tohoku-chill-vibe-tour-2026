import ExternalLink from './ExternalLink.jsx';
import React from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import {mapLink} from './StayGuide.jsx';
import RestaurantCard from './RestaurantCard.jsx';
import TimelineStatus from './TimelineStatus.jsx';
import TripPhoto from './TripPhoto.jsx';

const lines=value=>(value||'').split('\n').map(line=>line.trim()).filter(Boolean);
export const isLunchCandidate=row=>row[4]==='候選'&&row[6]==='午餐'&&(row[14]?.startsWith('八戶午餐・')||row[14]?.startsWith('青森午餐・'))&&Boolean(row[16]);
export const lunchGuideId='day-03-lunch';
export const aomoriLunchGuideId='day-02-lunch';
export const attractionAnchor=(day,id)=>`${day}-spot-${id}`;

export function AttractionDetail({spot,day,eventSuffix,showStatus=false,festivalLinks=[]}){
 const [name,ja,area,status,info={}]=spot;
 const highlights=lines(info.Highlights);
 const duration=info['停留分鐘'];
 const resort=info['類型']==='館內活動';
 if(info['類型']==='節慶活動'){
  const sections=highlights.map(line=>line.split('｜',2));
  const photos=lines(info['攝影位置']);
  return <TimelineDetail id={attractionAnchor(day,info.id)} title={name} summary={info['特色']} className="festival-detail attraction-detail">
   <h4>{ja}</h4>
   <p>{info['歷史文化']}</p>
   <p>{info['集合位置']}</p>
   <p>{info['營業時間']} {info['門票']}入場 · 建議停留 {duration} 分鐘 · {info['推薦程度']}</p>
   <p>{info['參觀方式']}</p>
   {sections.map(([heading,description])=><section key={heading}><h4>{heading}</h4><p>{description}</p></section>)}
   {photos.length>0&&<section><h4>📷 攝影 Highlights</h4><ul>{photos.map(photo=><li key={photo}>{photo}</li>)}</ul></section>}
   <section><h4>❄️ 冬季活動提醒</h4><p>{info['冬季注意事項']}</p></section>
   <div className="dinner-links">
    <ExternalLink href={info['官方連結']}>官方活動公告與攤位名單</ExternalLink>
    <ExternalLink href={mapLink(info['Google Maps'],ja)}>Google Maps</ExternalLink>
    {festivalLinks.map(([,,url,id])=>url&&<ExternalLink key={id} href={url}>青森市冬季點燈</ExternalLink>)}
   </div>
  </TimelineDetail>;
 }
 const summary=[info['類型']||area,duration&&`${duration.replace('（排隊另計）','')} 分鐘`].filter(Boolean).join(' · ');
 const fields=[['集合',info['集合位置']],['裝備提醒',info['裝備提醒']],['冬季注意',info['冬季注意事項']],[info['集合位置']?'費用':'門票',info['門票']],['開放時間',info['營業時間']],['預約',info['預約需求']]].filter(([,value])=>value);
 return <TimelineDetail id={info.id?attractionAnchor(day,eventSuffix?`${info.id}-${eventSuffix}`:info.id):undefined} title={<>{name}{showStatus&&<TimelineStatus status={status}/>}</>} summary={info['特色']||summary} className={`attraction-detail${info['類型']?.includes('購物')?' shopping-attraction':''}`}>
  <div className="attraction-content has-photo">
   <TripPhoto ownerId={info.id}/>
   <div>
    {ja&&ja!==name&&<p className="attraction-ja">{ja}</p>}
    
    {info['歷史文化']&&<p>{info['歷史文化']}</p>}
    {highlights.length>0&&<><h4>{resort?'館內活動選擇':'Highlights'}</h4><ul>{highlights.map(item=><li key={item}>{item}</li>)}</ul></>}
    {duration&&<p className="attraction-duration">{info['集合位置']?'體驗時間':info['類型']?.includes('表演')?'表演時間':'建議停留'}約 {duration.replace('（排隊另計）','')} 分鐘{duration.includes('排隊另計')?'（排隊另計）':''}</p>}
    {fields.map(([label,value])=><p key={label}><strong>{label}</strong> · {value}</p>)}
    <div className="dinner-links">
     <ExternalLink href={mapLink(info['Google Maps'],`${ja||name} ${area}`)}>Google Maps</ExternalLink>
     {info['官方連結']?.startsWith('https://')&&<ExternalLink href={info['官方連結']}>{resort?'青森屋活動介紹・開放時間、費用與預約':'官方資訊'}</ExternalLink>}
    </div>
   </div>
  </div>
 </TimelineDetail>;
}

export function LunchGuide({foods}){
 if(!foods.length)return null;
 const groups=Object.entries(Object.groupBy(foods,row=>row[14].split('・')[1]));
 return <TimelineDetail id={lunchGuideId} title="八戶午餐候選" summary={`${foods.length} 家・海鮮丼、手打蕎麥麵與鄉土料理`} className="dinner-guide lunch-guide">
  <p className="dinner-lead">12:30｜八戶地方特色午餐</p>
  <p>六家皆為候選，尚未選定或預約。評分為參考，價格為每人估算。</p>
  <p className="lunch-timing"><strong>午餐前先看供應</strong> · みなと食堂可能上午就收。遇到排隊、售完或天候不佳，可直接選其他候選。</p>
  {groups.map(([group,options])=><section className="lunch-group" key={group}>
   <h3>{group}</h3>
   {options.map(row=><RestaurantCard key={row[15]} row={row} id={`day-03-lunch-${row[15]}`} lunch/>)}
  </section>)}
 </TimelineDetail>;
}

export function AomoriLunchGuide({foods,plan}){
 if(!foods.length)return null;
 return <TimelineDetail id={aomoriLunchGuideId} title={plan==='A'?'八甲田山麓午餐':'青森市區午餐候選'} summary={plan==='A'?'1 家・山麓熱食':`${foods.length} 家・定食、拉麵、蕎麥麵與海鮮丼`} className="dinner-guide lunch-guide">
  <p>{plan==='A'?'山麓餐廳若臨時休業或客滿，回青森市用餐。':'五家皆為候選。評分沿用行前資料，預算為估算。未公告 12/25 特別營業的店家，請在出發前再確認。'}</p>
  {plan==='B'&&<ul className="aomori-quick">{foods.map(row=><li key={row[15]}>{row[16]['快速選擇']} · {row[0]}</li>)}</ul>}
  {foods.map(row=><RestaurantCard key={row[15]} row={row} id={`${aomoriLunchGuideId}-${row[15]}`} lunch/>)}
 </TimelineDetail>;
}

export function SharedShopping({spot,shopping,culture,desserts=[],id}){
 if(!spot)return null;
 const [name,,,,info]=spot;
 return <TimelineDetail title="伴手禮與地方風味" summary={name} id={id}>
  <TripPhoto ownerId={info.id}/>
  <p>{info['特色']}</p>
  {desserts.length>0&&<section>
   <h4>推薦蘋果甜點</h4>
   <ul>{desserts.map(row=><li key={row[15]}><strong>{row[0]}</strong> · {row[13]}<br/>{row[16]?.['亮點']}</li>)}</ul>
  </section>}
  {shopping.map(([items,location,,note])=><p key={location}>{items}。{note?.replace(/^Day 01／Day 02 共用。/,'')}</p>)}
  {culture.map(([name,items,url])=><p key={name}>青森地方風味 · {items}{url?.startsWith('https://')&&<> · <ExternalLink href={url}>蘋果甜點品牌資訊</ExternalLink></>}</p>)}
  <p>{info['營業時間']}</p>
  <p>{info['冬季注意事項']}</p>
  <div className="dinner-links"><ExternalLink href={mapLink(info['Google Maps'],name+' 青森')}>Google Maps</ExternalLink><ExternalLink href={info['官方連結']}>A-FACTORY 官方網站</ExternalLink>{info['樓層指南']&&<ExternalLink href={info['樓層指南']}>官方樓層指南</ExternalLink>}</div>
 </TimelineDetail>;
}

export function ItineraryDining({id,title,options}){
 if(!options.length)return null;
 return <TimelineDetail id={id} title={title} summary={options.map(({row})=>row[3]).filter(Boolean).join(' · ')} className="dinner-guide">
  {options.map(({row,travelers,status,bookingNote})=><RestaurantCard key={row[15]} row={row} id={`${id}-${row[15]}`} travelers={travelers} status={status} bookingNote={bookingNote}/>)}
 </TimelineDetail>;
}

export function RegionalCulture({id,items}){
 return <TimelineDetail id={id} title={items.map(row=>row[0]).join('・')}>
  {items.map(([name,detail,url,key,background])=><section key={key}>
   {background&&<p>{background}</p>}
   {detail&&<p>{detail}</p>}
   {url?.startsWith('https://')&&<ExternalLink href={url} aria-label={`${name}來源`}>來源資訊</ExternalLink>}
  </section>)}
 </TimelineDetail>;
}

export function ShoppingGuide({id,shops,title='購物與伴手禮'}){
 return <TimelineDetail id={id} title={title} summary={`${shops.length} 項資訊`}>
  {shops.map(([items,name,,note,info])=><section key={info.id} id={`${id}-${info.id}`}><h4>{name}</h4>{info['停留分鐘']&&<p>約 {info['停留分鐘']} 分鐘</p>}{['SH021','SH022','SH023'].includes(info.id)&&<TripPhoto ownerId={info.id}/>}
   {note&&<p>{note}</p>}
   {items&&<p><strong>推薦</strong> · {items}</p>}
   {info['一般營業']&&<p><strong>一般營業</strong> · {info['一般營業']}</p>}
   {info['年末營業']&&<p>{info['年末營業']}</p>}
   {info['官方連結']?.startsWith('https://')&&<ExternalLink href={info['官方連結']}>店家資訊</ExternalLink>}
  </section>)}
 </TimelineDetail>;
}

