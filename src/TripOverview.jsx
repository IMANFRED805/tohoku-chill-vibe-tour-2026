import React,{useRef,useState} from 'react';
import {ChevronRight,Maximize2,X} from 'lucide-react';

export const tripName='東北溫泉放縱計畫 🍎';
const routeMap='/tohoku-route-map.webp';
const mapAlt='東北冬季旅程手繪地圖，從青森向南經秋田、山形至仙台，再分流往東京及名古屋。';

export function OverviewHeader(){
 return <header className="overview-header">
  <p className="overview-subtitle">Tohoku Onsen Escape</p>
  <h1>{tripName}</h1>
  <p className="overview-tagline">吃好・住好・玩好・泡到爽</p>
  <p className="overview-dates"><time dateTime="2026-12-24">2026.12.24</time> — <time dateTime="2027-01-03">2027.01.03</time></p>
 </header>;
}

function RouteMap(){
 const dialog=useRef(null);
 const viewport=useRef(null);
 const [enlarged,setEnlarged]=useState(false);
 function open(){
  setEnlarged(false);
  dialog.current.showModal();
  viewport.current.scrollTo(0,0);
 }
 return <section className="overview-map" aria-label="東北手繪旅程地圖">
  <figure>
   <button type="button" className="map-open" onClick={open} aria-label="放大旅程地圖" aria-haspopup="dialog">
    <img src="/tohoku-route-map-small.webp" srcSet={`/tohoku-route-map-small.webp 720w, ${routeMap} 1199w`} sizes="(min-width: 860px) 420px, 92vw" width={1199} height={1312} alt={mapAlt} decoding="async" fetchPriority="high"/>
    <span><Maximize2 size={15} aria-hidden="true"/> 放大地圖</span>
   </button>
   <figcaption>旅遊路線示意。八甲田視天候，大鰐為首晚分組住宿地。Day 06 經盛岡，以每日行程為準。名古屋分流名單待核對。</figcaption>
  </figure>
  <dialog ref={dialog} className="map-dialog" aria-labelledby="map-dialog-title">
   <div className="map-dialog-tools">
    <h2 id="map-dialog-title">東北手繪旅程地圖</h2>
    <button type="button" aria-pressed={enlarged} onClick={()=>setEnlarged(!enlarged)}>{enlarged?'縮回全圖':'放大細節'}</button>
    <button type="button" aria-label="關閉地圖" onClick={()=>dialog.current.close()}><X size={21} aria-hidden="true"/></button>
   </div>
   <div className="map-viewport" ref={viewport} tabIndex={0} aria-label="旅程地圖影像">
    <img className={enlarged?'is-enlarged':undefined} src={routeMap} loading="lazy" width={1199} height={1312} alt={mapAlt}/>
   </div>
  </dialog>
 </section>;
}

function stayLabel(row,dayId){
 const [,,,zh,ja,,en]=row;
 const id=row[22];
 const name=zh||ja||en||'';
 if(id==='H002')return name.replace(/^星野集團\s*/, '');
 if(id==='H005'||id==='H006')return ja||name;
 if(dayId==='D09'&&id==='H008')return name+'（東京組）';
 return name.replace(/^星野集團\s*/, '星野 ');
}

export default function TripOverview({overview,staysFor,travelerCount,empty,onSelectDay}){
 return <div className="overview-layout">
  <RouteMap/>
  <p className="overview-facts" aria-label="旅程統計">
   <span><strong>{overview.length||11}</strong> 天</span>
   <span><strong>{travelerCount||4}</strong> 位旅客</span>
   <span><strong>東北 5 縣</strong></span>
  </p>
  <section className="overview-days" aria-labelledby="overview-days-title">
   <h2 id="overview-days-title">每日旅行摘要</h2>
   {overview.length?<ol className="overview-list">{overview.map(([dayId,date,title,summary,city])=>{
    const number=dayId.slice(1);
    const lodging=staysFor(date).map(row=>stayLabel(row,dayId)).filter(Boolean).join('／');
    return <li key={dayId}>
     <a href={`#day-${number}`} onClick={event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      onSelectDay(Number(number)-1);
     }}>
      <span className="overview-day-index"><span>Day {number}</span><time dateTime={date}>{date.slice(5).replace('-','/')}</time></span>
      <div className="overview-day-copy">
       <p className="overview-city">{city}</p>
       <h3>{title}</h3>
       <p>{summary}</p>
       {lodging&&<p className="overview-lodging">住宿 · {lodging}</p>}
      </div>
      <ChevronRight size={16} aria-hidden="true"/>
     </a>
    </li>;
   })}</ol>:<p role="status">{empty}</p>}
  </section>
 </div>;
}
