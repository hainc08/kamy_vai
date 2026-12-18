const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim();
const money=n=>Math.round(+n||0).toLocaleString('vi-VN')+' đ';
const r2=n=>Math.round((+n||0)*100)/100;
const qf=n=>r2(n).toLocaleString('vi-VN',{maximumFractionDigits:2});
const UN={m:'m',kg:'kg',yd:'yard'};
const un=f=>UN[f?.unit]||'m';
const EPS=1e-6;
/* số thập phân kiểu Việt: 48,5 hoặc 48.5 */
function dec(v){let s=String(v??'').trim().replace(/\s/g,'');if(!s)return 0;
 if(s.includes(',')&&s.includes('.'))s=s.replace(/\./g,'').replace(',','.');else if(s.includes(','))s=s.replace(',','.');
 const n=parseFloat(s);return isFinite(n)?n:0}
/* tiền: 85000, 85.000, 85k, 1,5tr */
function mon(v){let s=norm(v).replace(/\s/g,'');if(!s)return 0;let m=1;
 {const q=s.match(/^(\d+)(tr|trieu|m)(\d{1,3})d?$/);if(q)return +q[1]*1e6+ +q[3]*10**(6-q[3].length)}
 if(/(tr|trieu|m)$/.test(s)){m=1e6;s=s.replace(/(trieu|tr|m)$/,'')}else if(/(k|nghin|ngan)$/.test(s)){m=1e3;s=s.replace(/(nghin|ngan|k)$/,'')}
 if(m>1)return Math.round(dec(s)*m);return +s.replace(/[^\d-]/g,'')||0}
/* danh sách cây: "50 48,5 52" hoặc "10x50" */
function lens(t){const out=[];let s=String(t||'').replace(/,\s+/g,' ').replace(/(\d+)\s*[xX×*]\s*(\d+(?:[.,]\d+)?)/g,(a,n,l)=>Array(Math.min(+n,500)).fill(l).join(' '));
 for(const x of s.split(/[\s;+/\n]+/)){if(!x)continue;const n=dec(x);if(n>0)out.push(r2(n))}return out}
const pad=n=>String(n).padStart(2,'0');
const when=t=>{const d=new Date(t||0);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const day=t=>{const d=new Date(t||0);return pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const slipNo=(p,t)=>{const d=new Date(t);const no=p+String(d.getFullYear()).slice(2)+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds());let k=no,i=1;while(typeof MV!=='undefined'&&MV.some(m=>m.no===k))k=no+'-'+(++i);return k};
const TYP={in:'Nhập vải',out:'Bán vải',ret:'Khách trả',adj:'Kiểm kho',rs:'Trả NCC',open:'Tồn đầu kỳ',tr:'Chuyển kho'};
const METHOD={cash:'Tiền mặt',transfer:'Chuyển khoản'};
const SROLE={ship:'Vận chuyển',comm:'Hoa hồng, cò',other:'Chi phí khác'};
const isOwe=k=>k==='supplier'||k==='service';
const LIQH0='96a03d1c2b876afcc4f1b989a66dfded975555383dd55c2c52be2ee8863fa4fb';
async function pinHash(v){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('kv:'+String(v).trim()));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function pinOk(v){if(!String(v||'').trim())return false;try{return (await pinHash(v))===(SHOP.liqh||LIQH0)}catch{return false}}
const toast=(t,ms=2800)=>{const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',ms)};
const status=t=>$('#stat').textContent=t;
const SWC=['#2563eb','#0d9488','#7c3aed','#e11d48','#ea580c','#a16207','#0891b2','#475569','#db2777','#15803d'];
const swc=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return SWC[h%SWC.length]};

let db=null,user=null,me='',myName='',loaded=false;
/* ---------- phân quyền ---------- */
let isOwn=false,editor=false,canW=null,full=true,myEmail='',ST={},MB={},INV={},ME_ST=null,ME_INV=null;
const RGR=[['Kho vải',[['k_edit','Thêm, sửa mẫu vải, kiểm kho'],['k_cost','Xem giá nhập, vốn, lãi']]],
 ['Nhập vải',[['n_in','Nhập vải từ NCC'],['n_ret','Nhận khách trả vải']]],
 ['Bán vải',[['b_out','Bán vải'],['b_price','Sửa giá bán, cho chiết khấu']]],
 ['Khách, công nợ',[['p_view','Xem khách, công nợ'],['p_edit','Thêm, sửa, xóa khách và NCC'],['p_pay','Thu tiền, trả tiền']]],
 ['Phiếu',[['d_view','Xem danh sách phiếu'],['d_cancel','Hủy phiếu']]],
 ['Chi phí, báo cáo, cài đặt',[['e_edit','Ghi chi phí (thuê, lương, vận chuyển…)'],['r_view','Xem báo cáo'],['a_shop','Sửa thông tin cửa hàng']]]];
const RK=RGR.flatMap(g=>g[1].map(x=>x[0]));
const ROLES={viewer:['Chỉ xem kho',[]],sales:['Bán hàng',['b_out','p_view','d_view']],stock:['Thủ kho',['k_edit','n_in','n_ret','d_view']],cashier:['Thu ngân, kế toán',['b_out','b_price','p_view','p_edit','p_pay','d_view','r_view','k_cost','e_edit']],manager:['Quản lý (như chủ shop, trừ phần Nhân viên)',RK]};
const rOf=l=>Object.fromEntries(RK.map(k=>[k,l.includes(k)]));
const roleOf=rt=>Object.entries(ROLES).find(([,[,l]])=>RK.every(k=>!!rt[k]===l.includes(k)))?.[0]||'';
const roleLab=rt=>ROLES[roleOf(rt)]?.[0]||'Quyền tùy chỉnh';
let RT=rOf(RK);const R=k=>!!RT[k];
const myRec=()=>ME_ST||ME_INV;
const viewOk=v=>({nhap:R('n_in')||R('n_ret'),ban:R('b_out'),khach:R('p_view')||R('e_edit')||R('r_view'),don:R('d_view'),baocao:R('r_view')||R('e_edit'),nhanvien:full&&!!db}[v]??true);
let F={},RL={},MV=[],PA={},PY=[],SHOP={},EX=[],COSTS={items:[]};
/* ---------- chi nhánh: mỗi nơi (cửa hàng chính, từng chi nhánh) có kho, phiếu, khách, công nợ, chi phí, tồn quỹ riêng; mẫu vải dùng chung.
   Dữ liệu gốc nằm ở RAW, các biến RL, MV, PA, PY, EX, H, FU, COSTS chỉ chứa phần của nơi đang xem (BR, '' = cửa hàng chính).
   Bản ghi mới tự gắn br của nơi đang xem; bản ghi cũ giữ nguyên br khi sửa. ---------- */
let BR='';try{BR=localStorage.getItem('kv_br')||''}catch{}
let BRS=[],dbRaw=null,FU=[];
const RAW={RL:{},MV:[],PA:{},PY:[],EX:[],H:{},FU:[]};let COSTA={items:[]};
const brOf=x=>(x&&x.br)||'';
const inBr=x=>brOf(x)===BR;
const brName=id=>!id?'Cửa hàng chính':(BRS.find(b=>b.id===id)?.name||'Chi nhánh đã xóa');
const LOCS=()=>[{id:'',name:'Cửa hàng chính'},...BRS];
function scope(){const f=o=>{const r={};for(const k in o)if(inBr(o[k]))r[k]=o[k];return r};RL=f(RAW.RL);PA=f(RAW.PA);H=f(RAW.H);
 MV=RAW.MV.filter(m=>inBr(m)||(m.type==='tr'&&(m.to||'')===BR));PY=RAW.PY.filter(inBr);EX=RAW.EX.filter(inBr);FU=RAW.FU.filter(inBr);
 COSTS={...COSTA,items:(COSTA.items||[]).filter(inBr)}}
const SCOPED=new Set(['rolls','moves','partners','payments','expenses','holds','closings','funds']);
function rawGet(c,id){if(!id)return null;if(c==='rolls')return RAW.RL[id];if(c==='partners')return RAW.PA[id];if(c==='holds')return RAW.H[id];if(c==='closings')return CL[id];const A={moves:RAW.MV,payments:RAW.PY,expenses:RAW.EX,funds:RAW.FU}[c];return A?A.find(x=>x.id===id):null}
function stamp(c,id,d){if(!SCOPED.has(c)||!d||typeof d!=='object'||('br' in d))return d;const ex=rawGet(c,id);if(ex)return ex.br?{...d,br:ex.br}:d;return BR?{...d,br:BR}:d}
function scopeDb(raw){const fw=(t,o)=>new Proxy({},{get(_,k){if(o&&Object.prototype.hasOwnProperty.call(o,k))return o[k];const v=t[k];return typeof v==='function'?v.bind(t):v}});
 const ref=(r,c,id0)=>fw(r,{set:(d,...a)=>r.set(stamp(c,r.id||id0,d),...a)});
 return fw(raw,{doc:p=>{const [c,id]=String(p).split('/');return ref(raw.doc(p),c,id)},collection:c=>{const C=raw.collection(c);return fw(C,{doc:(...a)=>ref(C.doc(...a),c,a[0])})}})}
/* thêm vào danh sách tạm sau khi lưu: nếu bản cập nhật từ máy chủ đã có thì thay, không thêm lần nữa (tránh cộng nợ 2 lần) */
const upd1=(A,x,front)=>{if(!x)return;const i=x.id?A.findIndex(z=>z.id===x.id):-1;if(i>=0)A[i]=x;else if(front)A.unshift(x);else A.push(x)};

/* ---------- tồn kho ---------- */
/* Tồn kỳ trước: bản ghi trong rolls có bulk:1, là tổng số mét tồn không chia cây (nhập tồn cũ), bán dần theo số mét */
const recsOf=(fab,color)=>Object.entries(RL).filter(([,r])=>r.fab===fab&&(color==null||(r.color||'')===(color||''))&&r.left>EPS).map(([id,r])=>({...r,id})).sort((a,b)=>a.left-b.left);
const rollsOf=(fab,color)=>recsOf(fab,color).filter(r=>!r.bulk);
const bulksOf=(fab,color)=>recsOf(fab,color).filter(r=>r.bulk).sort((a,b)=>(a.at||0)-(b.at||0));
const bulkQ=(fab,color)=>r2(bulksOf(fab,color).reduce((a,r)=>a+r.left,0));
const isBulkCut=x=>!!(x.bulk||RL[x.roll]?.bulk);
const cutsLab=(cuts,p)=>{const c=cuts||[],nc=c.filter(x=>!isBulkCut(x)).length,hb=c.some(isBulkCut);const t=nc>1||c.some(x=>x.whole&&!isBulkCut(x))?nc+' cây'+(hb?' + tồn kỳ trước':''):hb?'từ tồn kỳ trước':'';return t?(p?' ('+t+')':' · '+t):''};
function stockOf(fab){const by={};let n=0,q=0,v=0,ln=0,lq=0,bq=0;for(const r of Object.values(RL)){if(r.fab!==fab||r.left<=EPS)continue;const c=r.color||'—';by[c]=by[c]||{n:0,q:0};if(r.bulk){by[c].bq=(by[c].bq||0)+r.left;bq+=r.left}else{by[c].n++;n++}by[c].q+=r.left;q+=r.left;v+=r.left*(+r.cost||0);if(r.lost){ln++;lq+=r.left;by[c].ln=(by[c].ln||0)+1}}
 for(const c of F[fab]?.colors||[])if(!by[c])by[c]={n:0,q:0};return{by,n,q:r2(q),v,ln,lq:r2(lq),bq:r2(bq)}}
function costInfo(fab){const G={};let q=0,v=0;
 for(const [id,r] of Object.entries(RL)){if(r.fab!==fab)continue;const k=r.src||('lot:'+(r.lot||''));const g=(G[k]=G[k]||{src:r.src,at:r.at,lot:r.lot,ret:r.ret,cost:0,n:0,len:0,ln:0,left:0,lv:0});
  g.len+=+r.len||0;g.cost+=(+r.len||0)*(+r.cost||0);g.n++;if(r.left>EPS){g.ln++;g.left+=r.left;g.lv+=r.left*(+r.cost||0);q+=r.left;v+=r.left*(+r.cost||0)}if(r.at<g.at)g.at=r.at}
 const B=Object.values(G).map(g=>({...g,uc:g.len?Math.round(g.cost/g.len):0})).sort((a,b)=>b.at-a.at);
 return{avg:q>EPS?Math.round(v/q):0,val:v,q,B,live:B.filter(g=>g.left>EPS)}}
const rollLab=r=>r.bulk?'📦 Tồn kỳ trước (không chia cây)':(r.lot?'Lô '+r.lot+' · ':'')+'cây '+(r.n||'?')+(r.lost?' ⚠ mất số':'');
const isLow=(f,s)=>s.q>EPS&&+f.min>0&&s.q<=+f.min;
const fabName=id=>F[id]?(F[id].code+(F[id].name?' '+F[id].name:'')):'(mẫu đã xóa)';
const pName=(id,t)=>id&&PA[id]?PA[id].name:t==='open'?'Hàng tồn đầu kỳ':t==='in'?'Không ghi NCC':'Khách lẻ';

/* ---------- công nợ ---------- */
function balance(pid){const p=PA[pid];if(!p)return 0;let b=+p.ob||0;const sup=isOwe(p.kind);
 if(p.kind==='service')for(const e of EX)if(e.partner===pid)b+=+e.amount||0;
 for(const m of MV){if(m.shipTo===pid&&m.type==='in')b+=+m.ship||0;if(m.partner!==pid)continue;if(sup){if(m.type==='in')b+=(+m.total||0)-shipOf(m);if(m.type==='rs')b-=+m.total||0}else{if(m.type==='out')b+=+m.total||0;if(m.type==='ret')b-=+m.total||0}}
 for(const y of PY){if(y.partner!==pid)continue;const a=+y.amount||0;if(sup)b+=y.dir==='out'?-a:a;else b+=y.dir==='in'?-a:a}
 return Math.round(b)}

/* cước phiếu nhập ghi nợ riêng cho đơn vị vận chuyển (m.shipTo, m.ship) */
const shipOf=m=>m&&m.type==='in'&&m.shipTo?(+m.ship||0):0;
/* NCC tính công nợ theo tệ: p.cur==='cny', p.rate (tỷ giá đ/tệ), p.obCny (nợ đầu kỳ bằng tệ) */
/* NCC có phiếu nhập giá tệ thì tự tính nợ theo tệ, trừ khi đã chọn hẳn Tiền Việt (cur==='vnd') */
let _cyM=null,_cyL=-1,_cyS=new Set();
const cnyIds=()=>{if(_cyM!==MV||_cyL!==MV.length){_cyM=MV;_cyL=MV.length;_cyS=new Set(MV.filter(m=>m.type==='in'&&m.partner&&(m.buy||[]).some(b=>b.cur==='cny')).map(m=>m.partner))}return _cyS};
const isCny=p=>{if(!p||p.kind!=='supplier')return false;if(p.cur==='cny')return true;if(p.cur==='vnd')return false;const S=cnyIds();if(!S.size)return false;for(const k in PA)if(PA[k]===p)return S.has(k);return false};
const decV=v=>{const s=String(v??'').trim().replace(/\s/g,'').replace(/^¥/,'');return /^-?\d{1,3}(\.\d{3})+$/.test(s)?+s.replace(/\./g,''):dec(s)};
const r2c=v=>Math.round((+v||0)*100)/100;
const cnyF=v=>'¥'+r2c(v).toLocaleString('vi-VN',{maximumFractionDigits:2});
function pRate(pid){const p=PA[pid];let r=mon(p?.rate);if(r>0)return r;let best=null;for(const m of MV)if(m.partner===pid&&m.type==='in')for(const b of m.buy||[])if(b.cur==='cny'&&+b.rate>0&&(!best||m.at>best.at))best={at:m.at,r:+b.rate};if(best)return best.r;r=mon(LSG('rate'));return r>0?r:0}
function mvCny(m,r){const T=+m.total||0;if(m.type==='in'){let t=0,cv=0;for(const b of m.buy||[])if(b.cur==='cny'&&+b.rate>0){t+=(+b.vnd||0)/ +b.rate;cv+=+b.vnd||0}return t+(r>0?(T-shipOf(m)-cv)/r:0)}return r>0?T/r:0}
const bCny=m=>(m.buy||[]).filter(b=>b.cur==='cny'&&+b.rate>0).reduce((a,b)=>a+(+b.vnd||0)/ +b.rate,0);
const dualH=(c,v,neg)=>`<span class="dl"><b class="dlc">${neg?'dư ':''}${cnyF(c)}</b><b class="dlv">${money(v)}</b></span>`;
const yCny=(y,r)=>+y.cny||(r>0?(+y.amount||0)/r:0);
const obCnyOf=(p,r)=>+p.obCny||(+p.ob&&r>0?+p.ob/r:0);
function cnyBal(pid){const p=PA[pid];if(!isCny(p))return null;const r=pRate(pid);let t=obCnyOf(p,r);
 for(const m of MV){if(m.partner!==pid)continue;if(m.type==='in')t+=mvCny(m,r);else if(m.type==='rs')t-=mvCny(m,r)}
 for(const y of PY){if(y.partner!==pid)continue;const c=yCny(y,r);t+=y.dir==='out'?-c:c}
 return r2c(t)}

/* ---------- hộp thoại ---------- */
let sheetDirty=false;
const busy=(b,on)=>{if(!b)return;b.disabled=on;b.classList.toggle('busy',on)};
const later=f=>(window.requestAnimationFrame||setTimeout)(()=>setTimeout(f,30));
/* Công cụ (nhạc, máy tính, hướng dẫn, ứng dụng) mở chồng lên việc đang làm, đóng là trở về đúng chỗ cũ */
let TSTK=[],TOOL=false,TPEND=false;
function tPush(){TPEND=Date.now()}
function tStash(){const sh=$('#sh'),on=$('#ov').classList.contains('on');const f=document.createDocumentFragment();if(on)while(sh.firstChild)f.appendChild(sh.firstChild);
 TSTK.push({on,f,tool:TOOL,h:on?(f.querySelector('h2,h3')?.textContent||'').replace(/^[^\p{L}\d]+/u,'').split(' · ')[0].trim():'',onclick:sh.onclick,oninput:sh.oninput,onkeydown:sh.onkeydown,onchange:sh.onchange,st:sh.scrollTop,dirty:sheetDirty,pimg:PIMG,y:window.scrollY})}
function tBk(){const b=$('#shbk');if(!b)return;const t=TOOL&&TSTK.length?TSTK[TSTK.length-1]:null;const h=t&&t.h?(t.h.length>16?t.h.slice(0,15)+'…':t.h):'';b.lastChild.textContent=t?(t.on?'Quay lại'+(h?': '+h:''):'Quay lại việc cũ'):'Quay lại';b.classList.toggle('tbk',!!t)}
function tPop(){const e=TSTK.pop(),sh=$('#sh');if(!e.on){TOOL=false;tBk();close0();window.scrollTo(0,e.y);return}
 sh.innerHTML='';sh.appendChild(e.f);sh.onclick=e.onclick;sh.oninput=e.oninput;sh.onkeydown=e.onkeydown;sh.onchange=e.onchange;sheetDirty=e.dirty;PIMG=e.pimg;TOOL=e.tool;$('#ov').classList.add('on');sh.scrollTop=e.st;window.scrollTo(0,e.y);tBk()}
function sheet(h){if(TPEND&&Date.now()-TPEND<1500){TPEND=0;tStash();TOOL=true}else{TPEND=0;if(TOOL){TOOL=false;TSTK=[]}}sheetDirty=false;PIMG=[];$('#sh').innerHTML=h;$('#ov').classList.add('on');$('#sh').scrollTop=0;tBk()}
function close(){if(TOOL&&TSTK.length)return tPop();TOOL=false;TSTK=[];tBk();close0()}
function close0(){BK=null;$('#ov').classList.remove('on');$('#sh').innerHTML='';$('#sh').onclick=null;$('#sh').oninput=null;$('#sh').onkeydown=null;$('#sh').onchange=null}
$('#sh').addEventListener('input',()=>sheetDirty=true);
$('#ov').onclick=async e=>{if(e.target.id!=='ov')return;if(sheetDirty&&!await ask('Bạn đang nhập dở, đóng lại thì những gì chưa lưu sẽ mất. Đóng không?','Đóng'))return;close()};
function ask(msg,yes='Đồng ý',danger=true){return new Promise(res=>{$('#sh2').innerHTML=`<h2 style="font-size:20px">Bạn có chắc không?</h2><p>${msg}</p><div class="row" style="margin-top:14px"><button class="btn${danger?' r':''}" data-y>${esc(yes)}</button><button class="btn g" data-n>Không</button></div>`;
 $('#ov2').classList.add('on');$('#sh2 [data-n]').focus();
 const done=v=>{$('#ov2').classList.remove('on');$('#sh2').onclick=null;res(v)};
 $('#sh2').onclick=e=>{if(e.target.closest('[data-y]'))done(true);else if(e.target.closest('[data-n]'))done(false)};
 $('#ov2').onclick=e=>{if(e.target.id==='ov2')done(false)}})}
$('#shbk').onclick=()=>{const x=$('#sh [data-x]');if(x)x.click();else close()};
$('#shhome').onclick=async()=>{if((sheetDirty||TSTK.some(x=>x.dirty))&&!await ask('Bỏ phần đang điền dở và về trang chủ?','Về trang chủ'))return;sheetDirty=false;TSTK=[];TOOL=false;close();show('kho');window.scrollTo(0,0)};
$('header h1').onclick=()=>{if($('#ov').classList.contains('on'))return $('#shhome').click();show('kho');window.scrollTo(0,0)};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#ov2').classList.contains('on'))return $('#sh2 [data-n]')?.click();if($('#ov').classList.contains('on')&&!sheetDirty)close()});
const need=()=>{if(!db){toast('Chưa kết nối dữ liệu. Hãy mở phần mềm trên claude.ai và đăng nhập.');return false}return true};
const wErr=e=>/perm|denied|forbid/i.test(String(e?.code||e?.message||e))?'bạn chưa có quyền ghi':'lỗi mạng, thử lại';

/* ---------- điều hướng ---------- */
const VIEWS=['kho','nhap','ban','khach','don','baocao','nhanvien'];
const cur=()=>VIEWS.find(v=>$('#v-'+v).classList.contains('on'))||'kho';
function show(v){if(!VIEWS.includes(v))v='kho';if(!viewOk(v)){if(v!=='kho')toast('Bạn chưa được cấp quyền xem mục này');v='kho'}$$('main>section').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
 if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);render(v);scrollTo(0,0)}
function render(v=cur()){try{({kho:renderKho,nhap:renderNhap,ban:renderBan,khach:renderPartners,don:renderSlips,baocao:renderReport,nhanvien:renderStaff})[v]()}catch(e){console.error(e)}}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b){close();show(b.dataset.v)}};
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g&&g.dataset.go){close();show(g.dataset.go)}});
addEventListener('hashchange',()=>show(location.hash.slice(1)));

/* ---------- khoảng thời gian ---------- */
const PERS=[['today','Hôm nay'],['7d','7 ngày'],['month','Tháng này'],['last','Tháng trước'],['year','Năm nay'],['all','Tất cả']];
function rng(k){const n=new Date(),s0=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
 if(k==='today')return[s0,Infinity];if(k==='7d')return[s0-6*864e5,Infinity];if(k==='month')return[new Date(n.getFullYear(),n.getMonth(),1).getTime(),Infinity];
 if(k==='year')return[new Date(n.getFullYear(),0,1).getTime(),Infinity];
 if(k==='last')return[new Date(n.getFullYear(),n.getMonth()-1,1).getTime(),new Date(n.getFullYear(),n.getMonth(),1).getTime()];return[0,Infinity]}
const perSeg=(el,val,cb)=>{el.innerHTML=PERS.map(([k,l])=>`<button data-p="${k}" class="${k===val?'on':''}">${l}</button>`).join('');el.onclick=e=>{const b=e.target.closest('[data-p]');if(b)cb(b.dataset.p)}};
