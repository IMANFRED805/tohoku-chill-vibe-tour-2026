import ExternalLink from './ExternalLink.jsx';
import React from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import TimelineStatus from './TimelineStatus.jsx';

const sections=[
 {id:'transport-arrival',title:'12/24｜成田轉乘與青森集合',date:'12/24',
  lead:'先確認自己從哪個機場抵達。成田組在上野轉新幹線，青森機場組另走當日集合路線。',
  ids:['T001','T002','T003','T012','T006'],day:'01'},
 {id:'transport-driving',title:'12/24–1/1｜東北租車與冬季移動',date:'12/24–1/1',
  lead:'青森取車、仙台還車。出發前看冬季道路公告，預留加油及交車時間。',
  ids:['T004','T010','T011','T023','T024','T025','T026','T027','T028'],day:'08'},
 {id:'transport-split',title:'1/1｜仙台還車後分流',date:'1/1',
  lead:'東京組搭新幹線到上野。名古屋組從仙台站搭機場線，YJ 是否同班待本人核對。',
  ids:['T005','T009','T007','T031','T034'],day:'09'},
 {id:'transport-return',title:'1/3｜押上到成田，依航廈下車',date:'1/3',
  lead:'兩人可同搭 Access 特急。第二航廈在空港第２ビル下車，第一航廈坐到成田空港終點。',
  ids:['T029','T030','T008','T035'],day:'11'},
];

function RouteDetail({row,options}){
 const [,type,from,to,service,start,end,status,,details]=row;
 const title=from&&to?`${from} → ${to}`:type;
 const time=[start,end].filter(Boolean).join(' → ');
 const group=details.id==='T002'?'G005':details.id==='T012'?'G006':null;
 const schedules=group?options.filter(option=>option[0]===group):[];
 return <TimelineDetail id={`route-${details.id}`} className="transport-route" title={title} summary={[type,service,time].filter(Boolean).join(' · ')}>
  <TimelineStatus status={status} provisional={false}/>
  {details.note&&<p>{details.note}</p>}
  {schedules.length>0&&<ul>{schedules.map(([,name,start,end,note])=><li key={name}>{name} · {start} → {end}{note&&` · ${note}`}</li>)}</ul>}
  {details.links?.length>0&&<ul>{details.links.map(([label,url])=><li key={url}><ExternalLink href={url}>{label}</ExternalLink></li>)}</ul>}
  {details.url&&<ExternalLink href={details.url}>官方資訊</ExternalLink>}
 </TimelineDetail>;
}

export default function TransportGuide({rows,options,links,empty,back}){
 const byId=new Map(rows.filter(row=>row[9]?.id).map(row=>[row[9].id,row]));
 const other=rows.filter(row=>row[9]?.id&&!sections.some(section=>section.ids.includes(row[9].id)));
 const highlights=['T004','T005','T029'].map(id=>byId.get(id)).filter(Boolean);
 return <section className="transport-guide">
  <h1>交通指南</h1>
  <p>先找到當天的主要路線，再展開查看班次、車程和官方資訊。</p>
  <p><a className="more-transport" href="/winter-driving.html">🚗 冬季自駕・封路地圖（含十和田湖候選路線）</a></p>
  <nav className="transport-sections" aria-label="交通段落">{sections.map(section=><a key={section.id} href={`#${section.id}`}>{section.date}<span>{section.title.split('｜')[1]}</span></a>)}</nav>
  {highlights.length>0&&<section className="transport-priority" aria-labelledby="transport-priority">
   <h2 id="transport-priority">出發前先核對</h2>
   <ul>
    {byId.has('T004')&&<li><a href="#day-09-event-I043">仙台元旦還車</a> · 確認西口門市與受理時間</li>}
    {byId.has('T005')&&<li><a href="#day-09-event-I045">1/1 新幹線</a> · 視還車及午餐進度選車，先查指定席</li>}
    {byId.has('T029')&&<li><a href="#day-11-event-I112">1/3 成田回程</a> · 以較早航班倒推出發，核對各自航廈</li>}
   </ul>
  </section>}
  {!rows.length?<p>{empty}</p>:sections.map(section=>{
   const routes=section.ids.map(id=>byId.get(id)).filter(Boolean);
   if(!routes.length)return null;
   return <section key={section.id} id={section.id} className="transport-phase">
    <h2>{section.title}</h2>
    <p>{section.lead}</p>
    {routes.map(row=><RouteDetail key={row[9].id} row={row} options={options}/>)}
    <p className="transport-day-link"><a href={`#day-${section.day}`}>查看當日行程</a></p>
   </section>;
  })}
  {other.length>0&&<section className="transport-phase"><h2>其他交通資料</h2>{other.map(row=><RouteDetail key={row[9].id} row={row} options={options}/>)}</section>}
  <details className="appendix"><summary>即時運行、道路與天候</summary>
   <ul>{links.map(([,label,url])=><li key={url}><ExternalLink href={url}>{label}</ExternalLink></li>)}</ul>
  </details>
  <button className="more-transport" type="button" onClick={back}>返回旅遊資訊</button>
 </section>;
}
