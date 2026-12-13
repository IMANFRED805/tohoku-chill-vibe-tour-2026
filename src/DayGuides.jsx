import React,{useState} from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import {mapLink} from './StayGuide.jsx';
import {RestaurantCard} from './DinnerGuide.jsx';

const lines=value=>(value||'').split('\n').map(line=>line.trim()).filter(Boolean);
export const isLunchCandidate=row=>row[4]==='候選'&&row[6]==='午餐'&&(row[14]?.startsWith('八戶午餐・')||row[14]?.startsWith('青森午餐・'))&&Boolean(row[16]);
export const lunchGuideId='day-03-lunch';
export const aomoriLunchGuideId='day-02-lunch';
export const attractionAnchor=(day,id)=>`${day}-spot-${id}`;

export function AttractionDetail({spot,day,eventSuffix,fallbackSpot}){
 const [name,ja,area,status,info={}]=spot;
 const [photoError,setPhotoError]=useState(false);
 const fallback=fallbackSpot?.[4];
 const photo=photoError?fallback:info;
 const photoName=photoError?fallbackSpot?.[0]:name;
 const highlights=lines(info.Highlights);
 const duration=info['停留分鐘'];
 const resort=info['類型']==='館內活動';
 const summary=[info['類型']||area,duration&&`${duration.replace('（排隊另計）','')} 分鐘`,status==='選配'||status==='已預約'?status:''].filter(Boolean).join(' · ');
 const fields=[['集合',info['集合位置']],['裝備提醒',info['裝備提醒']],['冬季注意',info['冬季注意事項']],[info['集合位置']?'費用':'門票',info['門票']],['開放時間',info['營業時間']],['預約',info['預約需求']]].filter(([,value])=>value);
 return <TimelineDetail id={info.id?attractionAnchor(day,eventSuffix?`${info.id}-${eventSuffix}`:info.id):undefined} title={name} summary={summary}>
  <div className={`attraction-content${photo?.['照片']?' has-photo':''}`}>
   {photo?.['照片']?.startsWith('https://')&&<figure>
    <img src={photo['照片']} alt={photoName} loading="lazy" width={640} height={400}
     onError={!photoError&&fallback?.id!==info.id?()=>setPhotoError(true):undefined}/>
    {photo['照片來源']&&<figcaption><a href={photo['照片來源']}>{photo['照片署名']||'照片來源'}</a></figcaption>}
   </figure>}
   <div>
    {photoError&&info['照片來源']&&<p><a href={info['照片來源']}>活動照片來源</a></p>}
    {ja&&ja!==name&&<p className="attraction-ja">{ja}</p>}
    {info['特色']&&<p>{info['特色']}</p>}
    {info['歷史文化']&&<p>{info['歷史文化']}</p>}
    {highlights.length>0&&<><h4>{resort?'館內活動選擇':'Highlights'}</h4><ul>{highlights.map(item=><li key={item}>{item}</li>)}</ul></>}
    {duration&&<p className="attraction-duration">{info['集合位置']?'體驗時間':info['類型']?.includes('表演')?'表演時間':'建議停留'}約 {duration.replace('（排隊另計）','')} 分鐘{duration.includes('排隊另計')?'（排隊另計）':''}</p>}
    {fields.map(([label,value])=><p key={label}><strong>{label}</strong> · {value}</p>)}
    <div className="dinner-links">
     <a href={mapLink(info['Google Maps'],`${ja||name} ${area}`)}>Google Maps</a>
     {info['官方連結']?.startsWith('https://')&&<a href={info['官方連結']}>{resort?'青森屋活動介紹・開放時間、費用與預約':'官方資訊'}</a>}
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
  <p>六家皆為候選，尚未選定或預約。評分為參考，價格為每人估算。料理照片為 AI 示意。</p>
  <p className="lunch-timing"><strong>午餐前先看供應</strong> · みなと食堂可能上午就收。遇到排隊、售完或天候不佳，可直接選其他候選。</p>
  {groups.map(([group,options])=><section className="lunch-group" key={group}>
   <h3>{group}</h3>
   {options.map(row=>{
    const source=row[16]['料理照片'];
    const [image,index]=source?.split('#')??[];
    const tile=Number(index);
    const photo=image?.startsWith('/')&&Number.isInteger(tile)&&tile>=0&&tile<6
      ? <div className="lunch-photo-frame" role="img" aria-label={`${row[7]}的料理示意`}>
          <img className="lunch-photo-atlas" src={image} alt="" loading="lazy" style={{left:`${-100*(tile%3)}%`,top:`${-100*Math.floor(tile/3)}%`}}/>
        </div>
      : null;
    return <RestaurantCard key={row[15]} row={row} id={`day-03-lunch-${row[15]}`} image={photo} lunch/>;
   })}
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

export function SharedShopping({spot,shopping,culture,id}){
 if(!spot)return null;
 const [name,,,,info]=spot;
 return <TimelineDetail title="伴手禮與地方風味" summary={name} id={id}>
  <p>{info['特色']}</p>
  {shopping.map(([items,location,,note])=><p key={location}>{items}。{note?.replace(/^Day 01／Day 02 共用。/,'')}</p>)}
  {culture.map(([name,items,url])=><p key={name}>青森地方風味 · {items}{url?.startsWith('https://')&&<> · <a href={url}>蘋果甜點品牌資訊</a></>}</p>)}
  <p>{info['營業時間']}</p>
  <p>{info['冬季注意事項']}</p>
  <div className="dinner-links"><a href={mapLink(info['Google Maps'],name+' 青森')}>Google Maps</a><a href={info['官方連結']}>A-FACTORY 官方網站</a></div>
 </TimelineDetail>;
}

export function ItineraryDining({id,title,options}){
 if(!options.length)return null;
 return <TimelineDetail id={id} title={title} summary={options.map(({row})=>row[3]).filter(Boolean).join(' · ')} className="dinner-guide">
  {options.map(({row,travelers=[],status,bookingNote})=>{
   const [name,ja,area,type,,,,dish,description,hours,holiday,map,official,address,,foodId,info]=row;
   return <article className="itinerary-dining-card" key={foodId}>
    {travelers.length>0&&<p className="dinner-type">{travelers.join('、')}</p>}
    <h3>{name}</h3>
    <p className="dinner-meta">{[type,status].filter(Boolean).join(' · ')}</p>
    {description&&<p>{description}</p>}
    {dish&&<p><strong>招牌料理</strong> · {dish}</p>}
    {hours&&<p>{hours}</p>}
    {holiday&&<p>{holiday}</p>}
    {info?.['訂位方式']&&<p>{info['訂位方式']}</p>}
    {bookingNote&&<p>{bookingNote}</p>}
    <div className="dinner-links">
     <a href={mapLink(map,`${ja||name} ${address||area}`)}>Google Maps</a>
     {official?.startsWith('https://')&&<a href={official}>店家官方資訊</a>}
     {info?.['食べログ連結']?.startsWith('https://')&&<a href={info['食べログ連結']}>食べログ</a>}
    </div>
   </article>;
  })}
 </TimelineDetail>;
}
