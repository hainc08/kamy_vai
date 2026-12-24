// Nơi làm việc của tài khoản (CR-047): người gắn một nơi chỉ nhận dữ liệu của nơi đó và chỉ ghi vào nơi đó. Hàm thuần.
// staff/<uid>.place: không có = mọi nơi, '' = cửa hàng chính, còn lại là mã chi nhánh.
const num = (v) => +v || 0, EPS = 0.005;
const r2 = (n) => Math.round((num(n) + Number.EPSILON) * 100) / 100;
const near = (a, b) => Math.abs(num(a) - num(b)) <= EPS;
const br = (d) => d?.br || "";
const branches = (db) => db.settings?.branches?.list || [];
/** Vai gắn được với một nơi. Admin, chủ shop, Quản lý luôn ở mọi nơi. */
export const PLACE_ROLES = ["brman", "accountant", "stock", "sales", "viewer", "cutter", "shipper"];
export const isPlace = (db, p) => p === "" || branches(db).some((b) => b?.id === p);

/** undefined = mọi nơi; chuỗi = đúng nơi đó; null = chưa vào được nơi nào (chi nhánh không còn, Quản lý chi nhánh chưa gắn chi nhánh). */
export function placeOf(db, u) {
  if (!PLACE_ROLES.includes(u?.role)) return undefined;
  const p = db.staff?.[u.uid]?.place;
  if (typeof p !== "string") return u.role === "brman" ? null : undefined;
  return isPlace(db, p) ? p : null;
}

/* ---------- gửi dữ liệu ---------- */
const OWN = new Set(["rolls", "moves", "partners", "payments", "expenses", "holds", "closings", "funds", "voids", "deliv", "porders", "cutjobs"]);
const pick = (d, keys) => Object.fromEntries(keys.filter((k) => d[k] !== undefined).map((k) => [k, d[k]]));
const ROLL = ["fab", "color", "lot", "n", "len", "left", "unit", "at", "br", "bulk", "ret"];
const PARTNER = ["kind", "role", "name", "same", "br", "cur", "rate", "ob", "obCny", "obAt", "obNote", "at"];
const trLive = (m) => m?.type === "tr" && ["wait", "recv", "rej", "ask"].includes(m.st);
/** Phiếu nhập, trả của NCC đã nối tên: nơi kia chỉ cần tổng nợ, không thấy từng món và giá nhập. */
const sumBuy = (buy) => { const R = new Map(); for (const b of buy || []) { const k = b?.cur === "cny" ? num(b.rate) : 0; R.set(k, num(R.get(k)) + num(b?.vnd)); } return [...R].map(([rate, vnd]) => (rate ? { cur: "cny", rate, vnd } : { cur: "vnd", vnd })); };
const noCost = (l) => { const { cost, cuts, ...o } = l || {}; return o; };
const costKey = (place) => place || "_"; // như stKey trong web/js/48-luong-nhan-vien.js

/** Hàm (bảng, id, bản ghi) → bản ghi như nơi `place` được thấy, undefined = không thấy. Trường của nơi khác liệt kê từng trường. */
export function lens(db, place) {
  const P = Object.entries(db.partners || {}), g = (p) => p.kind + "|" + p.same;
  const mine = new Set(P.filter(([, p]) => p?.same && br(p) === place).map(([, p]) => g(p)));
  const linked = new Set(P.filter(([, p]) => p?.same && br(p) !== place && mine.has(g(p))).map(([id]) => id)); // cùng một người ở nơi khác (CR-016)
  const toMe = (m) => m?.type === "tr" && (m.to || "") === place;
  return (c, id, d) => {
    if (!d) return undefined;
    if (c === "fabrics") return d;
    if (OWN.has(c) && br(d) === place) return d;
    switch (c) {
      case "rolls": return { ...pick(d, ROLL), ...(d.lost ? { lost: 1 } : {}) };
      case "partners": return linked.has(id) ? pick(d, PARTNER) : undefined;
      case "moves":
        if (toMe(d)) return d;
        if (linked.has(d.partner) || linked.has(d.shipTo)) { const { cost, imgs, ...m } = d; if (d.type === "in" || d.type === "rs") return { ...m, lines: [], ...(d.buy ? { buy: sumBuy(d.buy) } : {}) }; return { ...m, lines: (d.lines || []).map(noCost) }; }
        return trLive(d) ? { ...pick(d, ["type", "br", "to", "st", "at"]), lines: (d.lines || []).map((l) => ({ ...pick(l, ["fab", "color", "qty"]), cuts: (l.cuts || []).map((x) => pick(x, ["roll", "qty"])) })) } : undefined;
      case "payments": case "expenses": return linked.has(d.partner) || (d.move && toMe(db.moves?.[d.move])) ? d : undefined; // phí đi kèm đơn gửi tới mình: bị bỏ cùng đơn khi hủy
      case "voids": return toMe(d.m) ? d : undefined;
      case "deliv": return d.dest === place ? d : undefined;
      case "logs": return d.br === place ? d : undefined; // nhật ký trước CR-047 không ghi nơi: chỉ người ở mọi nơi xem
      case "chat": return d.br === place || d.to === place || (d.br === undefined && !d.auto) ? d : undefined;
      case "settings":
        if (id === "costs") { const k = costKey(place), s = d.staff?.[k]; return { ...d, items: (d.items || []).filter((x) => br(x) === place), staff: s ? { [k]: s } : {} }; }
        return ["shop", "branches", "chat"].includes(id) ? d : undefined;
      default: return undefined;
    }
  };
}

/* ---------- ghi ---------- */
const cutsOf = (m) => (m?.lines || []).flatMap((l) => (l?.cuts || []).map((x) => ({ ...x, fab: l.fab })));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const onlyImgs = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => k === "imgs" || k === "cut" || same(a[k], b[k])); // cut: người cắt chọn lại, không lưu trong phiếu
/** Phía nào được đi bước nào của đơn chuyển (CR-002, CR-011). Trạng thái có hợp lệ không thì quyen.mjs kiểm. */
const STEP = { from: { wait: ["ask"], recv: ["done", "ask"], rej: ["cx"], ask: ["wait", "recv"] }, to: { wait: ["recv", "rej"], ask: ["cx", "wait", "recv"] } };

/**
 * Gói lệnh của người gắn nơi `place`. Trả { error: 'place' } khi đụng tới nơi khác, hoặc { data: Map(thứ tự lệnh → bản ghi server đặt lại) }.
 * Đơn chuyển là chỗ duy nhất một nơi đổi kho nơi kia: chỉ theo đúng số trong phiếu, server tự tính.
 */
export function guard(ops, db, place) {
  const data = new Map(), bad = { error: "place" };
  const made = new Map(), back = new Map(), drop = new Set(), gone = new Set(); // cây sinh ở nơi nhận; số trả về cây ở nơi gửi; cây xóa theo phiếu; phiếu hủy
  const fresh = new Map(ops.filter((o) => o.c === "partners" && o.type !== "del").map((o) => [o.id, o.data]));
  for (const o of ops) {
    if (o.c !== "moves") continue;
    const m = db.moves?.[o.id], del = o.type === "del";
    if (m?.type !== "tr" || (br(m) !== place && (m.to || "") !== place)) continue;
    if (del ? !trLive(m) : o.data.st === "cx") {
      gone.add(o.id);
      if (m.st !== "cx") for (const x of cutsOf(m)) { if (br(db.rolls?.[x.roll]) === br(m)) back.set(x.roll, (back.get(x.roll) || 0) + num(x.qty)); const r = db.rolls?.[x.nr]; if (del && r && r.src === o.id && br(r) === (m.to || "") && near(r.left, r.len)) drop.add(x.nr); }
    } else if (!del && m.st === "recv" && o.data.st === "done") for (const x of cutsOf(o.data)) if (x.nr) made.set(x.nr, { ...x, to: m.to || "", src: o.id });
  }
  const at = (c, id) => db[c]?.[id] || ops.find((o) => o.c === c && o.id === id && o.type !== "del")?.data;
  // Cây sinh ở nơi nhận phải là cây mới, tạo trong chính gói này; cây trả về phải có lệnh cộng lại đi kèm.
  for (const id of made.keys()) if (db.rolls?.[id] || !ops.some((o) => o.c === "rolls" && o.id === id && o.type !== "del")) return bad;
  for (const [id, q] of back) if (q > EPS && db.rolls?.[id] && !ops.some((o) => o.c === "rolls" && o.id === id && o.type !== "del")) return bad;
  /** Đơn chuyển mới (hoặc khôi phục đơn đã hủy): từ bước chờ, sang nơi khác có thật, chỉ gồm cây của nơi mình. */
  const newTr = (d) => d.st === "wait" && (d.to || "") !== place && isPlace(db, d.to || "") && cutsOf(d).every((x) => x.nr === undefined && x.sq === undefined && at("rolls", x.roll) && br(at("rolls", x.roll)) === place);
  const REF = { partner: "partners", shipTo: "partners", move: "moves", exp: "expenses", hold: "holds" };
  for (const [i, o] of ops.entries()) {
    const { c, id } = o, prev = db[c]?.[id], del = o.type === "del", d = del ? undefined : o.data;
    if (c === "logs") { if (!del) data.set(i, { ...d, br: place }); continue; }
    if (c === "settings") {
      if (id === "costs" && !del) {
        const k = costKey(place), { [k]: _, ...others } = prev?.staff || {}, s = d.staff?.[k];
        data.set(i, { ...prev, items: [...(prev?.items || []).filter((x) => br(x) !== place), ...(Array.isArray(d.items) ? d.items : []).filter((x) => x && br(x) === place)], staff: { ...others, ...(s ? { [k]: s } : {}) } }); // thứ tự đổi được: quyen.mjs so không theo thứ tự
      } else if (id !== "shop" || place) return bad;
      continue;
    }
    if (!OWN.has(c)) continue; // mẫu vải dùng chung; bảng khác do quyen.mjs xét
    const own = (!prev || br(prev) === place) && (del || br(d) === place);
    if (c === "moves" && prev?.type === "tr" && !del && !onlyImgs(prev, d)) {
      const side = (s) => !!STEP[s][prev.st]?.includes(d.st);
      if (br(d) !== br(prev) || (d.to || "") !== (prev.to || "")) return bad;
      if (!trLive(prev)) { if (!own || prev.st !== "cx" || d.type !== "tr" || !newTr(d)) return bad; continue; }
      if (!((br(prev) === place && side("from")) || ((prev.to || "") === place && side("to")))) return bad;
      continue;
    }
    if (c === "moves" && own && !prev && !del && d.type === "tr") { if (!newTr(d)) return bad; continue; }
    if (own && c === "moves" && !del && (d.type === "tr" || prev?.type === "tr") && !(prev && onlyImgs(prev, d))) return bad; // đơn chuyển đã xong, phiếu loại khác: không ghi đè
    if (own) {
      if (c === "closings" && !(place ? id.startsWith(place + "_") : !id.includes("_"))) return bad;
      if (c === "partners" && !del && (d.same || "") !== (prev?.same || "")) return bad;
      if (c === "voids" && !del && br(d.m) !== place) return bad;
      if (!del) for (const [k, t] of Object.entries(REF)) if (d[k] && d[k] !== prev?.[k] && at(t, d[k]) && br(at(t, d[k])) !== place) return bad;
      continue;
    }
    // Còn lại là bản ghi của nơi khác: chỉ khi đi cùng một bước của đơn chuyển giữa hai nơi.
    if (c === "moves" && prev?.type === "tr" && (prev.to || "") === place && (del ? gone.has(id) : d.cut === undefined)) continue;
    if (c === "voids" && !del && !prev && gone.has(id) && d.type === "tr" && same(d.m, db.moves[id])) continue;
    if ((c === "expenses" || c === "payments") && del && gone.has(prev?.move)) continue;
    if (c === "rolls") {
      const m = made.get(id), src = m && db.rolls?.[m.roll];
      if (del ? drop.has(id) : m && !prev && src && br(d) === m.to && d.src === m.src && d.fab === src.fab && (d.color || "") === (src.color || "") && near(d.left, m.qty) && near(d.len, m.qty) && num(d.cost) === num(src.cost)) continue;
      if (!del && prev && back.has(id)) { data.set(i, { ...prev, left: r2(num(prev.left) + back.get(id)) }); continue; }
    }
    return bad;
  }
  return { data };
}
