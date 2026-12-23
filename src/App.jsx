import ExternalLink from './ExternalLink.jsx';
import RouteRestStops from './RouteRestStops.jsx';
import DrivingGuide from './DrivingGuide.jsx';
import TripOverview,{OverviewHeader,tripName} from './TripOverview.jsx';
import StayGuide,{stayAnchor} from './StayGuide.jsx';
import FoodGuide,{appleGuide,isAppleCandidate} from './FoodGuide.jsx';
import DinnerGuide,{dinnerGuideId,isDinnerCandidate} from './DinnerGuide.jsx';
import {AttractionDetail,LunchGuide,AomoriLunchGuide,SharedShopping,ItineraryDining,RegionalCulture,ShoppingGuide,isLunchCandidate} from './DayGuides.jsx';
import {TimelineStay,TimelineTransport} from './TimelineTravel.jsx';
import TimelineDetail,{TimelineDetailMemory} from './TimelineDetail.jsx';
import TripNavigation,{DateNavigation,TravelerPicker} from './TripNavigation.jsx';
import PrepChecklist,{SharedPrep} from './PrepChecklist.jsx';
import UniqloGuide from './UniqloGuide.jsx';
import TransportGuide from './TransportGuide.jsx';
import TimelineStatus,{isCancelled} from './TimelineStatus.jsx';
import TripPhoto,{TripPhotoProvider} from './TripPhoto.jsx';
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {CalendarDays,CarFront,ChevronRight,Hotel,Info,List,Train} from 'lucide-react';

const days=[
 ['青森',['青森','成田']],
 ['青森・三澤',['青森','三澤']],
 ['八戶・三澤',['八戶','三澤']],
 ['十和田・奧入瀨',['十和田市','奧入瀨','三澤']],
 ['奧入瀨',['奧入瀨']],
 ['奧入瀨・盛岡・田澤湖',['奧入瀨','盛岡','田澤湖']],
 ['田澤湖・湯澤',['田澤湖','湯澤']],
 ['湯澤・銀山溫泉',['湯澤','尾花沢']],
 ['仙台・分組移動',['尾花沢','仙台','東京','名古屋']],
 ['東京',['東京']],
 ['東京・成田',['東京','成田']],
].map(([city,locations],i)=>({city,locations,date:new Date(Date.UTC(2026,11,24+i)).toISOString().slice(0,10)}));
const dayBanners=[
 ['/day-01-aomori.webp','Day 01 抵達青森：飛機掠過雪山，下方是青森站、蘋果、海鮮丼和露天溫泉。'],
 ["/day-02-aomori-v2.webp","Day 02 雪山巡遊・青森名湯。八甲田纜車、覆雪森林、青森溫泉旅宿與蘋果。","雪山巡遊・青森名湯"],
 ["/day-03-hachinohe-v2.webp","Day 03 冬日海岸・祭典之夜。蕪嶋神社、八戶雪岸、海鮮與青森祭典。","冬日海岸・祭典之夜"],
 ["/day-04-towada-v2.webp","Day 04 藝術漫遊・溪流饗宴。十和田市現代美術館、雪中的奧入瀨溪流、鐵板料理與溪流酒店。","藝術漫遊・溪流饗宴"],
 ["/day-05-oirase-v2.webp","Day 05 冰雪秘境・奢享一日。奧入瀨雪林與冰瀑、雪鞋漫步、下午茶及溪流酒店。","冰雪秘境・奢享一日"],
 ["/day-06-morioka-tazawako-v2.webp","Day 06 和牛巡味・湖畔名湯。盛岡紅磚街景、和牛與冷麵、田澤湖雪景及湖畔溫泉。","和牛巡味・湖畔名湯"],
 ["/day-07-tazawako-momotose-v1.webp","Day 07 湖光雪色・古民家假日。冬季田澤湖、雪路、採買食材、古民家與洗衣。","湖光雪色・古民家假日"],
 ["/day-08-ginzan-onsen-v1.webp","Day 08 大正浪漫・跨年名湯。雪夜的銀山溫泉街、木造旅館、瓦斯燈、覆雪橋梁與露天風呂。","大正浪漫・跨年名湯"],
 ["/day-09-sendai-tokyo-v1.webp","Day 09 新年巡味・旅途續章。銀山溫泉、仙台車站、牛舌與東京晴空塔。","新年巡味・旅途續章"],
 ["/day-10-tokyo-v1.webp","Day 10 東京番外・新春放縱。淺草拉麵、東京車站、丸之內點燈與燒肉。","東京番外・新春放縱"],
 ["/day-11-narita-v1.webp","Day 11 放縱計畫・完美收官。押上、京成電車、成田機場及旅途返航。","放縱計畫・完美收官"],
];
const dateText=date=>date.slice(5).replace('-','/');
const number=i=>String(i+1).padStart(2,'0');
const mealKind=row=>row[6]?.id==='I053'?'晚餐':['午餐','晚餐','下午茶'].find(kind=>row[3].includes(kind));
const nav=[['summary','行程總覽',List],['daily','每日行程',CalendarDays],['driving','冬季自駕',CarFront],['hotels','住宿',Hotel],['transport','交通',Train],['info','旅遊資訊',Info]];
const isDayOneAnchor=anchor=>anchor===appleGuide.id||anchor===dinnerGuideId||anchor==='day-01'||/^dinner-F\d+$/.test(anchor);
function anchorDay(anchor){
 if(isDayOneAnchor(anchor))return 0;
 const match=/^day-(\d{2})(?:-|$)/.exec(anchor);
 const index=match?Number(match[1])-1:-1;
 return days[index]?index:-1;
}
const japanDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'});
const viewedDayKey='tohoku-viewed-day';
const todayInJapan=()=>japanDate.format(new Date());

function preferredDay(today){
 const todayIndex=days.findIndex(({date})=>date===today);
 if(todayIndex<0)return -1;
 try{
   const saved=JSON.parse(localStorage.getItem(viewedDayKey));
   const savedIndex=days.findIndex(({date})=>date===saved?.date);
   if(saved?.viewedOn===today&&savedIndex>=0)return savedIndex;
 }catch{}
 return todayIndex;
}

function rememberDay(index){
 try{localStorage.setItem(viewedDayKey,JSON.stringify({viewedOn:todayInJapan(),date:days[index].date}));}catch{}
}

const dayOneGroups=[
 ['mine',['P001'],'經成田的路線'],
 ['friends',['P002','P003','P004'],'飛青森的路線'],
];
const travelerChoices=[['all'],['P001'],['P002'],['P003'],['P004']];
const dayTwoPlans=[['B','青森市區慢遊','青森市區散策']];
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
 ['青森縣冬季封路公告','https://www.pref.aomori.lg.jp/soshiki/kendo/doro/toukiheisasiryou.html'],
 ['JR 巴士東北八甲田冬季交通','https://www.jrbustohoku.co.jp/towadako-oirase/'],
];
const travelLinks=[
 ['東北・冬季','日本氣象廳警報','https://www.jma.go.jp/bosai/warning/'],
 ['東北・冬季','國土交通省道路資訊','https://www.road-info-prvs.mlit.go.jp/roadinfo/pc/'],
 ['東京・關東','JR 東日本關東運行資訊','https://traininfo.jreast.co.jp/train_info/kanto.aspx'],
 ['東京・關東','日本氣象廳東京天氣','https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=130000'],
];
const maps=label=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(label+' 日本');
const places={'十和田市':[40.61,141.21],'八甲田山麓':[40.678,140.827],'八戶':[40.51,141.49],'青森':[40.82,140.74],'盛岡':[39.70,141.15],'仙台':[38.26,140.87],'山形':[38.25,140.34],'秋田':[39.72,140.10],'三澤':[40.68,141.37],'奧入瀨':[40.58,140.98],'田澤湖':[39.72,140.66],'湯澤':[39.16,140.49],'尾花沢':[38.57,140.53],'東京':[35.71,139.80],'成田':[35.77,140.39],'名古屋':[35.18,136.91]};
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
function WeatherPanel({locations,date}){
  const [place,setPlace]=useState(locations[0]);
  const [forecast,setForecast]=useState(undefined);
  useEffect(()=>{
    const controller=new AbortController();
    const [latitude,longitude]=places[place];
    const daily='temperature_2m_min,temperature_2m_max,apparent_temperature_min,snowfall_sum,sunrise,sunset,weather_code';
    const query=new URLSearchParams({latitude,longitude,timezone:'Asia/Tokyo',daily,start_date:date,end_date:date});
    fetch('https://api.open-meteo.com/v1/forecast?'+query,{signal:controller.signal})
      .then(response=>{if(!response.ok)throw Error();return response.json();})
      .then(({daily:data})=>{
        if(!controller.signal.aborted)setForecast(data?.time?.[0]===date?data:null);
      })
      .catch(()=>{if(!controller.signal.aborted)setForecast(null);});
    return ()=>controller.abort();
  },[place,date]);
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
  const condition=weatherCondition(d?.weather_code?.[0]);
  const metrics=[['🌡️','氣溫',airTemperature],['🧣','最低體感',feelsLike],['❄️','降雪量',snow],['🌅','日出',sunrise],['🌇','日落',sunset]];
  return <section className="weather-note" aria-label="當日天氣預報">
    <header className="weather-note-header">
      <div className="weather-note-place"><span aria-hidden="true">📍</span>{locationPicker}</div>
      <p aria-live="polite">{condition?<><span aria-hidden="true">{condition[0]}</span> {condition[1]}</>:d?'當日預報':message}</p>
    </header>
    <dl className="weather-metrics" aria-live="polite">{metrics.map(([icon,label,value])=><div key={label}><dt><span aria-hidden="true">{icon}</span> {label}</dt><dd>{value||'—'}</dd></div>)}</dl>
    <p className="weather-source">日本時間 · <ExternalLink href="https://open-meteo.com/">Open-Meteo</ExternalLink></p>
  </section>;
}

export default function App(){
 const [anchor,setAnchor]=useState(()=>window.location.hash.slice(1));
 const [initialDay]=useState(()=>anchorDay(anchor)>=0?anchorDay(anchor):preferredDay(todayInJapan()));
 const [tab,setTab]=useState(()=>anchor==='driving'?'driving':anchor==='hotels'||anchor.startsWith('stay-')?'hotels':(anchor==='more'||anchor==='more-uniqlo')?'info':anchor==='transport'?'transport':anchor==='home'?'summary':initialDay>=0?'daily':'summary');
 const [day,setDay]=useState(()=>Math.max(0,initialDay));
 const [travelInfo,setTravelInfo]=useState(()=>anchor==='more-uniqlo'?'uniqlo':'prep');
 const [dayNineRoute,setDayNineRoute]=useState('tokyo');
 const [traveler,setTraveler]=useSavedChoice('tohoku-traveler',travelerChoices);
 const readingPositions=useRef(new Map());
 const pendingScroll=useRef(null);
 const [route,chooseRoute]=useSavedChoice('tohoku-day-01-route',dayOneGroups);
 const [plan,choosePlan]=useSavedChoice('tohoku-day-02-plan',dayTwoPlans);
 const [data,setData]=useState(null);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{fetch('/trip.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(setData).catch(()=>setFailed(true));},[]);
 useEffect(()=>{
   function followFragment(){
     const target=window.location.hash.slice(1);
     setAnchor(target);
     const index=anchorDay(target);
     if(index>=0){setDay(index);setTab('daily');}
     if(target==='driving'){setTab('driving');}
     if(target==='hotels'||target.startsWith('stay-')){setTab('hotels');}
     if(target==='more'){setTab('info');}
     if(target==='more-uniqlo'){setTab('info');setTravelInfo('uniqlo');}
     if(target==='transport'){setTab('transport');}
     if(target==='home'){setTab('summary');}
     if(!target){
       const fallback=preferredDay(todayInJapan());
       setDay(Math.max(0,fallback));
       setTab(fallback>=0?'daily':'summary');
     }
   }
   window.addEventListener('hashchange',followFragment);
   window.addEventListener('popstate',followFragment);
   return ()=>{window.removeEventListener('hashchange',followFragment);window.removeEventListener('popstate',followFragment);};
 },[]);
 useEffect(()=>{
   let currentDate=todayInJapan();
   function refreshDate(){
     const today=todayInJapan();
     if(today===currentDate)return;
     currentDate=today;
     if(window.location.hash)return;
     const nextDay=preferredDay(today);
     if(nextDay<0)return;
     readingPositions.current.clear();
     pendingScroll.current=0;
     setDay(nextDay);
     setTab('daily');
   }
   const timer=window.setInterval(refreshDate,30000);
   window.addEventListener('focus',refreshDate);
   document.addEventListener('visibilitychange',refreshDate);
   return ()=>{
     window.clearInterval(timer);
     window.removeEventListener('focus',refreshDate);
     document.removeEventListener('visibilitychange',refreshDate);
   };
 },[]);
 useEffect(()=>{
   if(!anchor||!data)return;
   const target=document.getElementById(anchor);
   for(let element=target;element;element=element.parentElement){
     if(element.tagName==='DETAILS')element.open=true;
   }
   target?.focus({preventScroll:true});
   target?.scrollIntoView({block:'start'});
 },[tab,anchor,data]);
 useLayoutEffect(()=>{
   if(pendingScroll.current===null)return;
   window.scrollTo({top:pendingScroll.current,behavior:'instant'});
   pendingScroll.current=null;
 },[tab,day]);
 function navigate(key,index=day){
   if(key===tab&&index===day)return;
   readingPositions.current.set(`${tab}:${day}`,window.scrollY);
   pendingScroll.current=readingPositions.current.get(`${key}:${index}`)??0;
   const fragment=key==='daily'?`day-${number(index)}`:key==='summary'?'home':key==='info'?'more':key;
   window.history.pushState(null,'',window.location.pathname+window.location.search+'#'+fragment);
   setAnchor('');
   setTab(key);
   setDay(index);
 }
 function selectDay(index){
   rememberDay(index);
   navigate('daily',index);
 }
 function chooseTraveler(value){
   setTraveler(value);
   if(value!=='all')chooseRoute(value==='P001'?'mine':'friends');
 }
 const d=days[day];
 const rows=key=>data?.[key]??[];
 const events=date=>rows(1).filter(r=>r[0]===date&&!isCancelled(r[5]));
 const stays=date=>rows(3).filter(r=>!isCancelled(r[5])&&r[0]&&r[1]&&r[0]<=date&&date<r[1]);
 const images=data?.['13'];
 const overview=rows(14);
 const roster=new Map(rows(9).map(([name,id])=>[id,name]));
 const dayOneRoutes=dayOneGroups.map(([key,ids,fallback])=>{
   const names=ids.map(id=>roster.get(id)).filter(Boolean);
   return [key,names.length===ids.length?`${names.join('、')} 的路線`:fallback];
 });
 const dayId=`day-${number(day)}`;
 const dailyEvents=events(d.date);
 const spotById=new Map(rows(4).filter(row=>row[4]?.id).map(row=>[row[4].id,row]));
 const stayById=new Map(rows(3).map(row=>[row[22],row]));
 const transportById=new Map(rows(2).filter(row=>row[9]?.id).map(row=>[row[9].id,row]));
 const isForTraveler=guests=>traveler==='all'||!guests?.length||guests.includes(traveler);
 const groupForEvent={I065:'H001',I075:'H001',I078:'H001',I066:'H002',I069:'H002'};
 const isVisibleEvent=row=>{
   const meta=row[6]??{};
   const origin=stayById.get(groupForEvent[meta.id]);
   const participants=meta.guests?[...meta.guests,...(meta.pendingGuests??[])]:meta.pendingGuests;
   return isForTraveler(participants)&&(!origin||traveler==='all'||origin[21]?.includes(roster.get(traveler)));
 };
 const planRows=dailyEvents.filter(r=>r[6]?.plan).sort((a,b)=>a[6].order-b[6].order);
 const visiblePlan=planRows.filter(r=>(r[6].plan==='共通'||r[6].plan===plan)&&isVisibleEvent(r));
 const sharedMarket=spotById.get('A014');
 const winterNote=dailyEvents.find(row=>row[6]?.weatherNote)?.[6].weatherNote;
 const lunchCandidates=rows(5).filter(row=>row[5]===d.date&&isLunchCandidate(row));
 const activeRoute=traveler==='all'?route:traveler==='P001'?'mine':'friends';
 const visibleRoute=dailyEvents.filter(row=>isVisibleEvent(row)&&(row[6]?.lane===activeRoute||row[6]?.lane==='aomori'||(traveler!=='all'&&row[6]?.guests?.includes(traveler)))).sort((a,b)=>a[6].order-b[6].order);
 const overviewDay=overview.find(row=>row[1]===d.date);
 
 const officialTitle=overviewDay?.[2]||`Day ${number(day)}`;
 const overviewBanner=overviewDay?.[5];
 const banner=overviewBanner?(dayBanners.find(([path])=>path===overviewBanner)??[overviewBanner,officialTitle]):data?.[14]?null:dayBanners[day];
 const splitDay=dailyEvents.some(r=>r[6]?.lane);
 const visibleEvents=splitDay?visibleRoute:planRows.length?visiblePlan:dailyEvents.filter(row=>!row[6]?.guideOnly&&isVisibleEvent(row)).sort((a,b)=>(a[6]?.order??0)-(b[6]?.order??0));
 const visitorGuides=dailyEvents.filter(row=>row[6]?.guideOnly&&isVisibleEvent(row));
 const stayForEvent=row=>{
   const meta=row[6]??{};
   return meta.kind==='住宿'||/前往入住|在飯店下車/.test(row[3])?stayById.get(meta.stayId):undefined;
 };
 const visibleStays=stays(d.date).filter(row=>traveler==='all'||row[21]?.includes(roster.get(traveler)));
 const topStays=visibleStays;
 const aomoriDesserts=rows(5).filter(isAppleCandidate);
 const appleCandidates=aomoriDesserts.filter(row=>row[5]==='2026-12-24');
 const meals=rows(5).filter(r=>!isCancelled(r[4])&&!isAppleCandidate(r)&&!isDinnerCandidate(r)&&!isLunchCandidate(r)&&[d.date,dateText(d.date),dateText(d.date).replace(/^0/,'')].includes(r[5]));
 const plannedMeals=rows(8).filter(r=>r[0]==='D'+number(day));
 const lunchOverride=plannedMeals.find(r=>r[3]==='F014')?.[5];
 const osanai=rows(5).find(r=>r[15]==='F014');
 const aomoriLunch=lunchCandidates.filter(r=>r[14]===`青森午餐・${plan}`);
 if(day===1&&plan==='B'&&osanai&&lunchOverride){
   const lunch=[...osanai];
   lunch[7]=lunchOverride['午餐推薦料理'];
   lunch[9]=lunchOverride['午餐營業'];
   lunch[10]='';lunch[8]='';
   lunch[16]={...osanai[16],'價格區間':lunchOverride['午餐預算'],'亮點':lunchOverride['午餐亮點'],'訂位方式':'尚未選定或預約。'};
   aomoriLunch.unshift(lunch);
 }
 const cityDesserts=aomoriDesserts.filter(row=>row[14]!=='新青森站');
 const findFood=id=>rows(5).find(row=>row[15]===id&&!isCancelled(row[4]));
 const marketDesserts=sharedMarket?.[4]?.['推薦美食ID']?.split(',').map(id=>findFood(id.trim())).filter(Boolean)??[];
 const itineraryLunchIds=day===3?new Set(visibleEvents.map(row=>row[6]?.foodId).filter(Boolean)):new Set();
 const groupDinners=plannedMeals.filter(row=>row[1]==='晚餐'&&!isCancelled(row[4])&&row[5]?.travelers&&(traveler==='all'||row[5].travelers.includes(roster.get(traveler)))).map(row=>({row:findFood(row[3]),travelers:row[5].travelers,status:row[4],bookingNote:row[5].bookingNote})).filter(item=>item.row);
 const empty=failed?'暫時無法讀取行程':data?'目前沒有可共用的資料':'讀取行程中…';
 const dinnerFoods=rows(5).filter(isDinnerCandidate);
 const extraMeals=meals.filter(row=>row[15]!=='F045'&&!itineraryLunchIds.has(row[15])&&!plannedMeals.some(item=>item[3]===row[15]&&(!['D07','D08','D09','D10'].includes(item[0])||item[4]!=='候選')));
 function mealOptionsForEvent(row){
   const kind=mealKind(row);
   if(!kind||visibleEvents.find(item=>item[6]?.meal&&mealKind(item)===kind)!==row)return [];
   return extraMeals.filter(item=>item[6]===kind&&(day<8||item[15]!==row[6]?.foodId)).sort((a,b)=>Number(b[4]==='已訂位')-Number(a[4]==='已訂位'));
 }
 const placedMealIds=new Set(visibleEvents.flatMap(row=>[
   row[6]?.foodId,...mealOptionsForEvent(row).map(food=>food[15]),
 ]));
 const unplacedMeals=extraMeals.filter(row=>!placedMealIds.has(row[15]));
 function renderEventExtras(row){
   const meta=row[6]??{};
   const id=meta.id;
   const rest=data?.routeRestStops;
   const restRoute=rest?.routes[meta.transportId]??rest?.routes[id];
   const linked=(meta.spotIds??[]).map(key=>spotById.get(key)).filter(spot=>spot&&!isCancelled(spot[3]));
   const fallback=linked.length||meta.driving||meta.kind!=='景點'?null:rows(4).find(spot=>row[3]?.includes(spot[0]));
   const hasDesserts=id==='I008'||id==='I058';
   const hasDinner=id==='I009';
   const kind=mealKind(row);
   const generic=mealOptionsForEvent(row);
   const stay=stayForEvent(row);
   const linkedFood=findFood(meta.foodId);
   const culture=(meta.cultureIds??[]).map(key=>rows(12).find(row=>row[3]===key)).filter(Boolean);
   const shops=(meta.shoppingIds??[]).map(key=>rows(11).find(row=>row[4]?.id===key)).filter(Boolean);
   const localShops=day===6?shops.filter(row=>row[4]['商店類別']==='地方特色商店'):[];
   const mainShops=shops.filter(row=>!localShops.includes(row));
   return <>
    <TimelineTransport eventId={id} transport={transportById.get(meta.transportId)} options={rows(10).filter(option=>option[0]===meta.transfer)} transfer={meta.transfer} formatDuration={formatDuration}/>
    {restRoute&&<RouteRestStops eventId={id} route={restRoute} stops={rest.stops} compact/>}
    {(linked.length?linked:fallback?[fallback]:[]).map(spot=><AttractionDetail key={spot[4]?.id??spot[0]} spot={spot} day={dayId} showStatus={day===6||(day===7&&spot[3]==='選配')} eventSuffix={id==='I085'?id:undefined} festivalLinks={meta.kind==='節慶活動'?culture:undefined}/>)}
    {hasDesserts&&<FoodGuide foods={id==='I058'?cityDesserts:appleCandidates} apple shared={id==='I058'}/>}
    {id==='I058'&&<SharedShopping spot={sharedMarket} desserts={marketDesserts} shopping={rows(11).filter(row=>!row[4]?.id)} culture={rows(12).filter(row=>row[3]==='LC022')} id={`${dayId}-shopping`}/>}
    {hasDinner&&<DinnerGuide foods={dinnerFoods}/>}
    {(id==='I067'||id==='I014')&&<AomoriLunchGuide foods={aomoriLunch} plan={plan}/>}
    {id==='I017'&&<LunchGuide foods={lunchCandidates}/>}
    {linkedFood&&id!=='I067'&&<ItineraryDining id={day===3?"day-04-lunch":`${dayId}-meal-${id}`} title={`${linkedFood[0]}・用餐資訊`} options={[{row:linkedFood,status:linkedFood[4]}]}/>}
    {(id==='I022'||id==='I027')&&<ItineraryDining id={`${dayId}-dinner`} title="奧入瀨溪流酒店晚餐" options={groupDinners}/>}
    
    {generic.length>0&&<FoodGuide id={`${dayId}-food-${id}`} foods={generic} title={id==='I053'?'其他燒肉備選':id==='I030'?'盛岡燒肉與冷麵':id==='I052'?'淺草早午餐候選':id==='I050'?'鰻魚飯候選':`${kind}選擇`}/>}
    {mainShops.length>0&&<ShoppingGuide id={`${dayId}-shopping-${id}`} shops={mainShops} title={id==='I036'?'沿途超市候選':id==='I046'?'仙台名產清單':id==='I110'?'東京車站購物區與營業時間':undefined}/>}
    {localShops.filter(row=>!/(休業|休息)/.test(row[4]['年末營業']||'')).map(([goods,location,,note,info])=><TimelineDetail key={info.id} id={`${dayId}-local-${info.id}`} title={location} summary={info['年末營業']}>
     <p>{goods}。{note}</p>
     <ExternalLink href={info['官方連結']}>店家休業公告</ExternalLink>
    </TimelineDetail>)}
    
    
   </>;
 }
 function renderTimeline(items){
   return <ol className="timeline">{items.map((r,i)=>{
     const {id,kind,end,minutes,durationNote,driving,plan:eventPlan,guests,pendingGuests,publicNote,statusReason,spotIds,navigation,relatedEvent}=r[6]??{};
     const sharedTimes=r[1].split('（B）／');
     const time=sharedTimes.length===2?(plan==='A'?sharedTimes[1].replace(/（A）$/,''):sharedTimes[0]):r[1];
     const status=r[5];
     const reason=statusReason;
     const namesFor=ids=>ids?.map(key=>roster.get(key)).filter(Boolean).join('、');
     const participants=namesFor(guests);
     const showParticipants=participants&&isForTraveler(guests);
     const pendingNames=pendingGuests?.length&&isForTraveler(pendingGuests)?namesFor(pendingGuests):'';
     const practical=(spotIds??[]).map(key=>spotById.get(key)?.[4]).filter(Boolean);
     const meeting=practical.length===1&&kind!=='節慶活動'?practical[0]['集合位置']:'';
     const statusForViewer=!guests?.length||showParticipants;
     const scopedBooking=status==='已預約'&&Boolean(pendingGuests?.length);
     const foodOptions=id==='I009'?dinnerFoods:id==='I006'?appleCandidates:id==='I067'||id==='I014'?aomoriLunch:id==='I017'?lunchCandidates:[];
     const displayStatus=foodOptions.length>1&&status==='暫定'?'候選':status;
     const title=r[3]?.replace(/(?:[｜・ ]+)?餐廳待選$|(午餐|晚餐)待定$/,'$1');
     const subline=r[4]&&r[4]!==title&&kind!=='節慶活動'?r[4]:'';
     const eventAnchor=day>=6||kind==='節慶活動'?`${dayId}-event-${id}`:undefined;
     return <li key={id??i} id={eventAnchor} tabIndex={eventAnchor?-1:undefined}>
      <span className="event-time">
       {time||'時間未定'}{end&&<small>→ {end}</small>}
       {(minutes||durationNote)&&<span className="event-duration">{minutes?formatDuration(minutes):null}{minutes&&durationNote?'\n':null}{durationNote}</span>}
      </span>
      <div className="event-copy">
       <h3>{driving&&<span className="driving-icon" role="img" aria-label="開車">🚗</span>}{title}{statusForViewer&&!scopedBooking&&<TimelineStatus status={displayStatus} reason={reason} provisional={!eventPlan&&day<7}/>}</h3>
       {subline&&<p>{subline}</p>}
       {(showParticipants||pendingNames)&&<div className="event-participants">
        {showParticipants&&<p><strong>{participants}</strong>{scopedBooking&&<TimelineStatus status={status}/>}</p>}
        {pendingNames&&<p><strong>{pendingNames}</strong><TimelineStatus reason="參加待確認"/></p>}
       </div>}
       {meeting&&<p className="event-note">集合 · {meeting}</p>}
       {id==='I036'&&<p className="event-note"><strong>必買：今晚晚餐＋明天早餐＋跨年日備用午餐</strong></p>}{publicNote&&publicNote.replace(/[。；]$/,'')!==reason&&<p className="event-note">{publicNote}</p>}
       {id==='I055'&&<button className="more-transport" onClick={()=>{setTravelInfo('tax');navigate('info');}}>日本購物與退稅指南</button>}{navigation&&<p className="event-note"><strong><ExternalLink href={navigation.url}>{navigation.label}</ExternalLink></strong></p>}
       {relatedEvent&&<p className="event-note"><a href={relatedEvent.url}>{relatedEvent.label}</a></p>}
      </div>
      <div className="event-extras">{renderEventExtras(r)}</div>
     </li>;
   })}</ol>;
 }
 const dailyCulture=data?.dailyCulture?.[day];
 const dateNavigation=tab==='daily' &&<DateNavigation days={days} day={day} selectDay={selectDay} roster={roster} traveler={traveler} chooseTraveler={chooseTraveler}/>;
 return <TripPhotoProvider index={images}><TimelineDetailMemory scope={`${tab}:${day}:${day===1?plan:day===0?activeRoute:''}`}>
 <div className={`journal${dateNavigation?' has-date-navigation':''}`}>
 {tab==='summary'?<OverviewHeader/>:<header className="masthead"><button onClick={()=>navigate('summary')}>{tripName}</button></header>}
 <TripNavigation tab={tab} open={navigate} desktopTabs={nav}/>
 {dateNavigation}
 <main className={tab==='daily'&&day<4?'daily-transport':undefined}>
 {tab==='summary'&&<TripOverview onSelectDay={selectDay} overview={overview} staysFor={stays} travelerCount={roster.size} empty={empty}/>}
 {tab==='daily'&&<>
   <section className={banner?'day-heading day-heading-illustrated':'day-heading day-heading-text'} id={dayId} tabIndex={-1}>
    {banner?<>
      <figure className="day-banner"><img src={banner[0]} width={1774} height={887} alt={banner[1]}/></figure>
      <h1 className={banner[2]===officialTitle?"sr-only":"day-official-title"}>{officialTitle}</h1>
    </>:<h1>{officialTitle}</h1>}
    <p className="day-region">{d.city}</p>
    <section className="today-stay"><strong>今晚住宿</strong>{topStays.length?topStays.map(stay=><TimelineStay key={stayAnchor(stay)} eventId={stayAnchor(stay)} stay={stay}/>):<p>{day===10?'返台・無住宿':'依旅伴安排'}</p>}</section>
    <WeatherPanel key={d.date} locations={d.locations} date={d.date}/>
   </section>
   {data?.dayReminders?.[`D${number(day)}`]?.length>0&&<section className="daily-winter-note" aria-label="今日注意事項" style={{marginTop:'1rem',marginBottom:'1rem',background:'#f1eadb',borderInlineStart:'3px solid #a88b60',padding:'0.8rem 1rem',borderRadius:'5px'}}>
    <strong>今日注意事項</strong>
    <ul style={{margin:'0.55rem 0 0',paddingInlineStart:'1.25rem'}}>
     {data.dayReminders[`D${number(day)}`].map((item,i)=><li key={i} style={{marginBottom:'0.45rem'}}><strong>{item.label}</strong> · {item.text}{item.link&&<>　<ExternalLink href={item.link}>官方資訊</ExternalLink></>}</li>)}
    </ul>
   </section>}
   {day===8&&data.sendaiLimited&&<TimelineDetail id={`${dayId}-sendai-limited`} title="仙台限定・伴手禮" summary="車站限定・2026新品・宮城限定">
    <ul style={{paddingInlineStart:'1.2rem'}}>{data.sendaiLimited.items.map(item=><li key={item.name} style={{marginBottom:'0.8rem'}}><strong>{item.name}｜{item.label}</strong><br/>{item.note}<br/>{item.where}　<ExternalLink href={item.url}>官方資訊</ExternalLink></li>)}</ul>
    <p>{data.sendaiLimited.note}</p>
   </TimelineDetail>}
   {(day===8||day===9)&&data.solamachiGuide&&<TimelineDetail id={`${dayId}-solamachi-guide`} title="晴空塔 Solamachi 逛街地圖" summary="BT21 快閃・寶可夢・史努比・日雜・UNIQLO">
    <p><strong>建議動線</strong> · {data.solamachiGuide.route}</p>
    <div aria-label="東京 Solamachi 樓層簡圖" style={{display:'grid',gridTemplateColumns:'minmax(2.2rem,.32fr) minmax(0,1fr) minmax(0,1.25fr)',gap:'3px',fontSize:'0.88rem',lineHeight:1.55}}>
     <strong aria-hidden="true">樓層</strong><strong>西側・塔區</strong><strong>東側・押上站</strong>
     {data.solamachiGuide.rows.map(row=><React.Fragment key={row.floor}><strong style={{background:'#e4e9df',padding:'0.45rem 0.25rem',textAlign:'center',alignContent:'center'}}>{row.floor}</strong><div style={{background:row.west.includes('★')?'#eee1cd':'#ede9df',padding:'0.45rem',overflowWrap:'anywhere'}}>{row.west}</div><div style={{background:row.east.includes('★')?'#eee1cd':'#ede9df',padding:'0.45rem',overflowWrap:'anywhere'}}>{row.east}</div></React.Fragment>)}
    </div>
    <p style={{fontSize:'0.87rem',marginTop:'0.65rem'}}>★ 優先逛｜示意圖不按比例，番地是館內區號。一般商場 10:00–21:00、餐廳 11:00–23:00，個店與元旦例外請看公告。</p>
    <p><strong>3COINS：</strong>{data.solamachiGuide.threeCoins} <ExternalLink href={data.solamachiGuide.threeCoinsLink}>淺草 ROX 門市</ExternalLink></p>
    <p><ExternalLink href={data.solamachiGuide.popup}>BT21／期間限定活動</ExternalLink>　<ExternalLink href={data.solamachiGuide.pokemon}>寶可夢</ExternalLink>　<ExternalLink href={data.solamachiGuide.snoopy}>史努比</ExternalLink></p>
    <p><ExternalLink href={data.solamachiGuide.official}>官方完整樓層地圖（中文 PDF）</ExternalLink>　<ExternalLink href={data.solamachiGuide.holiday}>年末年始營業異動</ExternalLink>　<ExternalLink href={data.solamachiGuide.hotel}>飯店位置</ExternalLink></p>
   </TimelineDetail>}
   {dailyCulture&&<TimelineDetail id={`${dayId}-local-culture`} className="culture-detail" title="今日地方小知識" summary={dailyCulture.summary}>
    <div className="local-culture-layout">
     {dailyCulture.photo&&<TripPhoto ownerId={dailyCulture.photo}/>}
     <ul className="local-culture-points">{dailyCulture.items.map(item=><li key={item.title}><strong>{item.title}</strong><span>{item.text}</span></li>)}</ul>
    </div>
    <div className="local-culture-sources">{dailyCulture.sources.map(([label,url])=><ExternalLink key={url} href={url}>{label}</ExternalLink>)}</div>
   </TimelineDetail>}
   {day===1&&<TimelineDetail title="八甲田山・下次旅行" summary="本次不安排，保留原研究" className="attraction-detail"><TripPhoto ownerId="A004"/><p>八甲田樹冰與纜車；本次改為市區慢遊。</p><ul>{hakkodaLinks.map(([label,url])=><li key={url}><ExternalLink href={url}>{label}</ExternalLink></li>)}</ul></TimelineDetail>}
   {planRows.some(row=>row[6]?.plan==='A')&&<details className="appendix hakkoda-check">
    <summary>今日適合上八甲田山嗎？</summary>
    <p>早餐時先查山區氣象、纜車運行和道路。就算纜車正常，遇封路、路面積雪結冰或風雪不適合自駕，優先走 Plan B。</p>
    <ul>{hakkodaLinks.map(([label,url])=><li key={url}><ExternalLink href={url}>{label}</ExternalLink></li>)}</ul>
    <p>道路攝影機看國道 103 號萱野茶屋、城ヶ倉 2，以及國道 394 號城ヶ倉。ABA 是市區遠景，道路影像是沿線畫面。</p>
    <details><summary>官方山頂能見度怎麼看？</summary>
     <dl className="visibility-guide">
      <div><dt>◎</dt><dd>可遠望岩木山、津輕半島及下北半島</dd></div>
      <div><dt>○</dt><dd>可看見青森市區</dd></div>
      <div><dt>△</dt><dd>能見度約 100–400 公尺</dd></div>
      <div><dt>×</dt><dd>濃霧、視線不佳</dd></div>
     </dl>
    </details>
   </details>}

   {day<=8&&day!==4&&<p className="resort-day-link"><button onClick={()=>navigate('driving')}>🚗 今日自駕路線及冬季封路 →</button></p>}
   <h2>行程時間軸</h2>
   {day===7&&<p className="resort-day-link">時間為建議安排，日本當地時間。午餐與館方晚餐時段依當天供應及通知調整。</p>}
   {day>=8&&<p className="resort-day-link">時間為日本當地時間。建議時段、候選店家及公開班表供規劃使用。</p>}
   {day===4&&<p className="resort-day-link"><ExternalLink href="https://hoshinoresorts.com/zh_tw/hotels/oirasekeiryu/activities/">奧入瀨溪流酒店官方活動總覽</ExternalLink></p>}
   {winterNote&&<p className="daily-winter-note"><strong>冬季天候備案</strong> · {winterNote}</p>}
   {day===8?<><h3>全員共同行程</h3>{renderTimeline(visibleEvents.filter(r=>!r[6]?.guests?.length))}
    <RouteSwitch choices={[[ 'tokyo','YH、Melissa｜東京'],['nagoya','CM、YJ｜名古屋']]} value={traveler==='P003'||traveler==='P004'?'nagoya':traveler==='P001'||traveler==='P002'?'tokyo':dayNineRoute} onChoose={setDayNineRoute} label="分組交通" controls="day-nine-route"/>
    <section id="day-nine-route">{renderTimeline(visibleEvents.filter(r=>r[6]?.guests?.some(g=>(traveler==='P003'||traveler==='P004'||(traveler==='all'&&dayNineRoute==='nagoya')?['P003','P004']:['P001','P002']).includes(g))))}</section></>:splitDay?<>
    {traveler==='all'&&<RouteSwitch choices={dayOneRoutes} value={activeRoute} onChoose={chooseRoute} label="選擇 Day 1 路線" controls="day-one-route"/>}
    <section key={activeRoute} className="timeline-lane" id="day-one-route" aria-label={dayOneRoutes.find(([key])=>key===activeRoute)[1]}>
     {renderTimeline(visibleRoute)}
    </section>
   </>:planRows.length>0?<>
    {dayTwoPlans.length>1&&<RouteSwitch choices={dayTwoPlans} value={plan} onChoose={choosePlan} label="選擇 Day 2 方案" controls="day-two-plan"/>}
    <ul className="morning-groups" aria-label="Day 2 出發分組">
     {stays(days[0].date).filter(r=>r[21]?.length).map(r=><li key={stayAnchor(r)}><strong>{r[3]||r[4]||r[6]}</strong><span>{r[21].join('、')}</span></li>)}
    </ul>
    <section key={plan} className="timeline-lane hakkoda-plans" id="day-two-plan" aria-label={`Plan ${plan}`}>
     {plan==='A'?<p className="plan-note">巴士尚待預約，寄放行李及自駕抵達時間也需確認。<ExternalLink href="https://www.jrbustohoku.co.jp/route/11/287/">JR 巴士班表與預約</ExternalLink>。延誤時優先略過下午茶與購物。</p>
      :<p className="plan-note">Dormy Inn 組寄放行李後步行散策，界 津輕組直接開車進市區。會合後依時間選擇景點。</p>}
     {renderTimeline(visiblePlan)}
    </section>
   </>:visibleEvents.length?renderTimeline(visibleEvents):<p>{empty}</p>}
   {visitorGuides.map(row=><TimelineDetail key={row[6].id} id={`${dayId}-guide-${row[6].id}`} title={<>{row[3]}<TimelineStatus status={row[5]}/></>}>
    {row[6].publicNote&&<p>{row[6].publicNote}</p>}
    {renderEventExtras(row)}
   </TimelineDetail>)}
   <FoodGuide foods={unplacedMeals} id={`${dayId}-food-options`} title="其他餐食候選"/>
 </>}
 {tab==='driving'&&<DrivingGuide initialDate={d.date} rest={data?.routeRestStops} itinerary={rows(1)} empty={empty}/>}
 {tab==='hotels'&&<>
  <div className="hotel-travelers"><TravelerPicker roster={roster} traveler={traveler} chooseTraveler={chooseTraveler}/></div>
  <StayGuide stays={rows(3)} travelers={[]} empty={empty} guest={roster.get(traveler)??''} chooseGuest={()=>chooseTraveler('all')}/>
 </>}
 {tab==='info'&&<section className="travel-info">
   <h1>旅遊資訊</h1>
   <div className="travel-info-switch" role="group" aria-label="旅遊資訊分類">
    {[['prep','行前準備'],['shared','旅伴共同確認'],['tax','日本購物與退稅'],['uniqlo','沿途 UNIQLO']].map(([key,label])=><button
     key={key} type="button" aria-pressed={travelInfo===key} aria-controls="travel-info-panel" onClick={()=>{setTravelInfo(key);window.history.replaceState(null,'',window.location.pathname+window.location.search+(key==='uniqlo'?'#more-uniqlo':'#more'));}}
    >{label}</button>)}
   </div>
   <div id="travel-info-panel">
    {travelInfo==='uniqlo'&&<UniqloGuide guide={data?.uniqloGuide}/> }
    {travelInfo==='prep'&&<PrepChecklist items={rows(7)} empty={empty}/>}
    {travelInfo==='shared'&&<SharedPrep items={rows(7)} empty={empty}/>}
    {travelInfo==='tax'&&<section className="appendix tax-guide"><h2>日本購物與退稅指南</h2><p>2026 年 11 月 1 日起改採離境確認後退款制度。</p><ol><li>購物時出示護照，依合資格免稅店流程支付含稅價格。</li><li>離境時準備護照及所有免稅商品，於成田出境大廳使用 Visit Japan Web 或退稅機台完成海關確認。</li><li>按海關指示出示商品，務必在航空公司托運行李之前完成。</li><li>完成確認後再報到、托運及安檢；退稅款依商家或服務商方式返還。</li></ol><p><ExternalLink href="https://www.narita-airport.jp/en/service/exchange/taxrefund/">成田機場官方退稅流程</ExternalLink></p></section>}
   </div>
   <button className="more-transport" type="button" onClick={()=>navigate('transport')}>查看交通指南</button>
 </section>}
 {tab==='transport'&&<TransportGuide rows={rows(2)} options={rows(10)} links={travelLinks} empty={empty} back={()=>navigate('info')}/>}
 </main>
 </div></TimelineDetailMemory></TripPhotoProvider>;
}

