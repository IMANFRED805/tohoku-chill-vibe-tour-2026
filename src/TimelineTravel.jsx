import ExternalLink from './ExternalLink.jsx';
import React from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import {StayInfo} from './StayGuide.jsx';

export function TimelineStay({stay,eventId}){
 const name=stay[3]||stay[4]||stay[6];
 const timing=[stay[9]&&`入住 ${stay[9]}`,stay[10]&&`退房 ${stay[10]}`].filter(Boolean).join(' · ');
 return <TimelineDetail stateKey={`hotel-${eventId}`} title={name} summary={timing}><StayInfo row={stay} showPhoto/></TimelineDetail>;
}

export function TimelineTransport({eventId,transport,options,transfer,formatDuration}){
 if(!transport&&!options.length)return null;
 if(eventId==='I005')return null;
 const [,type,origin,destination,service,,,,,info]=transport??[];
 if(!options.length&&!info?.note&&!info?.url&&!info?.links?.length)return null;
 if(type==='航空'&&!options.length&&(!info?.note||info.note.length<25)&&!info?.links?.length)return null;
 const title=transfer==='G005'?'Skyliner 候選班次':transfer==='G006'?'新青森 → 青森站交通選項':`${type||'交通'}詳情`;
 return <TimelineDetail stateKey={`transport-${eventId}`} title={title} summary={options.length?`${options.length} 項選擇`:service} className="transfer-options">
  {origin&&destination&&<p>{origin} → {destination}</p>}
  {info?.note&&<p>{info.note}</p>}
  {options.length>0&&<dl>{options.map(([,name,departure,arrival,note,url,minutes])=><div key={name}>
   <dt>{name}{departure&&<span>{departure} → {arrival}{minutes>0&&` · ${formatDuration(minutes)}`}</span>}</dt>
   <dd>{note}{url?.startsWith('https://')&&<> <ExternalLink href={url}>官方資訊</ExternalLink></>}</dd>
  </div>)}</dl>}
  {info?.links?.length>0&&<ul>{info.links.map(([title,url])=><li key={url}><ExternalLink href={url}>{title}</ExternalLink></li>)}</ul>}
  {info?.url?.startsWith('https://')&&<p><ExternalLink href={info.url}>官方交通資訊</ExternalLink></p>}
 </TimelineDetail>;
}
