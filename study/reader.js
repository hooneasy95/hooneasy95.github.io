// 책 보관(기기 안 IndexedDB)과 PDF 보기. 파일은 기기 밖으로 나가지 않는다.
const Books=(()=>{const CH=4*1024*1024;let dbp=null;
const db=()=>dbp||=new Promise((ok,no)=>{const r=indexedDB.open('princess-books',2);r.onupgradeneeded=()=>{for(const n of['chunks','ink'])if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n)};r.onblocked=()=>no(new Error('앱이 다른 창에서도 열려 있어요. 다른 창을 닫고 다시 해 주세요'));r.onsuccess=()=>{r.result.onclose=()=>dbp=null;r.result.onversionchange=()=>{r.result.close();dbp=null};ok(r.result)};r.onerror=()=>{dbp=null;no(r.error)}});
const tx=async(mode,f,n='chunks')=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction(n,mode),r=f(t.objectStore(n));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error||new Error('저장 실패'))})};
const all=id=>IDBKeyRange.bound([id,0],[id,1e9]),wipe=id=>tx('readwrite',s=>s.delete(all(id)));
const remove=async id=>{await wipe(id);await tx('readwrite',s=>s.delete(all(id)),'ink')};
// 필기: 쪽마다 [{t:종류,c:색,w:굵기,p:[x,y,...]}], 좌표는 쪽 너비를 1로 본 비율
const ink={get:(id,p)=>tx('readonly',s=>s.get([id,p]),'ink').then(x=>x||[]),set:(id,p,v)=>tx('readwrite',s=>v.length?s.put(v,[id,p]):s.delete([id,p]),'ink'),async dump(id){const k=await tx('readonly',s=>s.getAllKeys(all(id)),'ink'),v=await tx('readonly',s=>s.getAll(all(id)),'ink');return Object.fromEntries(k.map((x,i)=>[x[1],v[i]]))}};
async function add(id,file,progress){try{await navigator.storage?.persist?.()}catch{}const e=await navigator.storage?.estimate?.().catch(()=>null);if(e?.quota&&e.quota-e.usage<file.size*1.05)throw new Error('이 기기에 저장 공간이 부족해요');
 const head=new Uint8Array(await file.slice(0,1024).arrayBuffer());if(!new TextDecoder('latin1').decode(head).includes('%PDF'))throw new Error('PDF 파일이 아니에요');
 try{for(let i=0;i*CH<file.size;i++){const b=await file.slice(i*CH,(i+1)*CH).arrayBuffer();await tx('readwrite',s=>s.put(b,[id,i]));progress(Math.min(1,(i+1)*CH/file.size))}}catch(x){await wipe(id).catch(()=>{});throw x}}
const cache=new Map();
async function chunk(id,i){const k=id+'|'+i;if(cache.has(k)){const v=cache.get(k);cache.delete(k);cache.set(k,v);return v}const b=await tx('readonly',s=>s.get([id,i]));if(!b)throw new Error('책 파일을 찾을 수 없어요. 책을 다시 넣어 주세요');cache.set(k,b);if(cache.size>6)cache.delete(cache.keys().next().value);return b}
async function read(id,a,b){const o=new Uint8Array(b-a);for(let i=Math.floor(a/CH);i*CH<b;i++){const c=new Uint8Array(await chunk(id,i)),s=Math.max(a,i*CH),e=Math.min(b,i*CH+c.length);if(e<=s)break;o.set(c.subarray(s-i*CH,e-i*CH),s-a)}return o}
let lib=null;const load=()=>lib||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.js';ok()};s.onerror=()=>{lib=null;no(new Error('책 보기 기능을 불러오지 못했어요'))};document.head.append(s)});
async function open(id,size){await load();let fail;const bad=new Promise((_,no)=>fail=no);bad.catch(()=>{});class T extends pdfjsLib.PDFDataRangeTransport{requestDataRange(a,b){read(id,a,b).then(d=>this.onDataRange(a,d),fail)}}
 const task=pdfjsLib.getDocument({range:new T(size,null),rangeChunkSize:262144,disableAutoFetch:true,disableStream:true,isEvalSupported:false});return Promise.race([task.promise,bad])}
return{add,remove,open,ink}})();
