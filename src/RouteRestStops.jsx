import {useState} from 'react';
import ExternalLink from './ExternalLink.jsx';
import TimelineDetail from './TimelineDetail.jsx';

const labels={
 t:['🚻','廁所及基本休息'],
 c:['☕','輕食及小型商店'],
 s:['🛍️','大型物產館及購物'],
 '*':['⭐','特別推薦'],
 f:['⛽','加油站'],
 o:['♨️','溫泉設施'],
};
const filters=[
 ['all','全部休息站'],
 ['t','🚻 找廁所'],
 ['shop','⭐ 值得逛'],
 ['f','⛽ 加油'],
];

function mapUrl(path,fields){
 return `https://www.google.com/maps/${path}/?${new URLSearchParams({api:'1',...fields})}`;
}

function Stop({stop,marker,route,order}){
 const {road,access}=marker;
 const query=stop.mapQuery||stop.name;
 const expanded=stop.flags.includes('s')||stop.flags.includes('*');
 return <li className="route-stop">
  <h4><span className="route-stop-order">{order}.</span> {stop.name} <small>{stop.type}</small></h4>
  <ul className="rest-tags" aria-label="站內設施">
   {[...stop.flags].map(flag=><li key={flag} title={labels[flag][1]}><span aria-hidden="true">{labels[flag][0]}</span><span className="rest-sr-only">{labels[flag][1]}</span></li>)}
  </ul>
  <p>{road||stop.road||route.road}{access||stop.access?` · ${access||stop.access}`:''}</p>
  {stop.basic&&<p>{stop.basic}</p>}
  {expanded&&<TimelineDetail title="物產、餐飲與營業資訊" summary={stop.stay}>
   {stop.photo&&<figure className="rest-photo"><ExternalLink href={stop.url}><img src={stop.photo} alt={`${stop.name} 官方照片`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={event=>{event.currentTarget.hidden=true;}}/></ExternalLink></figure>}
   {stop.tip&&<p><strong>推薦</strong> · {stop.tip}</p>}
   <p><strong>商店／餐飲</strong> · {stop.shop||'各店營業時段請見官方資料。'}</p>
   {stop.holiday&&<p><strong>年末年始</strong> · {stop.holiday}</p>}
   <p className="dinner-links"><ExternalLink href={mapUrl('dir',{origin:route.from,destination:route.to,waypoints:query,travelmode:'driving'})}>經此站前往目的地</ExternalLink></p>
  </TimelineDetail>}
  <p className="dinner-links">
   <ExternalLink href={mapUrl('search',{query})}>Google Maps</ExternalLink>
   <ExternalLink href={stop.url}>官方設施與營業</ExternalLink>
  </p>
 </li>;
}

export default function RouteRestStops({route,stops,pass,eventId,compact=false}){
 const [filter,setFilter]=useState('all');
 if(!route)return null;
 if(compact){
  const marks=[...new Map(route.options.flatMap(option=>option.stops).filter(marker=>/[s*]/.test(stops[marker.id]?.flags??'')).map(marker=>[marker.id,marker])).values()];
  return <div className="daily-route-compact">{marks.length>0&&<TimelineDetail title="值得逛的沿途休息站" summary={marks.map(m=>stops[m.id].name).join('・')} className="route-stops"><ul>{marks.map(marker=><li key={marker.id}><strong>{stops[marker.id].name}</strong> {stops[marker.id].tip||stops[marker.id].basic}<br/><ExternalLink href={mapUrl('search',{query:stops[marker.id].mapQuery||stops[marker.id].name})}>Google Maps</ExternalLink></li>)}</ul><p>依實際選擇路線停靠。</p></TimelineDetail>}<a href="#driving">完整當日自駕指南 →</a></div>;
 }

 const matches=stop=>filter==='all'||(filter==='shop'?/[s*]/.test(stop.flags):stop.flags.includes(filter));
 return <TimelineDetail stateKey={`${eventId}-rest-stops`} title="🚙 沿途休息站・道の駅" summary="彈性停靠｜依行車方向" className="route-stops">
  <p className="rest-route">{route.road}</p>
  <div className="rest-filters" role="group" aria-label="篩選沿途休息站">
   {filters.map(([key,text])=><button type="button" key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{text}</button>)}
  </div>
  <div aria-live="polite">
   {route.options.map(option=>{
    const visible=option.stops.map((marker,index)=>({marker,order:index+1})).filter(({marker})=>matches(stops[marker.id]));
    return <section className="rest-option" key={option.label}>
     <h4>{option.label}</h4>
     {option.note&&<p>{option.note}</p>}
     {visible.length?<ol>{visible.map(({marker,order})=><Stop key={marker.id} stop={stops[marker.id]} marker={marker} route={route} order={order}/>)}</ol>:<p>這條路線沒有已查得符合篩選的站點。</p>}
    </section>;
   })}
  </div>
  <p>出發前請確認積雪、施工與封路。Google Maps 會依即時路況重新選路，請核對交流道與方向。</p>
  <p className="dinner-links"><ExternalLink href={route.url}>道路與冬季管制</ExternalLink></p>
  {pass&&<TimelineDetail title="高速公路 PASS 適用範圍">
   <p>{pass.message}</p><ExternalLink href={pass.url}>NEXCO 東日本 Tohoku Expressway Pass</ExternalLink>
  </TimelineDetail>}
 </TimelineDetail>;
}

