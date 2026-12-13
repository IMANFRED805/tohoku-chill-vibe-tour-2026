import StayGuide,{mapLink,stayAnchor} from './StayGuide.jsx';
import FoodGuide,{appleGuide,isAppleCandidate} from './FoodGuide.jsx';
import DinnerGuide,{dinnerGuideId,isDinnerCandidate} from './DinnerGuide.jsx';
import PrepChecklist from './PrepChecklist.jsx';
import React,{useEffect,useState} from 'react';
import {CalendarDays,ChevronLeft,ChevronRight,Hotel,Info,List,MapPin,Train} from 'lucide-react';

const days=[
 ['青森','抵達青森',['青森','成田']],
 ['三澤','青森屋入住',['三澤','青森']],
 ['三澤','青森屋的一天',['三澤']],
 ['奧入瀨','前往奧入瀨溪流',['奧入瀨','三澤']],
 ['奧入瀨','雪鞋散步與下午茶',['奧入瀨']],
 ['十和田・田澤湖','湖畔與溫泉',['奧入瀨','田澤湖']],
 ['秋田','自駕與民宿採買',['田澤湖','湯澤']],
 ['銀山溫泉','銀山莊跨年夜',['湯澤','銀山溫泉']],
 ['仙台・分組移動','仙台還車與分組移動',['銀山溫泉','仙台','東京','名古屋']],
 ['東京','東京停留',['東京']],
 ['東京・成田','前往成田機場',['東京','成田']],
].map(([city,theme,locations],i)=>({city,theme,locations,date:new Date(Date.UTC(2026,11,24+i)).toISOString().slice(0,10)}));
const dayBanners=[
 ['/day-01-aomori.webp','Day 01 抵達青森：飛機掠過雪山，下方是青森站、蘋果、海鮮丼和露天溫泉。'],
 ['/day-02-aomori.webp','Day 02 雪國風景與溫泉：八甲田纜車穿過雪山，旁邊畫著雪地鳥居、蘋果派和露天溫泉。'],
];
const dateText=date=>date.slice(5).replace('-','/');
const number=i=>String(i+1).padStart(2,'0');
const nav=[['summary','行程總覽',List],['daily','每日行程',CalendarDays],['hotels','住宿',Hotel],['transport','交通',Train],['info','旅遊資訊',Info]];
const isDayOneAnchor=anchor=>anchor===appleGuide.id||anchor===dinnerGuideId||anchor==='day-01'||/^dinner-F\d+$/.test(anchor);
const dayOneGroups=[
 ['mine',['P001'],'經成田的路線'],
 ['friends',['P002','P003','P004'],'飛青森的路線'],
];
const dayTwoPlans=[['A','Plan A','八甲田會合'],['B','Plan B','市區接送']];
const formatDuration=minutes=>[minutes>=60&&`${Math.floor(minutes/60)} 小時`,minutes%60>0&&`${minutes%60} 分`].filter(Boolean).join(' ');
function useSavedChoice(key,choices){
 const [choice,setChoice]=useState(()=>{
   try{
     const saved=window.localStorage.getItem(key);
     return choices.some(([value])=>value===saved)?saved:choices[0][0];
   }catch{return choices[0][0];}
 });
 function choose(value){
   setChoice(value);
   try{window.localStorage.setItem(key,value);}catch{}
 }
 return [choice,choose];
}
function RouteSwitch({choices,value,onChoose,label,controls}){
 return <div className="route-switch" role="group" aria-label={label}>
  {choices.map(([key,title,description])=><button type="button" key={key} aria-pressed={key===value} aria-controls={controls} onClick={()=>onChoose(key)}>
   <strong>{title}</strong>{description&&<small>{description}</small>}
  </button>)}
 </div>;
}
const hakkodaLinks=[
 ['八甲田纜車運行・山頂風速與能見度','https://hakkoda-ropeway.jp/'],
 ['八甲田山即時遠景｜ABA 青森朝日放送','https://www.aba-net.com/livecamera/'],
 ['道路即時影像｜青森みち情報','https://koutsu-aomori.com/Road/livecamera.html'],
 ['八甲田周邊道路管制','https://www.koutsu-aomori.com/tukodome_map/'],
 ['酸ヶ湯積雪觀測｜日本氣象廳','https://ds.data.jma.go.jp/stats/etrn/view/daily_a1.php?block_no=1079&day=&month=12&prec_no=31&view=a4&year=2026'],
 ['JR 巴士冬季時刻與預約','https://www.jrbustohoku.co.jp/route/11/287/'],
];
const travelLinks=[
 ['東北・冬季','日本氣象廳警報','https://www.jma.go.jp/bosai/warning/'],
 ['東北・冬季','國土交通省道路資訊','https://www.road-info-prvs.mlit.go.jp/roadinfo/pc/'],
 ['東京・關東','JR 東日本關東運行資訊','https://traininfo.jreast.co.jp/train_info/kanto.aspx'],
 ['東京・關東','日本氣象廳東京天氣','https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=130000'],
];
const maps=label=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(label+' 日本');
const names=rows=>rows.map(r=>r[3]||r[4]).filter(Boolean).join('／');
const places={'青森':[40.82,140.74],'盛岡':[39.70,141.15],'仙台':[38.26,140.87],'山形':[38.25,140.34],'秋田':[39.72,140.10],'三澤':[40.68,141.37],'奧入瀨':[40.58,140.98],'田澤湖':[39.72,140.66],'湯澤':[39.16,140.49],'銀山溫泉':[38.57,140.53],'東京':[35.71,139.80],'成田':[35.77,140.39],'名古屋':[35.18,136.91]};
function weatherCondition(code){
  if(code===0)return ['☀️','晴天'];
  if(code===1||code===2)return ['🌤️','晴時多雲'];
  if(code===3)return ['☁️','陰天'];
  if(code===45||code===48)return ['🌫️','霧'];
  if([71,73,75,77,85,86].includes(code))return ['🌨️','有雪'];
  if([56,57,66,67].includes(code))return ['🌧️','有凍雨'];
  if([95,96,99].includes(code))return ['⛈️','雷雨'];
  if([51,53,55,61,63,65,80,81,82].includes(code))return ['🌦️','有雨'];
  return null;
}
const weatherTime=value=>typeof value==='string'?value.slice(11,16):'';
const temperature=value=>Number.isFinite(value)?`${value}°C`:'';
function WeatherPanel({locations,date,illustrated=false}){
  const [place,setPlace]=useState(locations[0]);
  const [forecast,setForecast]=useState(undefined);
  useEffect(()=>{
    const controller=new AbortController();
    const [latitude,longitude]=places[place];
    const daily='temperature_2m_min,temperature_2m_max,apparent_temperature_min,snowfall_sum,sunrise,sunset';
    const query=new URLSearchParams({latitude,longitude,timezone:'Asia/Tokyo',daily:illustrated?`${daily},weather_code`:daily,start_date:date,end_date:date});
    fetch('https://api.open-meteo.com/v1/forecast?'+query,{signal:controller.signal})
      .then(response=>{if(!response.ok)throw Error();return response.json();})
      .then(({daily:data})=>{
        if(!controller.signal.aborted)setForecast(data?.time?.[0]===date?data:null);
      })
      .catch(()=>{if(!controller.signal.aborted)setForecast(null);});
    return ()=>controller.abort();
  },[place,date,illustrated]);
  const locationPicker=<select aria-label="天氣預報地點" value={place} onChange={event=>{setForecast(undefined);setPlace(event.target.value);}}>{locations.map(name=><option key={name}>{name}</option>)}</select>;
  const d=forecast;
  const high=d?.temperature_2m_max?.[0];
  const low=d?.temperature_2m_min?.[0];
  const airTemperature=[temperature(low),temperature(high)].filter(Boolean).join(' ～ ');
  const feelsLike=temperature(d?.apparent_temperature_min?.[0]);
  const snowfall=d?.snowfall_sum?.[0];
  const snow=Number.isFinite(snowfall)?`${snowfall} cm`:'';
  const sunrise=weatherTime(d?.sunrise?.[0]);
  const sunset=weatherTime(d?.sunset?.[0]);
  const message=d===undefined?'查詢中…':'該日尚無可用預報';
  if(!illustrated){
    const summary=[airTemperature,feelsLike&&`最低體感 ${feelsLike}`,snow&&`降雪 ${snow}`,sunrise&&`日出 ${sunrise}`,sunset&&`日落 ${sunset}`].filter(Boolean).join(' · ');
    return <div className="weather">{locationPicker}<p aria-live="polite">{summary||message}</p></div>;
  }
  const condition=weatherCondition(d?.weather_code?.[0]);
  const metrics=[['🌡️','氣溫',airTemperature],['🧣','最低體感',feelsLike],['❄️','降雪量',snow],['🌅','日出',sunrise],['🌇','日落',sunset]];
  return <section className="weather-note" aria-label="當日天氣預報">
    <header className="weather-note-header">
      <div className="weather-note-place"><span aria-hidden="true">📍</span>{locationPicker}</div>
      <p aria-live="polite">{condition?<><span aria-hidden="true">{condition[0]}</span> {condition[1]}</>:d?'當日預報':message}</p>
    </header>
    <dl className="weather-metrics" aria-live="polite">{metrics.map(([icon,label,value])=><div key={label}><dt><span aria-hidden="true">{icon}</span> {label}</dt><dd>{value||'—'}</dd></div>)}</dl>
    <p className="weather-source">日本時間 · <a href="https://open-meteo.com/">Open-Meteo</a></p>
  </section>;
}

export default function App(){
 const [anchor,setAnchor]=useState(()=>window.location.hash.slice(1));
 const [tab,setTab]=useState(()=>isDayOneAnchor(anchor)||anchor==='day-02'?'daily':anchor.startsWith('stay-')?'hotels':'summary');
 const [day,setDay]=useState(()=>anchor==='day-02'?1:0);
 const [picker,setPicker]=useState(false);
 const [route,chooseRoute]=useSavedChoice('tohoku-day-01-route',dayOneGroups);
 const [plan,choosePlan]=useSavedChoice('tohoku-day-02-plan',dayTwoPlans);
 const [data,setData]=useState(null);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{fetch('/trip.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(setData).catch(()=>setFailed(true));},[]);
 useEffect(()=>{
   function followFragment(){
     const target=window.location.hash.slice(1);
     setAnchor(target);
     if(isDayOneAnchor(target)||target==='day-02'){setDay(target==='day-02'?1:0);setTab('daily');setPicker(false);}
     if(target.startsWith('stay-')){setTab('hotels');setPicker(false);}
   }
   window.addEventListener('hashchange',followFragment);
   return ()=>window.removeEventListener('hashchange',followFragment);
 },[]);
 useEffect(()=>{
   if(!anchor||!data)return;
   const target=document.getElementById(anchor);
   const mealPanel=target?.closest('details.meal-selection');
   if(mealPanel)mealPanel.open=true;
   target?.focus({preventScroll:true});
   target?.scrollIntoView({block:'start'});
 },[tab,anchor,data]);
 function open(key,target=''){
   setTab(key);setPicker(false);setAnchor(target);
   const url=window.location.pathname+window.location.search;
   window.history.replaceState(null,'',target?`${url}#${target}`:url);
   if(!target)window.scrollTo(0,0);
 }
 function openLink(event,key,target){
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();open(key,target);
 }
 function selectDay(i){setDay(i);open('daily');}
 const d=days[day];
 const rows=key=>data?.[key]??[];
 const events=date=>rows(1).filter(r=>r[0]===date);
 const stays=date=>rows(3).filter(r=>r[0]&&r[1]&&r[0]<=date&&date<r[1]);
 const roster=new Map(rows(9).map(([name,id])=>[id,name]));
 const dayOneRoutes=dayOneGroups.map(([key,ids,fallback])=>{
   const names=ids.map(id=>roster.get(id)).filter(Boolean);
   return [key,names.length===ids.length?`${names.join('、')} 的路線`:fallback];
 });
 const dailyEvents=events(d.date);
 const visibleRoute=day===0?dailyEvents.filter(row=>row[6]?.lane===route).sort((a,b)=>a[6].order-b[6].order):[];
 const banner=dayBanners[day];
 const splitDay=dailyEvents.some(r=>r[6]?.lane);
 const planRows=dailyEvents.filter(r=>r[6]?.plan).sort((a,b)=>a[6].order-b[6].order);
 const commonPlan=planRows.filter(r=>r[6].plan==='共通');
 const visibleMeals=planRows.length?planRows.filter(r=>r[6].plan==='共通'||r[6].plan===plan):dailyEvents;
 const appleCandidates=rows(5).filter(isAppleCandidate);
 const meals=rows(5).filter(r=>!isAppleCandidate(r)&&!isDinnerCandidate(r)&&[d.date,dateText(d.date),dateText(d.date).replace(/^0/,'')].includes(r[5]));
 const plannedMeals=rows(8).filter(r=>r[0]==='D'+number(day));
 const empty=failed?'暫時無法讀取行程':data?'目前沒有可共用的資料':'讀取行程中…';
 function renderTimeline(items){
   return <ol className="timeline">{items.map((r,i)=>{
     const spot=rows(4).find(s=>r[3]?.includes(s[0]));
     const {end,minutes,durationNote,driving,meal,plan}=r[6]??{};
     const status=plan&&(['暫定','已確認'].includes(r[5])||(r[5]==='候選'&&!meal))?'':r[5];
     const eventDetail=[r[4],status].filter(Boolean).join(' · ');
     const options=rows(10).filter(option=>option[0]===r[6]?.transfer);
     const mealLink=day===0&&(/蘋果甜點候選/.test(r[3])?appleGuide.id:/青森站附近晚餐/.test(r[3])?dinnerGuideId:null);
     return <li key={i}>
      <span className="event-time">
       {r[1]||'時間未定'}{end&&<small>→ {end}</small>}
       {(minutes||durationNote)&&<span className="event-duration">
        {minutes?formatDuration(minutes):null}{minutes&&durationNote?'\n':null}{durationNote}
       </span>}
      </span>
      <div>
       <h3>{driving&&<span className="driving-icon" role="img" aria-label="開車">🚗</span>}{r[3]}</h3>
       {eventDetail&&<p>{eventDetail}</p>}{spot&&<p>{[spot[2],spot[3]].filter(Boolean).join(' · ')} · <a href={maps(spot[1]||spot[0])}>Google Maps</a></p>}
       {mealLink&&<p><a href={`#${mealLink}`}>查看候選店家</a></p>}
       {options.length>0&&<details className="transfer-options"><summary>{r[6].transfer==='G005'?'Skyliner 候選班次':'新青森 → 青森站交通選項'}</summary>
         <dl>{options.map(([,name,departure,arrival,note,url,minutes])=><div key={name}>
           <dt>{name}{departure&&<span>{departure} → {arrival}{minutes>0&&` · ${formatDuration(minutes)}`}</span>}</dt>
           <dd>{note}{url?.startsWith('https://')&&<> <a href={url}>官方資訊</a></>}</dd>
         </div>)}</dl>
       </details>}
     </div></li>;
   })}</ol>;
 }
 return <div className="journal">
 {tab==='summary'?<header className="cover">
   <p className="series">Chill Vibe Travel Journal</p>
   <img className="banner" src="/snow-country.webp" alt="雪林、溫泉旅宿與青森蘋果的冬日示意插畫"/>
   <h1>東北蘋果高級溫泉之旅</h1>
   <p className="dates">2026.12.24 – 2027.01.03</p>
   <p className="facts">11 天 · 4 位旅客 · 自駕與鐵道</p>
 </header>:<header className="masthead"><button onClick={()=>open('summary')}>東北蘋果高級溫泉之旅</button></header>}
 <nav aria-label="主要導覽" className="journal-nav">{nav.map(([key,label,Icon])=><button aria-pressed={tab===key} key={key} onClick={()=>open(key)}><Icon size={17}/>{label}</button>)}</nav>
 <main className={tab==='daily'&&day<2?'daily-transport':undefined}>
 {tab==='summary'&&<>
   <section className="route"><h2>東北旅程路線</h2><p>青森 · 三澤 · 奧入瀨 · 十和田 · 田澤湖 · 秋田 · 銀山溫泉 · 仙台</p><small>仙台後分組移動</small></section>
   <h2>每日行程總覽</h2>
   <ol className="day-list">{days.map((item,i)=><li key={item.date}><button onClick={()=>selectDay(i)}><span className="day-index"><small>Day {number(i)}</small><strong>{dateText(item.date)}</strong></span><span className="day-copy"><small>{item.city}</small><strong>{item.theme}</strong><span>{events(item.date).filter(r=>!(/飯店早餐|午餐待定|晚餐待定|午餐？/.test(r[3]))).slice(0,3).map(r=>r[3]).join('／')||empty}</span>{names(stays(item.date))&&<span className="stay-note">住宿 · {names(stays(item.date))}</span>}</span><ChevronRight size={16}/></button></li>)}</ol>
 </>}
 {tab==='daily'&&<>
   <section className="day-controls"><button aria-label="前一天" disabled={!day} onClick={()=>selectDay(day-1)}><ChevronLeft/></button><button aria-expanded={picker} onClick={()=>setPicker(!picker)}>Day {number(day)} · {dateText(d.date)} <small>選擇日期</small></button><button aria-label="後一天" disabled={day===days.length-1} onClick={()=>selectDay(day+1)}><ChevronRight/></button></section>
   {picker&&<div className="picker">{days.map((item,i)=><button aria-pressed={day===i} key={item.date} onClick={()=>selectDay(i)}>Day {number(i)}<small>{dateText(item.date)} · {item.city}</small></button>)}</div>}
   <section className="day-heading" id={day<2?`day-${number(day)}`:undefined} tabIndex={day<2?-1:undefined}>
    <p className="series">Day {number(day)} · {dateText(d.date)}</p><p className="city">{d.city}</p><h1>{d.theme}</h1>
    {banner?<figure className="day-banner"><img src={banner[0]} width={1774} height={887} alt={banner[1]}/></figure>:<figure className="art-slot" aria-label="每日插畫預留位置"><span>每日插畫待補</span></figure>}
    <WeatherPanel key={d.date} locations={d.locations} date={d.date} illustrated={day===0}/>
   </section>
   <section className="day-notes day-stays"><div><h2>住宿</h2>{stays(d.date).length?stays(d.date).map(r=>{
     const target=stayAnchor(r);
     const name=r[3]||r[4]||r[6];
     return <p key={target}><a href={`#${target}`} onClick={event=>openLink(event,'hotels',target)}>{name}</a><a className="day-stay-map" href={mapLink(r[8],r[7]||r[4]||name)} aria-label={`${name} Google Maps`}><MapPin size={16} aria-hidden="true"/></a>{day<2&&r[21]?.length>0&&<span className="stay-guests">{r[21].join('、')}</span>}</p>;
   }):<p>當晚無住宿資料</p>}</div></section>
   <h2>行程時間軸</h2>
   {splitDay?<>
    <RouteSwitch choices={dayOneRoutes} value={route} onChoose={chooseRoute} label="選擇 Day 1 路線" controls="day-one-route"/>
    <section key={route} className="timeline-lane" id="day-one-route" aria-label={dayOneRoutes.find(([key])=>key===route)[1]}>
     {renderTimeline(visibleRoute)}
    </section>
   </>:planRows.length>0?<>
    <details className="appendix hakkoda-check"><summary>出發前看八甲田路況、纜車與即時影像</summary>
     <p>先看纜車是否運行、山頂能見度和道路管制。運休或雪況不適合上山，就走 Plan B。即時遠景從青森市區拍攝，山頂狀況以纜車官方回報為準。</p>
     <ul>{hakkodaLinks.map(([label,url])=><li key={url}><a href={url}>{label}</a></li>)}</ul>
    </details>
    <RouteSwitch choices={dayTwoPlans} value={plan} onChoose={choosePlan} label="選擇 Day 2 方案" controls="day-two-plan"/>
    <ul className="morning-groups" aria-label="Day 2 出發分組">
     {stays(days[0].date).filter(r=>r[21]?.length).map(r=><li key={stayAnchor(r)}><strong>{r[3]||r[4]||r[6]}</strong><span>{r[21].join('、')}</span></li>)}
    </ul>
    {renderTimeline(commonPlan.filter(r=>r[6].order<2))}
    <section key={plan} className="timeline-lane hakkoda-plans" id="day-two-plan" aria-label={`Plan ${plan}`}>
     {plan==='A'&&<p className="plan-note">市區組搭 09:20 的巴士，去程須事前預約。</p>}
     {renderTimeline(planRows.filter(row=>row[6].plan===plan))}
    </section>
    <h3 className="plan-next">會合後一起前往青森屋</h3>
    {renderTimeline(commonPlan.filter(r=>r[6].order>=2))}
   </>:dailyEvents.length?renderTimeline(dailyEvents):<p>{empty}</p>}
   <section className="appendix"><h2>餐食規劃</h2>
    {[...visibleMeals.filter(r=>/早餐|午餐|晚餐|下午茶|蘋果派/.test(r[3])&&!(day===0&&/蘋果甜點候選|青森站附近晚餐/.test(r[3]))).map(r=>r[3]),...plannedMeals.map(r=>[r[1],r[2],r[4]].filter(Boolean).join(' · '))].map((name,i)=><p key={i}>{name}</p>)}
    {day===0&&<FoodGuide foods={appleCandidates} apple/>}
    {day===0&&<DinnerGuide foods={rows(5).filter(isDinnerCandidate)}/>}
    <FoodGuide key={d.date} foods={meals}/>
   </section>
 </>}
 {tab==='hotels'&&<StayGuide stays={rows(3)} travelers={rows(9)} empty={empty}/>}
 {tab==='info'&&<section className="travel-info">
   <h1>旅遊資訊</h1>
   {[[4,'景點'],[6,'冬季自駕']].map(([key,label])=><details className="appendix" key={key}>
    <summary>{label}</summary>{rows(key).length?<ul>{rows(key).map((r,i)=><li key={i}>{r.filter(Boolean).join(' · ')}</li>)}</ul>:<p>{empty}</p>}
   </details>)}
   <PrepChecklist items={rows(7)} empty={empty}/>
   <section className="appendix travel-links"><h2>交通與天候</h2>
    {Object.entries(Object.groupBy(travelLinks,row=>row[0])).map(([region,links])=><section key={region}>
     <h3>{region}</h3><ul>{links.map(([,label,url])=><li key={url}><a href={url}>{label}</a></li>)}</ul>
    </section>)}
   </section>
 </section>}
 {(tab==='transport')&&<><h2>{tab==='hotels'?'住宿':'交通'}</h2>{rows(tab==='hotels'?3:2).length?rows(tab==='hotels'?3:2).map((r,i)=><details className="appendix" key={i}><summary>{r.slice(0,3).filter(Boolean).join(' · ')}</summary><p>{r.slice(3).filter(Boolean).join(' · ')}</p></details>):<p>{empty}</p>}</>}
 </main>
 </div>;
}
