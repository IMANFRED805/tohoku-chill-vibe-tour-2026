import React from 'react';
import {CalendarDays,CarFront,ChevronLeft,ChevronRight,Ellipsis,Home,Hotel} from 'lucide-react';

const mobileTabs=[
 ['summary','首頁',Home],['daily','行程',CalendarDays],['driving','自駕',CarFront],['hotels','住宿',Hotel],['info','更多',Ellipsis],
];

export default function TripNavigation({tab,open,desktopTabs}){
 return <>
  <nav aria-label="主要導覽" className="journal-nav">{desktopTabs.map(([key,label,Icon])=><button type="button" aria-pressed={tab===key} key={key} onClick={()=>open(key)}><Icon size={17} aria-hidden="true"/>{label}</button>)}</nav>
  <nav aria-label="手機主要導覽" className="mobile-nav">
   {mobileTabs.map(([key,label,Icon])=><button type="button" key={key} aria-current={key===tab||(key==='info'&&tab==='transport')?'page':undefined} onClick={()=>open(key)}><Icon size={19} aria-hidden="true"/><span>{label}</span></button>)}
  </nav>
 </>;
}

export function TravelerPicker({roster,traveler,chooseTraveler}){
 return <select aria-label="旅客篩選" value={traveler} onChange={event=>chooseTraveler(event.target.value)}>
  <option value="all">全員</option>
  {[...roster].map(([id,name])=><option key={id} value={id}>{name}</option>)}
 </select>;
}

export function DateNavigation({days,day,selectDay,roster,traveler,chooseTraveler}){
 return <section className="trip-date-nav" aria-label="日期與旅客">
  <button type="button" aria-label="前一天" disabled={day===0} onClick={()=>selectDay(day-1)}><ChevronLeft size={21} aria-hidden="true"/></button>
  <select aria-label="選擇日期" value={day} onChange={event=>selectDay(Number(event.target.value))}>
   {days.map(({date,city},index)=><option key={date} value={index}>Day {String(index+1).padStart(2,'0')} · {date.slice(5).replace('-','/')} · {city}</option>)}
  </select>
  <button type="button" aria-label="後一天" disabled={day===days.length-1} onClick={()=>selectDay(day+1)}><ChevronRight size={21} aria-hidden="true"/></button>
  <TravelerPicker roster={roster} traveler={traveler} chooseTraveler={chooseTraveler}/>
 </section>;
}
