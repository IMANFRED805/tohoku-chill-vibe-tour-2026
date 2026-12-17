import React,{createContext,useContext,useRef} from 'react';
import {ChevronDown} from 'lucide-react';

const DetailMemory=createContext(null);

export function TimelineDetailMemory({scope,children}){
 const memory=useRef(new Map());
 return <DetailMemory.Provider value={{scope,memory:memory.current}}>{children}</DetailMemory.Provider>;
}

export default function TimelineDetail({id,stateKey=id,title,summary,children,className=''}) {
 const session=useContext(DetailMemory);
 const key=stateKey&&session?`${session.scope}:${stateKey}`:null;
 const titleText=typeof title==='string'?title:'';
 const category=className.includes('restaurant-more')?'detail-child':className.includes('dinner-guide')||/餐|美食|甜點|料理|蘋果派/.test(titleText)?'detail-food':/文化|知識|景點|旅行/.test(titleText)||className.includes('attraction-detail')||className.includes('culture-detail')?'detail-culture':className.includes('transfer')||className.includes('route-stops')?'detail-transport':/購物|伴手禮|物產|採買/.test(titleText)?'detail-shop':'detail-neutral';
 return <details className={`timeline-detail ${category} ${className}`} id={id} tabIndex={id?-1:undefined}
  open={key?session.memory.get(key)===true:undefined}
  onToggle={key?event=>{if(event.target===event.currentTarget)session.memory.set(key,event.currentTarget.open);}:undefined}>
  <summary>
   <span className="timeline-detail-heading">
    <strong>{title}</strong>
    {summary&&<small>{summary}</small>}
   </span>
   <ChevronDown size={18} aria-hidden="true"/>
  </summary>
  <div className="timeline-detail-body">{children}<button type="button" className="detail-close" onClick={e=>{const details=e.currentTarget.closest("details");details.open=false;details.querySelector("summary")?.focus({preventScroll:true});details.scrollIntoView({block:"nearest"});}}>收起 ↑</button></div>
 </details>;
}

