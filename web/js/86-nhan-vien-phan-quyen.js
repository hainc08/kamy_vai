/* ================= NHÂN VIÊN, PHÂN QUYỀN ================= */
function computePerm(){full=!db||isOwn||editor;const rec=myRec();RT=full?rOf(RK):rec?{...rOf([]),...(rec.rights||{})}:rOf([]);
 if(canW===false)for(const k of RK)if(!['p_view','d_view','r_view','k_cost'].includes(k))RT[k]=false;applyPerm()}
function applyPerm(){for(const v of ['nhap','ban','khach','don','baocao','nhanvien'])$(`#nav [data-v=${v}]`).hidden=!viewOk(v);
 $$('[data-go=ban]').forEach(b=>b.hidden=!R('b_out'));$$('[data-go=nhap]').forEach(b=>b.hidden=!R('n_in')&&!R('n_ret'));$('.go2').hidden=!R('b_out')&&!R('n_in')&&!R('n_ret');
 $('#fnew').hidden=!R('k_edit');$('#fkk').hidden=!R('k_edit');$('#gear').hidden=!R('a_shop');$('#kadd').hidden=!R('p_edit');
 $('#nmode [data-m=in]').hidden=!R('n_in');$('#nmode [data-m=ret]').hidden=!R('n_ret');
 if(NMODE==='in'&&!R('n_in')&&R('n_ret'))setNMode('ret');else if(NMODE==='ret'&&!R('n_ret')&&R('n_in'))setNMode('in');
 $('#npartn').hidden=!(R('p_edit')||R('n_in')||R('n_ret'));$('#bpartn').hidden=!(R('p_edit')||R('b_out'));
 const rec=myRec();$('#pend').hidden=full||!db||(!!rec&&canW!==false);
 $('#pend').innerHTML=canW===false?'Bạn đang được chia sẻ ở chế độ <b>chỉ xem</b> nên chưa nhập, bán được. Nhờ chủ shop chia sẻ lại với quyền được nhập dữ liệu.':'Bạn chưa được cấp quyền nên mới chỉ xem được kho. Báo chủ shop vào mục <b>Nhân viên</b> để cấp quyền cho <b>'+esc(myName||myEmail||'bạn')+'</b>.';
 if(db)$('#who').textContent=(myName||'Bạn')+' · '+(isOwn?'chủ shop':full?'toàn quyền':rec?roleLab(RT).toLowerCase():'chờ cấp quyền');
 if(!viewOk(cur()))show('kho');else soon()}
function roleSel(sel,val){sel.innerHTML=Object.entries(ROLES).map(([k,[l]])=>`<option value="${k}"${k===val?' selected':''}>${esc(l)}</option>`).join('')}
roleSel($('#irole'),'sales');
$('#slink').onclick=async()=>{try{await navigator.clipboard.writeText('https://claude.ai/artifact/5LZZ9bhPHGeo5TGUjpkVfr');toast('Đã copy link. Nhớ bấm Chia sẻ trên claude.ai cho nhân viên.',4000)}catch{toast('Link: claude.ai/artifact/5LZZ9bhPHGeo5TGUjpkVfr',6000)}};
$('#iadd').onclick=async()=>{if(!need())return;const em=$('#iemail').value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return toast('Email chưa đúng');
 const role=$('#irole').value;try{await db.doc('invites/'+em).set({email:em,role,rights:rOf(ROLES[role][1]),at:Date.now()});$('#iemail').value='';toast('Đã cấp quyền '+ROLES[role][0]+' cho '+em)}catch(er){toast('Chưa lưu được: '+wErr(er))}};
function staffRows(){const rows=[],seen=new Set();
 for(const [uid,m] of Object.entries(MB)){const em=(m.email||'').toLowerCase();const st=ST[uid],iv=em&&INV[em];if(em)seen.add(em);rows.push({uid,name:m.name||em||'Nhân viên',email:em,rec:st||iv||null,seenAt:m.seenAt,canW:m.canW})}
 for(const [uid,st] of Object.entries(ST))if(!MB[uid]){rows.push({uid,name:st.name||'Nhân viên',email:st.email||'',rec:st});if(st.email)seen.add(st.email)}
 for(const [em,iv] of Object.entries(INV))if(!seen.has(em))rows.push({inv:em,name:em,email:em,rec:iv,notYet:1});
 return rows.sort((a,b)=>(!!a.rec-!!b.rec)||String(a.name).localeCompare(String(b.name),'vi'))}
function renderStaff(){const rows=staffRows();
 $('#slist').innerHTML='<h3>Danh sách nhân viên</h3>'+(rows.map((r,i)=>`<div class="stf"><div><div class="nm">${esc(r.name)}</div><div class="sb">${esc(r.email)}${r.seenAt?' · mở lần cuối '+when(r.seenAt):''}${r.notYet?' · chưa mở phần mềm':''}</div>
  <div style="margin-top:4px">${r.rec?`<span class="badge">${esc(roleLab(r.rec.rights||{}))}</span>`:'<span class="badge w">Chờ cấp quyền</span>'}${r.canW===false?' <span class="badge w">đang chỉ được xem</span>':''}</div></div>
  <button class="btn ${r.rec?'g ':''}s" data-si="${i}">Phân quyền</button></div>`).join('')||'<div class="empty">Chưa có nhân viên nào. Chia sẻ phần mềm cho nhân viên, hoặc cấp quyền trước bằng email ở trên.</div>');
 $('#slist').onclick=e=>{const b=e.target.closest('[data-si]');if(b)staffEdit(rows[+b.dataset.si])}}
function staffEdit(r){let rt={...rOf([]),...(r.rec?.rights||{})};
 const draw=()=>{const ro=roleOf(rt);$('#sh').innerHTML=`<h2>Phân quyền</h2><p><b>${esc(r.name)}</b>${r.email&&r.email!==r.name?'<br><span class="hint">'+esc(r.email)+'</span>':''}</p>
 <label class="f">Chọn nhanh vai trò</label><div class="row" style="gap:6px">${Object.entries(ROLES).map(([k,[l]])=>`<button class="chip${ro===k?' on':''}" data-role="${k}">${esc(l)}</button>`).join('')}</div>
 <label class="f">Hoặc tích từng quyền${ro?'':' (đang là quyền tùy chỉnh)'}</label><div class="hint" style="margin:0 0 6px">Ai cũng xem được tồn kho vải.</div>
 ${RGR.map(([g,items])=>`<div class="rg"><div class="rgl">${esc(g)}</div><div class="rgi">${items.map(([k,l])=>`<label class="rck${rt[k]?' on':''}"><input type="checkbox" data-rk="${k}"${rt[k]?' checked':''}>${esc(l)}</label>`).join('')}</div></div>`).join('')}
 <div class="row" style="margin-top:14px"><button class="btn" data-sv>Lưu quyền</button><button class="btn g" data-x>Hủy</button>${r.rec?'<button class="btn r s" data-rm>Thu hồi quyền</button>':''}</div>`};
 sheet('');draw();
 $('#sh').onchange=e=>{const k=e.target.dataset?.rk;if(!k)return;rt[k]=e.target.checked;sheetDirty=true;draw()};
 $('#sh').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.role){rt=rOf(ROLES[d.role][1]);sheetDirty=true;return draw()}
  if('x' in d)return close();if(!need())return;
  if('rm' in d){if(!await gate('Thu hồi quyền của <b>'+esc(r.name)+'</b>? Người này sẽ chỉ còn xem được kho.','Thu hồi'))return;logIt('perm','Thu hồi quyền '+r.name);
   try{if(r.uid&&ST[r.uid])await db.doc('staff/'+r.uid).delete();if(r.email&&INV[r.email])await db.doc('invites/'+r.email).delete();sheetDirty=false;close();toast('Đã thu hồi quyền')}catch(er){toast('Chưa lưu được: '+wErr(er))}return}
  if(!('sv' in d))return;b.disabled=true;const rec={rights:rt,role:roleOf(rt),name:r.name||'',email:r.email||'',at:Date.now()};
  try{if(r.uid){await db.doc('staff/'+r.uid).set(rec);if(r.email&&INV[r.email])await db.doc('invites/'+r.email).delete()}else await db.doc('invites/'+r.inv).set(rec);sheetDirty=false;close();toast('Đã lưu quyền cho '+r.name)}catch(er){b.disabled=false;toast('Chưa lưu được: '+wErr(er))}}}
