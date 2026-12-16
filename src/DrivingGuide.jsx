import React,{useMemo,useState} from 'react';
import ExternalLink from './ExternalLink.jsx';
import './DrivingGuide.css';

const google=(kind,params)=>'https://www.google.com/maps/'+kind+'/?'+new URLSearchParams({api:'1',...params});
const shortDate=date=>date.slice(5).replace('-','/');
const shortName=name=>name.replace('星野リゾート ','').replace('道の駅 ','').replace('（上り）','').replace('（下り）','');
const important=stop=>/[s*]/.test(stop?.flags||'');
const closureLink='https://www.pref.aomori.lg.jp/soshiki/kendo/doro/R8_toukiheisa.html';
const lakeOptions=[
 {label:'子ノ口 → 小坂 IC（候選）',road:'國道102／103號・縣道2號・E4',estimate:'子ノ口起約 147 km／2 小時 10 分',note:'由休屋附近經縣道2號往小坂 IC；山路仍須查積雪及臨時管制。',lake:'kosaka'},
 {label:'子ノ口 → 十和田 IC（候選）',road:'國道102／103號・E4',estimate:'子ノ口起約 138 km／2 小時 11 分',note:'經発荷峠、大湯往秋田縣鹿角市的十和田 IC，不是青森縣十和田市。',lake:'towada'}
];
const southStops=['hata','mae','iwate','taki'].map(id=>({id}));
function makeDays(itinerary,routes){
 const dates=new Map();
 for(const row of itinerary){
  const meta=row[6]||{}, id=routes[meta.transportId]?meta.transportId:meta.id;
  if(!routes[id]||['已取消','取消'].includes(row[5]))continue;
  const date=row[0];if(!dates.has(date))dates.set(date,[]);
  if(!dates.get(date).some(x=>x.id===id))dates.get(date).push({id,route:routes[id]});
 }
 return Array.from(dates,([date,segments])=>({date,segments})).sort((a,b)=>a.date.localeCompare(b.date));
}
function pickHighlights(markers,stops){
 const chosen=markers.filter(m=>important(stops[m.id]));
 return chosen.sort((a,b)=>Number((stops[b.id]?.flags||'').includes('*'))-Number((stops[a.id]?.flags||'').includes('*'))).slice(0,2).sort((a,b)=>markers.indexOf(a)-markers.indexOf(b));
}
function Legend(){return <div className="drive-legend"><span><i/>一般道路／路線</span><span><i className="express"/>高速公路</span><span><i className="closed"/>冬季封閉</span><span>★ 物產推薦</span></div>}
function LakeMap({variant}){
 const kosaka=variant==='kosaka';
 return <figure className="drive-lake">
 <svg viewBox="0 0 340 322" role="img" aria-label="十和田湖東南側至小坂或十和田交流道，再經東北高速公路南下盛岡的相對位置示意">
 <rect width="340" height="322" rx="12" fill="#e9eee7"/>
 <path d="M103 40 Q69 27 44 52 Q24 77 45 109 Q64 129 94 112 L102 135 121 115 132 83 116 64Z" fill="#b8d3df" stroke="#8cb0c0" strokeWidth="1.2"/>
 <text x="76" y="78" className="drive-svg-water" textAnchor="middle">十和田湖</text>
 <path d="M190 22 L164 42 143 58 133 86 119 112 102 135" fill="none" stroke="#688970" strokeWidth="4" strokeLinecap="round"/>
 <path d="M143 58 Q104 10 55 33" fill="none" stroke="#b05c52" strokeWidth="3" strokeDasharray="5 4"/>
 <path d="M102 135 Q58 150 51 188" fill="none" stroke={kosaka?'#688970':'#b6a481'} strokeWidth={kosaka?4:2} strokeDasharray={kosaka?undefined:'5 4'}/>
 <path d="M102 135 Q152 152 131 206" fill="none" stroke={!kosaka?'#688970':'#b6a481'} strokeWidth={!kosaka?4:2} strokeDasharray={!kosaka?undefined:'5 4'}/>
 <path d="M51 188 Q63 203 131 206 L156 238 184 275 210 303" fill="none" stroke="#477ca6" strokeWidth="5" strokeLinecap="round"/>
 {[[190,22],[143,58],[102,135],[51,188],[131,206],[184,275],[210,303]].map(([x,y])=><circle key={x+':'+y} cx={x} cy={y} r="4.5" fill="#fff" stroke="#496c5c" strokeWidth="1.6"/>)}
 <g className="drive-svg-label">
 <text x="202" y="25">奧入瀨溪流飯店</text>
 <text x="155" y="60">子ノ口</text>
 <text x="116" y="131">休屋附近</text>
 <text x="12" y="180" fontWeight={kosaka?'700':'400'}>小坂 IC</text>
 <text x="145" y="205" fontWeight={!kosaka?'700':'400'}>十和田 IC</text>
 <text x="196" y="274" className="drive-svg-star">★ 岩手山 SA</text>
 <text x="222" y="306">盛岡</text>
 </g>
 <text x="12" y="17" fill="#a44339" fontSize="10">北側部分道路冬季封閉</text>
 <text x="32" y="150" fill="#657a66" fontSize="10">縣道2號</text>
 <text x="151" y="168" fill="#657a66" fontSize="10">國道103號</text>
 <text x="33" y="244" fill="#477ca6" fontSize="11">E4 東北自動車道</text>
 <path d="M316 77 L316 52 M311 60 L316 52 321 60" stroke="#52675b" fill="none" strokeWidth="1.3"/><text x="316" y="46" textAnchor="middle" fontSize="10" fill="#52675b">N</text>
 </svg><figcaption>相對位置示意，非等比例；兩條候選路線皆須當日確認通行。</figcaption>
 </figure>;
}
function RouteStrip({route,option,highlights,stops}){
 return <div className="drive-strip" role="img" aria-label="由出發地至目的地的行車順序，依既有路線資料">
 <div className="drive-strip-node"><span className="drive-dot"/><strong>{shortName(route.from)}</strong></div>
 {highlights.map(m=><div key={m.id} className="drive-strip-node drive-strip-highlight"><span className="drive-dot">★</span><strong>{shortName(stops[m.id].name)}</strong><small>{m.road||stops[m.id].road||''}</small></div>)}
 <div className="drive-strip-node"><span className="drive-dot"/><strong>{shortName(route.to)}</strong></div>
 <small className="drive-strip-note">依行車順序排列，非等比例地圖；區段距離待核實。</small>
 </div>;
}
function StopFeature({marker,stop}){
 return <article className="drive-feature">
 {stop.photo&&<img src={stop.photo} alt={stop.name} loading="lazy" referrerPolicy="no-referrer" onError={e=>e.currentTarget.hidden=true}/>}
 <div><h4>★ {stop.name}</h4><p className="drive-quiet">{marker.road||stop.road}{stop.stay&&' ・ '+stop.stay}</p>
 {stop.tip&&<p>{stop.tip}</p>}
 {stop.shop&&<p className="drive-quiet">{stop.shop}</p>}
 {stop.holiday&&<p className="drive-holiday">{stop.holiday}</p>}
 {(marker.access||stop.access)&&<p className="drive-quiet">{marker.access||stop.access}</p>}
 <div className="drive-links"><ExternalLink href={google('search',{query:stop.mapQuery||stop.name+' 日本'})}>Google Maps</ExternalLink><ExternalLink href={stop.url}>官方資訊</ExternalLink></div></div>
 </article>;
}
function StopTable({markers,stops}){
 return <details className="drive-other"><summary>其他休息站・廁所／補給（{markers.length}）</summary>
 {markers.length?<div className="drive-table-wrap"><table><thead><tr><th>站名（依順序）</th><th>設施／方向</th><th>地圖</th></tr></thead><tbody>{markers.map(m=>{const s=stops[m.id];return <tr key={m.id}><td>{s.name}<small>{s.type}</small></td><td>{(s.flags||'').includes('t')?'🚻 ':''}{(s.flags||'').includes('c')?'☕ ':''}{(s.flags||'').includes('s')?'🛍️ ':''}{(s.flags||'').includes('f')?'⛽ ':''}<small>{m.road||s.road||''}</small><small>{m.access||s.access||s.basic}</small></td><td><ExternalLink href={google('search',{query:s.mapQuery||s.name+' 日本'})}>導航</ExternalLink></td></tr>})}</tbody></table></div>:<p>目前沒有其他已整理站點。</p>}
 </details>;
}
function Segment({item,stops}){
 const route=item.route, isLake=item.id==='T023';
 const options=isLake?[...lakeOptions.map(o=>({...o,stops:southStops})),...route.options]:route.options;
 const [optionIndex,setOptionIndex]=useState(0);
 const option=options[optionIndex]||options[0];
 const markers=(option.stops||[]).filter(m=>stops[m.id]);
 const highlights=pickHighlights(markers,stops), other=markers.filter(m=>!highlights.includes(m));
 return <section className="drive-segment">
 <h3>{shortName(route.from)} → {shortName(route.to)}</h3>
 {options.length>1&&<div className="drive-options" role="group" aria-label="行車方案">{options.map((o,i)=><button key={o.label} type="button" aria-pressed={optionIndex===i} onClick={()=>setOptionIndex(i)}>{o.label}</button>)}</div>}
 <div className="drive-route-head"><p>{option.road||route.road}</p>{option.estimate&&<strong>{option.estimate}</strong>}{option.lake&&<small>一般導航估算；未含飯店到湖畔、停留和雪地延誤。</small>}</div>
 {option.lake?<LakeMap variant={option.lake}/>:<RouteStrip route={route} option={option} highlights={highlights} stops={stops}/>}
 <p className="drive-quiet">{option.note}</p>
 {option.lake&&<p className="drive-alert">國道102號青橅山～子ノ口山側段、國道103號宇樽部～休屋舊道季節封閉；並非整條奧入瀨溪流道路封閉。<ExternalLink href={closureLink}>官方封路公告</ExternalLink></p>}
 <div className="drive-links"><ExternalLink href={google('dir',{origin:route.from,destination:route.to,travelmode:'driving',...(option.lake?{waypoints:(option.lake==='kosaka'?'子ノ口 十和田湖|小坂IC':'子ノ口 十和田湖|十和田IC 秋田県鹿角市')}: {})})}>Google Maps 路線</ExternalLink><ExternalLink href={route.url}>道路資訊</ExternalLink></div>
 {highlights.length>0&&<div className="drive-features"><h4>值得逛的休息站</h4>{highlights.map(m=><StopFeature key={m.id} marker={m} stop={stops[m.id]}/>)}</div>}
 <StopTable markers={other} stops={stops}/>
 </section>;
}
export default function DrivingGuide({rest,itinerary,empty}){
 const days=useMemo(()=>rest?makeDays(itinerary,rest.routes):[],[rest,itinerary]);
 const [selected,setSelected]=useState('2026-12-29');
 const current=days.find(d=>d.date===selected)||days[0];
 return <section className="drive-guide" id="driving" tabIndex={-1}>
 <header className="drive-intro"><p className="drive-kicker">冬季東北・自駕指南</p><h1>雪國自駕路線</h1><p>沿途方向、重要休息站與冬季封路，一起看。</p></header>
 <p className="drive-preview">試做版｜最新路線仍待確認，正式行程未變動。</p>
 {current?<><div className="drive-date-tabs" role="group" aria-label="選擇自駕日期">{days.map(d=><button key={d.date} type="button" aria-pressed={d.date===current.date} onClick={()=>setSelected(d.date)}>{shortDate(d.date)}</button>)}</div>
 <div className="drive-day-title"><h2>{shortDate(current.date)} 行車路線</h2><span>{current.segments.length} 段</span></div>
 <Legend/>
 {current.segments.map(item=><Segment key={item.id} item={item} stops={rest.stops}/>)}
 </>:<p>{empty}</p>}
 <section className="drive-resources"><h2>出發前・即時路況</h2><p>本頁非即時封路狀態；出發前查官方公告及道路攝影機。</p><ul>
 <li><ExternalLink href={closureLink}>青森縣｜冬季道路封閉</ExternalLink></li>
 <li><ExternalLink href="https://road.pref.akita.lg.jp/">秋田縣｜道路資訊</ExternalLink></li>
 <li><ExternalLink href="https://www.driveplaza.com/traffic/">NEXCO 東日本｜高速道路即時路況</ExternalLink></li>
 <li><ExternalLink href="https://www.road-info-prvs.mlit.go.jp/roadinfo/pc/">國土交通省｜道路資訊</ExternalLink></li>
 <li><ExternalLink href="https://www.jma.go.jp/bosai/warning/">氣象廳｜警報與注意報</ExternalLink></li>
 </ul>{rest?.pass&&<details><summary>高速公路 Pass</summary><p>{rest.pass.message}</p><ExternalLink href={rest.pass.url}>官方方案</ExternalLink></details>}</section>
 </section>;
}
