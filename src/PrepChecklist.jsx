import React,{useState} from 'react';

const storageKey='tohoku-2026-prep-checked';

export default function PrepChecklist({items,empty}){
 const [checked,setChecked]=useState(()=>{
  try{
   const saved=JSON.parse(window.localStorage.getItem(storageKey));
   return new Set(Array.isArray(saved)?saved:[]);
  }catch{return new Set();}
 });
 const [storageFailed,setStorageFailed]=useState(false);
 const personal=items.filter(row=>row[3]==='個人勾選'&&row[4]);
 const shared=items.filter(row=>row[3]!=='個人勾選'||!row[4]);
 function change(id,complete){
  const next=new Set(checked);
  if(complete)next.add(id);
  else next.delete(id);
  setChecked(next);
  try{window.localStorage.setItem(storageKey,JSON.stringify([...next]));setStorageFailed(false);}
  catch{setStorageFailed(true);}
 }
 return <section className="appendix prep-checklist" aria-labelledby="prep-title">
  <h2 id="prep-title">行前準備</h2>
  {!items.length?<p>{empty}</p>:<>
   <h3>我的勾選清單</h3>
   <p className="dinner-note" aria-live="polite">{personal.filter(row=>checked.has(row[4])).length}／{personal.length} 已完成 · {storageFailed?'這個瀏覽器目前無法儲存勾選。':'只儲存在此瀏覽器，各自的手機各自記錄。'}</p>
   <ul className="prep-items">{personal.map(([title,category,,,id])=><li key={id}><label>
    <input type="checkbox" checked={checked.has(id)} onChange={event=>change(id,event.target.checked)}/>
    <span>{title}{category==='自駕'&&<small>（有開車的人）</small>}</span>
   </label></li>)}</ul>
   {shared.length>0&&<details className="appendix"><summary>共用參考 · {shared.length} 項</summary><ul>{shared.map(([title,,,,id])=><li key={id||title}>{title}</li>)}</ul></details>}
  </>}
 </section>;
}
