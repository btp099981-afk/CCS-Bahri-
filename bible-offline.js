/* SCOC Bahri complete Bible offline store. Data is downloaded from the active public-domain translation and kept on this device. */
(function(){
'use strict';
const DB='scoc-bahri-bible',VERSION=2,STORE='verses',META='meta',WORDS='words';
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
   if(!db.objectStoreNames.contains(WORDS)){const w=db.createObjectStore(WORDS,{keyPath:'id'});w.createIndex('translationId','translationId',{unique:false});}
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
async function buildWordIndex(translationId,books,onProgress){
 const db=await open();
 const rows=await new Promise((resolve,reject)=>{
  const t=db.transaction(STORE,'readonly'),r=t.objectStore(STORE).index('translationId').getAll(translationId);
  r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);
 });
 if(!rows.length)throw new Error('نزّل نص الكتاب المقدس أولاً قبل بناء المعجم المحلي.');
 const bookNames=new Map((books||[]).map(b=>[String(b.id),b.name_ar||b.name_en||String(b.id)]));
 const index=new Map();
 let processed=0;
 for(const verse of rows){
  const tokens=String(verse.verse_text||'').match(/[\p{L}\p{M}]+/gu)||[];
  const frequency=new Map();
  for(const token of tokens){
   const word=normalize(token);
   if(word.length<2)continue;
   frequency.set(word,(frequency.get(word)||0)+1);
  }
  const ref=(bookNames.get(String(verse.book_id))||String(verse.book_id))+' '+verse.chapter_number+':'+verse.verse_number;
  for(const [word,count] of frequency){
   let item=index.get(word);
   if(!item){item={id:translationId+':'+word,translationId,normalizedWord:word,displayWord:tokens.find(t=>normalize(t)===word)||word,occurrenceCount:0,sampleReferences:[]};index.set(word,item)}
   item.occurrenceCount+=count;
   if(item.sampleReferences.length<12&&!item.sampleReferences.includes(ref))item.sampleReferences.push(ref);
  }
  processed++;
  if(onProgress&&processed%1000===0)onProgress(processed,'index');
 }
 const keys=await new Promise((resolve,reject)=>{
  const t=db.transaction(WORDS,'readonly'),r=t.objectStore(WORDS).index('translationId').getAllKeys(translationId);
  r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);
 });
 if(keys.length)await done(db,WORDS,'readwrite',s=>keys.forEach(k=>s.delete(k)));
 const items=[...index.values()];
 for(let i=0;i<items.length;i+=500){
  const batch=items.slice(i,i+500);
  await done(db,WORDS,'readwrite',s=>batch.forEach(v=>s.put(v)));
  if(onProgress)onProgress(Math.min(i+batch.length,items.length),'index-words');
 }
 await done(db,META,'readwrite',s=>s.put({key:'word-index:'+translationId,count:items.length,savedAt:Date.now()}));
 return items.length;
}
async function downloadStats(translationId){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction(META,'readonly'),r=t.objectStore(META).get('download:'+translationId);
  r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);
 });
}
async function wordIndexStats(translationId){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction(META,'readonly'),r=t.objectStore(META).get('word-index:'+translationId);
  r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);
 });
}
async function lookupWord(translationId,query,limit){
 const q=normalize(query);if(q.length<2)return [];
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction(WORDS,'readonly'),r=t.objectStore(WORDS).index('translationId').getAll(translationId);
  r.onsuccess=()=>{
   const rows=(r.result||[]).filter(x=>x.normalizedWord.startsWith(q));
   rows.sort((a,b)=>b.occurrenceCount-a.occurrenceCount||a.normalizedWord.localeCompare(b.normalizedWord));
   resolve(rows.slice(0,Math.max(1,limit||35)).map(x=>({normalized_word:x.normalizedWord,display_word:x.displayWord,occurrence_count:x.occurrenceCount,sample_references:x.sampleReferences||[]})));
  };
  r.onerror=()=>reject(r.error);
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
 const wordCount=await buildWordIndex(translationId,books,onProgress);
 const db=await open();
 await done(db,META,'readwrite',s=>s.put({key:'download:'+translationId,total,wordCount,savedAt:Date.now()}));
 return total;
}

async function getBundledCatalog(){
 const response=await fetch('./bible-data/catalog.json');
 if(!response.ok)throw new Error('تعذر تحميل فهرس الكتاب المقدس المضمّن.');
 return response.json();
}
async function installBundledTranslation(translationId,code,onProgress){
 const normalized=String(code||'AVD').toUpperCase();
 const prefix=normalized==='WEB'?'web':'svd';
 const expected=normalized==='WEB'?31098:31104;
 const existing=await stats(translationId);
 if(existing>=expected)return existing;
 let total=0,batch=[];
 const flush=async()=>{if(!batch.length)return;const count=batch.length;await saveRows(translationId,batch);total+=count;batch=[];if(onProgress)onProgress(total,'bundled')};
 for(let part=1;part<=7;part++){
  const response=await fetch('./bible-data/'+prefix+'-'+String(part).padStart(2,'0')+'.json');
  if(!response.ok)throw new Error('تعذر تحميل جزء '+part+' من نسخة '+normalized+'.');
  const payload=await response.json();
  for(const book of payload.books||[]){
   for(const chapter of book.chapters||[]){
    for(const verse of chapter.verses||[]){
     batch.push({book_id:Number(book.bookId),chapter_number:Number(chapter.chapter),verse_number:Number(verse.number),verse_text:String(verse.text||'')});
     if(batch.length>=500)await flush();
    }
   }
  }
 }
 await flush();
 const count=await stats(translationId);
 if(count<expected)throw new Error('اكتمل تحميل جزء من النص فقط ('+count+' من '+expected+' آية).');
 const catalog=await getBundledCatalog();
 await buildWordIndex(translationId,catalog.books,onProgress);
 const db=await open();
 await done(db,META,'readwrite',s=>s.put({key:'download:'+translationId,total:count,source:'bundled',savedAt:Date.now()}));
 return count;
}

const parts=new Map();
function bundledPart(prefix,n){
 const url='./bible-data/'+prefix+'-'+String(n).padStart(2,'0')+'.json';
 if(!parts.has(url))parts.set(url,fetch(url).then(r=>{if(!r.ok)throw new Error(url);return r.json()}).catch(e=>{parts.delete(url);throw e}));
 return parts.get(url);
}
async function getBundledChapter(code,bookNumber,chapterNumber){
 const prefix=String(code).toUpperCase()==='WEB'?'web':'svd';
 for(let n=1;n<=7;n++){
  const book=((await bundledPart(prefix,n)).books||[]).find(b=>Number(b.bookId)===Number(bookNumber));
  if(!book)continue;
  const chapter=book.chapters.find(c=>Number(c.chapter)===Number(chapterNumber));
  if(chapter)return chapter.verses.map(v=>({verse_number:Number(v.number),verse_text:String(v.text||'')}));
 }
 return [];
}
async function searchBundled(code,query,books,limit){
 const prefix=String(code).toUpperCase()==='WEB'?'web':'svd',q=normalize(query),out=[];
 if(q.length<2)return out;
 for(let n=1;n<=7;n++){
  for(const b of (await bundledPart(prefix,n)).books||[]){
   const own=books.find(x=>Number(x.canonical_order||x.id)===Number(b.bookId));if(!own)continue;
   for(const c of b.chapters)for(const v of c.verses){
    if(normalize(v.text).includes(q)){out.push({book_id:own.id,chapter_number:Number(c.chapter),verse_number:Number(v.number),verse_text:v.text});if(out.length>=limit)return out}
   }
  }
  await new Promise(r=>setTimeout(r,0));
 }
 return out;
}
window.SCOCBibleOffline={getBundledChapter,searchBundled,getBundledCatalog,installBundledTranslation,saveMeta,getMeta,saveRows,getChapter,search,stats,downloadAll,buildWordIndex,lookupWord,wordIndexStats,downloadStats};
})();