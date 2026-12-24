import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import './index.css';
function check(worker){
 return new Promise((resolve,reject)=>{
  if(!worker){resolve({ready:false});return;}
  const channel=new MessageChannel();
  const timer=setTimeout(()=>{channel.port1.close();reject(Error('timeout'))},5000);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};
  worker.postMessage({type:'OFFLINE_STATUS'},[channel.port2]);
 });
}
function waitActive(reg){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{cleanup();reject(Error('timeout'))},150000);
  let watched;
  function cleanup(){clearTimeout(timer);reg.removeEventListener('updatefound',inspect);watched?.removeEventListener('statechange',inspect)}
  function inspect(){
   const candidate=reg.installing||reg.waiting;
   if(candidate&&candidate!==watched){watched?.removeEventListener('statechange',inspect);watched=candidate;watched.addEventListener('statechange',inspect)}
   if(watched?.state==='redundant'){cleanup();reject(Error('install failed'));return}
   if(!reg.installing&&!reg.waiting&&reg.active?.state==='activated'){cleanup();resolve(reg.active)}
  }
  reg.addEventListener('updatefound',inspect);inspect();
 });
}
function OfflinePanel(){
 const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const supported='serviceWorker' in navigator;
 useEffect(()=>{
  if(!supported)return;
  let alive=true;
  async function refresh(){try{const reg=await navigator.serviceWorker.getRegistration('/');const status=await check(reg?.active);if(alive)setReady(!!status.ready)}catch{}}
  refresh();navigator.serviceWorker.addEventListener('controllerchange',refresh);
  return()=>{alive=false;navigator.serviceWorker.removeEventListener('controllerchange',refresh)};
 },[supported]);
 async function save(){
  setBusy(true);setMessage('正在儲存行程及圖片，請保持網路連線與頁面開啟…');
  try{
   let reg=await navigator.serviceWorker.getRegistration('/');
   if(reg){await reg.update()}else{reg=await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'})}
   const worker=await waitActive(reg);
   const status=await check(worker);
   if(!status.ready)throw Error('incomplete cache');
   setReady(true);setMessage('離線資料已儲存。可開飛航模式重新開啟確認。');
  }catch{
   try{const reg=await navigator.serviceWorker.getRegistration('/');const status=await check(reg?.active);setReady(!!status.ready);setMessage(status.ready?'目前仍保有離線版；本次更新未成功。':'尚未完成，請連線後重試。')}catch{setReady(false);setMessage('尚未完成，請連線後重試。')}
  }finally{setBusy(false)}
 }
 return <aside aria-label="離線旅遊指南" style={{maxWidth:1060,margin:'0 auto',padding:'8px 18px',fontSize:'.82rem',borderBottom:'1px solid #d8d1c1',color:'#344F50'}}>
  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
   <span><strong>{ready?'✓ 離線版已儲存':'離線旅遊指南'}</strong></span>
   {supported?<button type="button" onClick={save} disabled={busy} style={{border:'1px solid #879f9c',borderRadius:6,padding:'5px 10px',color:'#344F50',fontWeight:600}}>{busy?'下載中…':ready?'更新離線版':'下載離線版'}</button>:<span>請使用 Safari 或 Chrome</span>}
  </div>
  {message&&<p role="status" style={{marginTop:4}}>{message}</p>}
  <details style={{marginTop:4}}><summary style={{cursor:'pointer'}}>iPhone 離線使用方式</summary><p>Safari 分享 → 加入主畫面 → 開啟主畫面圖示 → 按下載離線版。完成後可離線查看全程行程及站內資料；即時天氣、外部照片與地圖連結需網路。請勿清除網站資料。</p></details>
 </aside>;
}
createRoot(document.getElementById('root')).render(<><OfflinePanel/><App /></>);
