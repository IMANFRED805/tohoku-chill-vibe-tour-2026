import React from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import {MapPin} from 'lucide-react';
import {mapLink} from './StayGuide.jsx';

export const appleGuide={id:'aomori-apple-desserts',title:'12/24｜青森蘋果甜點候選'};
export const isAppleCandidate=row=>row[4]==='候選'&&row[5]==='2026-12-24'&&['青森站・新町・海邊','新青森站'].includes(row[14]);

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

export default function FoodGuide({foods,apple=false,shared=false,title,id}){
 if(!foods.length)return null;
 const groups=apple?Object.groupBy(foods,row=>row[14]):null;
 const heading=title??(apple?(shared?'青森市區蘋果甜點候選':appleGuide.title):'當日美食選擇');
 const detailId=id??(apple?(shared?'day-02-desserts':appleGuide.id):undefined);
 return <TimelineDetail id={detailId} title={heading} summary={apple?`${foods.length} 家・蘋果派與咖啡點心`:`${foods.length} 家・${[...new Set(foods.map(row=>row[3]).filter(Boolean))].join('、')}`}>
  {apple?['青森站・新町・海邊','新青森站'].map(location=>groups[location]?.length>0&&<section className="food-group" key={location}>
   <h4>{location}</h4>{groups[location].map(foodCard)}
  </section>):foods.map(foodCard)}
 </TimelineDetail>;
}
