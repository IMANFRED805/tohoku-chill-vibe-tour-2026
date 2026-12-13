import React from 'react';
import {Check} from 'lucide-react';

export const isCancelled=status=>['已取消','取消'].includes(status?.trim());

export default function TimelineStatus({status,reason,provisional=true}){
 const value=status?.trim();
 if(value==='選配')return <small className="status-optional">（Optional）</small>;
 if(value==='已預約')return <span className="timeline-status status-booked"><Check size={12} aria-hidden="true"/>已預約</span>;
 if(['候選','餐廳待選','待選擇'].includes(value))return <span className="timeline-status status-pending">待選擇</span>;
 if(reason||['待確認','時間待確認'].includes(value))return <span className="timeline-status status-pending">{reason||value}</span>;
 if(value==='暫定'&&provisional)return <span className="timeline-status status-provisional">暫定</span>;
 return null;
}
