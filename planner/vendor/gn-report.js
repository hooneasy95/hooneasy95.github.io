/* 경남 「250205_기준보고서_서식수정_최종」 틀로 한글(HWPX) 파일 만들기.
   기준 양식의 문단을 그대로 복제하고 글만 바꿔 글꼴·크기·간격·표 선이 양식과 같아요.
   v13.15: 문서 종류마다 양식의 맞는 쪽을 써요 — 1p(한 장 보고: 슬로건·담당 표·하늘색 제목), plan(기획보고서: Ⅰ 장 상자), memo(공문 갑지: 수신·제목·1. 가. 1)·붙임·끝.) */
(()=>{
const HP='http://www.hancom.co.kr/hwpml/2011/paragraph',HH='http://www.hancom.co.kr/hwpml/2011/head';
const ROMAN='Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ Ⅵ Ⅶ Ⅷ Ⅸ Ⅹ Ⅺ Ⅻ'.split(' ');
const NAMES=['title','summary','sumblank','chapter','head','bullet','dash','dot','star','note','table','blank','right','first1p','head1p','bul1p'];
/* ---------- 글 → 보고서 줄 ---------- */
const clean=s=>s.replace(/\*\*(.+?)\*\*/g,'$1').replace(/__(.+?)__/g,'$1').replace(/`([^`]+)`/g,'$1').trim();
const MARK=[['sq',/^[□■▣]\s*/],['ci',/^[●ㅇ○◯•❍]\s+/],['num',/^\d{1,2}\.\s+(?!\d{1,2}\.)/],['ga',/^[가나다라마바사아자차카타파하]\.\s+/],['nump',/^\d{1,2}\)\s*/],['gap',/^[가나다라마바사아자차카타파하]\)\s*/],['pnum',/^\(\d{1,2}\)\s*/],['pga',/^\([가나다라마바사아자차카타파하]\)\s*/],['cir',/^[①-⑳]\s*/],['dash',/^[-–−]\s+/],['dot',/^[·ㆍ∙]\s*/]];
const markOf=s=>{for(const[k,re]of MARK){const m=s.match(re);if(m)return[k,s.slice(m[0].length)]}return null};
function toLines(src,title){
 const raw=String(src||'').replace(/\r/g,'').split('\n');const out=[];let hasTitle=false,inCh=false,stack=[],last=1,chapStart=0;
 const closeCh=()=>{/* 딸린 내용이 없는 항목은 소제목(□) 대신 본문(●)으로 */
  const seg=out.slice(chapStart),lv=seg.filter(x=>x.d!=null);if(!lv.length)return;
  const child=i=>{const n=seg[i+1];return!!n&&(n.k==='table'||(n.d!=null&&n.d>seg[i].d)||n.k==='star'||n.k==='note')};
  const roots=seg.map((x,i)=>({x,i})).filter(({x})=>x.d===0&&!x.lit);if(!roots.length)return;
  if(!roots.some(({i})=>child(i))||roots.some(({x})=>!x.h&&x.t.length>28))lv.filter(x=>!x.lit).forEach(x=>x.d++)};
 const chapter=t=>{closeCh();out.push({k:'chapter',t:clean(t)});chapStart=out.length;inCh=true;stack=[];last=1};
 const push=(ty,t)=>{let i=stack.findIndex(x=>x.ty===ty);if(i>=0)stack=stack.slice(0,i+1);else{const p=stack[stack.length-1];let d=p?p.d+1:0;if(ty==='sq'){d=0;stack=[]}if(ty==='ci')d=Math.max(1,d);stack.push({ty,d})}
  last=stack[stack.length-1].d;out.push({k:'item',d:last,t:clean(t),lit:ty==='sq',h:ty==='h3'})};
 for(let li=0;li<raw.length;li++){const ln=raw[li];let s=ln.trim();if(!s||/^(-{3,}|\*{3,}|_{3,})$/.test(s))continue;
  if(s==='==='){out.push({k:'break'});continue}
  if(s.startsWith('|')){const cells=s.replace(/^\||\|$/g,'').split('|').map(clean);if(cells.every(c=>/^:?-+:?$/.test(c)))continue;const p=out[out.length-1];if(p?.k==='table')p.rows.push(cells);else out.push({k:'table',rows:[cells]});continue}
  let m;
  if(/^>>/.test(s)){out.push({k:'right',t:clean(s.slice(2))});continue}
  if(s[0]==='>'){const p=out[out.length-1],t=clean(s.slice(1));if(!t)continue;if(p?.k==='summary')p.ls.push(t);else out.push({k:'summary',ls:[t]});continue}
  if(!hasTitle&&(m=s.match(/^#\s+(.+)/))){out.push({k:'title',t:clean(m[1])});hasTitle=true;continue}
  if(!hasTitle&&!inCh&&!/^(#|[Ⅰ-Ⅻ※*□●❖◇])/.test(s)&&!markOf(s)){out.push({k:'title',t:clean(s)});hasTitle=true;continue}
  if(m=s.match(/^#{1,2}\s+(.+)/)){chapter(m[1].replace(/^(?:[Ⅰ-Ⅻ]\s*[.．]?|(?:[IVX]{1,4}|\d{1,2})\s*[.．])\s*/,''));continue}
  if(m=s.match(/^(?:[Ⅰ-Ⅻ]\s*[.．]?|(?:I{1,3}|IV|VI{0,3}|IX|X)\.)\s*(.+)/)){chapter(m[1]);continue}
  if(m=s.match(/^#{3,}\s+(.+)/)){stack=[];const mk=markOf(m[1]);push('h3',mk?mk[1]:m[1]);continue}
  if(/^\*\*[^*]+\*\*$/.test(s)&&!inCh){out.push({k:'right',t:clean(s)});continue}
  if(/^[❖◇◆▶]/.test(s)&&!inCh){const p=out[out.length-1],t=clean(s);if(p?.k==='summary')p.ls.push(t);else out.push({k:'summary',ls:[t]});continue}
  if(s[0]==='※'){out.push({k:'note',t:clean(s.slice(1))});continue}
  if(/^\*\s+/.test(s)){out.push({k:'star',t:clean(s.slice(1))});continue}
  if(/^붙\s*임(\s|:|\d|$)/.test(s)){closeCh();chapStart=out.length+1;stack=[];out.push({k:'plain',t:clean(s)});continue}
  let mk=markOf(s);if(mk){if(mk[0]==='dash'){const in2=markOf(mk[1]);if(in2&&in2[0]!=='dash')mk=in2}const p=out[out.length-1];if(p?.k==='plain'&&/^\d/.test(s)){out.push({k:'plain',t:'       '+clean(s)});continue}push(mk[0],mk[1]);continue}
  out.push({k:'item',d:inCh?Math.max(1,last):1,t:clean(s)});
 }
 closeCh();if(!hasTitle&&title)out.unshift({k:'title',t:title});return out}
/* ---------- 문서 틀 고르기·맞추기 ---------- */
const isMemo=t=>{const h=String(t||'').split('\n').map(x=>x.replace(/[*#>\s]/g,'')).filter(Boolean).slice(0,8);return h.some(x=>/^수신자?[:：]?./.test(x))&&h.some(x=>/^제목[:：]?./.test(x))};
const modeOf=(content,kind)=>isMemo(content)?'memo':/^(1장 보고서|알림 문서)$/.test(kind||'')?'1p':'plan';
const MLV={num:0,ga:1,nump:2,gap:3,pnum:4,pga:5,cir:6,ci:2,sq:1,dash:3,dot:4};
function memoLines(src){
 const out=[];let att=false,body=false;const L=String(src||'').replace(/\r/g,'').split('\n');
 for(const ln of L){const s=clean(ln.trim().replace(/^#{1,6}\s+/,'').replace(/^>\s*/,''));let m;if(!s||/^(-{3,}|\*{3,}|_{3,}|={3,})$/.test(s))continue;
  if(!body){if(m=s.match(/^(수\s*신|\(?\s*경\s*유\s*\)?|제\s*목)\s*[:：]?\s*(.*)$/)){const k=m[1].replace(/[\s()]/g,'');out.push({k:'mh',h:k==='경유'?'(경유)':k==='수신'?'수신':'제목',t:m[2]});if(k==='제목'){body=true}continue}
   continue}/* 갑지 앞의 문서 이름 줄은 시행문에 쓰지 않아요 */
  if(s.startsWith('|')){const c=s.replace(/^\||\|$/g,'').split('|').map(clean);if(c.every(x=>/^:?-+:?$/.test(x)))continue;const p=out[out.length-1];if(p?.k==='table')p.rows.push(c);else out.push({k:'table',rows:[c]});continue}
  if(m=s.match(/^붙\s*임\s*[:：]?\s*(.*)$/)){att=true;out.push({k:'att',h:'붙임',t:m[1]});continue}
  if(/^수신자\s*[:：]?\s/.test(s)){att=false;out.push({k:'mt',t:s});continue}
  if(att&&/^\d{1,2}\.\s/.test(s)){const p=out[out.length-1];if(p?.k==='att'&&!p.t){p.t=s;continue}out.push({k:'att',h:'',t:s});continue}
  if(/^끝\s*\.?$/.test(s)){const p=out[out.length-1];if(p&&p.t!=null&&!/끝\.$/.test(p.t)){p.t=p.t.replace(/\s*$/,'')+'  끝.'}else out.push({k:'mi',d:0,m:'',t:'끝.'});continue}
  if(/^[※*]\s*/.test(s)){out.push({k:s[0]==='※'?'note':'star',t:s.replace(/^[※*]\s*/,'')});continue}
  const mk=markOf(s);if(mk){out.push({k:'mi',d:MLV[mk[0]]??0,m:s.slice(0,s.length-mk[1].length).trim(),t:mk[1]});continue}
  out.push({k:'mi',d:0,m:'',t:s})}
 return out}
/* 한 장 보고: Ⅰ 장 상자 없이 □ → ❍ → - 로, 요약은 「보고 요지」로 */
function to1p(L){const out=[];let seg=[];const flush=()=>{const up=seg.some(x=>x.k==='item'&&x.d<=0);seg.forEach(x=>out.push(x.k==='item'&&up?{...x,d:x.d+1}:x));seg=[]};let ch=false;
 for(const x of L){if(x.k==='chapter'){flush();ch=true;out.push({k:'item',d:0,t:x.t,lit:true})}else if(x.k==='summary'){flush();out.push({k:'item',d:0,t:'보고 요지',lit:true},...x.ls.map(t=>({k:'item',d:1,t:t.replace(/^[◇◆❖▶]\s*/,'')})))}else if(ch)seg.push(x);else out.push(x)}
 flush();return out}
const WD='일월화수목금토';
const dateKo=v=>{const d=v?new Date(v):new Date(),x=isNaN(d)?new Date():d;return`${x.getFullYear()}. ${x.getMonth()+1}. ${x.getDate()}.(${WD[x.getDay()]})`};
/* 화면·PDF·한글 파일이 모두 이 줄을 써요 (그림 위치 번호가 같아야 해요) */
function lines(content,title,o={}){
 if(o.mode==='memo')return memoLines(content);let L=toLines(content,title);if(!o.gov)return o.mode==='1p'&&o.force?to1p(L):L;
 const rs=L.filter(x=>x.k==='right').flatMap(x=>x.t.split(/\s{2,}|\s+\/\s+/)).map(x=>x.trim()).filter(Boolean),di=rs.findIndex(x=>/\d{4}\s*\.\s*\d{1,2}\s*\.\s*\d{1,2}/.test(x)),date=di>=0?rs.splice(di,1)[0]:dateKo(o.date),l1=rs[0]||o.l1||'○○과장 ○○○ ☎0000',l2=rs[1]||o.l2||'○○담당 ○○○ ☎0000';
 L=L.filter(x=>x.k!=='right');const t=L.find(x=>x.k==='title')||{t:title||'문서'};L=L.filter(x=>x!==t);
 return o.mode==='1p'?[{k:'head1',t:t.t,date,l1,l2},...to1p(L)]:[{k:'right',t:`${date}  ${l1}`},{k:'right',t:l2},{k:'title',t:t.t},...L]}
/* ---------- HWPX ---------- */
const kids=(e,n)=>[...e.children].filter(c=>c.namespaceURI===HP&&c.localName===n),all=(e,n,ns=HP)=>[...e.getElementsByTagNameNS(ns,n)];
const rnd=(a,b)=>String(a+Math.floor(Math.random()*(b-a)));
const kids2=(e,n)=>[...e.children].filter(c=>c.localName===n);
const wide=ch=>ch.codePointAt(0)>0x2E00;
class Builder{
 constructor(sec,head){this.sec=sec;this.head=head;const top=kids(sec.documentElement,'p');this.first=top[0];this.T={};NAMES.forEach((n,i)=>this.T[n]=top[i+1]);this.out=[];this.one=false;this.chap=0;this.cp={};this.kn={};this.np=0;this.bin=[]}
 pic(f){/* 문서 그림: 글자처럼 취급, 가운데 */
  const HC='http://www.hancom.co.kr/hwpml/2011/core',p=this.clone('blank');for(const r of kids(p,'run').slice(1))r.remove();kids(p,'linesegarray').forEach(e=>e.remove());const run=kids(p,'run')[0];[...run.children].forEach(e=>e.remove());
  const id=p.getAttribute('paraPrIDRef');this.pp??=this.dup('paraProperties','paraPr',id,n=>{all(n,'align',HH).forEach(e=>e.setAttribute('horizontal','CENTER'));all(n,'lineSpacing',HH).forEach(e=>{e.setAttribute('type','PERCENT');e.setAttribute('value','100')})});p.setAttribute('paraPrIDRef',this.pp);
  const n=++this.np,W=47600,H=Math.round(W*f.h/f.w),dw=f.w*2*75,dh=f.h*2*75,o=rnd(1e9,2e9);this.bin.push(['image'+n,f.b]);
  const x=`<hp:pic xmlns:hp="${HP}" xmlns:hc="${HC}" id="${o}" zOrder="${n}" numberingType="PICTURE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" href="" groupLevel="0" instid="${rnd(1e8,1e9)}" reverse="0"><hp:offset x="0" y="0"/><hp:orgSz width="${W}" height="${H}"/><hp:curSz width="${W}" height="${H}"/><hp:flip horizontal="0" vertical="0"/><hp:rotationInfo angle="0" centerX="${W>>1}" centerY="${H>>1}" rotateimage="1"/><hp:renderingInfo><hc:transMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:scaMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:rotMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/></hp:renderingInfo><hc:img binaryItemIDRef="image${n}" bright="0" contrast="0" effect="REAL_PIC" alpha="0"/><hp:imgRect><hc:pt0 x="0" y="0"/><hc:pt1 x="${W}" y="0"/><hc:pt2 x="${W}" y="${H}"/><hc:pt3 x="0" y="${H}"/></hp:imgRect><hp:imgClip left="0" right="${dw}" top="0" bottom="${dh}"/><hp:inMargin left="0" right="0" top="0" bottom="0"/><hp:imgDim dimwidth="${dw}" dimheight="${dh}"/><hp:effects/><hp:sz width="${W}" widthRelTo="ABSOLUTE" height="${H}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="400" bottom="400"/><hp:shapeComment>${X(f.title)}</hp:shapeComment></hp:pic>`;
  run.append(this.sec.importNode(new DOMParser().parseFromString(x,'application/xml').documentElement,true));run.append(this.sec.createElementNS(HP,'hp:t'));this.add(p)}
 clone(n){const p=this.T[n].cloneNode(true);p.setAttribute('pageBreak','0');for(const t of['tbl','rect','pic'])for(const e of all(p,t)){e.setAttribute('id',rnd(1e9,2e9));if(e.getAttribute('instid'))e.setAttribute('instid',rnd(1e8,1e9))}return p}
 ts(p){return kids(p,'run').flatMap(r=>kids(r,'t'))}
 add(p){if(this.brk){p.setAttribute('pageBreak','1');this.brk=false}this.out.push(p)}
 dup(list,item,id,edit){const box=all(this.head,list,HH)[0],its=[...box.children].filter(c=>c.localName===item),n=its.find(x=>x.getAttribute('id')===String(id)).cloneNode(true),nid=its.length;n.setAttribute('id',nid);edit(n);box.append(n);box.setAttribute('itemCnt',nid+1);return nid}
 /* 한 장 보고 머리: 슬로건 그림, 날짜·담당 표, 하늘색 그림자 제목 상자 */
 head1(x){const p=this.first=this.T.first1p.cloneNode(true),tcs=all(p,'tc');this.one=true;
  [x.date,x.l1,x.l2].forEach((v,i)=>{all(tcs[i],'t')[0].textContent=v});
  const tb=all(p,'tbl')[0],em=v=>[...v].reduce((a,c)=>a+(wide(c)?1000:540),0)+1300,sz=kids(tb,'sz')[0],pos=kids(tb,'pos')[0],a=Math.max(7115,em(x.date)),b=Math.max(18152,em(x.l1),em(x.l2)),add=Math.min(a+b,29600)-25267;
  if(add>0){const A=Math.min(a,9000),B=25267+add-A;sz.setAttribute('width',25267+add);pos.setAttribute('horzOffset',22325-add);kids(tcs[0],'cellSz')[0].setAttribute('width',A);[1,2].forEach(i=>kids(tcs[i],'cellSz')[0].setAttribute('width',B))}
  const rc=all(p,'rect')[0],ts=all(rc,'t');let done=false;for(const t of ts)if(t.textContent.trim()){t.textContent=done?'':x.t;done=true}
  const w=[...x.t].reduce((n,c)=>n+(wide(c)?2200:1210),0);if(w>44000){const r=ts[0].parentNode,id=r.getAttribute('charPrIDRef'),h=Math.max(1400,Math.floor(2200*44000/w/100)*100),n=this.dup('charProperties','charPr',id,e=>e.setAttribute('height',h));for(const z of all(rc,'run'))if(z.getAttribute('charPrIDRef')===id)z.setAttribute('charPrIDRef',n)}}
 /* 공문 갑지 */
 hang(w){this.hg??={};return this.hg[w]??=this.dup('paraProperties','paraPr',this.T.dash.getAttribute('paraPrIDRef'),n=>{const L=all(n,'intent','http://www.hancom.co.kr/hwpml/2011/core');L.forEach((e,i)=>e.setAttribute('value',-w*(i+1)))})}
 line(t,w){const p=this.clone('dash'),ts=this.ts(p);ts[ts.length-1].textContent=t;p.setAttribute('paraPrIDRef',this.hang(w));this.add(p);return p}
 mh(x){this.line(`${x.h}  ${x.t}`,x.h==='(경유)'?4200:3750);if(x.h==='제목'){const id=(this.ul??=this.under());const p=this.out[this.out.length-1],h=p.getAttribute('paraPrIDRef');p.setAttribute('paraPrIDRef',this.dup('paraProperties','paraPr',h,n=>all(n,'border',HH).forEach(b=>b.setAttribute('borderFillIDRef',id))));this.add(this.clone('blank'))}}
 under(){const box=all(this.head,'borderFills',HH)[0],its=kids2(box,'borderFill'),n=its.find(e=>e.getAttribute('id')==='3').cloneNode(true),id=Math.max(...its.map(e=>+e.getAttribute('id')))+1;n.setAttribute('id',id);const b=kids2(n,'bottomBorder')[0];b.setAttribute('type','SOLID');b.setAttribute('width','0.4 mm');b.setAttribute('color','#000000');box.append(n);box.setAttribute('itemCnt',its.length+1);return id}
 mi(x){const sp=x.d*2,m=x.m?x.m+' ':'',w=sp*750+[...m].reduce((a,c)=>a+(wide(c)||/[①-⑳○□]/.test(c)?1500:750),0);this.line(' '.repeat(sp)+m+x.t,w||1)}
 att(x){if(x.h)this.add(this.clone('blank'));this.line(x.h?`붙임  ${x.t}`:`      ${x.t}`,/^\d/.test(x.t)?6000:4500)}
 mt(x){this.add(this.clone('blank'));this.line(x.t,4500)}
 title(t){const p=this.clone('title');this.ts(p)[0].textContent=t;this.add(p)}
 right(t){const p=this.clone('right');all(p,'t')[0].textContent=t;this.add(p)}
 summary(ls){const p=this.clone('summary'),sub=all(p,'subList')[0],cps=kids(sub,'p'),tm=cps[0];cps.forEach(c=>c.remove());for(const l of ls){const q=tm.cloneNode(true);all(q,'t')[0].textContent=' '+l;sub.append(q)}
  const tb=all(p,'tbl')[0],sz=kids(tb,'sz')[0],w=+sz.getAttribute('width');let n=0;for(const l of ls)n+=Math.max(1,Math.ceil([...l].reduce((a,c)=>a+(wide(c)?1400:770),0)/(w-1200)));
  const h=Math.max(+sz.getAttribute('height'),Math.trunc(n*1400*1.6)+800);sz.setAttribute('height',h);all(tb,'cellSz')[0].setAttribute('height',h);this.add(p);this.add(this.clone('sumblank'))}
 chapter(t){const p=this.clone('chapter');if(this.chap&&!this.brk)this.add(this.clone('blank'));const ts=all(p,'t');ts[0].textContent=ROMAN[this.chap]||String(this.chap+1);ts.forEach(x=>{if(x.textContent==='○○○○')x.textContent=t});this.chap++;this.keep(p);this.add(p)}
 keep(p){const id=p.getAttribute('paraPrIDRef');this.kn[id]??=this.dup('paraProperties','paraPr',id,n=>all(n,'breakSetting',HH).forEach(b=>b.setAttribute('keepWithNext','1')));p.setAttribute('paraPrIDRef',this.kn[id]);}
 head_(t){const p=this.clone(this.one?'head1p':'head');this.keep(p);const ts=this.ts(p);ts[ts.length-1].textContent=' '+t;this.add(p)}
 bullet(t){if(this.one){const p=this.clone('bul1p');all(p,'t')[0].textContent=' \uf06d '+t;this.add(p);return}const p=this.clone('bullet'),r=kids(p,'run');kids(r[r.length-1],'t')[0].textContent=' '+t;this.add(p)}
 pre(n,mk,t){const p=this.clone(n),ts=this.ts(p),x=ts[ts.length-1],s=x.textContent,pr=s.slice(0,s.indexOf(mk));x.textContent=pr+mk+(mk==='·'?'':' ')+t;this.add(p)}
 plain(t){const p=this.clone('dash'),ts=this.ts(p);ts[ts.length-1].textContent=t;this.add(p)}
 table(rows){const p=this.clone('table'),tb=all(p,'tbl')[0],trs=kids(tb,'tr'),grid=trs.map(r=>kids(r,'tc')),trT=trs[0].cloneNode(false);trs.forEach(r=>r.remove());
  const nc=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>[...r,...Array(nc-r.length).fill('')]);const small=nc>=5,sz=kids(tb,'sz')[0],total=+sz.getAttribute('width');
  const w=[];for(let c=0;c<nc;c++)w.push(Math.min(Math.max(...rows.map(r=>r[c].length),3),22)+3);const s=w.reduce((a,b)=>a+b,0),W=w.map(x=>Math.trunc(total*x/s));W[nc-1]+=total-W.reduce((a,b)=>a+b,0);
  const rh=+all(grid[1][0],'cellSz')[0].getAttribute('height'),long=w.map((_,c)=>rows.length>1&&Math.max(...rows.slice(1).map(r=>r[c].length))>16),em=(small?11:12)*100,nr=rows.length;
  const nl=(t,wd)=>Math.max(1,Math.ceil([...t].reduce((a,c)=>a+(wide(c)?em:em*.55),0)/Math.max(wd-600,1000)));let H=0;
  rows.forEach((row,ri)=>{const h=Math.max(rh,Math.trunc(Math.max(...row.map((t,c)=>nl(t,W[c])))*em*1.6)+400);H+=h;const tr=trT.cloneNode(false),gr=ri===0?0:ri===nr-1&&nr>2?3:1;
   row.forEach((t,c)=>{const gc=c===0?0:c===nc-1?2:1,tc=grid[gr][gc].cloneNode(true);if(ri>0&&gc>0&&long[c])all(tc,'p')[0].replaceWith(all(grid[2][1],'p')[0].cloneNode(true));
    const q=all(tc,'p')[0],run=kids(q,'run')[0];let x=kids(run,'t')[0];if(!x){x=this.sec.createElementNS(HP,'hp:t');run.append(x)}x.textContent=t;
    if(small){const id=run.getAttribute('charPrIDRef');this.cp[id]??=this.dup('charProperties','charPr',id,n=>n.setAttribute('height','1100'));run.setAttribute('charPrIDRef',this.cp[id])}
    const a=kids(tc,'cellAddr')[0],cz=kids(tc,'cellSz')[0];a.setAttribute('colAddr',c);a.setAttribute('rowAddr',ri);cz.setAttribute('width',W[c]);cz.setAttribute('height',h);tr.append(tc)});tb.append(tr)});
  tb.setAttribute('rowCnt',nr);tb.setAttribute('colCnt',nc);sz.setAttribute('height',H);this.add(p)}
 run(L,figs=[],tail){L.forEach((x,i)=>{if(x.k==='break')this.brk=true;else if(x.k==='item')x.d<=0?this.head_(x.t):x.d===1?this.bullet(x.t):x.d===2?this.pre('dash','-',x.t):this.pre('dot','·',x.t);
   else if(x.k==='star')this.pre('star','*',x.t);else if(x.k==='note')this.pre('note','※',x.t);else if(x.k==='summary')this.summary(x.ls);else if(x.k==='table')this.table(x.rows);else if(['head1','mh','mi','att','mt'].includes(x.k))this[x.k](x);else this[x.k](x.t);if(!tail)for(const f of figs)if(f.after===i)this.pic(f)});if(tail&&figs.length){this.brk=true;this.right('그림으로 보는 내용');for(const f of figs)this.pic(f)}
  const root=this.sec.documentElement;kids(root,'p').forEach(p=>p.remove());root.append(this.first,...this.out)}
}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return u=>{let c=~0;for(const b of u)c=t[(c^b)&255]^(c>>>8);return(~c)>>>0}})();
async function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 for(const[name,data]of files){const nb=enc.encode(name),st=name==='mimetype',z=st?data:new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const f=new DataView(new ArrayBuffer(26));f.setUint16(0,20,true);f.setUint16(2,/[^\x00-\x7f]/.test(name)?0x800:0,true);f.setUint16(4,st?0:8,true);f.setUint16(8,0x21,true);f.setUint32(10,CRC(data),true);f.setUint32(14,z.length,true);f.setUint32(18,data.length,true);f.setUint16(22,nb.length,true);
  const F=new Uint8Array(f.buffer);parts.push(new Uint8Array([0x50,0x4b,3,4]),F,nb,z);const e=new DataView(new ArrayBuffer(14));e.setUint32(10,off,true);cen.push(new Uint8Array([0x50,0x4b,1,2,20,0]),F,new Uint8Array(e.buffer),nb);off+=30+nb.length+z.length}
 const cs=cen.reduce((a,b)=>a+b.length,0),E=new DataView(new ArrayBuffer(22));E.setUint32(0,0x06054b50,true);E.setUint16(8,files.length,true);E.setUint16(10,files.length,true);E.setUint32(12,cs,true);E.setUint32(16,off,true);return new Blob([...parts,...cen,new Uint8Array(E.buffer)],{type:'application/hwp+zip'})}
/* unzip: 앱의 ZIP 풀기 함수를 그대로 써요 */
async function make(content,title,unzip,base,figs,tail,o={}){
 const r=await fetch(base+'gn250205.hwpx');if(!r.ok)throw new Error('양식 파일을 불러오지 못했어요');const es=await unzip(await r.arrayBuffer()),files=[];for(const e of es)files.push([e.path,await e.get()]);
 const dec=n=>new DOMParser().parseFromString(new TextDecoder().decode(files.find(f=>f[0]===n)[1]),'application/xml');
 const sec=dec('Contents/section0.xml'),head=dec('Contents/header.xml'),b=new Builder(sec,head);b.run(lines(content,title,o),figs||[],tail);
 const ser=d=>new TextEncoder().encode('<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'+new XMLSerializer().serializeToString(d.documentElement).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''));
 for(const f of files){if(f[0]==='Contents/section0.xml')f[1]=ser(sec);if(f[0]==='Contents/header.xml')f[1]=ser(head)}
 if(b.bin.length){const h=files.find(f=>f[0]==='Contents/content.hpf');h[1]=new TextEncoder().encode(new TextDecoder().decode(h[1]).replace('</opf:manifest>',b.bin.map(([n])=>`<opf:item id="${n}" href="BinData/${n}.jpg" media-type="image/jpeg" isEmbeded="1"/>`).join('')+'</opf:manifest>'));for(const[n,d]of b.bin)files.push([`BinData/${n}.jpg`,d])}
 if(!b.one){/* 한 장 보고가 아니면 슬로건 그림은 빼요 */const h=files.find(f=>f[0]==='Contents/content.hpf');h[1]=new TextEncoder().encode(new TextDecoder().decode(h[1]).replace(/<opf:item id="gnlogo"[^>]*\/>/,''));files.splice(files.findIndex(f=>f[0]==='BinData/gnlogo.png'),1)}
 files.sort((a,b)=>(b[0]==='mimetype')-(a[0]==='mimetype'));return zip(files)}
const X=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const TL=t=>X(t).replace(/☎/g,'<i class="tl">☎</i>');
const mk1=['<i class="bx">□</i>','<i class="ci">●</i>','<i class="tx">-</i>','<i class="tx">·</i>'],mk0=['□','●','-','·'];
/* 보이는 글: 한 줄이 한 덩어리 (그림 위치 번호와 같아야 해요) */
function html(content,title,o={}){let ch=0;const G=o.gov||o.mode==='memo',mk=G?mk1:mk0,sl=o.base||'vendor/';return lines(content,title,o).map(x=>
 x.k==='head1'?`<h1 class="g-h1"><span class="g-top"><img src="${sl}gn-slogan.png" alt=""><span class="g-tb"><span>${X(x.date)}</span><span><b>${TL(x.l1)}</b><b>${TL(x.l2)}</b></span></span></span><span class="g-ti">${X(x.t)}</span></h1>`
 :x.k==='mh'?`<p class="g-mh${x.h==='제목'?' last':''}"><i>${x.h}</i><span>${X(x.t)}</span></p>`
 :x.k==='mi'?`<p class="g-mi" style="--d:${x.d}">${x.m?`<i>${X(x.m)}</i>`:''}<span>${X(x.t)}</span></p>`
 :x.k==='att'?`<p class="g-at${x.h?' first':''}"><i>${x.h}</i><span>${X(x.t)}</span></p>`:x.k==='mt'?`<p class="g-mt">${X(x.t)}</p>`
 :x.k==='title'?`<h1>${X(x.t)}</h1>`:x.k==='right'?`<p class="g-r">${TL(x.t)}</p>`:x.k==='summary'?`<div class="g-s">${x.ls.map(X).join('<br>')}</div>`:x.k==='chapter'?`<h2><i>${ROMAN[ch++]||ch}</i>${X(x.t)}</h2>`:x.k==='table'?`<table>${x.rows.map((r,i)=>`<tr>${r.map(c=>i?`<td>${X(c)}</td>`:`<th>${X(c)}</th>`).join('')}</tr>`).join('')}</table>`:x.k==='item'?`<p class="g${Math.min(3,Math.max(0,x.d))}">${mk[Math.min(3,Math.max(0,x.d))]} ${X(x.t)}</p>`:x.k==='break'?'<hr>':`<p class="g-n">${x.k==='star'?'* ':x.k==='note'?'※ ':''}${X(x.t)}</p>`).join('')}
window.GN={make,html,toLines,lines,modeOf,isMemo};
})();
