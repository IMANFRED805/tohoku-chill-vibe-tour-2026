import React from 'react';
import TimelineDetail from './TimelineDetail.jsx';
import RestaurantCard from './RestaurantCard.jsx';

export const dinnerGuideId='aomori-dinner-selection';
export const isDinnerCandidate=row=>row[4]==='候選'&&row[5]==='2026-12-24'&&row[6]==='晚餐'&&row[14]==='青森晚餐提案'&&Boolean(row[16]);

export default function DinnerGuide({foods}){
 if(!foods.length)return null;
 return <TimelineDetail id={dinnerGuideId} title="青森晚餐提案" summary={`${foods.length} 家・壽司、居酒屋與日式定食`} className="dinner-guide">
  <p className="dinner-lead">今晚想吃什麼？</p>
  <p>青森的第一個夜晚，從津輕海峽的魚貨、七輪炭烤，到在地人熟悉的鄉土料理，挑一間喜歡的餐廳，為雪國之旅揭開序幕。</p>
  <p className="dinner-meta">2026/12/24（四） · 19:10 煙火後・依營業及排隊彈性用餐 · YH、Melissa</p>
  <p className="dinner-note">全為候選，尚未訂位。價位星數只表示消費等級。12/24 是否調整營業、空位和菜色供應請再確認。</p>
  <div className="dinner-compare"><table><caption>快速選擇</caption><thead><tr><th scope="col">今晚想吃</th><th scope="col">推薦餐廳</th></tr></thead><tbody>{foods.map(row=><tr key={row[15]}><td>{row[16]['快速選擇']}</td><td>{row[0]}</td></tr>)}</tbody></table></div>
  {foods.map(row=><RestaurantCard key={row[15]} row={row} id={`dinner-${row[15]}`}/>)}
 </TimelineDetail>;
}

