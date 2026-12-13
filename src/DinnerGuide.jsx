import React from 'react';
import {mapLink} from './StayGuide.jsx';

const photos={F010:'壽司和生魚片',F011:'季節割烹小菜',F012:'七輪海鮮與仙貝湯',F013:'鱈魚拌蛋、貝燒味噌和魷魚小菜',F014:'帆立貝定食',F015:'海鮮與牛肉鐵板燒'};
export const dinnerGuideId='aomori-dinner-selection';
export const isDinnerCandidate=row=>row[4]==='候選'&&row[5]==='2026-12-24'&&row[6]==='晚餐'&&row[14]==='青森晚餐提案'&&Boolean(row[16]);

export default function DinnerGuide({foods}){
 if(!foods.length)return null;
 return <details id={dinnerGuideId} className="meal-selection dinner-guide" tabIndex={-1}>
  <summary><strong>青森晚餐提案 <span>｜Dinner Selection</span></strong><small>{foods.length} 家餐廳・比較料理與價位</small></summary>
  <p className="dinner-lead">今晚想吃什麼？</p>
  <p>青森的第一個夜晚，從津輕海峽的魚貨、七輪炭烤，到在地人熟悉的鄉土料理，挑一間喜歡的餐廳，為雪國之旅揭開序幕。</p>
  <p className="dinner-meta">2026/12/24（四） · 建議 19:00–19:30 · YH、Melissa</p>
  <p className="dinner-note">全為候選，尚未訂位。價位星數只表示消費等級。12/24 是否調整營業、空位和菜色供應請再確認。</p>
  <div className="dinner-compare"><table><caption>快速選擇</caption><thead><tr><th scope="col">今晚想吃</th><th scope="col">推薦餐廳</th></tr></thead><tbody>{foods.map(row=><tr key={row[15]}><td>{row[16]['快速選擇']}</td><td><a href={`#dinner-${row[15]}`}>{row[0]}</a></td></tr>)}</tbody></table></div>
  <p className="dinner-note">照片為 AI 料理示意。</p>
  {foods.map(row=>{
   const [name,ja,area,type,,,,dishes,description,hours,holiday,map,official,address,,id,meta]=row;
   const stars=Number(meta['價位星級']);
   const score=meta['Tabelog評價'];
   const tabelog=meta['食べログ連結'];
   return <article className="dinner-card" key={id} id={`dinner-${id}`} tabIndex={-1}>
    {photos[id]&&<img className="dinner-photo" src={`/dinner/${id}.webp`} alt={`料理示意：${photos[id]}`} loading="lazy" width={500} height={420}/>}
    <div>
     <h4>{name}</h4>
     <p className="dinner-type">{type}</p>
     <p className="dinner-highlight">{meta['亮點']}</p>
     <p>{description}</p>
     <p className="dinner-meta">{meta['特色標籤']}</p>
     <dl className="dinner-ratings">
      <div><dt>食べログ</dt><dd>{score}</dd></div>
      <div><dt>價位</dt><dd>{Number.isInteger(stars)&&stars>0&&stars<=5&&<span aria-label={`價位等級 ${stars} / 5`}>{'★'.repeat(stars)+'☆'.repeat(5-stars)} </span>}{meta['價格區間']}／人</dd></div>
     </dl>
     <p><strong>推薦料理</strong> · {dishes}</p>
     <p className="dinner-smoking"><strong>吸菸資訊</strong> · {meta['吸菸資訊']}</p>
     <details className="dinner-details"><summary>營業與訂位資訊</summary><p>{hours}。{holiday}</p><p>{meta['訂位方式']}</p><p>{address}</p></details>
     <div className="dinner-links">
      <a href={mapLink(map,`${ja||name} ${address||area}`)}>Google Maps</a>
      {tabelog?.startsWith('https://')&&<a href={tabelog}>{official===tabelog?'食べログ（店家更新）':'食べログ'}</a>}
      {official?.startsWith('https://')&&official!==tabelog&&<a href={official}>官方網站</a>}
     </div>
    </div>
   </article>;
  })}
 </details>;
}
