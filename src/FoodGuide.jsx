import React from 'react';
import {MapPin} from 'lucide-react';
import {mapLink} from './StayGuide.jsx';

export const appleGuide={id:'aomori-apple-desserts',title:'12/24｜青森蘋果甜點候選'};
export const isAppleCandidate=row=>row[4]==='候選'&&row[5]==='2026-12-24'&&Boolean(row[14]);

function foodCard(row){
 const [name,ja,area,,,,,dish,description,hours,dateHours,map,source,location]=row;
 return <details className="food-entry" key={row[15]||name}>
  <summary><strong>{name}</strong><span>{[dish,location||area].filter(Boolean).join(' · ')}</span></summary>
  <div className="food-details">
   {description&&<p>{description}</p>}
   {hours&&<p>營業時間 · {hours}</p>}
   <p>{dateHours||'當日營業與供應待確認。'}</p>
   <a href={mapLink(map,`${ja||name} ${location||area}`)}><MapPin size={15} aria-hidden="true"/> Google Maps</a>
   {source?.startsWith('https://')&&<a href={source}>店家資訊</a>}
  </div>
 </details>;
}

export default function FoodGuide({foods,empty}){
 const candidates=foods.filter(isAppleCandidate);
 const groups=Object.groupBy(candidates,row=>row[14]);
 const other=foods.filter(row=>!isAppleCandidate(row)&&Boolean(row[5]));
 return <section className="food-guide">
  <h1>美食</h1>
  <section id={appleGuide.id} className="apple-guide" tabIndex={-1}>
   <h2>{appleGuide.title}</h2>
   {!candidates.length?<p>{empty}</p>:['青森站・新町・海邊','新青森站'].map(location=>groups[location]?.length>0&&<section className="food-group" key={location}>
    <h3>{location}</h3>{groups[location].map(foodCard)}
   </section>)}
  </section>
  {other.length>0&&<section className="food-group"><h2>其他美食</h2>{other.map(foodCard)}</section>}
 </section>;
}
