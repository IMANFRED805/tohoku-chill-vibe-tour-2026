import React,{useEffect,useState} from 'react';
import {AnimatePresence,motion} from 'motion/react';
import {ArrowRight,BedDouble,CalendarDays,ChevronLeft,ChevronRight,Clock3,Hotel,List,Train,AlertTriangle} from 'lucide-react';

const calendar=Array.from({length:11},(_,i)=>new Date(Date.UTC(2026,11,24+i)));
const dateText=date=>new Intl.DateTimeFormat('zh-TW',{month:'numeric',day:'numeric',timeZone:'Asia/Tokyo'}).format(date);
const weekday=date=>new Intl.DateTimeFormat('zh-TW',{weekday:'short',timeZone:'Asia/Tokyo'}).format(date);
const dayNumber=i=>String(i+1).padStart(2,'0');
const navigation=[['summary','Summary','Overview',List],['hotels','住宿','Stay',Hotel],['transport','交通','Transport',Train],['daily','每日行程','Itinerary',CalendarDays]];
const places={'青森':[40.82,140.74],'盛岡':[39.70,141.15],'仙台':[38.26,140.87],'山形':[38.25,140.34],'秋田':[39.72,140.10]};
function WeatherPanel(){
  const [place,setPlace]=useState('青森');
  const [text,setText]=useState('');
  useEffect(()=>{
    const controller=new AbortController();
    const [latitude,longitude]=places[place];
    const query=new URLSearchParams({latitude,longitude,timezone:'Asia/Tokyo',current:'temperature_2m,apparent_temperature',daily:'snowfall_sum,sunrise,sunset',forecast_days:1});
    fetch('https://api.open-meteo.com/v1/forecast?'+query,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(({current:c,daily:d})=>setText(`即時 ${c.temperature_2m}°C · 體感 ${c.apparent_temperature}°C · 降雪 ${d.snowfall_sum[0]} cm · 日出 ${d.sunrise[0].slice(11)} · 日落 ${d.sunset[0].slice(11)}`)).catch(()=>{if(!controller.signal.aborted)setText('暫時無法取得即時天氣')});
    return ()=>controller.abort();
  },[place]);
  return <div className="absolute top-3 right-3 max-w-56 rounded-xl bg-white/90 px-3 py-2 text-xs shadow-sm"><select aria-label="即時天氣地點" value={place} onChange={event=>{setText('');setPlace(event.target.value)}}>{Object.keys(places).map(name=><option key={name}>{name}</option>)}</select><p aria-live="polite">{text||'查詢中…'}</p></div>;
}
function onDate(value,date){
  const parsed=String(value??'').match(/^(?:(\d{4})[-/])?(\d{1,2})[-/](\d{1,2})(?:\/\d{4})?$/);
  return parsed && Number(parsed[2])===date.getUTCMonth()+1 && Number(parsed[3])===date.getUTCDate() && (!parsed[1]||Number(parsed[1])===date.getUTCFullYear());
}
export default function App(){
  const [tab,setTab]=useState('summary');
  const [day,setDay]=useState(0);
  const [picker,setPicker]=useState(false);
  const [data,setData]=useState(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{fetch('/trip.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(setData).catch(()=>setFailed(true));},[]);
  function selectDay(index){setDay(index);setTab('daily');setPicker(false);}
  const date=calendar[day];
  const events=(data?.[1]??[]).filter(row=>onDate(row[0],date));
  const transit=(data?.[2]??[]).filter(row=>onDate(row[0],date));
  const meals=(data?.[5]??[]).filter(row=>onDate(row[5],date));
  const mealPlans=(data?.[8]??[]).filter(row=>row[0]==='D'+dayNumber(day));
  const stay=(data?.[3]??[]).filter(row=>row[0] && row[1] && row[0]<=date.toISOString().slice(0,10) && row[1]>date.toISOString().slice(0,10));
  const empty=failed?'暫時無法讀取行程':data?'目前沒有可共用的資料':'讀取行程中…';
  return <div className="min-h-screen bg-ita-cream text-gray-900"><div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
    <header className="-mx-4 -mt-8 mb-6 md:mx-0 md:-mt-12 md:mb-8 bg-[#e0e9ed] text-ita-green px-6 py-14 text-center"><h1 className="text-4xl md:text-6xl font-serif font-black">東北蘋果高級溫泉之旅</h1><p className="mt-3">2026.12.24 – 2027.01.03 · 暫定</p></header>
    <nav aria-label="主要導覽" className="grid grid-cols-4 gap-2 mb-4 sticky top-2 z-30 bg-ita-cream/90 backdrop-blur-md py-2">{navigation.map(([key,name,sub,Icon])=><button key={key} aria-pressed={tab===key} onClick={()=>{setTab(key);setPicker(false)}} className={`rounded-2xl border px-1 py-2 text-xs sm:text-sm font-bold ${tab===key?'bg-ita-green text-white':'bg-white text-ita-green border-gray-100'}`}><Icon className="w-4 h-4 mx-auto mb-1"/>{name}<small className="block opacity-80">{sub}</small></button>)}</nav>
    {tab==='daily'&&<section className="mb-7 scroll-mt-24"><div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-2 flex items-center gap-2">
      <button aria-label="前一天" disabled={day===0} onClick={()=>selectDay(day-1)} className="w-10 h-10 rounded-xl bg-gray-50 grid place-items-center disabled:opacity-25"><ChevronLeft/></button>
      <button aria-expanded={picker} onClick={()=>setPicker(!picker)} className="flex-1 min-w-0 rounded-xl py-2 px-3"><span className="block text-xs uppercase tracking-widest text-ita-gold font-bold">Day {dayNumber(day)}</span><b>{dateText(date)} · {weekday(date)}</b><small className="block text-gray-500">點我選擇其他日期</small></button>
      <button aria-label="後一天" disabled={day===calendar.length-1} onClick={()=>selectDay(day+1)} className="w-10 h-10 rounded-xl bg-gray-50 grid place-items-center disabled:opacity-25"><ChevronRight/></button>
    </div><AnimatePresence>{picker&&<motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="mt-3 bg-white rounded-3xl border border-gray-100 shadow-xl p-4"><div className="flex justify-between mb-4"><b>全部日期</b><button onClick={()=>setPicker(false)}>收起</button></div><div className="grid grid-cols-3 sm:grid-cols-4 gap-2">{calendar.map((d,i)=><button type="button" key={i} onClick={()=>selectDay(i)} className={`rounded-xl border px-2 py-2.5 text-left ${i===day?'bg-ita-green text-white':'bg-gray-50'}`}><small className="block">Day {dayNumber(i)}</small><b>{dateText(d)}</b><small className="block">{weekday(d)}</small></button>)}</div></motion.div>}</AnimatePresence></section>}
    <AnimatePresence mode="wait"><motion.main key={tab} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-5">
      {tab==='summary'?<><h2 className="text-3xl font-serif font-bold text-ita-green">行程總覽</h2>{calendar.map((d,i)=><button key={i} onClick={()=>selectDay(i)} className="w-full text-left bg-white rounded-2xl p-4 border border-gray-200 grid grid-cols-[82px_1fr_auto] gap-3 items-center"><span className="font-bold">{dateText(d)}<small className="block text-ita-gold">{weekday(d)}</small><small className="block text-gray-500">Day {i+1}</small></span><b className="text-ita-green">{(data?.[1]??[]).find(row=>onDate(row[0],d))?.slice(2,5).filter(Boolean).join(' · ')??empty}</b><ArrowRight className="w-4 h-4 text-gray-400"/></button>)}</>:tab==='daily'?<>
        <div className="relative h-56 md:h-72 rounded-3xl overflow-hidden shadow-lg bg-linear-to-t from-[#293e48] to-[#a9bdc7]"><WeatherPanel/><div className="absolute bottom-0 p-5 text-white"><div className="text-xs uppercase">Day {dayNumber(day)} · {dateText(date)} · {weekday(date)}</div><h2 className="text-3xl font-serif font-black">每日行程</h2></div></div>
        <div className="grid grid-cols-3 gap-2">{[[Clock3,'交通','transport'],[BedDouble,'住宿','hotels'],[AlertTriangle,'提醒',null]].map(([Icon,label,key])=><div key={label} className="min-w-0 rounded-2xl bg-white border border-gray-100 shadow-sm p-3"><b className="flex gap-1 text-xs text-ita-gold"><Icon className="w-4 h-4"/>{label}</b>{key?<button onClick={()=>setTab(key)} className="text-sm mt-2 text-left">{label==='交通'&&transit.length?transit.length+' 筆交通':label==='住宿'&&stay.length?stay.map(row=>row[3]||row[4]).filter(Boolean).join('／'):'查看詳情'}</button>:<a className="text-sm mt-2 block underline" href="https://www.jma.go.jp/bosai/warning/">氣象警報</a>}</div>)}</div>
        <h3 className="text-xl font-serif font-bold text-ita-green">行程時間軸</h3>
        {events.length?<ol className="border-l border-ita-gold ml-3 pl-5 space-y-4">{events.map((row,i)=><li key={i} className="rounded-2xl bg-white border border-gray-100 p-4"><details><summary className="cursor-pointer font-bold">{row.slice(1,4).filter(Boolean).join(' · ')}</summary><p className="mt-2">{row.slice(4).filter(Boolean).join(' · ')}</p></details></li>)}</ol>:<p>{empty}</p>}
        {(meals.length>0||mealPlans.length>0)&&<section className="rounded-2xl bg-amber-50 p-4"><h3 className="font-bold">餐食規劃</h3><ul>{meals.map((r,i)=><li key={'food'+i}>{[r[6],r[0],r[4]].filter(Boolean).join(' · ')}</li>)}{mealPlans.map((r,i)=><li key={'meal'+i}>{[r[1],r[2],r[4]].filter(Boolean).join(' · ')}</li>)}</ul></section>}
      </>:<><h2 className="text-3xl font-serif font-bold text-ita-green">{tab==='hotels'?'住宿':'交通'}</h2>{(data?.[tab==='hotels'?3:2]??[]).length?(data[tab==='hotels'?3:2]).map((row,i)=><details key={i} className="bg-white rounded-2xl border border-gray-100 p-4"><summary className="font-bold cursor-pointer">{row.slice(0,3).filter(Boolean).join(' · ')}</summary><p className="mt-2">{row.slice(3).filter(Boolean).join(' · ')}</p></details>):<p>{empty}</p>}</>}
      {tab==='summary'&&[[4,'景點'],[5,'美食'],[6,'冬季自駕'],[7,'行前準備']].map(([key,label])=><details key={key} className="bg-white rounded-2xl border border-gray-100 p-4"><summary className="font-bold cursor-pointer text-ita-green">{label}</summary><ul className="mt-2 space-y-2">{(data?.[key]??[]).map((row,i)=><li key={i}>{row.filter(Boolean).join(' · ')}</li>)}</ul></details>)}
    </motion.main></AnimatePresence>
    <footer className="mt-10 border-t border-gray-200 py-4 flex flex-wrap gap-3 text-sm text-ita-green"><a href="https://www.jma.go.jp/bosai/warning/">日本氣象廳警報</a><a href="https://www.road-info-prvs.mlit.go.jp/roadinfo/pc/">國土交通省道路資訊</a></footer>
  </div></div>;
}
