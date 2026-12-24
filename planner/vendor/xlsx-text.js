/* 엑셀 → 글자. 앱과 떨어진 작업 공간(Worker)에서만 읽어요 */
importScripts('xlsx.full.min.js');
onmessage=e=>{try{
 const wb=XLSX.read(e.data,{type:'array',cellDates:false,cellFormula:false,cellHTML:false});
 let out='',cut=false;const LIM=400000;
 wb.SheetNames.forEach((nm,si)=>{
  const ws=wb.Sheets[nm];if(!ws||!ws['!ref']||cut)return;
  const hid=wb.Workbook?.Sheets?.[si]?.Hidden;const R=XLSX.utils.decode_range(ws['!ref']);
  const txt=c=>c&&c.t!=='z'?String(c.w??c.v??'').replace(/\s*\r?\n\s*/g,' ').replace(/\|/g,'/').trim():'';
  const at=(r,c)=>txt(ws[XLSX.utils.encode_cell({r,c})]);
  const fill={};for(const m of ws['!merges']||[]){if(m.e.r===m.s.r)continue;const v=at(m.s.r,m.s.c);if(!v||m.e.r-m.s.r>2000)continue;for(let r=m.s.r+1;r<=m.e.r;r++)fill[r+','+m.s.c]=v}
  const by={};for(const k of Object.keys(ws)){if(k[0]==='!')continue;const p=XLSX.utils.decode_cell(k),v=txt(ws[k]);if(v)(by[p.r]=by[p.r]||{})[p.c]=v}
  const rows=Object.keys(by).map(Number).sort((a,b)=>a-b);if(!rows.length)return;
  for(const k in fill){const[r,c]=k.split(',').map(Number);if(by[r]&&!by[r][c])by[r][c]=fill[k]}
  const cols=[...new Set(rows.flatMap(r=>Object.keys(by[r]).map(Number)))].sort((a,b)=>a-b);
  out+=`\n[시트: ${nm}${hid?' · 숨긴 시트':''}]\n`;
  for(const r of rows){const line=cols.map(c=>by[r][c]||'').join(' | ').replace(/(?: \| *)+$/,'');if(out.length+line.length>LIM){cut=true;break}out+=line+'\n'}
 });
 postMessage({text:out.trim(),cut})}catch(x){postMessage({err:/password|encrypt/i.test(x.message)?'암호가 걸려 있어 못 열었어요':'엑셀 파일을 읽지 못했어요'})}};
