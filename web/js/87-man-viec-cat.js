/* ================= VIỆC CẮT CỦA TÔI (CR-004): màn duy nhất của nhân viên cắt ================= */
/* Máy này chỉ nhận bảng `work` (cutView trong server/cat.mjs): không giá, không khách, không việc của người khác */
let CW={};const CWN={}; /* CWN: ghi chú đang gõ theo việc */
let CWB=false;
function cwCard(id,j){const u=l=>wkU(l.unit),go=j.st==='doing';
 return `<div class="wk${go?' go':''}" data-w="${esc(id)}"><h3>${esc(j.no)}</h3><div class="sb">${when(j.at)} · ${esc(j.from)}</div>${j.note?`<div class="note">${esc(j.note)}</div>`:''}
 ${j.lines.map(l=>`<div class="wkl"><b>${esc(l.name)}${l.color?' · '+esc(l.color):''}</b>${l.cuts.map(x=>`<div class="wkr"><span>${esc(x.roll)}</span><b class="cwq">${qf(x.qty)} ${u(l)}</b></div>`).join('')}</div>`).join('')}
 ${j.st==='wait'?'<button class="btn wkb" data-cs>Bắt đầu cắt</button>':go?`<label class="f">Ghi chú (nếu có)<input class="in" data-cn maxlength="200" value="${esc(CWN[id]||'')}" placeholder="VD: thiếu 0,5 m"></label><button class="btn wkb" data-cd>✓ Đã cắt xong</button>`:`<div class="sb">Xong lúc ${when(j.end)}${j.say?' · '+esc(j.say):''}</div>`}</div>`}
function cwRender(){const L=Object.entries(CW).sort((a,b)=>a[1].at-b[1].at),of=s=>L.filter(([,j])=>j.st===s),d=of('doing'),w=of('wait'),z=of('done').sort((a,b)=>b[1].end-a[1].end),card=([id,j])=>cwCard(id,j);
 for(const id in CWN)if(CW[id]?.st!=='doing')delete CWN[id];
 const a=document.activeElement,at=a?.dataset?.cn!==undefined?[a.closest('[data-w]')?.dataset.w,a.selectionStart]:null,mo=$('#ct-l details')?.open;
 $('#ct-n').innerHTML=[['Tổng cần làm',d.length+w.length],['Đang làm',d.length],['Chưa làm',w.length]].map(([t,n])=>`<div><b>${n}</b><span>${t}</span></div>`).join('');
 $('#ct-l').innerHTML=([...d,...w].map(card).join('')||'<div class="empty">Chưa có việc cắt nào. Có việc mới thì hiện ngay ở đây.</div>')+(z.length?`<details class="wkh"${mo?' open':''}><summary>Đã cắt hôm nay (${z.length})</summary><div class="cwz">${z.map(card).join('')}</div></details>`:'');
 if(at){const i=[...$$('#ct-l [data-w]')].find(x=>x.dataset.w===at[0])?.querySelector('[data-cn]');if(i){i.focus();try{i.setSelectionRange(at[1],at[1])}catch{}}}}
$('#ct-l').addEventListener('input',e=>{if(e.target.dataset.cn!==undefined)CWN[e.target.closest('[data-w]').dataset.w]=e.target.value});
$('#ct-l').onclick=async e=>{const b=e.target.closest('button'),id=b?.closest('[data-w]')?.dataset.w,j=CW[id];if(!j||CWB)return;const done='cd' in b.dataset,n=j.n;
 if(done&&!await ask(`Đã cắt xong <b>${esc(j.no)}</b>: ${esc(wkSum(j,'qty'))}?`,'Đã cắt xong',false))return;
 if(CWB)return;CWB=true;$$('#ct-l button').forEach(x=>x.disabled=true);
 try{await claude.cut(id,done?'done':'start',{from:n,...(done?{say:CWN[id]||''}:{})});if(done)toast('Đã cắt xong. Cảm ơn bạn!')}
 catch(er){toast(er?.code==='conflict'?'Việc này vừa được sửa. Xem lại rồi làm lại.':'Chưa làm được: '+dvErr(er),6000)}
 finally{CWB=false;cwRender()}};
