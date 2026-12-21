/* ================= LƯƠNG NHÂN VIÊN (giống KamyHome): ngày công 1 tháng, mỗi người lương tháng, ngày nghỉ, còn lại = lương tháng − ngày nghỉ × lương tháng ÷ ngày công ================= */
const stKey=()=>BR||'_';
const stRoster=()=>{const S=(COSTA&&COSTA.staff&&COSTA.staff[stKey()])||{};return{days:+S.days||30,list:Array.isArray(S.list)?S.list.map(x=>({name:x.name||'',sal:+x.sal||0,off:''})):[]}};
function stBlock(st,open){const tot=st.list.reduce((a,x)=>a+stNet(x,st.days),0),n=st.list.filter(x=>x.name||x.sal).length;
 return `<div class="stw${open?' on':''}"><button class="sth" data-sttog><span><b>👥 Lương nhân viên</b><small>${n} nhân viên · ${open?'bấm để thu gọn':'bấm để mở'}</small></span><b class="stt">${money(tot)} ${open?'▴':'▾'}</b></button>
 ${open?`<div class="stb"><div class="std"><span>Ngày công 1 tháng</span><input class="in" data-stdays inputmode="numeric" value="${st.days}"><small>ngày · lương 1 ngày = lương tháng ÷ ${st.days||0}</small></div>
 ${st.list.map((x,i)=>`<div class="stc"><div class="row" style="margin:0;gap:8px;flex-wrap:nowrap"><input class="in" data-sti="${i}" data-stk="name" value="${esc(x.name)}" placeholder="Tên nhân viên" style="flex:1;min-width:0"><button class="ib sm" data-strm="${i}" aria-label="Bỏ nhân viên">✕</button></div>
  <div class="stg"><label>Lương tháng<input class="in" data-sti="${i}" data-stk="sal" inputmode="numeric" value="${x.sal?(+x.sal).toLocaleString('vi-VN'):''}" placeholder="0"></label><label>Ngày nghỉ<input class="in" data-sti="${i}" data-stk="off" inputmode="decimal" value="${esc(x.off??'')}" placeholder="0"></label><div class="stn"><span>Còn lại</span><b data-stnet="${i}">${money(stNet(x,st.days))}</b></div></div></div>`).join('')}
 <button class="btn g s" data-stadd>+ Thêm nhân viên</button><p class="hint" style="margin:8px 0 0">Còn lại = lương tháng − ngày nghỉ × (lương tháng ÷ ngày công). Tổng còn lại tự điền vào ô Số tiền. Danh sách nhân viên và lương tháng được nhớ cho lần sau.</p></div>`:''}</div>`}
async function stSaveRoster(st){try{const staff={...(COSTA.staff||{}),[stKey()]:{days:st.days,list:st.list.filter(x=>x.name.trim()||x.sal).map(x=>({name:x.name.trim(),sal:+x.sal||0}))}};await db.doc('settings/costs').set({...COSTA,staff});COSTA={...COSTA,staff}}catch(er){console.warn('staff',er)}}
function expForm(id,o={}){if(!R('e_edit'))return;const e=id?EX.find(x=>x.id===id):null;if(id&&!e)return;const pp=o.partner&&PA[o.partner];let cat=e?.cat||o.cat||(pp?({ship:'ship',comm:'comm'}[pp.role]||'other'):'other'),meth=e?.method||'cash',paid=false;
 /* thu khác (CR-018): cùng hộp, không chọn loại, không ghi nợ; gõ số dương, lưu số âm */
 const inc=cat==='inc',amt0=e?incAmt(e):0,ten=inc?'khoản thu khác':'khoản chi phí';
 const back=()=>o.docs?docsView():o.back&&PA[o.back]?partnerView(o.back):close();
 sheet(`<h2>${inc?(e?'Sửa khoản thu khác':'Thu khác'):e?'Sửa chi phí':'Ghi chi phí'}</h2>
 ${inc?'<p class="hint">Tiền thu không phải từ bán vải, ví dụ bán phế liệu. Cộng vào quỹ và lợi nhuận, không tính vào doanh thu bán vải.</p>':''}<label class="f"${inc?' hidden':''}>Loại chi phí</label><div class="chips" id="ex-c"${inc?' hidden':''}>${Object.entries(ECAT).filter(([k])=>k!=='inc').map(([k,l])=>`<button class="chip${k===cat?' on':''}" data-c="${k}">${l}</button>`).join('')}</div><div id="ex-st"></div>
 <label class="f" for="ex-a">Số tiền (đ)</label><input id="ex-a" class="in big" inputmode="numeric" value="${e?amt0.toLocaleString('vi-VN'):''}" placeholder="VD: 8tr, 350k">
 <label class="f" for="ex-n">Nội dung</label><input id="ex-n" class="in" value="${esc(e?.note||'')}" placeholder="${inc?'VD: bán vải vụn, bìa carton':'VD: Lương chị Hoa tháng 12, ship hàng cho khách Lan'}">
 <label class="f" for="ex-p"${inc?' hidden':''}>Trả cho ai (để theo dõi công nợ, không bắt buộc)</label><select id="ex-p" class="in"${inc?' hidden':''}></select>
 ${e?'':`<div class="seg" id="ex-pd" style="margin-top:8px" hidden><button data-pd="1">Trả ngay</button><button data-pd="0" class="on">Ghi nợ</button></div>`}
 <div class="fbg2"><div><label class="f" for="ex-d">${inc?'Ngày thu':'Ngày chi'}</label><input id="ex-d" class="in" type="date" value="${ymd(e?.at)}"></div>
 <div><label class="f">${inc?'Nhận bằng':'Trả bằng'}</label><div class="seg" id="ex-m" style="margin:0"><button data-m="cash" class="${meth==='cash'?'on':''}">Tiền mặt</button><button data-m="transfer" class="${meth==='transfer'?'on':''}">Chuyển khoản</button></div></div></div>
 ${pimgBox(!e&&meth==='transfer')}${e?dimgHTML('expenses',id):''}
 <div class="row" style="margin-top:14px"><button class="btn" data-sv>${inc?'Lưu khoản thu':'Lưu chi phí'}</button><button class="btn g" data-x>Hủy</button>${e?'<button class="btn r s" data-del style="margin-left:auto">Xóa</button>':''}</div>`);
 partOpts($('#ex-p'),'service',e?.partner||o.partner||'','— Không ghi, coi như đã trả —');const pdShow=()=>{const s2=$('#ex-pd');if(s2)s2.hidden=!$('#ex-p').value};pdShow();$('#ex-p').onchange=pdShow;
 const st=e?.staff?{days:+e.staff.days||30,list:(e.staff.list||[]).map(x=>({name:x.name||'',sal:+x.sal||0,off:x.off?String(x.off).replace('.',','):''}))}:stRoster();if(!st.list.length)st.list.push({name:'',sal:0,off:''});let stOpen=true,autoN=!e;
 const stTot=()=>st.list.reduce((a,x)=>a+stNet(x,st.days),0);
 const stFill=()=>{if(cat!=='salary')return;const t=stTot();$('#ex-a').value=t?t.toLocaleString('vi-VN'):'';const n=$('#ex-n');if(autoN||!n.value.trim()){const d0=new Date($('#ex-d').value||Date.now());n.value='Lương nhân viên tháng '+(d0.getMonth()+1)+'/'+d0.getFullYear()+(st.list.some(x=>x.name.trim())?': '+st.list.filter(x=>x.name.trim()).map(x=>x.name.trim()).join(', '):'');autoN=true}};
 const drawSt=()=>{$('#ex-st').innerHTML=cat==='salary'?stBlock(st,stOpen):cat==='inv'?'<p class="hint">Mua máy móc, kệ tủ, sửa sang cửa hàng. Trừ vào quỹ, không trừ vào lợi nhuận.</p>':''};drawSt();if(cat==='salary'&&!e)stFill();
 $('#ex-n').addEventListener('input',()=>{autoN=false});
 $('#sh').oninput=ev=>{const t=ev.target,d=t.dataset;sheetDirty=true;if('stdays' in d){st.days=Math.max(0,Math.round(dec(t.value)||0));$$('#ex-st [data-stnet]').forEach(el=>{el.textContent=money(stNet(st.list[+el.dataset.stnet],st.days))});const sm=t.parentElement.querySelector('small');if(sm)sm.textContent='ngày · lương 1 ngày = lương tháng ÷ '+st.days}
  else if(d.sti!=null){const x=st.list[+d.sti];if(d.stk==='name')x.name=t.value;else if(d.stk==='sal')x.sal=mon(t.value);else x.off=t.value;const el=$(`#ex-st [data-stnet="${d.sti}"]`);if(el)el.textContent=money(stNet(x,st.days))}else return;
  const tt=$('#ex-st .stt');if(tt)tt.textContent=money(stTot())+' ▴';stFill()};
 setTimeout(()=>$(cat==='salary'?'#ex-st [data-stk="sal"]':'#ex-a')?.focus(),50);
 $('#sh').onclick=async ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if('sttog' in d){stOpen=!stOpen;return drawSt()}if('stadd' in d){st.list.push({name:'',sal:0,off:''});drawSt();setTimeout(()=>$(`#ex-st [data-sti="${st.list.length-1}"][data-stk="name"]`)?.focus(),30);return}
  if(d.strm!=null){st.list.splice(+d.strm,1);if(!st.list.length)st.list.push({name:'',sal:0,off:''});drawSt();stFill();return}
  if(d.pd){paid=d.pd==='1';$$('#ex-pd button').forEach(x=>x.classList.toggle('on',x===b));return}
  if(d.c){cat=d.c;$$('#ex-c .chip').forEach(x=>x.classList.toggle('on',x===b));drawSt();stFill();return}
  if(d.m){meth=d.m;$$('#ex-m button').forEach(x=>x.classList.toggle('on',x===b));return}
  if('x' in d){sheetDirty=false;return back()}
  if('del' in d){if(!await gate('Xóa '+ten+' này?','Xóa'))return;try{await db.doc('expenses/'+id).delete();logIt('del',(inc?'':'Chi phí ')+(ECAT[e?.cat]||'')+' '+money(amt0),id);EX=EX.filter(x=>x.id!==id);back();toast('Đã xóa');render()}catch(er){toast('Chưa xóa được: '+wErr(er))}return}
  if(!('sv' in d)||!need())return;const amount=mon($('#ex-a').value);if(!(amount>0))return toast('Nhập số tiền');
  const dv=$('#ex-d').value,at=dv&&dv!==ymd()?new Date(dv+'T12:00:00').getTime():(e&&dv===ymd(e.at)?e.at:Date.now());
  const pid=inc?'':$('#ex-p').value;/* khóa nút trước khi chờ tải ảnh, hỏi mật mã: bấm hai lần không ghi đôi */busy(b,true);let nim;try{nim=await pimgUp()}catch(er){busy(b,false);return toast('Chưa tải ảnh lên được: '+wErr(er))}const doc={...(e?Object.fromEntries(Object.entries(e).filter(([k])=>k!=='id')):{}),cat,amount:inc?-amount:amount,method:meth,note:$('#ex-n').value.trim(),at,by:e?.by||myName,partner:pid||''};if(nim.length&&!(pid&&paid))doc.imgs=[...(Array.isArray(e?.imgs)?e.imgs:[]),...nim];
  const stL=st.list.filter(x=>x.name.trim()||x.sal);if(cat==='salary'&&stL.length)doc.staff={days:st.days,list:stL.map(x=>({name:x.name.trim(),sal:+x.sal||0,off:+dec(String(x.off||''))||0,net:stNet(x,st.days)}))};else delete doc.staff;
  if(e){if(!await gate('Lưu sửa '+ten+' '+money(amt0)+' thành '+money(amount)+'?','Lưu'))return busy(b,false);if(!EX.some(x=>x.id===id))return busy(b,false),toast('Khoản này vừa bị máy khác xóa');logIt('editexp',(ECAT[e.cat]||'Chi phí')+' '+money(amt0)+' → '+money(amount),id)}
  try{const ref=id?db.doc('expenses/'+id):db.collection('expenses').doc();const W=[ref.set(doc)];let y=null;
   if(!e&&pid&&paid){const pr=db.collection('payments').doc();y={partner:pid,dir:'out',amount,method:meth,exp:ref.id,note:'Trả '+(doc.note||ECAT[cat]),at,by:myName,id:pr.id,...(nim.length?{imgs:nim}:{})};W.push(pr.set(stripId(y)))}
   await Promise.all(W);if(doc.staff)stSaveRoster(st);EX=[...EX.filter(x=>x.id!==ref.id),{...doc,id:ref.id}];if(y)upd1(PY,y);sheetDirty=false;toast('Đã lưu '+(inc?'khoản thu ':'chi phí ')+money(amount)+(pid&&!paid&&!e?' · ghi nợ '+PA[pid].name:''));back();later(render)}catch(er){busy(b,false);toast('Chưa lưu được: '+wErr(er))}}}
function fixForm(){if(!R('e_edit'))return;let rows=(COSTS.items||[]).map(x=>({...x}));if(!rows.length)rows=[{key:'k1',cat:'rent',name:'Tiền thuê cửa hàng',amount:''},{key:'k2',cat:'salary',name:'Lương nhân viên 1',amount:''},{key:'k3',cat:'util',name:'Điện, nước, mạng',amount:''}];
 const draw=()=>{$('#fxw').innerHTML=rows.map((r,i)=>`<div class="fxr"><input class="in" data-i="${i}" data-k="name" value="${esc(r.name||'')}" placeholder="Tên khoản"><select class="in" data-i="${i}" data-k="cat">${Object.entries(ECAT).filter(([k])=>k!=='inc'&&k!=='inv').map(([k,l])=>`<option value="${k}"${k===r.cat?' selected':''}>${l}</option>`).join('')}</select><input class="in" data-i="${i}" data-k="amount" inputmode="numeric" value="${esc(r.amount===''?'':(+r.amount||0).toLocaleString('vi-VN'))}" placeholder="Số tiền"><button class="ib sm" data-rm="${i}" aria-label="Bỏ dòng">✕</button></div>`).join('');
  $('#fxt').innerHTML=`Tổng mỗi tháng: <b>${money(rows.reduce((a,r)=>a+mon(r.amount),0))}</b>`};
 sheet(`<h2>Chi phí cố định hàng tháng</h2><p class="hint">Các khoản tháng nào cũng phải trả: tiền thuê cửa hàng, lương từng nhân viên, điện nước, mạng, phí trông xe… Mỗi tháng máy nhắc ghi một lần, và dùng để tính mức bán hòa vốn.</p>
 <div id="fxw"></div><button class="btn g s" data-add>+ Thêm khoản</button><div class="note" id="fxt" style="margin-top:10px"></div>
 <div class="row" style="margin-top:14px"><button class="btn" data-sv>Lưu</button><button class="btn g" data-x>Hủy</button></div>`);draw();
 $('#sh').oninput=e=>{const t=e.target;if(t.dataset.i==null)return;rows[+t.dataset.i][t.dataset.k]=t.value;sheetDirty=true;if(t.dataset.k==='amount')$('#fxt').innerHTML=`Tổng mỗi tháng: <b>${money(rows.reduce((a,r)=>a+mon(r.amount),0))}</b>`};
 $('#sh').onchange=e=>{const t=e.target;if(t.dataset.i!=null)rows[+t.dataset.i][t.dataset.k]=t.value};
 $('#sh').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('add' in d){rows.push({key:'k'+Date.now().toString(36),cat:'salary',name:'',amount:''});draw();return}
  if(d.rm!=null){rows.splice(+d.rm,1);draw();return}
  if('x' in d){sheetDirty=false;return close()}
  if(!('sv' in d)||!need())return;const items=rows.filter(r=>String(r.name).trim()||mon(r.amount)).map(r=>({key:r.key||('k'+Math.random().toString(36).slice(2,8)),cat:r.cat||'other',name:String(r.name||'').trim(),amount:mon(r.amount)}));
  b.disabled=true;try{const all=[...(COSTA.items||[]).filter(x=>!inBr(x)),...items.map(x=>BR?{...x,br:BR}:x)];await db.doc('settings/costs').set({...COSTA,items:all});COSTA={...COSTA,items:all};COSTS={items};sheetDirty=false;close();toast('Đã lưu chi phí cố định '+money(fixTot())+'/tháng');render()}catch(er){b.disabled=false;toast('Chưa lưu được: '+wErr(er))}}}
