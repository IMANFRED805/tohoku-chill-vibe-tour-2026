import ExternalLink from './ExternalLink.jsx';
import React,{useState} from 'react';
import TripPhoto from './TripPhoto.jsx';
import TimelineStatus,{isCancelled} from './TimelineStatus.jsx';
import {Bath,CarFront,MapPin,Utensils,WashingMachine,ArrowUpDown,CookingPot,Wind} from 'lucide-react';

const facility=value=>({Y:'有',N:'無',YES:'有',NO:'無',TRUE:'有',FALSE:'無'}[String(value).trim().toUpperCase()]??value);
const daysBetween=(arrival,departure)=>(Date.parse(departure)-Date.parse(arrival))/86400000;
const shortDate=date=>date?.replace(/^(\d{4})-/,'').replace('-','/')||'日期待確認';
function stayPeriod([arrival,departure]){
 const nights=daysBetween(arrival,departure);
 const duration=Number.isInteger(nights)&&nights>0?`（${nights} 晚）`:'';
 return `${shortDate(arrival)}–${shortDate(departure)}${duration}`;
}
export function mapLink(value,query){
  try {
    const url=new URL(value);
    if(url.protocol==='https:'&&['www.google.com','maps.google.com','maps.app.goo.gl','goo.gl'].includes(url.hostname))return url.href;
  } catch {}
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query+' 日本');
}
export const stayAnchor=row=>`stay-${row[22]||encodeURIComponent([row[0],row[3]||row[4]||row[6]].join('-'))}`;
const amenities=[[Utensils,'早餐',13],[Utensils,'晚餐',14],[Bath,'溫泉',15],[CarFront,'停車場',16],[WashingMachine,'洗衣',17],[Wind,'烘衣',18],[ArrowUpDown,'電梯',19],[CookingPot,'廚房',20]];
const guestsForStay=row=>Array.isArray(row[21])?row[21]:[];

export default function StayGuide({stays,travelers,empty,guest,chooseGuest}){
 const [localGuest,setLocalGuest]=useState('');
 const active=guest??localGuest;
 const setActive=chooseGuest??setLocalGuest;
 const visibleStays=stays.filter(row=>!isCancelled(row[5])&&(!active||guestsForStay(row).includes(active)));
 visibleStays.sort((a,b)=>a[0].localeCompare(b[0])||a[1].localeCompare(b[1]));
 const dates=Array.from({length:10},(_,i)=>new Date(Date.UTC(2026,11,24+i)).toISOString().slice(0,10));
 const groups=Object.entries(Object.groupBy(visibleStays,row=>JSON.stringify(row.slice(0,2))));
 return <div className="stay-guide">
  <header className="stay-intro"><h1>雪國旅宿選集</h1><p>依入住日期查閱住宿、供餐與旅宿設備。</p></header>
  {guest===undefined&&<div className="stay-filters" aria-label="依旅客查看住宿">{['',...travelers.map(row=>row[0]).filter(Boolean)].map(name=><button type="button" key={name} aria-pressed={active===name} onClick={()=>setActive(name)}>{name||'全員'}</button>)}</div>}
  <nav className="stay-date-picker" aria-label="住宿日期">{dates.map(date=><button key={date} disabled={!visibleStays.some(r=>r[0]<=date&&date<r[1])} onClick={()=>{const row=visibleStays.find(r=>r[0]<=date&&date<r[1]);document.getElementById(stayAnchor(row))?.scrollIntoView({behavior:'smooth',block:'start'});}}>{shortDate(date)}</button>)}</nav>
  <div aria-live="polite">{!groups.length?<p className="stay-empty">{active?`目前沒有 ${active} 的住宿資料。`:empty}</p>:groups.map(([period,items])=><section key={period} className="stay-date">
   <h2>{stayPeriod(items[0])}</h2>
   {items.map((row,index)=>{
     const name=row[3]||row[4]||row[6]||'旅宿名稱待確認';
     return <article className="stay-entry" key={name+index} id={stayAnchor(row)} tabIndex={-1}>
      <TripPhoto ownerId={row[22]}/>
      <div>{row[2]&&<p className="stay-kicker">{row[2]}</p>}<h3>{name}</h3><StayInfo row={row} foldAmenities/></div>
     </article>;
   })}
  </section>)}</div>
 </div>;
}

export function StayInfo({row,foldAmenities=false,showPhoto=false}){
 const Amenities=foldAmenities?'details':'div';
 const [arrival,departure,,zh,ja,status,en,address,map,checkIn,checkOut,latest,room]=row;
 const guests=guestsForStay(row);
 const meals=[['早餐',row[13]],['晚餐',row[14]]]
   .filter(([,value])=>value).map(([label,value])=>`${label} ${facility(value)}`).join(' · ');
 const details=[['中文名稱',zh],['日文名稱',ja],['英文名稱',en],['入住日期',arrival],['退房日期',departure],['Check-in',checkIn],['Check-out',checkOut],['最晚入住',latest],['房型',room],['地址',address],['自駕及接送',row[16]?.includes('接送')?row[16].split('\n').slice(1).join(' '):'']]
   .filter(([,value])=>value);
 const availableAmenities=amenities.filter(([, ,column])=>row[column]);
 const content=<div className="stay-info">
   <TimelineStatus status={status}/>
   {row[23]?.overview&&<p className="stay-meta">{row[23].overview}</p>}
   {meals&&<p className="stay-meta">{meals}</p>}
   {guests.length>0&&<p className="stay-meta">入住旅客 · {guests.join('、')}</p>}
   {(details.length>0||availableAmenities.length>0)&&<Amenities className="stay-details">{foldAmenities&&<summary>住宿詳情</summary>}
    {details.length>0&&<dl>{details.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    {availableAmenities.length>0&&<ul className="stay-amenities">{availableAmenities.map(([Icon,label,i])=><li key={label}><Icon size={17} aria-hidden="true"/><span>{label} · {facility(row[i].split('\n')[0])}</span></li>)}</ul>}
   </Amenities>}
   <ExternalLink className="stay-map" href={mapLink(map,address||ja||zh||en)}><MapPin size={16} aria-hidden="true"/>Google Maps</ExternalLink>
   {row[23]?.official?.startsWith('https://')&&<ExternalLink className="stay-map" href={row[23].official}>旅宿官方網站</ExternalLink>}
 </div>;
 return showPhoto?<div className="stay-preview"><TripPhoto ownerId={row[22]}/>{content}</div>:content;
}

