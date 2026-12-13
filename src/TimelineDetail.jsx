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
 return <details className={`timeline-detail ${className}`} id={id} tabIndex={id?-1:undefined}
  open={key?session.memory.get(key)===true:undefined}
  onToggle={key?event=>{if(event.target===event.currentTarget)session.memory.set(key,event.currentTarget.open);}:undefined}>
  <summary>
   <span className="timeline-detail-heading">
    <strong>{title}</strong>
    {summary&&<small>{summary}</small>}
   </span>
   <ChevronDown size={18} aria-hidden="true"/>
  </summary>
  <div className="timeline-detail-body">{children}</div>
 </details>;
}
