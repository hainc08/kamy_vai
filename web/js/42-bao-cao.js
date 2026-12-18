/* ================= BÁO CÁO ================= */
const ECAT={rent:'Thuê mặt bằng',salary:'Lương nhân công',ship:'Vận chuyển, giao hàng',util:'Điện, nước, mạng',comm:'Hoa hồng, cò',mkt:'Quảng cáo, khuyến mãi',pack:'Bao bì, dụng cụ',tax:'Thuế, phí',other:'Khác'};
const ym=t=>{const d=new Date(t||Date.now());return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const fixTot=()=>(COSTS.items||[]).reduce((a,x)=>a+(+x.amount||0),0);
const fixMissing=()=>{const m=ym();return (COSTS.items||[]).filter(x=>+x.amount>0&&!EX.some(e=>e.fixed===x.key&&e.month===m))};
function pnl(a,z){const inR=t=>t>=a&&t<z;let sales=0,disc=0,retv=0,cogs=0,loss=0,nOut=0,buy=0,lq={n:0,rev:0,cost:0},sLoss=0,sGain=0;const sd=[];const q={},byF={},byC={};
 for(const m of MV){if(!inR(m.at))continue;
  if(m.type==='out'){nOut++;sales+=+(m.sub??m.total)||0;disc+=+m.disc||0;if(m.liq){lq.n++;lq.rev+=+m.total||0;lq.cost+=+m.cost||0}
   for(const l of m.lines||[]){for(const c of l.cuts||[])if(c.book!=null){const d=(+c.book-c.qty)*(+c.cost||0);if(d>0)sLoss+=d;else sGain-=d;sd.push({at:m.at,no:m.no,fab:l.fab,color:l.color,roll:c.roll,book:+c.book,act:c.qty,v:Math.round(-d)})}
    cogs+=+l.cost||0;const u=un(F[l.fab]);q[u]=(q[u]||0)+l.qty;const k=l.fab;const x=(byF[k]=byF[k]||{q:0,amt:0,cost:0});x.q+=l.qty;x.amt+=l.qty*l.price;x.cost+=+l.cost||0}
   const c=m.partner||'';byC[c]=(byC[c]||0)+(+m.total||0)}
  if(m.type==='ret'){retv+=+m.total||0;for(const l of m.lines||[]){cogs-=(+l.cost||0)*l.qty;const u=un(F[l.fab]);q[u]=(q[u]||0)-l.qty}}
  if(m.type==='in')buy+=+m.total||0;if(m.type==='rs'){buy-=+m.total||0;loss+=(+m.cost||0)-(+m.total||0)}
  if(m.type==='adj'&&!m.ob)for(const l of m.lines||[])loss+=((+l.from||0)-(+l.to||0))*(+l.cost||0)}
 const ex={};let exT=0;for(const e of EX){if(!inR(e.at))continue;const v=+e.amount||0;ex[e.cat||'other']=(ex[e.cat||'other']||0)+v;exT+=v}
 sLoss=Math.round(sLoss);sGain=Math.round(sGain);const rev=sales-disc-retv,gp=rev-cogs,np=gp-loss-sLoss+sGain-exT;
 return{sales,disc,retv,rev,cogs,gp,loss,sLoss,sGain,sd,ex,exT,np,nOut,buy,q,byF,byC,lq}}
let RP='month';
/* ----- Tồn quỹ: tiền mặt, tài khoản. Số dư = các lần nhập, bổ sung, rút, đặt lại (bảng funds) + tiền thu, chi từ lúc nhập số dư lần đầu ----- */
const FACC={cash:'Tiền mặt',bank:'Tài khoản'};
const canFund=()=>!!db&&(full||R('p_pay'));
function fundBal(){const t0=FU.length?Math.min(...FU.map(x=>+x.at||0)):Infinity,b={cash:0,bank:0};
 for(const x of FU)b[x.acc==='bank'?'bank':'cash']+=+x.amount||0;
 for(const y of PY){if(!(y.at>=t0)||y.method==='none')continue;const v=+y.amount||0;b[y.method==='transfer'?'bank':'cash']+=y.dir==='in'?v:-v}
 for(const e of EX){if(!(e.at>=t0)||e.partner||e.hold||e.method==='none')continue;b[e.method==='transfer'?'bank':'cash']-=+e.amount||0}
 return{cash:Math.round(b.cash),bank:Math.round(b.bank),t0,on:FU.length>0}}
/* Vốn thực tế: chưa trừ công nợ = hàng trong kho (giá vốn) + khách đang nợ + tiền mặt + tài khoản; sau khi trừ công nợ = trừ tiếp nợ NCC và chi phí còn nợ */
function realCap(){let sv=0,kd=0,sd=0,xd=0;for(const r of Object.values(RL))if(r.left>EPS)sv+=r.left*(+r.cost||0);
 for(const [id,p] of Object.entries(PA)){const b=balance(id);if(b<=0)continue;if(p.kind==='supplier')sd+=b;else if(p.kind==='service')xd+=b;else kd+=b}
 const F0=fundBal(),cash=F0.on?F0.cash:0,bank=F0.on?F0.bank:0;sv=Math.round(sv);const gross=sv+kd+cash+bank;return{sv,kd,cash,bank,fon:F0.on,sd,xd,gross,net:gross-sd-xd,tot:gross}}
/* Vốn ban đầu = tồn vải đầu kỳ (phiếu DK, tồn kỳ trước, theo giá vốn) + nợ khách đầu kỳ − nợ NCC đầu kỳ − chi phí còn nợ đầu kỳ */
function capInfo(){let st=0,n=0,adj=0;for(const m of MV){if(m.type==='open'&&inBr(m)){n++;for(const l of m.lines||[])st+=Math.round((+l.qty||0)*(+l.cost||0))}else if(m.type==='adj'&&m.ob&&inBr(m))for(const l of m.lines||[])adj+=Math.round(((+l.to||0)-(+l.from||0))*(+l.cost||0))}st+=adj;const c0=cash0();
 let kc=0,sc=0,xc=0,nk=0,ns=0,nx=0;for(const p of Object.values(PA)){const o=Math.round(+p.ob||0);if(!o)continue;if(p.kind==='supplier'){sc+=o;ns++}else if(p.kind==='service'){xc+=o;nx++}else{kc+=o;nk++}}
 return{st,n,adj,kc,sc,xc,nk,ns,nx,cash:c0.cash,bank:c0.bank,tot:c0.cash+c0.bank+st+kc-sc-xc}}