/* ================= MẬT MÃ, NHẬT KÝ ================= */
let LOGS=[];
function logIt(act,what,ref){try{if(db)db.collection('logs').doc().set({act,what:String(what||''),ref:ref||'',at:Date.now(),by:myName||''})}catch{}}
const LOGA={tr:'Chuyển hàng',branch:'Chi nhánh',fund:'Tồn quỹ',open:'Số dư đầu kỳ',cancel:'Hủy phiếu',edit:'Sửa phiếu',del:'Xóa',editpay:'Sửa khoản tiền',editexp:'Sửa chi phí',hold:'Giữ hàng',unhold:'Hủy giữ hàng',close:'Chốt sổ',remind:'Nhắc nợ',lost:'Mất số cây',perm:'Phân quyền',account:'Tài khoản',backup:'Sao lưu',restore:'Khôi phục',wipe:'Xóa toàn bộ',link:'Nối tên',pin:'Đổi mật mã'};
function gate(msg,yes='Xác nhận'){return new Promise(res=>{const sh=$('#sh2');
 sh.innerHTML=`<h2 style="font-size:20px">🔒 Cần mật mã</h2><p>${msg}</p><label class="f" for="gt-p">Nhập mật mã chung</label><input id="gt-p" class="in" type="password" inputmode="numeric" autocomplete="off"><div class="hint" id="gt-e" style="color:#dc2626;min-height:18px"></div>${isOwn?'<a href="#" data-forgot style="font-size:14px;font-weight:700">Quên mật mã?</a>':''}<div class="row" style="margin-top:10px"><button class="btn r" data-y>${esc(yes)}</button><button class="btn g" data-n>Thôi</button></div>`;
 $('#ov2').classList.add('on');setTimeout(()=>$('#gt-p')?.focus(),60);
 const done=v=>{$('#ov2').classList.remove('on');sh.onclick=null;sh.onkeydown=null;res(v)};
 const go=async()=>{if(await pinOk($('#gt-p').value))return done(true);$('#gt-e').textContent='Mật mã chưa đúng, thử lại.';$('#gt-p').value='';$('#gt-p').focus()};
 sh.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
 sh.onclick=e=>{if(e.target.closest('[data-forgot]')){e.preventDefault();done(false);return pinReset()}const b=e.target.closest('button');if(!b)return;if('n' in b.dataset)return done(false);if('y' in b.dataset)go()}})}
function logView(){const q0='';let f='';
 const draw=()=>{const q=norm($('#lg-q')?.value||'');const L=LOGS.filter(x=>(!f||x.act===f)&&(!q||norm([x.by,x.what,LOGA[x.act]].join(' ')).includes(q))).slice(0,400);
  $('#lg-l').innerHTML=L.map(x=>`<div class="pr"><div><div class="nm"><span class="tp ${x.act==='cancel'||x.act==='del'||x.act==='unhold'?'out':x.act==='edit'||x.act==='editpay'||x.act==='editexp'?'ret':'in'}">${esc(LOGA[x.act]||x.act)}</span>${esc(x.what)}</div><div class="sb">${when(x.at)} · ${esc(x.by||'?')}</div></div></div>`).join('')||'<div class="hint">Chưa có thao tác nào.</div>'};
 sheet(`<h2>Nhật ký thao tác</h2><p class="hint">Ghi lại ai đã hủy, sửa, xóa, giữ hàng, chốt sổ, nhắc nợ và lúc nào. Chỉ mất khi admin xóa toàn bộ dữ liệu.</p>
 <input id="lg-q" class="in" placeholder="Tìm theo tên người, số phiếu…"><div class="seg" id="lg-f" style="margin:8px 0"><button data-f="" class="on">Tất cả</button><button data-f="cancel">Hủy</button><button data-f="edit">Sửa</button><button data-f="del">Xóa</button><button data-f="close">Chốt sổ</button></div><div id="lg-l"></div>
 <div class="row" style="margin-top:14px"><button class="btn back" data-x>Quay lại</button></div>`);
 draw();$('#sh').oninput=draw;$('#sh').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('x' in b.dataset)return close();if(b.dataset.f!=null){f=b.dataset.f;$$('#lg-f button').forEach(x=>x.classList.toggle('on',x===b));draw()}}}
