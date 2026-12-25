/* 문서 → A4 PDF. 화면 글꼴 그대로 쪽마다 그려 담아요 (한글이 깨지지 않게 그림 방식) */
(()=>{
const W=794,H=1123,CSS=`*{box-sizing:border-box}html,body{margin:0;background:#fff}body{font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#111;word-break:keep-all;overflow-wrap:anywhere}
.pg{position:relative;width:${W}px;height:${H}px;padding:72px 76px 60px;overflow:hidden;background:#fff}.in{width:642px}.no{position:absolute;left:0;right:0;bottom:26px;text-align:center;font-size:12px;color:#555}
h1{font-size:31px;line-height:1.45;text-align:center;margin:0 0 14px;font-weight:700}h2{display:flex;align-items:center;gap:12px;font-size:22px;line-height:1.4;margin:22px 0 8px;font-weight:700}h2 i{font-style:normal;background:#1f5fa8;color:#fff;min-width:38px;height:36px;line-height:36px;text-align:center;padding:0 8px;font-size:20px}h2.m{border-bottom:2px solid #1f5fa8}h3{font-size:18px;margin:16px 0 5px}h3.who{border-top:1px solid #ccd;padding-top:10px;color:#1f3864}h3 small{font-weight:400;color:#555}
p{font-size:18.5px;line-height:1.6;margin:3px 0}.g0{font-size:20px;font-weight:700;margin-top:10px;padding-left:24px;text-indent:-24px}.g1{padding-left:26px;text-indent:-20px;margin-top:6px}.g2{padding-left:46px;text-indent:-14px}.g3{padding-left:62px;text-indent:-12px}.g-n{font-size:15.5px;padding-left:40px;color:#222}.g-r{text-align:right;font-size:13.5px}.g-s{border-top:2px solid #111;border-bottom:2px solid #111;padding:9px 6px;font-size:18px;line-height:1.55;margin:0 0 10px}
table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.45;margin:8px 0}td,th{border:1px solid #555;padding:5px 6px;text-align:center}th{background:#e9f0f8;font-weight:700}.md p,.md .li{font-size:15.5px}hr{display:none}figure{margin:12px 0}figure img{display:block;width:642px;height:auto}`;
async function pages(html,font,isMd){
 const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText=`position:fixed;left:-10000px;top:0;width:${W}px;height:${H}px;border:0`;document.body.append(f);const d=f.contentDocument;
 d.open();d.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>@font-face{font-family:"Pretendard Variable";font-weight:45 920;src:url("${font}") format("woff2-variations"),url("${font}") format("woff2")}${CSS}</style></head><body class="${isMd?'md':''}"></body></html>`);d.close();
 try{await Promise.race([Promise.all([d.fonts.load('400 18px "Pretendard Variable"','가'),d.fonts.load('700 18px "Pretendard Variable"','가')]),new Promise(r=>setTimeout(r,6000))])}catch(e){}
 const src=d.createElement('div');src.innerHTML=html;const blocks=[];
 for(const el of[...src.children]){const e=el.classList.contains('tw')?el.firstElementChild:el;if(e.tagName==='HR'){blocks.push('BR');continue}
  if(e.tagName==='P'&&e.textContent.length>700){const ps=e.textContent.match(/[^.!?。\n]+[.!?。\n]*\s*/g)||[e.textContent];let b='';for(const s of ps){if((b+s).length>500&&b){const q=e.cloneNode(false);q.textContent=b;blocks.push(q);b=''}b+=s}if(b){const q=e.cloneNode(false);q.textContent=b;blocks.push(q)}continue}
  if(isMd&&e.tagName==='H2')e.classList.add('m');blocks.push(e)}
 const out=[];let box;const add=()=>{const p=d.createElement('div');p.className='pg';box=d.createElement('div');box.className='in';p.append(box);d.body.append(p);out.push(p)},MAX=H-72-60;add();
 const over=()=>box.offsetHeight>MAX;
 const next=()=>{/* 쪽 끝에 홀로 남은 제목은 다음 쪽으로 */const carry=[];while(box.children.length>1&&/^(H2|H3)$|g0/.test(box.lastElementChild.tagName+' '+box.lastElementChild.className)||(box.lastElementChild&&/^H[23]$/.test(box.lastElementChild.tagName)&&box.children.length>1)){carry.unshift(box.lastElementChild);box.lastElementChild.remove()}add();carry.forEach(c=>box.append(c))};
 for(const b of blocks){if(b==='BR'){if(box.children.length)add();continue}
  if(b.tagName==='TABLE'){const rows=[...b.rows],hd=rows[0]&&rows[0].querySelector('th')?rows[0].cloneNode(true):null;let t=b.cloneNode(false);box.append(t);
   for(let i=0;i<rows.length;i++){t.append(rows[i]);if(over()&&(t.rows.length>1||box.children.length>1)){rows[i].remove();const only=hd&&t.rows.length===1&&i===1;let first=null;if(!t.rows.length||only){first=t.rows[0]||null;t.remove()}next();t=b.cloneNode(false);if(hd&&i>0)t.append(first||hd.cloneNode(true));t.append(rows[i]);box.append(t)}}continue}
  box.append(b);if(over()&&box.children.length>1){b.remove();next();box.append(b)}}
 if(out.length>1)out.forEach((p,i)=>{const n=d.createElement('div');n.className='no';n.textContent=`- ${i+1} -`;p.append(n)});
 return{f,out}}
const bin=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
function pdf(imgs){const parts=[],off=[];let n=0;const put=x=>{const u=typeof x==='string'?bin(x):x;parts.push(u);n+=u.length};
 const obj=(i,h,data)=>{off[i]=n;put(`${i} 0 obj\n${h}`);if(data){put('\nstream\n');put(data);put('\nendstream')}put('\nendobj\n')};
 put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');const N=imgs.length;obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${N}/Kids[${imgs.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
 imgs.forEach((m,i)=>{const a=3+i*3,c=bin('q 595.28 0 0 841.89 0 0 cm /I Do Q');obj(a,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${a+1} 0 R>>>>/Contents ${a+2} 0 R>>`);obj(a+1,`<</Type/XObject/Subtype/Image/Width ${m.w}/Height ${m.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${m.d.length}>>`,m.d);obj(a+2,`<</Length ${c.length}>>`,c)});
 const x=n,T=3+N*3;put(`xref\n0 ${T}\n0000000000 65535 f \n`);for(let i=1;i<T;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<</Size ${T}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
async function make(html,font,isMd,onPg){const{f,out}=await pages(html,font,isMd);try{const imgs=[];for(let i=0;i<out.length;i++){onPg&&onPg(i+1,out.length);const cv=await html2canvas(out[i],{scale:out.length>25?1.5:2,backgroundColor:'#fff',logging:false,width:W,height:H,windowWidth:W,windowHeight:H});const bl=await new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('그림을 만들지 못했어요')),'image/jpeg',.9));imgs.push({w:cv.width,h:cv.height,d:new Uint8Array(await bl.arrayBuffer())});cv.width=cv.height=0}return pdf(imgs)}finally{f.remove()}}
window.DocPDF={make};
})();
