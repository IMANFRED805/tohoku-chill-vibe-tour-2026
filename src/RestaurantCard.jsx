import ExternalLink from './ExternalLink.jsx';
import React from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import TimelineStatus from './TimelineStatus.jsx';
import TripPhoto from './TripPhoto.jsx';
import {mapLink} from './StayGuide.jsx';

export default function RestaurantCard({row,id,travelers=[],status,bookingNote,lunch=false}){
 const [name,ja,area,type,,,,dishes,description,hours,holiday,map,official,address,,foodId,meta={}]=row;
 const stars=Number(meta['價位星級']);
 const price=meta['價格區間'];
 const tabelog=meta['食べログ連結'];
 const tabelogRating=[meta['Tabelog評價'],meta['Tabelog評論人數']&&`${meta['Tabelog評論人數']} 人`].filter(Boolean).join('／');
 const googleRating=[meta['Google評價'],meta['Google評論人數']&&`${meta['Google評論人數']} 人`].filter(Boolean).join('／');
 const mapHref=mapLink(map,`${ja||name} ${address||area}`);
 const highlight=meta['亮點']||description?.split(/[。\n]/)[0]||dishes;
 return <article className="restaurant-card" id={id} tabIndex={id?-1:undefined}>
  <div className="restaurant-overview">
   <TripPhoto ownerId={foodId} purpose="料理照" variant="food"/>
   <div>
    <h4>{name} <TimelineStatus status={status||row[4]}/></h4>
    {travelers.length>0&&<p className="restaurant-guests">{travelers.join('、')}</p>}
    <p className="dinner-type">{[type,area||address].filter(Boolean).join(' · ')}</p>
    <dl className="restaurant-ratings">
     {<div><dt>{tabelog?.startsWith('https://')?<ExternalLink href={tabelog}>食べログ</ExternalLink> :<ExternalLink href={`https://tabelog.com/rstLst/?sk=${encodeURIComponent(ja||name)}`}>食べログ</ExternalLink>}</dt><dd>{tabelogRating||'評分待核對'}</dd></div>}
     {<div><dt><ExternalLink href={mapHref}>Google Maps</ExternalLink></dt><dd>{googleRating||"評分待核對"}</dd></div>}
     {(price||(Number.isInteger(stars)&&stars>0&&stars<=5))&&<div><dt>價位</dt><dd>{Number.isInteger(stars)&&stars>0&&stars<=5&&<span className="price-stars" aria-label={`價位等級 ${stars} / 5`}>{'★'.repeat(stars)+'☆'.repeat(5-stars)}</span>}{price&&<span>{price}{/食事券|／份/.test(price)?'':'／人'}</span>}</dd></div>}
    </dl>
    {meta['百名店及得獎紀錄']&&<p className="dinner-type">{meta['百名店及得獎紀錄']}</p>}
    {highlight&&<p className="dinner-highlight">{highlight}</p>}
   </div>
  </div>
  <TimelineDetail stateKey={id??`restaurant-${foodId}`} title="料理、營業與店家資訊" className="restaurant-more">
   {ja&&ja!==name&&<p className="attraction-ja">{ja}</p>}
   {description&&description!==highlight&&<p><strong>推薦理由</strong> · {description}</p>}
   {dishes&&<p><strong>{/甜點|蘋果派/.test(type)?'招牌商品':'推薦料理'}</strong> · {dishes}</p>}
   {meta['特色標籤']&&<p>{meta['特色標籤']}</p>}
   {hours&&<p><strong>營業時間</strong> · {hours}</p>}
   {meta['推薦程度']&&<p><strong>本攻略推薦</strong> · {meta['推薦程度']}</p>}
   {meta['電話']&&<p><strong>電話</strong> · <a href={`tel:${meta['電話']}`}>{meta['電話']}</a></p>}
   {holiday&&<p>{holiday}</p>}
   {meta['吸菸資訊']&&<p><strong>吸菸資訊</strong> · {meta['吸菸資訊']}</p>}
   {meta['訂位方式']&&<p>{meta['訂位方式']}</p>}
   {meta['停車']&&<p><strong>停車</strong> · {meta['停車']}</p>}
   {meta['查核狀態']&&<p>{meta['查核狀態']}</p>}
   {meta['查核日期']&&<p><strong>資料查核</strong> · {meta['查核日期'].replaceAll('-','/')}</p>}
   {bookingNote&&<p>{bookingNote}</p>}
   {address&&<p>{address}</p>}
   <div className="dinner-links">
    <ExternalLink href={mapHref}>Google Maps 導航</ExternalLink>
    {official?.startsWith('https://')&&official!==tabelog&&<ExternalLink href={official}>{lunch&&meta['特色標籤']==='公開店家介紹'?'店家介紹':official.includes('aomori-tourism.com')?'官方觀光介紹':'官方網站'}</ExternalLink>}
    {meta['官方補充連結']?.split('\n').map(entry=>entry.split('｜')).filter(([label,url])=>label&&url?.startsWith('https://')).map(([label,url])=><ExternalLink key={url} href={url}>{label}</ExternalLink>)}
   </div>
  </TimelineDetail>
 </article>;
}

