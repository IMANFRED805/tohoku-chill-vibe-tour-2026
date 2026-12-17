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
 const categories=Object.entries(Object.groupBy(personal,row=>row[1]||'其他'));
 const count=rows=>rows.filter(row=>checked.has(row[4])).length;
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
  {!personal.length?<p>{empty}</p>:<>
   <h3>我的勾選清單</h3>
   <p className="dinner-note" aria-live="polite">{count(personal)}／{personal.length} 已完成 · {storageFailed?'這個瀏覽器目前無法儲存勾選。':'勾選進度保存在這台裝置的瀏覽器。'}</p>
   {categories.map(([category,entries])=><section className="prep-category" key={category}>
    <h3 className="prep-category-title"><strong>{category==='自駕'?'駕駛人文件':category==='衣物'?'冬季穿著':category==='通訊'?'通訊與電子用品':category}</strong><span>{count(entries)}／{entries.length} 已完成</span></h3>
    <ul className="prep-items">{entries.map(([title,,,,id,note])=><li key={id}><label>
     <input type="checkbox" checked={checked.has(id)} onChange={event=>change(id,event.target.checked)}/>
     <span>{title}{note&&<small>{note}</small>}</span>
    </label></li>)}</ul>
   </section>)}
  </>}
 </section>;
}

export function SharedPrep({items,empty}){
 const shared=items.filter(row=>row[3]!=='個人勾選'||!row[4]);
 const [checked,setChecked]=useState(()=>{try{return JSON.parse(localStorage.getItem('tohoku-shared-prep')||'{}')}catch{return {}}});
 function update(id,value){const next={...checked,[id]:value};setChecked(next);try{localStorage.setItem('tohoku-shared-prep',JSON.stringify(next))}catch{}}
 return <section className="appendix prep-shared" aria-labelledby="shared-prep-title">
 <h2 id="shared-prep-title">旅伴共同確認</h2><p>{shared.filter(r=>checked[r[4]||r[0]]).length}／{shared.length} 已完成 · 本機瀏覽器保存，尚未跨裝置同步。</p>
 {shared.length?<ul className="prep-items">{shared.map(([title,,,,id,note])=><li key={id||title}><label><input type="checkbox" checked={Boolean(checked[id||title])} onChange={e=>update(id||title,e.target.checked)}/><span>{title}{note&&<small>{note}</small>}</span></label></li>)}</ul>:<p>{empty}</p>}
 </section>;
}
