import React from 'react';
import {mapLink} from './StayGuide.jsx';
import {RestaurantCard} from './DinnerGuide.jsx';

const lines=value=>(value||'').split('\n').map(line=>line.trim()).filter(Boolean);
export const isLunchCandidate=row=>row[4]==='候選'&&row[6]==='午餐'&&(row[14]?.startsWith('八戶午餐・')||row[14]?.startsWith('青森午餐・'))&&Boolean(row[16]);
export const lunchGuideId='day-03-lunch';
export const aomoriLunchGuideId='day-02-lunch';
export const attractionAnchor=(day,id)=>`${day}-spot-${id}`;

export function AttractionGuide({spots,day}){
 if(!spots.length)return null;
 return <section className="appendix attraction-guide" aria-label="景點導覽">
  <h2>景點導覽 <small>Highlights</small></h2>
  {spots.map(([name,ja,area,rowStatus,info])=>{
   const highlights=lines(info.Highlights);
   const items=[['冬季注意',info['冬季注意事項']],['門票',info['門票']],['開放時間',info['營業時間']],['預約',info['預約需求']]].filter(([,value])=>value);
   return <article className="attraction-card" key={info.id} id={attractionAnchor(day,info.id)} tabIndex={-1}>
    {info['照片']?.startsWith('https://')&&<figure>
     <img src={info['照片']} alt={name} loading="lazy" width={640} height={400}/>
     {info['照片來源']&&<figcaption><a href={info['照片來源']}>{info['照片署名']||'照片來源'}</a></figcaption>}
    </figure>}
    <div>
     <p className="dinner-type">{info['類型']}{rowStatus==='選配'?' · 選配':''}</p>
     <h3>{name}</h3>
     {ja&&ja!==name&&<p className="attraction-ja">{ja}</p>}
     {info['特色']&&<p>{info['特色']}</p>}
     {info['停留分鐘']&&<p className="attraction-duration">{info['類型']?.includes('表演')?'表演時間':'建議停留'}約 {info['停留分鐘'].replace('（排隊另計）','')} 分鐘{info['停留分鐘'].includes('排隊另計')?'（排隊另計）':''}</p>}
     {(info['歷史文化']||highlights.length>0||items.length>0)&&<details className="dinner-details">
      <summary>看點與參觀資訊</summary>
      {info['歷史文化']&&<p>{info['歷史文化']}</p>}
      {highlights.length>0&&<ul>{highlights.map(item=><li key={item}>{item}</li>)}</ul>}
      {items.map(([label,value])=><p key={label}><strong>{label}</strong> · {value}</p>)}
     </details>}
     <div className="dinner-links">
      <a href={mapLink(info['Google Maps'],`${ja||name} ${area}`)}>Google Maps</a>
      {info['官方連結']?.startsWith('https://')&&<a href={info['官方連結']}>官方資訊</a>}
     </div>
    </div>
   </article>;
  })}
 </section>;
}

export function ResortOptions({spots,day}){
 return spots.map(([name,,,,info])=><details key={info.id} id={attractionAnchor(day,info.id)} className="appendix resort-options" tabIndex={-1}>
  <summary>{name}</summary>
  <p>{info['特色']}</p>
  <ul>{lines(info.Highlights).map(item=><li key={item}>{item}</li>)}</ul>
  {info['冬季注意事項']&&<p>{info['冬季注意事項']}</p>}
  {info['官方連結']?.startsWith('https://')&&<a href={info['官方連結']}>青森屋活動介紹・開放時間、費用與預約</a>}
 </details>);
}

export function LunchGuide({foods}){
 if(!foods.length)return null;
 const groups=Object.entries(Object.groupBy(foods,row=>row[14].split('・')[1]));
 return <details id={lunchGuideId} className="meal-selection dinner-guide lunch-guide" tabIndex={-1}>
  <summary><strong>八戶午餐候選 <span>｜Lunch Selection</span></strong><small>{foods.length} 家餐廳・海鮮丼、手打蕎麥麵與鄉土料理</small></summary>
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
 </details>;
}

export function AomoriLunchGuide({foods,plan}){
 if(!foods.length)return null;
 return <details id={aomoriLunchGuideId} className="meal-selection dinner-guide lunch-guide" tabIndex={-1}>
  <summary><strong>{plan==='A'?'八甲田山麓午餐':'青森市區午餐候選'} <span>｜Lunch Selection</span></strong><small>{plan==='A'?'山麓站內用餐・13:00–13:40':'5 家候選・約 12:00'}</small></summary>
  <p>{plan==='A'?'山麓餐廳若臨時休業或客滿，回青森市用餐。':'五家皆為候選。評分沿用行前資料，預算為估算。未公告 12/25 特別營業的店家，請在出發前再確認。'}</p>
  {plan==='B'&&<ul className="aomori-quick">{foods.map(row=><li key={row[15]}><a href={`#${aomoriLunchGuideId}-${row[15]}`}>{row[16]['快速選擇']} · {row[0]}</a></li>)}</ul>}
  {foods.map(row=><RestaurantCard key={row[15]} row={row} id={`${aomoriLunchGuideId}-${row[15]}`} lunch/>)}
 </details>;
}

export function SharedShopping({spot,shopping,culture,id}){
 if(!spot)return null;
 const [name,,,,info]=spot;
 return <details className="appendix resort-options" id={id} tabIndex={-1}>
  <summary>下午茶與伴手禮 · {name}</summary>
  <p>{info['特色']}</p>
  {shopping.map(([items,location,,note])=><p key={location}>{items}。{note?.replace(/^Day 01／Day 02 共用。/,'')}</p>)}
  {culture.map(([name,items,url])=><p key={name}>青森地方風味 · {items}{url?.startsWith('https://')&&<> · <a href={url}>蘋果甜點品牌資訊</a></>}</p>)}
  <p>{info['營業時間']}</p>
  <p>{info['冬季注意事項']}</p>
  <div className="dinner-links"><a href={mapLink(info['Google Maps'],name+' 青森')}>Google Maps</a><a href={info['官方連結']}>A-FACTORY 官方網站</a></div>
 </details>;
}

export function ItineraryDining({id,title,options}){
 if(!options.length)return null;
 return <details id={id} className="meal-selection dinner-guide" tabIndex={-1}>
  <summary><strong>{title}</strong></summary>
  {options.map(({row,travelers=[],status})=>{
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
    <div className="dinner-links">
     <a href={mapLink(map,`${ja||name} ${address||area}`)}>Google Maps</a>
     {official?.startsWith('https://')&&<a href={official}>店家官方資訊</a>}
     {info?.['食べログ連結']?.startsWith('https://')&&<a href={info['食べログ連結']}>食べログ</a>}
    </div>
   </article>;
  })}
 </details>;
}
