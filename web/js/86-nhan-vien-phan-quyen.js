/* ================= NHÂN VIÊN, PHÂN QUYỀN ================= */
function computePerm(){full=!db||isOwn||editor;RT=full?rOf(RK):{...rOf([]),...(ME_ST?.rights||{})};applyPerm()}
function applyPerm(){for(const v of ['nhap','ban','khach','don','baocao','nhanvien'])$(`#nav [data-v=${v}]`).hidden=!viewOk(v);
 $$('[data-go=ban]').forEach(b=>b.hidden=!R('b_out'));$$('[data-go=nhap]').forEach(b=>b.hidden=!R('n_in')&&!R('n_ret'));$('.go2').hidden=!R('b_out')&&!R('n_in')&&!R('n_ret');
 $('#fnew').hidden=!R('k_edit');$('#fkk').hidden=!R('k_edit');$('#gear').hidden=!R('a_shop');$('#kadd').hidden=!R('p_edit');
 $('#nmode [data-m=in]').hidden=!R('n_in');$('#nmode [data-m=ret]').hidden=!R('n_ret');
 if(NMODE==='in'&&!R('n_in')&&R('n_ret'))setNMode('ret');else if(NMODE==='ret'&&!R('n_ret')&&R('n_in'))setNMode('in');
 $('#npartn').hidden=!(R('p_edit')||R('n_in')||R('n_ret'));$('#bpartn').hidden=!(R('p_edit')||R('b_out'));
 $('#pend').hidden=full||!db||!ME_ST||RK.some(R);
 $('#pend').innerHTML='Bạn chưa được cấp quyền nên mới chỉ xem được kho. Báo chủ shop vào mục <b>Tài khoản</b> để cấp quyền cho <b>'+esc(myName||'bạn')+'</b>.';
 if(db)$('#who').innerHTML='<span class="wn">'+esc((myName||'Bạn')+' · '+(TKR[myRole]||'').toLowerCase())+'</span>'+WHOI;
 if(!viewOk(cur()))show('kho');else soon()}
const WHOI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>';
$('#who').onclick=()=>{if(!db)return;tPush();sheet(`<h2>${esc(myName)}</h2><p class="hint">${myUser?'Tài khoản <b>'+esc(myUser)+'</b> · ':''}${esc(TKR[myRole]||'')}</p>
 ${isOwn?'':'<p>Muốn đổi mật khẩu thì báo '+(full?'admin':'chủ shop')+' đặt lại giúp.</p>'}<div class="row" style="margin-top:14px"><button class="btn r" data-out>Đăng xuất</button><button class="btn back" data-x>Quay lại</button></div>`);
 $('#sh').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('out' in b.dataset){dSave();location.href='/logout'}else if('x' in b.dataset)close()}};

/* Màn Tài khoản: danh sách → bấm một người → màn chi tiết (thông tin, vai, quyền, mật khẩu, khóa). Chỉ admin và chủ shop.
   TKV: '' danh sách, 'new' tạo mới, còn lại là uid đang xem. TKE: phần đang điền; TKD: đã sửa mà chưa lưu. */
let TKL=null,TKV='',TKE=null,TKD=false,TKQ='';
const tkApi=()=>window.claude.accounts;
const tkRoles=()=>isOwn?['owner','sales','stock']:['sales','stock'];
const tkGet=()=>(TKL||[]).find(a=>a.uid===TKV);
async function tkLoad(){try{TKL=await tkApi().list();if(cur()==='nhanvien'&&!TKV)tkDraw()}catch(e){if(!TKL)$('#tkb').innerHTML='<div class="empty">Chưa tải được danh sách tài khoản: '+esc(e.message)+'</div>'}}
/* app gọi lại mỗi khi dữ liệu đổi: đang ở màn chi tiết thì giữ nguyên phần đang điền */
function renderStaff(){if(TKV&&$('#tk-name'))return;TKV='';tkDraw();tkLoad()}
$('#nav [data-v=nhanvien]').addEventListener('click',()=>{if(!TKD)TKV=''});
function tkOpen(v){TKV=v;TKD=false;const a=tkGet();TKE=a?{name:a.name,email:a.email,role:a.role,rights:{...rOf([]),...a.rights}}:{username:'',name:'',email:'',role:'sales',rights:rOf(ROLES.sales[1])};tkDraw();scrollTo(0,0)}
function tkRow(a){return `<button class="tkr" data-tk="${esc(a.uid)}"><span class="tkm"><b>${esc(a.name)}</b><small>${esc(a.username)}${MB[a.uid]?.seenAt?' · mở lần cuối '+when(MB[a.uid].seenAt):''}</small></span><span class="badge">${esc(TKR[a.role]||a.role)}</span>${a.locked?'<span class="badge w">Đã khóa</span>':''}<span class="tkc" aria-hidden="true">›</span></button>`}
function tkList(){const L=[...(TKL||[])].sort((a,b)=>tkAll.indexOf(a.role)-tkAll.indexOf(b.role)||a.name.localeCompare(b.name,'vi'));
 const q=norm(TKQ),hit=L.filter(a=>!q||norm(a.name+' '+a.username).includes(q)),on=hit.filter(a=>!a.locked),off=hit.filter(a=>a.locked);
 const grp=(t,A)=>A.length?`<h3 class="tkh">${t} (${A.length})</h3><div class="tkl">${A.map(tkRow).join('')}</div>`:'';
 return TKL?grp('Đang dùng',on)+grp('Đã khóa',off)||`<div class="empty">${L.length?'Không có ai khớp.':'Chưa có tài khoản nào. Bấm <b>+ Tạo tài khoản</b> để thêm nhân viên.'}</div>`:'<div class="empty">Đang tải…</div>'}
const tkAll=['admin','owner','sales','stock'];
function tkForm(a){const self=!!a&&a.uid===me,neu=!a,E=TKE,mem=!!ROLES[E.role];
 return `<button class="btn back s" data-back>Danh sách</button>
 <div class="tkt"><h2>${neu?'Tạo tài khoản':esc(a.name)}</h2>${neu?'':`<span class="hint">${esc(a.username)} · ${a.locked?'Đã khóa':'Đang dùng'}${self?' · tài khoản của bạn':''}${MB[a.uid]?.seenAt?' · mở lần cuối '+when(MB[a.uid].seenAt):''}</span>`}</div>
 <div class="card"><h3>Thông tin</h3><div class="fbg2 tkf">
  ${neu?`<div><label class="f" for="tk-user">Tên tài khoản (để đăng nhập)</label><input id="tk-user" data-e="username" class="in" value="${esc(E.username)}" placeholder="VD: banhang1" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="30"></div>`:''}
  <div><label class="f" for="tk-name">Tên hiển thị</label><input id="tk-name" data-e="name" class="in" value="${esc(E.name)}" maxlength="80" autocomplete="off"></div>
  <div><label class="f" for="tk-email">Email</label><input id="tk-email" data-e="email" class="in" type="email" value="${esc(E.email)}" autocomplete="off"></div>
  ${neu?'<div><label class="f" for="tk-pw">Mật khẩu ban đầu (ít nhất 6 ký tự)</label>'+tkPw()+'</div>':''}</div></div>
 ${self?'':`<div class="card"><h3>Vai và quyền</h3><div class="row" style="gap:6px">${tkRoles().map(r=>`<button class="chip${E.role===r?' on':''}" data-role="${r}" aria-pressed="${E.role===r}">${esc(TKR[r])}</button>`).join('')}</div>
 ${mem?`<p class="hint" style="margin:8px 0">Chọn vai là có sẵn quyền mẫu, rồi tích thêm hoặc bớt. Ai cũng xem được tồn kho vải.</p>${RGR.map(([g,items])=>`<div class="rg"><div class="rgl">${esc(g)}</div><div class="rgi">${items.map(([k,l])=>`<label class="rck${E.rights[k]?' on':''}"><input type="checkbox" data-rk="${k}"${E.rights[k]?' checked':''}>${esc(l)}</label>`).join('')}</div></div>`).join('')}`:'<p class="hint" style="margin:8px 0 0">Chủ shop có mọi quyền, trừ đổi mật mã chung, khôi phục và xóa toàn bộ dữ liệu.</p>'}</div>`}
 <div class="row tks">${neu?'<button class="btn" data-create>Tạo tài khoản</button>':'<button class="btn" data-save>Lưu thay đổi</button>'}</div>
 ${neu?'':`<div class="card"><h3>Mật khẩu</h3><p class="hint">${self?'Các máy khác đang mở tài khoản này sẽ bị đăng xuất.':'Đặt mật khẩu mới rồi báo cho người dùng. Các máy đang mở tài khoản này sẽ bị đăng xuất.'}</p>
  ${self?'<label class="f" for="tk-old">Mật khẩu đang dùng</label><input id="tk-old" class="in" type="password" autocomplete="off">':''}<label class="f" for="tk-pw">Mật khẩu mới (ít nhất 6 ký tự)</label>${tkPw()}
  <div class="row" style="margin-top:10px"><button class="btn g" data-pw>${self?'Đổi mật khẩu':'Đặt lại mật khẩu'}</button></div></div>`}
 ${neu||self?'':`<div class="card"><h3>${a.locked?'Tài khoản đang khóa':'Khóa tài khoản'}</h3><p class="hint">${a.locked?'Người này không đăng nhập được. Mở khóa thì dùng lại mật khẩu cũ.':'Nhân viên nghỉ việc thì khóa lại. Phiếu cũ của họ vẫn giữ nguyên.'}</p><div class="row"><button class="btn ${a.locked?'g" data-unlock>Mở khóa':'r" data-lock>Khóa tài khoản'}</button></div></div>`}`}
const tkPw=()=>'<div class="tkp"><input id="tk-pw" class="in" type="password" autocomplete="new-password" maxlength="200"><button class="btn g" type="button" data-eye aria-pressed="false">Hiện</button></div>';
function tkDraw(){const a=tkGet();if(TKV&&TKV!=='new'&&!a)TKV='';
 if(TKV){$('#tkb').innerHTML=tkForm(a);return}
 const old=$('#tk-q');if(old){$('#tk-l').innerHTML=tkList();return} // giữ ô tìm đang gõ
 $('#tkb').innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:6px 0">Tài khoản</h2><button class="btn" data-new>+ Tạo tài khoản</button></div>
 <input id="tk-q" class="in" type="search" placeholder="Tìm theo tên…" aria-label="Tìm tài khoản" value="${esc(TKQ)}"><div id="tk-l">${tkList()}</div>`}
$('#tkb').addEventListener('input',e=>{const t=e.target;if(t.id==='tk-q'){TKQ=t.value;$('#tk-l').innerHTML=tkList();return}
 if(t.dataset.e){TKE[t.dataset.e]=t.value;TKD=true}});
$('#tkb').addEventListener('change',e=>{const k=e.target.dataset.rk;if(!k)return;TKE.rights[k]=e.target.checked;TKD=true;e.target.closest('.rck').classList.toggle('on',e.target.checked)});
$('#tkb').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,a=tkGet();
 if(d.tk)return tkOpen(d.tk);
 if('new' in d)return tkOpen('new');
 if('eye' in d){const i=$('#tk-pw'),on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'Ẩn':'Hiện';b.setAttribute('aria-pressed',on);return}
 if(d.role){if(d.role===TKE.role)return;TKE.role=d.role;TKE.rights=rOf(ROLES[d.role]?.[1]||[]);TKD=true;const pw=$('#tk-pw')?.value;tkDraw();if(pw)$('#tk-pw').value=pw;return}
 if('back' in d){if(TKD&&!await ask('Bỏ phần vừa sửa mà chưa lưu?','Bỏ, về danh sách'))return;TKV='';TKD=false;tkDraw();scrollTo(0,0);return tkLoad()}
 const run=async(fn,msg)=>{busy(b,true);try{await fn();await tkLoad();toast(msg,4000);return true}catch(er){toast(er.message,4500);return false}finally{busy(b,false)}};
 const name=esc(a?.name||'');
 if('create' in d){const u=TKE.username.trim().toLowerCase();if(await run(()=>tkApi().create({username:u,name:TKE.name,email:TKE.email,role:TKE.role,rights:TKE.rights,password:$('#tk-pw').value}),'Đã tạo tài khoản '+u)){TKV='';TKD=false;tkDraw();scrollTo(0,0)}return}
 if('save' in d){const E=TKE,v=TKV,o={name:E.name,email:E.email,...(a.uid===me?{}:{role:E.role,...(ROLES[E.role]?{rights:E.rights}:{})})};
  if(await run(()=>tkApi().update(v,o),'Đã lưu')&&TKV===v){TKD=false;const t=$('#tkb .tkt h2');if(t)t.textContent=tkGet()?.name||E.name}return}
 if('pw' in d){const self=a.uid===me,pw=$('#tk-pw').value;if(pw.length<6)return toast('Mật khẩu cần ít nhất 6 ký tự');
  if(!await ask(self?'Đổi mật khẩu của bạn? Các máy khác đang mở tài khoản này sẽ bị đăng xuất.':`Đặt lại mật khẩu của <b>${name}</b>? Các máy người này đang mở sẽ bị đăng xuất.`,self?'Đổi mật khẩu':'Đặt lại'))return;
  if(await run(()=>tkApi().password(a.uid,{password:pw,...(self?{old:$('#tk-old').value}:{})}),self?'Đã đổi mật khẩu':'Đã đặt lại mật khẩu cho '+a.name)){if($('#tk-pw'))$('#tk-pw').value='';if($('#tk-old'))$('#tk-old').value=''}return}
 if('lock' in d||'unlock' in d){const lk='lock' in d;if(lk&&!await ask(`Khóa tài khoản <b>${name}</b>? Các máy người này đang mở sẽ bị đăng xuất ngay.`,'Khóa'))return;
  if(await run(()=>tkApi().update(a.uid,{locked:lk}),lk?'Đã khóa '+a.name:'Đã mở khóa '+a.name)&&TKV===a.uid)tkDraw()}});
