import React from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import RestaurantCard from './RestaurantCard.jsx';

export const appleGuide={id:'aomori-apple-desserts',title:'12/24｜青森蘋果甜點候選'};
const appleGroups=['青森站・新町・海邊','堤町','新青森站'];
export const isAppleCandidate=row=>row[4]==='候選'&&['2026-12-24','2026-12-25'].includes(row[5])&&appleGroups.includes(row[14]);

export default function FoodGuide({foods,apple=false,shared=false,title,id}){
 if(!foods.length)return null;
 const groups=apple?Object.groupBy(foods,row=>row[14]):null;
 const heading=title??(apple?(shared?'青森市區蘋果甜點候選':appleGuide.title):'當日美食選擇');
 const detailId=id??(apple?(shared?'day-02-desserts':appleGuide.id):undefined);
 const quick=foods.filter(row=>row[14]==='盛岡午餐'&&row[16]?.['快速選擇']);
 const renderCard=row=><RestaurantCard key={row[15]} row={row} id={detailId?`${detailId}-${row[15]}`:undefined}/>;
 return <TimelineDetail id={detailId} title={heading} summary={apple?`${foods.length} 家・蘋果派與咖啡點心`:`${foods.length} 家・${[...new Set(foods.map(row=>row[3]).filter(Boolean))].join('、')}`}>
  {quick.length>0&&<ul>{quick.map(row=><li key={row[15]}>{row[0]} · {row[16]['快速選擇']}</li>)}</ul>}
  {apple?appleGroups.map(location=>groups[location]?.length>0&&<section className="food-group" key={location}>
   <h4>{location}</h4>{groups[location].map(renderCard)}
  </section>):foods.map(renderCard)}
 </TimelineDetail>;
}
