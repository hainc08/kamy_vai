/* ================= NHẮN TIN NHÓM (CR-019): một khung chung cho admin, chủ shop, Bán hàng, Thủ kho ở mọi nơi ================= */
/* Bảng chat: {text, by, byId, role, at, deliv?, auto?}. Tên, vai, giờ do server ghi. Tin đã đọc nhớ ở máy này theo giờ của tin cuối */
let NTL=[],NTN=200,NTA=null;
const ntKey=()=>'kv_chat_'+(me||''),ntGet=k=>{try{return localStorage.getItem(k)}catch{return null}},ntSet=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const ntBell=()=>ntGet('kv_chuong')!=='0';
const ntNew=()=>{const s=+ntGet(ntKey())||0;return NTL.reduce((n,m)=>n+(m.at>s&&m.byId!==me?1:0),0)};
const ntOpen=()=>cur()==='bangiao'&&DVT==='chat'&&document.visibilityState!=='hidden';
/* máy mở lần đầu: tin cũ coi như đã đọc */
function ntGot(L){const last=NTL.at(-1)?.at,had=NTL.length>0||ntGot.on;NTL=L.sort((a,b)=>a.at-b.at);ntGot.on=1;if(ntGet(ntKey())===null)ntSet(ntKey(),String(NTL.at(-1)?.at||0));
 if(had&&ntBell()&&NTL.some(m=>m.at>(last||0)&&m.byId!==me))ntDing()}
function ntDing(){try{NTA=NTA||new (window.AudioContext||window.webkitAudioContext)();if(NTA.state==='suspended')return NTA.resume().catch(()=>{});const o=NTA.createOscillator(),g=NTA.createGain(),t=NTA.currentTime;o.frequency.value=880;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(NTA.destination);o.start(t);o.stop(t+.36)}catch{}}
const ntDay=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?'Hôm nay':d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'})};
function ntRender(){/* chỉ tính tin của người khác: tin mình vừa gửi tạm mang giờ máy này, có thể chạy nhanh */
 const seen=NTL.findLast(m=>m.byId!==me)?.at;if(ntOpen()&&seen)ntSet(ntKey(),String(Math.max(+ntGet(ntKey())||0,seen)));
 $('#chb').textContent=ntBell()?'🔔':'🔕';$('#chb').setAttribute('aria-pressed',ntBell()?'true':'false');$('#chb').title=ntBell()?'Đang có chuông. Bấm để tắt':'Đang tắt chuông. Bấm để bật';
 const q=norm($('#chq').value),A=q?NTL.filter(m=>norm(m.text+' '+m.by).includes(q)):NTL,L=A.slice(-NTN),el=$('#chl'),low=el.scrollHeight-el.scrollTop-el.clientHeight<60||!el.childElementCount;let day='';
 const h=(A.length>L.length?'<button class="btn g s" data-chm>Xem tin cũ hơn</button>':'')+L.map(m=>{const d=ntDay(m.at),mine=m.byId===me,t=new Date(m.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}),sep=d===day?'':`<div class="day">${day=d}</div>`;
  if(m.auto)return sep+`<button class="au" data-cho="${esc(m.deliv||'')}">🚚 ${esc(m.text)} <small>${esc(m.by)} · ${t}</small></button>`;
  return sep+`<div class="msg ${mine?'u':'a'}"><small>${mine?'':esc(m.by)+' · '+esc((TKR[m.role]||'').toLowerCase())+' · '}${t}</small><p>${esc(m.text)}</p>${mine||full?`<button class="md" data-chd="${esc(m.id)}">Xóa</button>`:''}</div>`}).join('')||`<div class="empty">${q?'Không có tin nào khớp.':'Chưa có tin nhắn. Tin ở đây mọi người ở cửa hàng và chi nhánh đều thấy, trừ người giao hàng.'}</div>`;
 if(el._h!==h){el._h=h;el.innerHTML=h}if(low)el.scrollTop=el.scrollHeight}
async function ntSend(){const t=$('#cht'),v=t.value.trim(),b=$('#chs');if(!v||!need())return;busy(b,true);
 try{await db.collection('chat').doc().set({text:v,by:myName,byId:me,role:myRole,at:Math.max(Date.now(),(NTL.at(-1)?.at||0)+1)});if(t.value.trim()===v)t.value='';$('#chl').scrollTop=1e9}catch(e){toast('Chưa gửi được, chữ vẫn còn trong ô: '+wErr(e),5000)}finally{busy(b,false)}}
$('#chs').onclick=ntSend;
$('#cht').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(hover:hover)').matches){e.preventDefault();ntSend()}};
$('#chq').oninput=()=>{NTN=200;ntRender()};
$('#chb').onclick=()=>{ntSet('kv_chuong',ntBell()?'0':'1');ntRender();if(ntBell())ntDing()};
$('#chl').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if('chm' in b.dataset){NTN+=300;const el=$('#chl'),h=el.scrollHeight;ntRender();el.scrollTop=el.scrollHeight-h;return}
 if('cho' in b.dataset)return dvView(b.dataset.cho);
 if(b.dataset.chd&&await ask('Xóa tin nhắn này với mọi người?','Xóa'))db.collection('chat').doc(b.dataset.chd).delete().catch(er=>toast('Chưa xóa được: '+wErr(er),5000))};
document.addEventListener('visibilitychange',()=>{if(ntOpen())ntRender()});
