import React from 'react';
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

export default function FoodGuide({foods,apple=false,shared=false}){
 if(!foods.length)return null;
 const groups=apple?Object.groupBy(foods,row=>row[14]):null;
 return <details className={apple?"meal-options meal-selection apple-guide":"meal-options"} id={apple?(shared?'day-02-desserts':appleGuide.id):undefined} tabIndex={apple?-1:undefined}>
  <summary>{apple?<><strong>{shared?'青森市區蘋果甜點候選':appleGuide.title}</strong><small>{foods.length} 家甜點店・依地區瀏覽</small></>:'當日美食選擇'}</summary>
  {apple?['青森站・新町・海邊','新青森站'].map(location=>groups[location]?.length>0&&<section className="food-group" key={location}>
   <h3>{location}</h3>{groups[location].map(foodCard)}
  </section>):foods.map(foodCard)}
 </details>;
}
