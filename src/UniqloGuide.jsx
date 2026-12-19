import React from 'react';
const places=[['三澤・青森屋',245,88,257,79],['奧入瀨',145,220,65,225],['田澤湖',105,370,28,375],['湯澤',105,492,49,497],['銀山溫泉',180,590,194,595],['仙台',245,650,259,655]];
export default function UniqloGuide({guide}){
 if(!guide)return null;
 const {stores,official,locator,checked}=guide;
 return <section className="uniqlo-guide" id="more-uniqlo">
 <h2>沿途 UNIQLO｜購物選項</h2>
 <p>只給想逛的旅伴參考；不列入正式每日行程。優先選有平面停車的路面店。</p>
 <figure className="uniqlo-map">
 <svg viewBox="0 0 400 752" role="img" aria-label="從青森到東京的自駕與鐵道路線、各日 UNIQLO 門市相對位置示意圖">
 <title>東北沿途 UNIQLO 門市示意圖</title>
 <text x="24" y="22" className="uq-region">青森</text><text x="26" y="313" className="uq-region">岩手</text><text x="24" y="421" className="uq-region">秋田</text><text x="24" y="534" className="uq-region">山形</text>
 <path d="M118 48 L245 88 L215 185 L145 220 Q158 271 230 325 L105 370 L100 442 L105 492 L98 550 L180 590 L245 650" className="uq-route"/>
 <path d="M245 88 L278 140" className="uq-branch"/>
 <path d="M245 650 L245 720" className="uq-train"/>
 <path d="M372 43 L372 17 M365 26 L372 17 L379 26" className="uq-north"/><text x="372" y="56" textAnchor="middle" className="uq-region">北</text>
 {places.map(([name,x,y,tx,ty])=><g key={name}><circle cx={x} cy={y} r="4.5" fill="#527369"/><text x={tx} y={ty} className="uq-place">{name}</text></g>)}
 {stores.map(s=><a key={s.day} href={s.map} target="_blank" rel="noreferrer" aria-label={s.day+' '+s.name+' Google Maps'}><rect x={s.x-6} y={s.y-6} width="12" height="12" rx="2" fill={s.rank==='priority'?'#a43c34':'#a77952'}/><text x={s.tx} y={s.ty} className="uq-store" fill={s.rank==='priority'?'#a43c34':'#886344'}>{s.day} {s.short}</text></a>)}
 </svg>
 <figcaption><span className="uq-dot priority"/> 優先停靠　<span className="uq-dot backup"/> 備選　<span className="uq-line"/> 自駕　<span className="uq-line train"/> 新幹線<br/>北朝上、相對位置示意，非比例尺或導航圖；八戶為往返支線。點門市名稱可導航。</figcaption>
 </figure>
 <div className="uniqlo-promo"><h3>年末優惠時間</h3><ul><li>12/18–31：年末祭；12/25、12/28、12/30 留意新一期優惠。</li><li><strong>12/30–31：</strong>實體店單筆滿 ¥10,000 贈品活動，每日限量，送完為止。</li><li>1/1、1/3：留意新年優惠；部分店元旦休息。</li></ul><a href={official} target="_blank" rel="noreferrer">UNIQLO 官方活動及折扣</a></div>
 <h3>門市清單</h3><p className="uq-small">時段為一般營業或商場公告；年末特殊營業、庫存與贈品請當日再次確認。</p>
 {stores.map(s=><article className="uq-stop" key={s.day}><div className="uq-stop-top"><strong>{s.day}・{s.date}</strong><span className={'uq-tag '+s.rank}>{s.rank==='priority'?'優先':'備選'}</span></div><h4>{s.name}</h4><p>{s.parking}｜{s.hours}</p><p>{s.note}</p><a href={s.map} target="_blank" rel="noreferrer">Google Maps ↗</a></article>)}
 <p className="uq-small">資料查核：{checked}・<a href={locator} target="_blank" rel="noreferrer">UNIQLO 官方門市搜尋</a></p>
 </section>;
}
