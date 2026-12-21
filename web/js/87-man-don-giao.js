/* ================= ĐƠN GIAO CỦA TÔI (CR-019): màn duy nhất của nhân viên giao ================= */
/* Máy này chỉ nhận bảng `work` (workView trong server/giao.mjs): không giá, không nợ, không cước, không đơn người khác */
let WK={};const WKE={}; /* WKE: số đang gõ theo đơn, {n: số dòng lịch sử lúc gõ, v: ['10',…]}; đơn đổi thì bỏ */
const wkCuts=d=>d.lines.flatMap((l,i)=>l.cuts.map((x,j)=>({...x,i,j,unit:l.unit})));
const wkU=u=>UN[u]||'m';
/* tổng theo đơn vị: "38,5 m · 10 yard" */
const wkSum=(d,k)=>{const o={};for(const x of wkCuts(d)){const u=wkU(x.unit);o[u]=(o[u]||0)+(+x[k]||0)}return Object.entries(o).map(([u,q])=>qf(q)+' '+u).join(' · ')};
const wkVal=id=>{const d=WK[id];if(WKE[id]?.n!==d.n)WKE[id]={n:d.n,v:wkCuts(d).map(x=>cutN(x.qty)),e:''};return WKE[id]};
function wkCard(id,d){const w=d.st==='wait',gone=d.st==='sent'||d.st==='done',E=w?wkVal(id):null;let k=0;const kv=(a,b)=>b?`<span>${a}</span><b>${b}</b>`:'';
 return `<div class="wk${gone?' ok':''}" data-w="${esc(id)}"><h3>${esc(d.to||'?')}</h3><div class="sb">${esc(d.no)} · lấy hàng ở ${esc(d.from)}</div>
 <div class="dvk">${kv('Điện thoại',d.phone?`<a class="wktel" href="tel:${esc(d.phone.replace(/[^\d+]/g,''))}">${esc(d.phone)}</a>`:'')}${kv('Địa chỉ',esc(d.addr))}${kv('Vận chuyển',esc(d.ship))}${kv('Ghi chú',esc(d.note))}</div>
 ${w&&d.why?`<div class="note">Chủ shop trả lại: ${esc(d.why)}</div>`:''}
 ${d.lines.map(l=>`<div class="wkl"><b>${esc(l.name)}${l.color?' · '+esc(l.color):''}</b>${l.cuts.map(x=>{const i=k++,u=wkU(l.unit);return `<div class="wkr"><span>${esc(x.roll)}<small>báo ${qf(x.qty)} ${u}${w&&x.left<x.qty-EPS?`, <b class="dvd">còn ${qf(x.left)} ${u}</b>`:''}</small></span>${w?`<label><input class="in" data-q="${i}" inputmode="decimal" aria-label="Số giao thật ${esc(x.roll)}" value="${esc(E.v[i])}"> ${u}</label>`:gone?`<b class="${x.real!==undefined&&Math.abs(x.real-x.qty)>EPS?'dvd':''}">${qf(x.real??x.qty)} ${u}</b>`:''}</div>`}).join('')}</div>`).join('')}
 ${w?`${d.cut?`<div class="note"><b>Chờ cắt.</b> ${d.cut==='doing'?'Vải đang được cắt':'Vải chưa cắt'}, cắt xong thì bấm Hoàn thành được.</div>`:''}<div class="wke" role="alert"${E.e?'':' hidden'}>${esc(E.e)}</div><button class="btn wkb" data-wd${d.cut?' disabled':''}>✓ Hoàn thành</button><button class="btn g wkb" data-wn>Không giao được</button>`:d.st==='ask'?`<div class="note">Đã báo không giao được: ${esc(d.why)}. Đang chờ chủ shop trả lời.</div>`:`<div class="sb">Xong lúc ${when(d.end)}</div>`}</div>`}
function wkRender(){const L=Object.entries(WK).sort((a,b)=>a[1].at-b[1].at),o=L.filter(([,d])=>d.st==='wait'||d.st==='ask'),z=L.filter(([,d])=>d.st==='sent'||d.st==='done').sort((a,b)=>b[1].end-a[1].end);
 for(const id in WKE)if(!WK[id])delete WKE[id];
 const a=document.activeElement,at=a?.dataset?.q!==undefined?[a.closest('[data-w]')?.dataset.w,a.dataset.q,a.selectionStart]:null;
 $('#wk-n').innerHTML=[['Tổng số đơn',L.length],['Chưa giao',o.length],['Đã giao hôm nay',z.length]].map(([t,n])=>`<div><b>${n}</b><span>${t}</span></div>`).join('');
 $('#wk-l').innerHTML=(o.map(([id,d])=>wkCard(id,d)).join('')||'<div class="empty">Chưa có đơn nào cần giao. Có đơn mới thì hiện ngay ở đây.</div>')+(z.length?`<h3 class="wkh">Đã giao hôm nay</h3>${z.map(([id,d])=>wkCard(id,d)).join('')}`:'');
 /* đang gõ mà dữ liệu về: giữ con trỏ */
 if(at){const i=[...$$('#wk-l [data-w]')].find(x=>x.dataset.w===at[0])?.querySelector(`[data-q="${at[1]}"]`);if(i){i.focus();try{i.setSelectionRange(at[2],at[2])}catch{}}}}
$('#wk-l').addEventListener('input',e=>{const q=e.target.dataset.q,id=e.target.closest('[data-w]')?.dataset.w;if(q!==undefined&&WKE[id])WKE[id].v[q]=e.target.value});
$('#wk-l').onclick=async e=>{const b=e.target.closest('button'),id=b?.closest('[data-w]')?.dataset.w,d=WK[id];if(!d)return;
 const say=t=>{if(WKE[id])WKE[id].e=t;wkRender()},E=wkVal(id),n=d.n;
 if('wn' in b.dataset){const why=await gate(`Không giao được đơn cho <b>${esc(d.to)}</b>? Chủ shop sẽ xem lý do rồi quyết định hủy hay giao tiếp.`,'Báo chủ shop',{why:'Lý do',nopin:1});if(why)wkDo(id,'ask',{why},n,say);return}
 const C=wkCuts(d),q=C.map((x,i)=>r2(dec(E.v[i]))),bad=C.findIndex((x,i)=>String(E.v[i]).trim()&&!(q[i]>=0));
 if(bad>=0)return say('Số ở '+C[bad].roll+' chưa đúng.');if(!q.some(x=>x>0))return say('Chưa nhập số đã giao. Không giao được cây nào thì bấm "Không giao được".');
 const real=d.lines.map(l=>l.cuts.map(()=>0));C.forEach((x,i)=>real[x.i][x.j]=q[i]);const t=wkSum({lines:d.lines.map((l,i)=>({...l,cuts:l.cuts.map((x,j)=>({...x,g:real[i][j]}))}))},'g');
 if(await ask(`Đã giao <b>${t}</b> cho <b>${esc(d.to)}</b>?${t!==wkSum(d,'qty')?`<br>Số này khác lúc báo (báo ${wkSum(d,'qty')}).`:''}`,'Đã giao xong',false))wkDo(id,'sent',{real},n,say)};
let WKB=false;
async function wkDo(id,act,args,n,say){if(WKB)return;WKB=true;const d=WK[id];$$('#wk-l button').forEach(b=>b.disabled=true);
 try{await claude.deliv(id,act,{...args,from:n});toast(act==='sent'?'Đã giao xong. Cảm ơn bạn!':'Đã báo chủ shop')}
 catch(er){const C=d?wkCuts(d):[];say(er?.lack?.length?er.lack.map(x=>{const c=C.find(y=>y.i===x.i&&y.j===x.j);return (c?.roll||'Cây vải')+' chỉ còn '+qf(x.left)+' '+wkU(c?.unit)}).join('; ')+'. Sửa lại số.':er?.code==='conflict'?'Đơn này vừa được sửa. Xem lại rồi làm lại.':dvErr(er))}
 finally{WKB=false;wkRender()}}
/* mở màn: chỉ nghe bảng work; ẩn trang thì ngắt kết nối cho đỡ tốn chỗ của server, mở lại thì nhận bản mới */
function wkStart(){const cat=myRole==='cutter';document.body.classList.add('work',cat?'cat':'giao');dbRaw.collection('work').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());loaded=true;if(cat){CW=o;cwRender()}else{WK=o;wkRender()}});
 document.addEventListener('visibilitychange',()=>claude.live(document.visibilityState!=='hidden'))}
