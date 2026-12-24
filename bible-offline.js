/* SCOC Bahri complete Bible offline store. Data is downloaded from the active public-domain translation and kept on this device. */
(function(){
'use strict';
const DB='scoc-bahri-bible',VERSION=1,STORE='verses',META='meta';
let opening;
function open(){
 if(opening)return opening;
 opening=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('التخزين المحلي غير مدعوم'));return}
  const req=indexedDB.open(DB,VERSION);
  req.onupgradeneeded=()=>{
   const db=req.result;
   if(!db.objectStoreNames.contains(STORE)){
    const s=db.createObjectStore(STORE,{keyPath:'id'});
    s.createIndex('chapterKey','chapterKey',{unique:false});
    s.createIndex('translationId','translationId',{unique:false});
   }
   if(!db.objectStoreNames.contains(META))db.createObjectStore(META,{keyPath:'key'});
  };
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error||new Error('تعذر فتح تخزين الكتاب المقدس'));
 });
 return opening;
}
function done(db,store,mode,work){
 return new Promise((resolve,reject)=>{
  const t=db.transaction(store,mode),s=t.objectStore(store);let result;
  try{result=work(s)}catch(e){reject(e);return}
  t.oncomplete=()=>resolve(result);
  t.onerror=()=>reject(t.error||new Error('فشلت عملية التخزين'));
  t.onabort=()=>reject(t.error||new Error('ألغيت عملية التخزين'));
 });
}
async function saveMeta(books,translations){
 const db=await open(),value={key:'catalog',books,translations,savedAt:Date.now()};
 await done(db,META,'readwrite',s=>s.put(value));
}
async function getMeta(){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction(META,'readonly'),r=t.objectStore(META).get('catalog');
  r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);
 });
}
async function saveRows(translationId,rows){
 if(!rows||!rows.length)return 0;
 const db=await open(),batch=rows.map(v=>({
  id:[translationId,v.book_id,v.chapter_number,v.verse_number].join(':'),
  translationId,book_id:v.book_id,chapter_number:v.chapter_number,verse_number:v.verse_number,
  verse_text:v.verse_text,chapterKey:[translationId,v.book_id,v.chapter_number].join(':')
 }));
 await done(db,STORE,'readwrite',s=>{batch.forEach(v=>s.put(v))});
 return batch.length;
}
async function getChapter(translationId,bookId,chapterNumber){
 const db=await open(),key=[translationId,bookId,chapterNumber].join(':');
 return new Promise((resolve,reject)=>{
  const t=db.transaction(STORE,'readonly'),r=t.objectStore(STORE).index('chapterKey').getAll(key);
  r.onsuccess=()=>resolve((r.result||[]).sort((a,b)=>a.verse_number-b.verse_number));
  r.onerror=()=>reject(r.error);
 });
}
function normalize(s){
 return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06ed]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'').trim();
}
async function search(translationId,query,limit){
 const db=await open(),q=normalize(query);if(q.length<2)return [];
 return new Promise((resolve,reject)=>{
  const t=db.transaction(STORE,'readonly'),r=t.objectStore(STORE).index('translationId').getAll(translationId);
  r.onsuccess=()=>{
   const rows=(r.result||[]).filter(v=>normalize(v.verse_text).includes(q));
   rows.sort((a,b)=>a.book_id-b.book_id||a.chapter_number-b.chapter_number||a.verse_number-b.verse_number);
   resolve(rows.slice(0,Math.max(1,limit||40)));
  };
  r.onerror=()=>reject(r.error);
 });
}
async function stats(translationId){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction(STORE,'readonly'),r=t.objectStore(STORE).index('translationId').count(translationId);
  r.onsuccess=()=>resolve(r.result||0);r.onerror=()=>reject(r.error);
 });
}
async function downloadAll(client,translationId,books,translations,onProgress){
 await saveMeta(books,translations);
 let offset=0,total=0;
 while(true){
  const {data,error}=await client.from('ccs_bible_verses')
   .select('book_id,chapter_number,verse_number,verse_text')
   .eq('translation_id',translationId)
   .order('book_id').order('chapter_number').order('verse_number')
   .range(offset,offset+999);
  if(error)throw error;
  const rows=data||[];
  if(!rows.length)break;
  await saveRows(translationId,rows);total+=rows.length;
  if(typeof onProgress==='function')onProgress(total);
  if(rows.length<1000)break;
  offset+=1000;
 }
 if(!total)throw new Error('لم تصل أي آيات من الخادم');
 const db=await open();
 await done(db,META,'readwrite',s=>s.put({key:'download:'+translationId,total,savedAt:Date.now()}));
 return total;
}
window.SCOCBibleOffline={saveMeta,getMeta,saveRows,getChapter,search,stats,downloadAll};
})();