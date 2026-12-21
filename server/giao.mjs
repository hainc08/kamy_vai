// Luật đơn bàn giao (CR-019): bảng deliv. Hàm thuần: không đọc, không ghi kho dữ liệu; server.mjs gọi rồi ghi cả gói.
// Trạng thái: wait Chờ giao, ask Xin hủy, sent Chờ xác nhận (đã giao, kho đã trừ), done Đã xong, cancel Đã hủy.
// Đơn không bao giờ chứa giá. Đơn đi khách có `partner`, đơn đi chi nhánh có `dest` ('' = cửa hàng chính).

const EPS = 0.005;
const num = (v) => +v || 0;
const r2 = (n) => Math.round((num(n) + Number.EPSILON) * 100) / 100;
const text = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error, more) => ({ error, ...more });
const pad = (n) => String(n).padStart(2, "0");

/** Số phiếu theo giờ Việt Nam, dạng như slipNo trong web/js/00-nen.js. taken(no): số đã dùng. */
export function slipNo(prefix, at, taken) {
  const d = new Date(at + 7 * 3600e3);
  const no = `${prefix}${String(d.getUTCFullYear()).slice(2)}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}-${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
  let k = no;
  for (let i = 2; taken(k); i++) k = no + "-" + i;
  return k;
}

/** Đơn chưa xong: hàng của đơn còn liên quan tới kho. */
export const delivOpen = (d) => ["wait", "ask", "sent"].includes(d?.st);
export const isBranch = (d) => typeof d?.dest === "string";
const cutsOf = (lines) => (Array.isArray(lines) ? lines : []).flatMap((l) => l?.cuts || []);
const sumBy = (cuts, q) => { const o = {}; for (const x of cuts) o[x.roll] = r2((o[x.roll] || 0) + num(q(x))); return o; };
const hist = (d, who, now, act, txt = "") => [...(d?.hist || []), { at: now, by: who.name, act, txt }];
const without = (d, ...keys) => { const n = { ...d }; for (const k of keys) delete n[k]; return n; };

/** Chỉ giữ các trường của dòng hàng. null = sai dạng. */
function cleanLines(lines, fabrics) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 200) return null;
  const out = [];
  for (const l of lines) {
    if (!l || !Object.hasOwn(fabrics || {}, l.fab) || !Array.isArray(l.cuts) || !l.cuts.length || l.cuts.length > 500) return null;
    const cuts = [];
    for (const x of l.cuts) {
      if (typeof x?.roll !== "string" || typeof x.qty !== "number" || !(r2(x.qty) > 0)) return null;
      cuts.push({ roll: x.roll, qty: r2(x.qty), ...(x.whole ? { whole: 1 } : {}), ...(x.bulk ? { bulk: 1 } : {}) });
    }
    out.push({ fab: l.fab, color: text(l.color, 80), whole: l.whole ? 1 : 0, cuts });
  }
  return out;
}

/**
 * Tạo đơn, hoặc sửa đơn còn chờ giao (`prev`). Ai được gọi thì server.mjs đã kiểm quyền b_out.
 * @param who { uid, name, owner } @param c { now, rolls, fabrics, partners, places: {id: tên}, crew: {uid: tên}, taken }
 */
export function makeDeliv(data, prev, who, c) {
  if (prev && prev.st !== "wait") return fail("conflict");
  const br = text(data.br, 200), to = isBranch(data);
  if (prev && br !== (prev.br || "")) return fail("giao-to");
  if (!Object.hasOwn(c.places, br)) return fail("giao-to");
  const p = !to && Object.hasOwn(c.partners || {}, data.partner) ? c.partners[data.partner] : null;
  if (to ? data.dest === br || !Object.hasOwn(c.places, data.dest) : p?.kind !== "customer" || (p.br || "") !== br) return fail("giao-to");
  const lines = cleanLines(data.lines, c.fabrics);
  if (!lines) return fail("invalid-argument");
  for (const l of lines) for (const x of l.cuts) if (c.rolls?.[x.roll]?.fab !== l.fab || (c.rolls[x.roll].br || "") !== br) return fail("giao-stock");
  for (const [id, q] of Object.entries(sumBy(cutsOf(lines), (x) => x.qty))) if (q > num(c.rolls[id].left) + EPS) return fail("giao-stock");
  const ship = Math.round(num(data.ship)), shipTo = text(data.shipTo, 200);
  if (ship < 0 || (ship > 0 && !shipTo) || (shipTo && (!Object.hasOwn(c.partners || {}, shipTo) || c.partners[shipTo].kind !== "service"))) return fail("giao-ship");
  // Chỉ chủ shop chọn người giao; người khác tạo thì chưa giao cho ai, sửa thì giữ người cũ.
  const crew = who.owner ? text(data.who, 200) : prev?.who || "";
  if (who.owner && crew && !Object.hasOwn(c.crew, crew)) return fail("giao-who");
  return { deliv: {
    no: prev?.no || slipNo("BG", c.now, c.taken), ...(br ? { br } : {}), ...(to ? { dest: data.dest } : { partner: data.partner }),
    lines, shipTo, ship, phone: text(data.phone, 40), addr: text(data.addr, 300), note: text(data.note, 500),
    who: crew, whoName: crew ? (who.owner ? c.crew[crew] : prev.whoName) : "", st: "wait", ...(prev?.why ? { why: prev.why } : {}),
    hist: hist(prev, who, c.now, prev ? "edit" : "new"), at: prev?.at ?? c.now, by: prev ? prev.by : who.name, byId: prev ? prev.byId : who.uid,
  } };
}

/** Số thật từng cây (cùng thứ tự với lines) → dòng hàng đã giao và kho sau khi trừ. */
function takeOut(d, real, rolls) {
  const good = Array.isArray(real) && real.length === d.lines.length && real.every((a, i) => Array.isArray(a) && a.length === d.lines[i].cuts.length && a.every((q) => typeof q === "number" && Number.isFinite(q) && q >= 0));
  if (!good) return fail("invalid-argument");
  const cuts = d.lines.flatMap((l, i) => l.cuts.map((x, j) => ({ i, j, roll: x.roll, qty: r2(real[i][j]) })));
  const need = sumBy(cuts, (x) => x.qty), left = (id) => num(rolls?.[id]?.left);
  if (!cuts.some((x) => x.qty > 0)) return fail("giao-zero");
  const lack = cuts.filter((x) => x.qty > 0 && need[x.roll] > left(x.roll) + EPS).map((x) => ({ i: x.i, j: x.j, left: left(x.roll) }));
  if (lack.length) return fail("giao-stock", { lack });
  const lines = d.lines.map((l, i) => {
    // Cây nguyên mà giao không hết cây thì là cắt, phần dư còn trong kho.
    const kept = l.cuts.map((x, j) => { const { whole, ...y } = x, qty = r2(real[i][j]); return { ...y, qty, ...(whole && qty >= left(x.roll) - EPS ? { whole: 1 } : {}) }; }).filter((x) => x.qty > 0);
    return { ...l, whole: l.whole && kept.every((x) => x.whole || x.bulk) ? 1 : 0, cuts: kept };
  }).filter((l) => l.cuts.length);
  const out = {};
  for (const [id, q] of Object.entries(need)) if (q > 0) out[id] = { ...rolls[id], left: r2(Math.max(0, left(id) - q)) };
  return { lines, rolls: out };
}

/** Trả kho đúng số đã trừ (cộng vào số đang có: cây có thể vừa kiểm lại, bán tiếp). */
function putBack(d, rolls) {
  const out = {};
  for (const [id, q] of Object.entries(sumBy(cutsOf(d.real), (x) => x.qty))) if (rolls?.[id]) out[id] = { ...rolls[id], left: r2(num(rolls[id].left) + q) };
  return out;
}

/** Phiếu chuyển của đơn đi chi nhánh: giống hệt phiếu lập ở Bán vải (trSave trong web/js/27-chuyen-hang.js). */
function transfer(d, lines, who, c) {
  const no = slipNo("CK", c.now, c.taken), br = d.br || "";
  const L = lines.map((l) => {
    const cuts = l.cuts.map((x) => ({ roll: x.roll, qty: x.qty, cost: num(c.rolls[x.roll].cost), ...(x.whole ? { whole: 1 } : {}), ...(x.bulk ? { bulk: 1 } : {}) }));
    return { fab: l.fab, color: l.color, qty: r2(cuts.reduce((a, x) => a + x.qty, 0)), price: 0, amt: 0, cost: Math.round(cuts.reduce((a, x) => a + x.qty * x.cost, 0)), whole: l.whole, cuts };
  });
  const move = { type: "tr", no, partner: "", br, to: d.dest, lines: L, sub: 0, disc: 0, total: 0, cost: L.reduce((a, l) => a + l.cost, 0), ship: d.ship, shipM: "debt", ...(d.shipTo ? { shipTo: d.shipTo } : {}), shipPaid: 0, st: "wait", note: d.note, at: c.now, by: who.name, deliv: c.id };
  const expense = d.ship > 0 ? { cat: "ship", amount: d.ship, method: "cash", note: `Chi phí chuyển hàng sang ${c.places[d.dest] || "Chi nhánh đã xóa"} phiếu ${no}`, partner: d.shipTo, move: c.moveId, at: c.now, by: who.name, ...(br ? { br } : {}) } : undefined;
  return { move, expense };
}

const FROM = { assign: ["wait"], sent: ["wait"], ask: ["wait"], keep: ["ask"], back: ["sent"], cancel: ["wait", "ask", "sent"] };
/**
 * Một bước của đơn. Trả { deliv, rolls?, move?, expense? } hoặc { error, lack? }.
 * @param who { uid, name, owner, worker } @param c như makeDeliv, thêm id (của đơn), moveId (cho phiếu chuyển)
 */
export function stepDeliv(d, act, args, who, c) {
  if (!Object.hasOwn(FROM, act)) return fail("invalid-argument");
  if (!d) return fail("conflict");
  const mine = !!who.worker && d.who === who.uid, author = !who.worker && d.byId === who.uid && act === "cancel" && d.st === "wait";
  if (act === "sent" || act === "ask" ? !mine : !who.owner && !author) return fail("permission-denied");
  if (!FROM[act].includes(d.st)) return fail("conflict");
  // from: số dòng lịch sử máy đó đang thấy. Đơn vừa được sửa thì không nhận, kẻo số mét ghi nhầm cây.
  if (args?.from !== undefined && args.from !== (d.hist || []).length) return fail("conflict");
  const why = text(args?.why, 200);
  if (["ask", "back", "cancel"].includes(act) && !why) return fail("giao-why");
  const go = (st, txt, more) => ({ ...without(d, "why"), st, ...more, hist: hist(d, who, c.now, act, txt) });
  if (act === "assign") {
    const to = text(args?.to, 200);
    if (to && !Object.hasOwn(c.crew, to)) return fail("giao-who");
    return { deliv: { ...d, who: to, whoName: to ? c.crew[to] : "", hist: hist(d, who, c.now, act, to ? c.crew[to] : "chưa giao cho ai") } };
  }
  if (act === "ask") return { deliv: go("ask", why, { why }) };
  if (act === "keep") return { deliv: go("wait") };
  if (act === "back") {
    const on = Object.hasOwn(c.crew, d.who); // người giao đã bị khóa, xóa: đơn chờ giao người khác
    return { deliv: without(go("wait", why, { why, ...(on ? {} : { who: "", whoName: "" }) }), "real"), rolls: putBack(d, c.rolls) };
  }
  if (act === "cancel") return { deliv: go("cancel", why, { why }), ...(d.st === "sent" ? { rolls: putBack(d, c.rolls) } : {}) };
  const { error, lack, lines, rolls } = takeOut(d, args?.real, c.rolls);
  if (error) return fail(error, lack && { lack });
  if (!isBranch(d)) return { deliv: go("sent", "", { real: lines }), rolls };
  if (!Object.hasOwn(c.places, d.dest)) return fail("giao-to");
  const t = transfer(d, lines, who, c);
  return { deliv: go("done", t.move.no, { real: lines, move: c.moveId }), rolls, ...t };
}

/**
 * Chủ shop chốt đơn bằng phiếu bán hoặc phiếu chuyển lập ở màn Bán vải. `m` = phiếu mới trong cùng gói, id `moveId`;
 * c.rolls = kho trước gói, c.after(id) = cây sau gói. Kho phải trừ đúng số trên phiếu, đã trả lại số người giao trừ.
 */
export function closeDeliv(d, moveId, m, who, c) {
  if (!who.owner) return fail("permission-denied");
  if (!d || !["wait", "sent"].includes(d.st) || !m) return fail("conflict");
  if (m.deliv !== c.id || (m.br || "") !== (d.br || "") || (isBranch(d) ? m.type !== "tr" || (m.to || "") !== d.dest : m.type !== "out" || m.partner !== d.partner)) return fail("giao-to");
  const back = d.st === "sent" ? sumBy(cutsOf(d.real), (x) => x.qty) : {}, out = sumBy(cutsOf(m.lines), (x) => x.book ?? x.qty);
  for (const id of new Set([...Object.keys(back), ...Object.keys(out)])) {
    const r = c.rolls?.[id];
    if (!r) { if (out[id]) return fail("conflict"); continue; }
    if (Math.abs(num(r.left) + (back[id] || 0) - (out[id] || 0) - num(c.after(id)?.left)) > EPS) return fail("conflict");
  }
  return { deliv: { ...without(d, "why"), st: "done", move: moveId, hist: hist(d, who, c.now, "done", text(m.no, 60)) } };
}

/** Tài khoản người giao bị khóa hoặc xóa: đơn chưa giao về "Chưa giao cho ai". Trả [{ id, deliv }]. */
export function freeCrew(delivs, uid, by, now) {
  return Object.entries(delivs || {}).filter(([, d]) => d.who === uid && ["wait", "ask"].includes(d.st))
    .map(([id, d]) => ({ id, deliv: { ...d, who: "", whoName: "", hist: hist(d, { name: by }, now, "free", `tài khoản ${d.whoName} ngừng dùng`) } }));
}

export const vnDay = (t) => Math.floor((num(t) + 7 * 3600e3) / 864e5);
export const rollName = (r) => (r?.bulk ? "Tồn kỳ trước" : `${r?.lot ? `Lô ${r.lot} · ` : ""}cây ${r?.n || "?"}`);
/** Tên nơi: '' = cửa hàng chính. */
export function placeName(db, id) {
  if (!id) return "Cửa hàng chính";
  return (db.settings?.branches?.list || []).find((b) => b.id === id)?.name || "Chi nhánh đã xóa";
}
/**
 * Phần dữ liệu duy nhất gửi xuống máy của người giao `uid`: đơn của mình còn phải giao, và đơn đã giao trong hôm nay (giờ Việt Nam).
 * Liệt kê từng trường, không chép cả bản ghi: thêm trường mới vào đơn cũng không tự lọt xuống máy này.
 */
export function workView(uid, db, now) {
  const place = (id) => placeName(db, id);
  const out = {};
  for (const [id, d] of Object.entries(db.deliv || {})) {
    if (d.who !== uid || !(delivOpen(d) || d.st === "done")) continue;
    const gone = d.st === "sent" || d.st === "done", end = gone ? (d.hist || []).findLast((h) => h.act === "sent" || h.act === "done")?.at : 0;
    if (gone && vnDay(end) !== vnDay(now)) continue;
    const real = cutsOf(d.real).slice(); // số thật nhận lại đúng cây, cây trùng thì theo thứ tự
    const take = (roll) => { const i = real.findIndex((x) => x.roll === roll); return i < 0 ? 0 : real.splice(i, 1)[0].qty; };
    out[id] = {
      no: d.no, st: d.st, to: isBranch(d) ? place(d.dest) : db.partners?.[d.partner]?.name || "", from: place(d.br || ""),
      phone: d.phone || "", addr: d.addr || "", ship: db.partners?.[d.shipTo]?.name || "", note: d.note || "", why: d.why || "", n: (d.hist || []).length, at: d.at, ...(gone ? { end } : {}),
      ...(["wait", "doing"].includes(db.cutjobs?.[id]?.st) ? { cut: db.cutjobs[id].st } : {}), // còn chờ cắt: chưa giao được
      lines: (d.lines || []).map((l) => {
        const f = db.fabrics?.[l.fab];
        return { name: [f?.code, f?.name].filter(Boolean).join(" "), color: l.color || "", unit: f?.unit || "m",
          cuts: l.cuts.map((x) => ({ roll: rollName(db.rolls?.[x.roll]), qty: x.qty, left: num(db.rolls?.[x.roll]?.left), ...(d.real ? { real: take(x.roll) } : {}) })) };
      }),
    };
  }
  return out;
}

/** Dòng tự động trong khung nhắn tin khi đơn mới lập, xong, hoặc hủy (đơn không có giá nên dòng này cũng vậy). '' = bước này không báo. */
export function delivNews(d, db) {
  const branch = (db.settings?.branches?.list || []).find((b) => b.id === d.dest)?.name;
  const to = isBranch(d) ? branch || (d.dest ? "Chi nhánh" : "Cửa hàng chính") : db.partners?.[d.partner]?.name || "khách";
  const head = d.hist?.length === 1 ? "Báo hàng" : { done: "Đã xong đơn", cancel: "Hủy đơn" }[d.st];
  if (!head) return "";
  const items = (lines) => lines.map((l) => { const f = db.fabrics?.[l.fab]; return `${f?.code || "?"} ${l.color} ${String(r2(l.cuts.reduce((a, x) => a + num(x.qty), 0))).replace(".", ",")} ${f?.unit || "m"}`; }).join(", ");
  return `${head} ${d.no} cho ${to}: ${d.st === "cancel" ? d.why || "" : items(d.real || d.lines)}`.slice(0, 600);
}
