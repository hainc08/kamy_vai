# Kamy vải – Kế hoạch 3: Bảo mật phía server

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nhân viên gọi thẳng API không làm được điều giao diện không cho làm: quyền chi tiết kiểm ở server, PIN kiểm ở server, giới hạn số lần đăng nhập và nhập PIN sai.

**Architecture:** Hai module thuần mới trong `local/`: `gioi-han.mjs` (đếm lần sai theo khóa, có đồng hồ tiêm vào) và `quyen.mjs` (quyền của người dùng, được ghi bản ghi nào, lệnh ghi nào cần PIN). `local/server.mjs` gọi hai module này ở `/api/login`, `/api/pin` (mới), `/api/set`, `/api/delete`, và bỏ `settings/shop.liqh` khỏi dữ liệu gửi xuống. Trình duyệt chỉ đổi một chỗ: `pinOk` hỏi server qua `window.claude.pin` khi có.

**Tech Stack:** Node 22 (`node:test`, `node:crypto`), Playwright (đã có), không thêm thư viện.

**Spec:** `docs/superpowers/specs/2026-12-18-kamy-web-service-design.md` mục 8, phần "Kế hoạch 3: thiết kế bảo mật phía server". Kiểm kê chỗ ghi dữ liệu: bảng ở Task 2.

## Global Constraints

- Nhánh `feat/bao-mat-server` từ `dev`, xong gộp vào `dev`, **chỉ push `dev`**. Không đụng `main`, `demo`, `prod`.
- Không đổi giao diện. Thay đổi trong `web/` duy nhất: `pinOk` (`web/js/00-nen.js`).
- Chủ cửa hàng (và chế độ `KAMY_AUTH=none` của demo, nơi ai cũng là chủ) **không bị** kiểm quyền chi tiết hay PIN ở server.
- Golden master và ảnh chụp giao diện không đổi; cấm `npm run golden:update`.
- Test chỉ dùng dữ liệu giả, `KAMY_DB=file`. Không thêm thư viện.
- Mã băm PIN mặc định khi shop chưa đặt: `LIQH0 = '96a03d1c2b876afcc4f1b989a66dfded975555383dd55c2c52be2ee8863fa4fb'`, băm `SHA-256('kv:' + pin.trim())` hex (giống `pinHash` trong `web/js/00-nen.js`).
- Giới hạn: 5 lần sai / 15 phút → khóa 15 phút. PIN đúng có hiệu lực 2 phút.

## Review Focus

1. **Chặn nhầm thao tác hợp lệ của nhân viên** (một lần bán có ghi `moves`, `rolls`, `payments`, `expenses`, `holds`, `partners`, `logs`): test giao diện Task 4 bán hàng bằng vai "Bán hàng" và hủy phiếu bằng PIN.
2. **Ghi đè cả bản ghi làm mất `liqh`**: nhân viên lưu ⚙ Thông tin cửa hàng gửi `{...SHOP}` không có `liqh` → server phải giữ `liqh` cũ (Task 3).
3. **Lộ mã băm qua đường khác**: `snapshot` lúc mở, `op` khi có ghi, gửi lại snapshot khi đổi quyền (Task 3).
4. **Khóa đăng nhập bị lợi dụng để khóa người khác**: khóa theo email; đúng mật khẩu trong lúc khóa vẫn 429; email khác không bị ảnh hưởng (Task 1).
5. **Nhân viên vừa bị thu hồi quyền**: quyền đọc lại từ `staff`/`invites` mỗi lần ghi, không lưu đệm (Task 2).

---

### Task 1: Giới hạn số lần thử, khóa đăng nhập sai

**Files:**
- Create: `local/gioi-han.mjs`, `test/server/gioi-han.test.mjs`, `test/server.login.test.mjs`
- Modify: `local/server.mjs` (`/api/login`)

**Interfaces:**
- Produces: `makeLimiter({ max = 5, windowMs = 15*60e3, lockMs = 15*60e3, now = Date.now } = {})` → `{ blocked(key): number /* ms còn khóa, 0 = không */, fail(key): void, reset(key): void }`.

- [ ] **Step 1: Unit test** (`test/server/gioi-han.test.mjs`, đồng hồ giả `let t = 0; now: () => t`):
  - `4 lần sai chưa khóa`: 4 × `fail('a')` → `blocked('a') === 0`.
  - `lần sai thứ 5 khóa 15 phút`: 5 × `fail` → `blocked('a') === 15*60e3`; `t += 60e3` → `14*60e3`.
  - `hết khóa thì đếm lại`: khóa rồi `t += 15*60e3` → `0`; thêm 1 `fail` → vẫn `0`.
  - `lần sai cũ quá 15 phút không tính`: 4 `fail`, `t += 15*60e3 + 1`, 1 `fail` → `0`.
  - `reset xóa đếm`: 4 `fail`, `reset`, 4 `fail` → `0`.
  - `khóa riêng từng key`: 5 `fail('a')` → `blocked('b') === 0`.
- [ ] **Step 2:** `node --test test/server/gioi-han.test.mjs` → FAIL (không có module).
- [ ] **Step 3:** Viết `local/gioi-han.mjs` (Map key → mảng mốc sai + mốc hết khóa).
- [ ] **Step 4: Test API** (`test/server.login.test.mjs`, `startServer()` mặc định chế độ mật khẩu):
  - `sai mật khẩu 5 lần thì khóa`: tạo `a@x.vn` (đăng nhập lần đầu), 5 lần sai → 401; lần 6 **đúng** mật khẩu → `429`, `json.error` chứa `Thử lại sau`, có header `Retry-After` (giây, > 0).
  - `khóa theo email`: lúc `a@x.vn` bị khóa, `b@x.vn` đăng nhập được (200).
  - `đúng mật khẩu xóa đếm`: 4 sai, 1 đúng, 4 sai, đúng → 200.
- [ ] **Step 5:** Chạy → đỏ. Nối vào `/api/login` (khóa theo email đã chuẩn hóa; chỉ sai mật khẩu mới `fail`; đúng thì `reset`). Chạy → xanh, `npm test` xanh.
- [ ] **Step 6: Commit** `server: khóa đăng nhập sau 5 lần sai mật khẩu`.

---

### Task 2: Quyền ghi chi tiết của nhân viên kiểm ở server

**Files:**
- Create: `local/quyen.mjs`, `test/server/quyen.test.mjs`, `test/server.quyen.test.mjs`
- Modify: `local/server.mjs` (`canWrite` → dùng `quyen.mjs`, truyền `data` và bản ghi cũ)

**Interfaces:**
- Produces:
  - `RIGHT_KEYS` = `['k_edit','k_cost','n_in','n_ret','b_out','b_price','p_view','p_edit','p_pay','d_view','d_cancel','e_edit','r_view','a_shop']`
  - `rightsOf(db, u)` → `{ owner: boolean, member: boolean, rights: Record<string, boolean> }`: chủ → mọi quyền; nhân viên → `db.staff[u.uid]?.rights ?? db.invites[u.email]?.rights ?? {}` (staff thắng invite); không phải thành viên → `member:false`.
  - `canWriteDoc(who, c, id, data, prev, del)` → `boolean`. `who` = kết quả `rightsOf` + `uid`. `data` là bản ghi mới (`undefined` khi xóa), `prev` bản ghi cũ hoặc `undefined`.

Bảng quyền (nhân viên cần **ít nhất một** quyền trong ô; `—` = chỉ chủ):

| Bảng | Ghi (set) | Xóa |
|---|---|---|
| `fabrics` | k_edit, n_in, n_ret, d_cancel | k_edit |
| `rolls` | k_edit, n_in, n_ret, b_out, d_cancel | k_edit, n_in, n_ret, b_out, d_cancel |
| `moves` | theo `type` của bản ghi (mới, xóa thì cũ): `in` n_in · `ret` n_ret · `rs` n_in · `out` b_out · `tr` b_out · `adj` k_edit, n_in · `open` k_edit, n_in · loại khác — | d_cancel; `open` thêm k_edit, n_in |
| `moves` chỉ đổi `imgs` (mọi trường khác giống `prev`) | d_cancel, b_out, n_in, n_ret | |
| `partners` | p_edit, n_in, n_ret, b_out, p_pay; đổi `ob`/`obCny` so với `prev` cần p_pay | p_edit |
| `payments` | b_out, n_in, n_ret, p_pay, e_edit, d_cancel | p_pay, d_cancel |
| `expenses` | b_out, e_edit, d_cancel | e_edit, d_cancel |
| `holds` | b_out, d_cancel | d_cancel |
| `funds` | p_pay | — |
| `closings` | p_pay, r_view | — |
| `logs` | mọi thành viên | — |
| `members` | mọi thành viên, chỉ `id === uid` | như ghi |
| `settings/shop` | a_shop; `liqh` khác `prev.liqh` → — | — |
| `settings/costs` | e_edit | — |
| `settings/*` khác, `staff`, `invites`, bảng lạ | — | — |

- [ ] **Step 1: Unit test** `test/server/quyen.test.mjs`, dùng vai trò của app (`ROLES` trong `web/js/00-nen.js`: `sales = b_out,p_view,d_view`; `stock = k_edit,n_in,n_ret,d_view`; `cashier = b_out,b_price,p_view,p_edit,p_pay,d_view,r_view,k_cost,e_edit`; `viewer = []`):
  - `chủ ghi mọi bảng`, `người lạ không ghi gì`.
  - `rightsOf: staff thắng invite`, `chỉ có invite thì dùng invite`.
  - `bán hàng ghi được một phiếu bán` (moves `out`, rolls, payments, expenses, holds, partners mới, logs) và `không ghi được` moves `in`, `funds`, `settings/shop`, xóa `moves`, xóa `partners`.
  - `thủ kho`: moves `in`/`ret`/`adj`/`open`, fabrics, xóa fabrics → được; moves `out`, payments xóa → không.
  - `chỉ xem`: mọi bảng nghiệp vụ → không; `logs`, `members/<uid mình>` → được; `members/<uid khác>` → không.
  - `đổi nợ đầu kỳ cần p_pay`: `sales` set partners có `prev {ob:0}` → `data {ob:500000}` → không; `cashier` → được; `sales` tạo partners mới không có `ob` → được.
  - `chỉ đổi ảnh`: `sales` set moves `in` chỉ khác `imgs` → được; khác cả `total` → không.
  - `settings/shop`: `a_shop` gửi không có `liqh` → được; gửi `liqh` khác → không. `settings/costs` với e_edit → được; `settings/branches` → không.
  - `moves loại lạ`: `type:'xyz'` với mọi quyền nhân viên → không.
- [ ] **Step 2:** Chạy → FAIL (không có module).
- [ ] **Step 3:** Viết `local/quyen.mjs` theo bảng trên.
- [ ] **Step 4:** Chạy unit → xanh.
- [ ] **Step 5: Test API** `test/server.quyen.test.mjs`: chủ `chu@x.vn` đăng nhập trước (chế độ mở: người đầu là chủ), ghi `invites/nv@x.vn {email, role:'sales', rights:{b_out:true,p_view:true,d_view:true}}`, nhân viên đăng nhập:
  - `nhân viên bán hàng ghi phiếu bán được` → `/api/set moves/m1 {type:'out',…}` 200.
  - `nhân viên bán hàng không nhập hàng được` → moves `type:'in'` **403** `permission-denied`.
  - `chủ thu hồi quyền thì bị chặn ngay` → chủ `/api/delete invites/nv@x.vn` → nhân viên ghi moves `out` → 403.
  - `nhân viên có a_shop lưu được thông tin cửa hàng` → (sửa lỗi cũ: trước đây 403).
- [ ] **Step 6:** Chạy → đỏ (server cũ cho mọi thành viên ghi). Nối `canWriteDoc` vào `/api/set`, `/api/delete` (đọc `prev = db[c]?.[id]`, quyền đọc mới mỗi lần). Chạy → xanh. `npm test`: ca cũ `server.api` "nhân viên ghi được bảng nghiệp vụ" mời nhân viên **không có quyền nào** (`{role:'ban'}`), nay đúng là 403 → sửa ca đó cấp `rights:{b_out:true,…}` cho đúng bảng nghiệp vụ nó ghi (thay đổi có chủ ý, ghi ruling). Ca "không ghi được settings, staff, invites" vẫn đúng (không có `a_shop`).
- [ ] **Step 7: Commit** `server: kiểm quyền chi tiết của nhân viên khi ghi`.

---

### Task 3: PIN kiểm ở server

**Files:**
- Modify: `local/quyen.mjs` (thêm `needsPin`), `local/server.mjs` (`/api/pin`, vé PIN, bỏ `liqh` khi gửi xuống, giữ `liqh` khi ghi), `local/kamy-shim.js` (`window.claude.pin`), `web/js/00-nen.js` (`pinOk`)
- Test: `test/server/quyen.test.mjs` (thêm), `test/server.pin.test.mjs`

**Interfaces:**
- Consumes: `makeLimiter` (Task 1), `canWriteDoc`, `rightsOf` (Task 2).
- Produces:
  - `needsPin(c, data, prev, del)` → `boolean` (chỉ xét với nhân viên; chủ không bao giờ cần).
  - `POST /api/pin {pin}` → `200 {ok:true}` | `200 {ok:false}` | `429 {ok:false, error:'Nhập sai mật mã quá nhiều lần. Thử lại sau N phút.'}`. Chỉ thành viên (khác: 403).
  - Lệnh ghi cần PIN mà không có vé → `403 {error:'pin-required'}`.
  - `window.claude.pin(v)` → `Promise<boolean>`.

`needsPin` đúng khi:

| Bảng | Điều kiện |
|---|---|
| `fabrics` | xóa |
| `moves` | set có `liq` truthy mà `prev` chưa có `liq`; set có `qa` truthy và (`type==='open'` hoặc `ob` truthy); xóa, trừ khi `prev.type==='open'` và `!prev.qa` |
| `rolls` | xóa, trừ khi `prev.open` truthy |
| `partners` | xóa; set có `prev` mà `ob` hoặc `obCny` khác `prev` (coi thiếu là 0) **và** `prev.ob`/`prev.obCny` đã có giá trị |
| `payments` | xóa; set có `prev` mà `amount`, `dir`, `method` hoặc `partner` khác `prev` |
| `expenses` | xóa; set có `prev` mà `amount` khác `prev` |
| `holds` | set `status==='cancel'` mà `prev.status!=='cancel'` |
| `moves`, `payments`, `expenses` | set có `prev` mà số `imgs` ít hơn `prev.imgs` |
| `funds` | xóa |

- [ ] **Step 1: Unit test `needsPin`** (thêm vào `test/server/quyen.test.mjs`), mỗi dòng bảng một ca đúng và một ca sai gần nó: vd `xóa moves out cần PIN` / `xóa moves open không qa thì không`; `bán thường không cần PIN` / `phiếu thanh lý cần PIN`; `gán phiếu cho khoản cọc (chỉ đổi move) không cần PIN` / `sửa số tiền cần PIN`; `nợ đầu kỳ lần đầu không cần PIN` / `đổi nợ đầu kỳ đã có cần PIN`; `hủy giữ hàng cần PIN`; `xóa cây tồn kỳ trước (open) không cần PIN`.
- [ ] **Step 2:** Chạy → đỏ. Viết `needsPin`. Chạy → xanh.
- [ ] **Step 3: Test API** `test/server.pin.test.mjs` (chủ + nhân viên `d_cancel,b_out,d_view` như Task 2; chủ đặt `settings/shop {name:'Shop thử', liqh: sha256('kv:2468')}`):
  - `nhân viên không thấy mã băm PIN`: snapshot `/api/events` của nhân viên **và của chủ** không có `settings.shop.liqh`; `name` vẫn có. Chủ ghi lại `settings/shop` → sự kiện `op` gửi cho nhân viên không có `liqh`.
  - `lưu thông tin cửa hàng không làm mất PIN`: chủ ghi `settings/shop {name:'Shop mới'}` (thiếu `liqh`) → `/api/pin {pin:'2468'}` vẫn `ok:true`.
  - `sai PIN`: `{pin:'1111'}` → `{ok:false}`.
  - `hủy phiếu cần PIN`: nhân viên xóa `moves/m1` (type `out`) khi chưa nhập PIN → 403 `pin-required`; `/api/pin 2468` → `ok:true`; xóa lại → 200.
  - `chủ không bị đòi PIN`: chủ xóa `moves/m2` không nhập PIN → 200.
  - `sai PIN 5 lần thì khóa`: 5 × sai → lần 6 đúng PIN → 429.
  - `shop chưa đặt PIN thì so với LIQH0`: server không có `settings/shop.liqh`, `/api/pin {pin:'2468'}` → `ok:false` (khác `LIQH0`). (Mã gốc của `LIQH0` không nằm trong repo; ca "đúng" đã có ở trên khi chủ đặt `liqh`.)
- [ ] **Step 4:** Chạy → đỏ. Sửa server:
  - `/api/pin`: so `sha256('kv:'+pin.trim())` với `db.settings?.shop?.liqh || LIQH0`, so sánh `timingSafeEqual`; khóa theo `uid` bằng `makeLimiter`; đúng → `pinUntil.set(uid, now + 2*60e3)`.
  - Ghi: nhân viên (không phải chủ) mà `needsPin(...)` và `pinUntil.get(uid) < now` → 403 `pin-required`.
  - Gửi xuống (`snapshotFor`, `broadcast`): bản sao `settings.shop` bỏ `liqh`.
  - Ghi `settings/shop` thiếu `liqh` mà `prev.liqh` có → giữ `prev.liqh` (cả khi lưu xuống store).
- [ ] **Step 5:** Trình duyệt: `kamy-shim.js` thêm `pin: async v => (await fetch('/api/pin', {method:'POST', headers:{'content-type':'application/json'}, credentials:'same-origin', body: JSON.stringify({pin:String(v??'')})}).then(r=>r.json()).catch(()=>({}))).ok === true` vào `window.claude`; `web/js/00-nen.js` `pinOk`: nếu `window.claude?.pin` là hàm thì `return await window.claude.pin(v)` (sau kiểm rỗng như cũ), không thì giữ cách cũ (artifact gốc).
- [ ] **Step 6:** Chạy → xanh. `npm test` xanh (golden, ảnh chụp giao diện không đổi; test cũ có nhập PIN trong giao diện vẫn xanh vì server kiểm `LIQH0`/`liqh` như trình duyệt cũ).
- [ ] **Step 7: Commit** `server: kiểm PIN ở server, không gửi mã băm PIN xuống trình duyệt`.

---

### Task 4: Nhân viên dùng giao diện không bị chặn nhầm

**Files:**
- Create: `test/features/nhan-vien.test.mjs`
- Modify (nếu cần): `test/helpers/app.mjs` (tùy chọn `cookie` cho `openApp`, đặt cookie `kamy_sid` vào context trước khi mở)

**Interfaces:** Consumes Task 1–3. `openApp(url, { cookie })`.

- [ ] **Step 1: Test giao diện** (server chế độ mật khẩu, dữ liệu `shop-basic`; chủ đăng nhập, cấp quyền qua API; mở app bằng cookie nhân viên; theo dõi mọi phản hồi `/api/set`, `/api/delete` của trang):
  - `nhân viên bán hàng lập phiếu bán`: vai `sales`, bán 1 dòng như test `test/features/nho-gia.test.mjs` đang bán → phiếu mới có trong dữ liệu (đọc qua API của chủ), **không** phản hồi 403 nào, `app.errors` rỗng.
  - `nhân viên có quyền hủy phiếu hủy được bằng PIN`: vai `sales` + `d_cancel`; mở phiếu vừa bán, Hủy phiếu, nhập PIN của shop → phiếu mất khỏi dữ liệu, không 403.
  - `nhân viên chỉ xem không thấy nút bán và không ghi được`: vai `viewer` → `#nav [data-v=ban]` ẩn; gọi `fetch('/api/set', moves out)` từ trang → 403.
- [ ] **Step 2:** Chạy. Nếu đỏ vì server chặn nhầm (403 trên thao tác hợp lệ): đó là lỗi bảng quyền Task 2/3 → thêm ca vào unit test `quyen.test.mjs` tái hiện, sửa bảng, ghi ruling. Không nới test.
- [ ] **Step 3:** `npm test` xanh. Commit `test: nhân viên bán, hủy phiếu bằng PIN qua giao diện`.

---

### Task 5: Tài liệu, review bảo mật, gộp vào `dev`

**Files:** `docs/05-KIEN-TRUC.md` (API: `/api/pin`, mã 429, `pin-required`; bảng "Bảo mật: đang hở gì": dòng quyền, PIN, đăng nhập chuyển sang "đã vá ở kế hoạch 3", thêm dòng còn hở: giá vốn gửi xuống cho nhân viên, PIN băm không muối trong DB, khóa nằm trong bộ nhớ); `docs/01-SPEC-CHUC-NANG.md` mục 2.4 (PIN kiểm ở server, chủ không bị server đòi PIN); spec mục 8 (kế hoạch 3 ✅); `CLAUDE.md`, skill `kamy-dev` (thêm chỗ ghi mới vào app → cập nhật bảng quyền `local/quyen.mjs` và test).

- [ ] **Step 1:** Thêm ca `test/docs.test.mjs` `tài liệu nói quyền ghi nằm ở local/quyen.mjs`: `CLAUDE.md`, `docs/05-KIEN-TRUC.md`, skill `kamy-dev` chứa `local/quyen.mjs`. Đỏ → sửa tài liệu → xanh.
- [ ] **Step 2:** Bản sạch (worktree tạm, `npm ci && npm test`) xanh.
- [ ] **Step 3:** Review cả nhánh: reviewer mới (code-reviewer) **và** `/security-review`. Critical/Important sửa theo TDD.
- [ ] **Step 4:** Gộp vào `dev`, `npm test` trên `dev`, push **chỉ** `dev`. Khởi động lại server trên máy.
