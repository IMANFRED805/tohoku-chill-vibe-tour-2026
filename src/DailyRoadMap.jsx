import React from 'react';
import ExternalLink from './ExternalLink.jsx';

const C={local:'#5d8668',express:'#3c77a6',free:'#41969a',toll:'#bb802f',closed:'#bf625d',muted:'#89968d'};
const rows={
 '2026-12-24':{title:'青森空港・青森市・大鰐',total:'約70 km／80 分（兩段合計）',legs:[
 ['青森空港 → 青森市','18 km／31 分','縣道27號等；青森空港有料道路若經收費站，普通車 ¥220（另付）。'],
 ['青森市 → 界 津軽','52 km／49 分','E4 東北自動車道，大鰐弘前 IC 出口；國道7號為一般道備案。E4 收費。']
 ],note:'首段是否經機場收費站及上高速的入口，實際依租車出發地和導航。第二段只屬前往界津軽的旅伴。'},
 '2026-12-25':{title:'大鰐 → 青森市 → 三澤',total:'約114 km／114 分（兩段合計）',legs:[
 ['界 津軽 → 青森市','51 km／48 分','大鰐弘前 IC → E4 → 青森JCT → E4A 青森道 → 青森中央 IC。NEXCO 收費。'],
 ['青森市 → 青森屋','64 km／66 分','縣道47／44 → みちのく有料道路（21.5 km／ETC ¥770、普通車 ¥860）→ 上北道／六戸三沢 IC → 青森屋。上北道為免費快速道路；與青森道相連的部分另行確認。']
 ],note:'本日不再上八甲田。國道4號沿海為免費備案；道の駅しちのへ 若走快速道路需下交流道。'},
 '2026-12-26':{title:'青森屋・八戶海岸往返',total:'約74 km／95 分（不含停留）',legs:[
 ['青森屋 → 蕪嶋神社','30 km／37 分','候選導航經 E4A 第二みちのく有料道路 → 下田百石 IC → 一般道；普通車 ¥220，另付。'],
 ['蕪嶋神社 → 種差海岸','7 km／12 分','縣道1號沿海；一般道。'],
 ['種差海岸 → 青森屋','37 km／46 分','國道45號及快速道路候選；若走百石道路為 NEXCO 收費，第二みちのく另付。亦可走一般道。']
 ],note:'回程視午餐地點與路況微調；如果選八食センター，才把它列為停靠。海岸風雪大時縮短行程。'},
 '2026-12-27':{title:'三澤 → 十和田市 → 奧入瀨',total:'約39 km／50 分（兩段合計）',legs:[
 ['青森屋 → 十和田市現代美術館','16 km／22 分','縣道10號（三沢十和田線）等一般道路。'],
 ['十和田市現代美術館 → 奧入瀨溪流飯店','23 km／28 分','國道102號 → 焼山。一般道路。']
 ],note:'本日一般道路方案不需要上高速公路；道の駅 奥入瀬ろまんパーク 順國道102號，可停靠購買蘋果點心。'}
};
function P({d,t='local',dash=false}){return <path d={d} stroke={C[t]} strokeWidth={t==='express'?5:4} strokeDasharray={dash?'6 5':undefined} fill="none" strokeLinecap="round" strokeLinejoin="round"/>}
function N({x,y,label,tx,ty,anchor='start',star=false}){return <g><circle cx={x} cy={y} r={star?5:4.5} fill={star?'#c89443':'#fff'} stroke={star?'#946c30':'#476554'} strokeWidth="1.5"/><text x={tx??x+8} y={ty??y-8} textAnchor={anchor} fill={star?'#8c642d':'#31483c'} fontSize="12" fontWeight="600">{label}</text></g>}
function T({x,y,children,t='local',anchor='start'}){return <text x={x} y={y} textAnchor={anchor} fontSize="10.5" fontWeight="600" fill={C[t]}>{children}</text>}
function Compass(){return <g><text x="315" y="21" fontSize="11" fill="#50685b" textAnchor="middle">N</text><path d="M315 43V26m-5 6 5-6 5 6" fill="none" stroke="#50685b" strokeWidth="1.5"/></g>}
function Draw({date}){
 return <svg viewBox="0 0 340 240" role="img" aria-label={rows[date].title+'：當日道路種類與地點相對位置示意'}>
 <rect width="340" height="240" rx="9" fill="#eef1e9"/><Compass/>
 {date==='2026-12-24'&&<>
 <P d="M172 115 Q173 73 222 47"/><P d="M172 115 L159 100" t="toll" dash/><P d="M222 47 L95 78"/><P d="M95 78 Q60 140 70 185" t="express"/><P d="M70 185 L86 212"/>
 <N x={222} y={47} label="青森市" tx={222} ty={31} anchor="middle"/><N x={172} y={115} label="青森空港" tx={181} ty={121}/><N x={95} y={78} label="上高速（入口依導航）" tx={17} ty={64}/><N x={70} y={185} label="大鰐弘前 IC" tx={80} ty={183}/><N x={86} y={212} label="界 津軽" tx={96} ty={218}/>
 <T x={19} y={130} t="express">E4 東北道</T><T x={184} y={91} t="toll">空港有料道（若經）</T><T x={227} y={74}>縣道27等</T>
 </>}
 {date==='2026-12-25'&&<>
 <P d="M60 208 L53 183"/><P d="M53 183 Q35 123 65 72 L109 56" t="express"/><P d="M109 56 L136 42"/><P d="M136 42 L170 72"/><P d="M170 72 Q199 97 232 115" t="toll"/><P d="M232 115 Q244 147 270 156" t="free"/><P d="M270 156 L298 182"/><P d="M232 115 L214 143" t="muted" dash/>
 <N x={60} y={208} label="界 津軽" tx={72} ty={215}/><N x={53} y={183} label="大鰐弘前 IC" tx={64} ty={176}/><N x={136} y={42} label="青森市" tx={136} ty={27} anchor="middle"/><N x={109} y={56} label="青森中央 IC" tx={14} ty={47}/><N x={232} y={115} label="七戸方向" tx={242} ty={109}/><N x={270} y={156} label="六戸三沢 IC" tx={326} ty={140} anchor="end"/><N x={298} y={182} label="青森屋" tx={298} ty={202} anchor="middle"/>
 <N x={214} y={143} label="★ しちのへ（下交流道）" tx={187} ty={165} anchor="middle" star/>
 <T x={76} y={112} t="express">E4 東北道</T><T x={74} y={79} t="express">E4A 青森道</T><T x={180} y={78} t="toll">みちのく有料</T><T x={226} y={188} t="free">上北道（免費）</T>
 </>}
 {date==='2026-12-26'&&<>
 <path d="M308 60 Q288 98 300 132 Q310 170 324 219" stroke="#b4d3df" strokeWidth="10" fill="none" strokeLinecap="round"/>
 <P d="M105 35 L106 69"/><P d="M106 69 L119 115" t="toll"/><P d="M119 115 Q160 127 238 153"/><P d="M238 153 Q263 172 274 205"/><P d="M274 205 Q190 211 153 168" t="muted" dash/><P d="M153 168 L119 115" t="express" dash/>
 <N x={105} y={35} label="青森屋" tx={105} ty={21} anchor="middle"/><N x={119} y={115} label="下田百石 IC" tx={16} ty={131}/><N x={238} y={153} label="蕪嶋神社" tx={250} ty={145}/><N x={274} y={205} label="種差海岸" tx={269} ty={226} anchor="middle"/>
 <T x={125} y={82} t="toll">E4A 第二みちのく</T><T x={130} y={98} t="toll">地方收費 ¥220</T><T x={176} y={123}>一般道路</T><T x={229} y={185}>縣道1</T><T x={28} y={167} t="express">百石（若走）</T><T x={23} y={220} t="muted">回程 R45／快速道候選</T>
 <text x="313" y="118" fontSize="10" fill="#5c8c9e" transform="rotate(90 313 118)">太平洋</text>
 </>}
 {date==='2026-12-27'&&<>
 <P d="M280 45 Q229 76 200 105 L161 160 75 191 36 205"/>
 <N x={280} y={45} label="青森屋" tx={280} ty={29} anchor="middle"/><N x={200} y={105} label="十和田市現代美術館" tx={184} ty={98} anchor="end"/><N x={161} y={160} label="★ 奥入瀬ろまんパーク" tx={173} ty={150} star/><N x={36} y={205} label="奧入瀨溪流飯店" tx={45} ty={224}/>
 <T x={263} y={90}>縣道10</T><T x={104} y={192}>R102</T><T x={20} y={42}>一般道路・不必上高速</T>
 </>}
 </svg>
}
export default function DailyRoadMap({date}){const info=rows[date];if(!info)return null;return <section className="drive-daily-map"><div className="drive-daily-map-head"><h3>今日路線｜{info.title}</h3><p>{info.total}</p></div><figure><Draw date={date}/><figcaption>方向與道路類型示意，非等比例。普通路況導航估算，不含停留、雪地延誤；候選道路依出發當天確認。</figcaption></figure>
 <div className="drive-day-legs">{info.legs.map(([title,estimate,note])=><article key={title}><div><strong>{title}</strong><span>{estimate}</span></div><p>{note}</p></article>)}</div>
 <p className="drive-quiet">{info.note}</p>
 <details className="drive-fee-detail"><summary>收費道路・Pass 差異</summary><p>藍色：NEXCO 收費高速；青藍色：免費自動車專用道路；橘色：地方有料道路，需另付。ETC 可否使用與 Pass 適用範圍是不同問題。E4A 並非全線同一費率。</p><div className="drive-links"><ExternalLink href="https://www.driveplaza.com/dp/">NEXCO 料金查詢</ExternalLink><ExternalLink href="https://www.aodoko.or.jp/tollroad/michinoku/">みちのく有料道路</ExternalLink><ExternalLink href="https://www.aodoko.or.jp/tollroad/daini/">第二みちのく</ExternalLink><ExternalLink href="https://www.aodoko.or.jp/tollroad/kuukou/">青森空港有料道路</ExternalLink><ExternalLink href="https://www.driveplaza.com/etc/drawari/tohoku_expass/shoplist_jp.html">TEP 取扱門市・期間</ExternalLink></div></details>
 </section>}
