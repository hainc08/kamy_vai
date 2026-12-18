# Kamy vải – Kế hoạch 2: Tách `index.html` thành mã nguồn

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `index.html` (một file 567 KB) thành mã nguồn đọc được trong `web/` (trang khung, CSS, các file JS theo khu chức năng, một file công thức), app chạy **y hệt** (golden master số liệu và ảnh chụp giao diện không đổi), công thức có unit test chạy bằng Node không cần trình duyệt.

**Architecture:** Server ghép `web/js/*.js` theo thứ tự tên file thành **một** khối `{ … }` và phục vụ ở `/app.js`, nên cách chạy của trình duyệt giống hệt khối script cũ (mọi hàm trong khối dùng được ngay từ đầu, biến `let/const` không lọt ra ngoài). Không bước build, không framework. Công thức gom vào `web/js/10-cong-thuc.js`, chỉ đọc biến trạng thái, nên test Node nạp riêng nó (cùng file nền) trong `vm` để unit test và để đối chiếu với golden master.

**Tech Stack:** Node 22 (`node:test`, `node:vm`), Playwright (đã có), server hiện có `local/server.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-18-kamy-web-service-design.md` (mục 5, 6, 8, 9). Kế hoạch trước: `docs/superpowers/plans/2026-12-18-kamy-01-nen-tang.md`.

## Global Constraints

- **Nhánh:** `feat/tach-index` tách từ `dev`, xong gộp vào `dev`. Không commit `main`. Không đụng nhánh `demo`, `prod` (demo không bị ảnh hưởng vì chạy từ nhánh `demo`).
- **Không đổi hành vi, không đổi giao diện, không thêm tính năng.** Chỉ di chuyển mã. Không sửa một ký tự logic nào trong lúc tách; sửa lỗi (kể cả LT-001) để kế hoạch sau.
- **Cấm `npm run golden:update`** trong kế hoạch này. `test/golden/*.snapshot.json` của kế hoạch 1 là chuẩn; ảnh chụp giao diện tạo ở Task 1 **từ app cũ** rồi cũng không được tạo lại sau đó.
- Không thêm thư viện. Không bước build, không bundler.
- Test không cần MySQL (`KAMY_DB=file`). Chỉ dữ liệu giả. Repo công khai: không commit `.env*`, `*.xlsx`.
- Tài liệu tiếng Việt, theo giọng `docs/00`, `docs/05`.
- Giai đoạn này không đăng nhập trên máy (`local/.env` có `KAMY_AUTH=none`); test vẫn tự đặt chế độ của mình.

## Review Focus

1. **Thứ tự nạp:** hàm khai báo ở file sau nhưng được gọi lúc nạp ở file trước. Khối ghép giữ nguyên ngữ nghĩa; ảnh chụp giao diện + golden + `app.errors` rỗng canh (Task 3, 4).
2. **Đường dẫn tĩnh bị lợi dụng:** `/app.css/../local/.env`, `/%2e%2e/local/.env`, `/web/../package.json` phải 404, không lộ file ngoài `web/` (Task 2).
3. **Trình duyệt giữ bản cũ sau khi cập nhật:** `/app.js`, `/app.css`, trang khung trả `Cache-Control: no-cache` (Task 2, 3).
4. **Xuống dòng CRLF / BOM:** `autocrlf=true` trên máy này. File trong `web/` luôn LF (`.gitattributes`), `/app.js` không chứa `\r` hay BOM (Task 3).
5. **Server chạy từ thư mục khác** (Hostinger đặt cwd khác): đường dẫn `web/` tính theo vị trí file server, không theo cwd (Task 2).

---

## File Structure

| File | Trách nhiệm |
|---|---|
| `web/index.html` | Trang khung: `<head>` (meta, font), thân trang (HTML các màn), `<link href="/app.css">`, `<script src="/app.js">` |
| `web/app.css` | Toàn bộ CSS (trước nằm trong `<style>`) |
| `web/js/NN-<khu>.js` | Mã JS chia theo khu đánh dấu `/* ===== … ===== */` của file cũ; `NN` là thứ tự ghép |
| `web/js/10-cong-thuc.js` | Công thức nghiệp vụ: tồn kho, công nợ (VND, tệ), lãi lỗ, quỹ, vốn, lương, chốt ngày, nhớ giá |
| `.gitattributes` | `web/** text eol=lf` |
| `local/server.mjs` (sửa) | Phục vụ `web/index.html` (chèn shim), `/app.css`, `/app.js` (ghép), file tĩnh khác trong `web/` |
| `index.html` (xóa ở Task 3) | Bản gốc còn trong lịch sử git |
| `test/helpers/app.mjs` (sửa) | Móc `__kamy` chèn vào `/app.js`; tùy chọn `clock`, `blockFonts` |
| `test/golden/ui.capture.mjs`, `test/golden/ui.test.mjs`, `test/golden/ui.snapshot.json` | Ảnh chụp giao diện (vị trí, màu, cỡ chữ từng phần tử) |
| `test/helpers/core.mjs` | Nạp công thức trong Node (`vm`) |
| `test/core/*.test.mjs` | Unit test công thức; đối chiếu golden |
| `test/server.web.test.mjs` | Test phục vụ `web/` |

---

### Task 1: Ảnh chụp giao diện từ app cũ

Lưới an toàn thứ hai cạnh golden số liệu: tách CSS/JS mà lệch một pixel bố cục hay một màu là test đỏ.

**Files:**
- Modify: `test/helpers/app.mjs`
- Create: `test/golden/ui.capture.mjs`, `test/golden/ui.test.mjs`, `test/golden/ui.snapshot.json`

**Interfaces:**
- Consumes: `startServer`, `openApp`, `FIXTURE_DIR`.
- Produces:
  - `openApp(url, { branch?, viewport?, clock?: number, blockFonts?: boolean })` — `clock`: `page.clock.setFixedTime(clock)` trước khi tải; `blockFonts`: chặn `fonts.googleapis|fonts.gstatic` (route abort) để chữ dự phòng luôn giống nhau giữa các lần chạy.
  - `captureUi(url, { viewport }) -> Promise<Record<view, Row[]>>`, `Row = [path, x, y, w, h, color, background, fontSize, fontWeight, display]`, số làm tròn tới 1 px. `view` ∈ `kho, nhap, ban, khach, don, nhanvien, baocao`, mở bằng `#nav [data-v="<view>"]`. `path` = chuỗi `tag#id.class` từ `body` xuống. Chỉ phần tử hiển thị (`offsetParent !== null` hoặc `position:fixed`) trong `#v-<view>`, `header`, `#nav`.
  - Biến `UPDATE_UI=1` ghi ảnh chụp (chỉ dùng ở Task 1).

- [ ] **Step 1: Viết test `ui.test.mjs`** — với `[[390, 844], [1280, 800]]`: `startServer({ env: { KAMY_AUTH: 'none' }, seedDir: FIXTURE_DIR })`, `captureUi` với `clock = Date.UTC(2026, 11, 19, 2)` (09:00 ngày 19/12 giờ VN), `blockFonts: true`; khẳng định `errors` rỗng và `deepEqual(actual[key], snapshot[key])` với `key = '<w>x<h>/<view>'`. Khi lệch: ghi bản thực tế ra `os.tmpdir()/kamy-ui-actual.json` và nêu tên đường dẫn trong thông báo lỗi.
- [ ] **Step 2: Chạy `node --test test/golden/ui.test.mjs`** — Expected: FAIL (chưa có `captureUi` / ảnh chụp).
- [ ] **Step 3: Viết `openApp` (clock, blockFonts) và `captureUi`.**
- [ ] **Step 4: `UPDATE_UI=1 node --test test/golden/ui.test.mjs` rồi chạy thường 3 lần** — Expected: lần đầu ghi file; 3 lần sau PASS. Không ổn định (khác nhau giữa các lần) thì tìm nguồn lệch (đồng hồ, hiệu ứng, font) và loại bỏ, không nới so sánh.
- [ ] **Step 5: Kiểm ngược:** sửa tạm một màu trong `<style>` của `index.html` → test đỏ; hoàn tác.
- [ ] **Step 6: `npm test` xanh, commit** `test: ảnh chụp giao diện của app cũ (7 màn, điện thoại và máy tính)`.

---

### Task 2: Server phục vụ thư mục `web/` và tách CSS

**Files:**
- Create: `web/app.css`, `.gitattributes`, `test/server.web.test.mjs`
- Modify: `local/server.mjs`, `index.html` (bỏ `<style>…</style>`, thêm `<link rel="stylesheet" href="/app.css">` đúng chỗ thẻ cũ)

**Interfaces:**
- Produces (server): `GET /app.css` → nội dung `web/app.css`, `text/css; charset=utf-8`, `Cache-Control: no-cache`. File tĩnh khác: `GET /<tên>` → `web/<tên>` khi `<tên>` khớp `/^[a-z0-9][a-z0-9_.-]*\.(css|js|png|svg|ico|webmanifest)$/i` sau khi giải mã URL; mọi thứ khác ngoài các route đã có → 404 `not_found`. Đường dẫn `web/` = `path.join(HERE, '..', 'web')` (theo vị trí `server.mjs`).

- [ ] **Step 1: Viết `server.web.test.mjs`:**
  - `GET /app.css` → 200, `content-type` bắt đầu `text/css`, `cache-control` = `no-cache`, thân = `fs.readFileSync('web/app.css')`.
  - `GET /%2e%2e/local/.env`, `/app.css/../local/.env`, `/..%2Flocal%2F.env`, `/web/../package.json` → 404, thân không chứa `MYSQL`.
  - Server khởi động với cwd là thư mục tạm (thêm tùy chọn `cwd` cho `startServer`) vẫn trả `/app.css` 200.
- [ ] **Step 2: Chạy, thấy FAIL** (404 cho `/app.css`).
- [ ] **Step 3: Cắt nguyên văn nội dung giữa `<style>` và `</style>` sang `web/app.css`** (byte-for-byte, kiểm bằng so sánh chuỗi trong một lệnh Node một lần), thêm `<link>`; thêm `.gitattributes` (`web/** text eol=lf`); thêm route trong `server.mjs`.
- [ ] **Step 4: `npm test`** — Expected: tất cả PASS, gồm golden số liệu và `ui.test.mjs`.
- [ ] **Step 5: Commit** `web: tách CSS ra web/app.css, server phục vụ web/`.

---

### Task 3: Tách JS thành `web/js/*.js`, server ghép thành `/app.js`

**Files:**
- Create: `web/index.html` (từ `index.html`, thay khối `<script>{…}</script>` bằng `<script src="/app.js"></script>`), `web/js/NN-*.js`
- Delete: `index.html`
- Modify: `local/server.mjs` (`APP_HTML` → `web/index.html`; chèn shim trước `<script src="/app.js">`; route `/app.js`), `test/helpers/app.mjs` (móc chèn vào `/app.js`), `test/server.api.test.mjs` (ca chèn shim), `test/server.web.test.mjs`

**Interfaces:**
- Produces (server): `GET /app.js` → `"{\n" + files.map(read).join("\n") + "\n}\n"` với `files` = `web/js/*.js` sắp theo tên; `text/javascript; charset=utf-8`; `no-cache`. Đọc lại mỗi lần gọi (sửa file là thấy ngay, không cần khởi động lại).
- Produces (test): `injectHook(js)` chèn `HOOK` trước dấu `}` cuối của `/app.js`; `openApp` chặn route `/app.js` thay cho trang HTML.

- [ ] **Step 1: Viết test (đỏ):** trong `server.web.test.mjs`: `/app.js` 200, đúng content-type, `no-cache`, thân bắt đầu `{\n`, kết thúc `\n}\n`, không chứa `\r` hay `\uFEFF`, bằng chuỗi ghép kỳ vọng tính từ `web/js`. Trong `server.api.test.mjs`: trang `/` chứa `<script src="/kamy-shim.js"></script>` **đứng trước** `<script src="/app.js"></script>`.
- [ ] **Step 2: Chạy, thấy FAIL.**
- [ ] **Step 3: Tách bằng một script tạm (không commit):** cắt thân khối (giữa `<script>\n{` và `}\n</script>`) tại mỗi dòng bắt đầu `/* ================= `; mỗi đoạn thành `web/js/NN-<tên>.js`, `NN` = 00, 05, 10… theo thứ tự xuất hiện (chừa chỗ chèn), `<tên>` = chữ không dấu, viết thường, gạch nối, rút từ tiêu đề khu (ví dụ `20-kho.js`, `25-doi-tac.js`). Đoạn trước khu đầu tiên là `00-nen.js`. Ghi LF. **Kiểm một lần:** ghép theo đúng quy tắc server ra đúng thân khối cũ (so sánh sau khi đổi CRLF→LF). Ghi kết quả so sánh vào sổ theo dõi.
- [ ] **Step 4: Server + móc test như Interfaces.** Xóa `index.html` gốc.
- [ ] **Step 5: `npm test`** — Expected: tất cả PASS (golden số liệu, ảnh chụp giao diện, tính năng, móc), `app.errors` rỗng.
- [ ] **Step 6: Mở `npm start` (KAMY_AUTH=none) bằng Playwright một lần, bấm qua 7 màn, không lỗi console.**
- [ ] **Step 7: Commit** `web: tách JS theo khu chức năng, server ghép thành /app.js`.

---

### Task 4: Gom công thức vào `web/js/10-cong-thuc.js`, nạp được trong Node

**Files:**
- Create: `web/js/10-cong-thuc.js`, `test/helpers/core.mjs`, `test/core/nap.test.mjs`
- Modify: các file `web/js/*.js` có hàm bị dời

**Interfaces:**
- Dời **nguyên văn** (cắt–dán, không sửa) sang `10-cong-thuc.js`: khối "tồn kho" (`recsOf` … `pName`), khối "công nợ" (`balance` … `cnyBal`), `paidOf`, `pnl`, `fundBal`, `realCap`, `isOpenFU`, `cash0`, `capInfo`, `stNet`, `dkey`, `daySum`, `lastSale`, và những hàm/hằng thuần mà chúng gọi nếu đang nằm trong file giao diện. Không dời hàm nào đụng `document`, `$`, `db`.
- Produces (test): `loadCore() -> { set(state), fn }` trong `test/helpers/core.mjs`:
  - đọc `web/js/00-nen.js` + `web/js/10-cong-thuc.js`, bọc `{ … ; globalThis.__core = { set(s){ …gán F, RL, MV, PA, PY, EX, FU, COSTS, CL, BR, BP… từ s }, stockOf, balance, cnyBal, pnl, fundBal, realCap, capInfo, cash0, daySum, dkey, stNet, lastSale, paidOf, scope } }`, chạy trong `vm.createContext` riêng mỗi lần gọi. `loadCore` đặt `process.env.TZ = 'Asia/Ho_Chi_Minh'` trước khi chạy (Node áp dụng ngay; mỗi file test là một tiến trình riêng) để ngày giờ giống trình duyệt của test.
  - `set({ fabrics, rolls, moves, partners, payments, expenses, funds, holds, costs, branches, br })` nhận dữ liệu thô dạng bảng (như `db/*.json`) và dựng trạng thái giống phần "KẾT NỐI DỮ LIỆU" của app: `F = fabrics`, `RAW.RL/PA/H` = object, `RAW.MV` = mảng có `id`, sắp `at` giảm dần, `RAW.PY/EX/FU` = mảng có `id`, `COSTA` = `costs` hoặc `{items:[]}`, `BRS` = `branches.list`, `BR = br ?? ''`, rồi gọi `scope()`.

- [ ] **Step 1: Viết `nap.test.mjs` (đỏ):** `loadCore()` không ném lỗi; `set` với dữ liệu `test/fixtures/shop-basic/db/*.json`, `br: ''`, rồi kết quả **bằng golden** `test/golden/shop-basic.snapshot.json` (`''` nhánh): `stock` (mọi mẫu), `partners` (`balance`, `cny`), `fund`, `cap`, `realCap`, `pnl.all`. Làm lại với `br: CN1` so với phần `CN1` của golden. Cách tính khóa và `pnl.all` giống hệt `test/golden/capture.mjs` (dùng chung một hàm, không chép).
- [ ] **Step 2: Chạy, thấy FAIL** (chưa có `10-cong-thuc.js` / `core.mjs`).
- [ ] **Step 3: Dời hàm, viết `core.mjs`.** Hàm nào cần thêm để nạp được trong Node thì dời thêm, ghi tên vào sổ theo dõi. Nếu `00-nen.js` có lệnh chạy lúc nạp đụng `document`/`localStorage` ngoài `try`, tách nó thành `00-nen.js` (hằng, hàm thuần, biến trạng thái) và `02-nen-giao-dien.js` (phần đụng DOM) — chỉ cắt–dán theo thứ tự cũ, ghép lại vẫn ra đúng khối cũ.
- [ ] **Step 4: `npm test`** — Expected: tất cả PASS (Node == trình duyệt == golden).
- [ ] **Step 5: Commit** `web: gom công thức vào 10-cong-thuc.js, nạp được trong Node`.

---

### Task 5: Unit test công thức

Dữ liệu tay, nhỏ, số tính sẵn. Mọi mốc thời gian trong ngày `D = Date.UTC(2026, 11, 17, 17)` (0 giờ 18/12 giờ VN) + vài giờ.

**Files:**
- Create: `test/core/cong-thuc.test.mjs`

**Interfaces:** Consumes `loadCore()` (Task 4).

Dữ liệu chung `S`:
- `fabrics.fa = { code:'A01', unit:'m', colors:['Đen','Trắng','Đỏ'], cost:40000 }`
- `rolls`: `r1 {fab:'fa',color:'Đen',len:50,left:50,cost:40000}`, `r2 {fab:'fa',color:'Đen',len:30,left:10,cost:40000}`, `r3 {fab:'fa',color:'Đen',len:20,left:0,cost:40000}`, `b1 {fab:'fa',color:'Trắng',bulk:1,left:25,cost:42000}`
- `partners`: `kh {kind:'customer',ob:100000}`, `ncc {kind:'supplier'}`, `xe {kind:'service'}`, `q {kind:'supplier',cur:'cny',rate:'3500'}`
- `moves`: `m1 {type:'out',partner:'kh',sub:520000,disc:20000,total:500000,lines:[{fab:'fa',color:'Đen',qty:10,price:52000,cost:400000}],at:D+10h}`; `m2 {type:'ret',partner:'kh',total:50000,lines:[{fab:'fa',color:'Đen',qty:1,cost:40000}],at:D+11h}`; `m3 {type:'in',partner:'ncc',total:1000000,shipTo:'xe',ship:100000,at:D+8h}`; `m4 {type:'in',partner:'q',total:3500000,buy:[{cur:'cny',rate:3500,vnd:3500000}],at:D+9h}`
- `payments`: `p1 {partner:'kh',dir:'in',amount:200000,method:'cash',move:'m1',at:D+12h}`; `p2 {partner:'ncc',dir:'out',amount:300000,method:'transfer',at:D+13h}`; `p3 {partner:'q',dir:'out',amount:700000,method:'cash',at:D+14h}`
- `expenses`: `e1 {partner:'xe',amount:50000,cat:'ship',at:D+15h}`; `e2 {amount:30000,cat:'util',method:'cash',at:D+16h}`
- `funds`: `f1 {acc:'cash',amount:1000000,kind:'set',note:'Số dư ban đầu',at:D+1h}`

- [ ] **Step 1: Viết test (mỗi ý một test):**
  - `tồn theo mẫu`: `stockOf('fa')` → `n 2, q 85, bq 25, v 3450000, ln 0`; `by['Đen'] {n:2,q:60}`, `by['Trắng'] {n:0,q:25,bq:25}`, `by['Đỏ'] {n:0,q:0}`.
  - `công nợ khách`: `balance('kh') === 350000`. `công nợ NCC trừ cước`: `balance('ncc') === 600000`. `công nợ dịch vụ: chi phí + cước`: `balance('xe') === 150000`.
  - `NCC tính theo tệ`: `cnyBal('q') === 800`, `balance('q') === 2800000`, `cnyBal('kh') === null`.
  - `lãi lỗ`: `pnl(D, D+864e5)` → `sales 520000, disc 20000, retv 50000, rev 450000, cogs 360000, gp 90000, exT 80000, np 10000, nOut 1, buy 4500000`.
  - `tồn quỹ`: `fundBal()` → `cash 470000, bank -300000, on true`.
  - `chốt ngày`: `daySum(D)` → `nOut 1, out 500000, ret 50000, nIn 2, inv 4500000, debt 300000, q {m:10}`; `daySum(D+864e5).nOut === 0`; `dkey(D) === '20261218'`.
  - `lương`: `stNet({sal:6000000,off:'2'},30) === 5600000`; `off:'1,5'` → `5700000`; `days 0` → `6000000`; `off:'40'` → `0`.
  - `cửa hàng rỗng`: `set({})` → `fundBal()` `{cash:0,bank:0,on:false}`, `pnl(0, 1e15).np === 0`, `balance('khong-co') === 0`.
- [ ] **Step 2: Chạy `node --test test/core/cong-thuc.test.mjs`.** Đây là test mô tả hành vi có sẵn: ca nào đỏ thì **số mong đợi sai hoặc hiểu sai công thức** — đọc lại code, sửa số trong test, ghi lý do vào sổ theo dõi. Không sửa công thức. Rồi kiểm ngược: đổi tạm một dấu trong `balance` (vd `b-=` → `b+=` ở `rs`) → test và golden đỏ; hoàn tác.
- [ ] **Step 3: Commit** `test: unit test công thức (tồn, công nợ, tệ, lãi lỗ, quỹ, chốt ngày, lương)`.

---

### Task 6: Tài liệu

**Files:** Modify `docs/05-KIEN-TRUC.md` (sơ đồ, thư mục, route mới), `docs/superpowers/specs/2026-12-18-kamy-web-service-design.md` (mục 5: vì sao ghép file cổ điển thay vì ES module ở giai đoạn này; mục 8: kế hoạch 2 xong, ghi chú cho kế hoạch 3; dời `local/` → `server/` chuyển sang kế hoạch 4), `CLAUDE.md` (mã nằm đâu; unit test công thức bằng `loadCore`; app sửa ở `web/`, không còn `index.html`), `.claude/skills/kamy-dev/SKILL.md`, `README.md`, `local/chay-kamy.bat` nếu nhắc `index.html`.

- [ ] **Step 1:** Thêm vào `test/docs.test.mjs` ca `tài liệu chỉ đúng nơi sửa app`: `CLAUDE.md`, `docs/05-KIEN-TRUC.md`, `.claude/skills/kamy-dev/SKILL.md` đều chứa `web/js/10-cong-thuc.js` và `web/index.html`, và không chứa chuỗi `sửa \`index.html\``. Chạy, thấy đỏ.
- [ ] **Step 2:** Sửa tài liệu. `npm test` xanh.
- [ ] **Step 3: Commit** `docs: kiến trúc sau khi tách index.html`.

---

### Task 7: Kiểm tra cuối, gộp vào `dev`

- [ ] **Step 1:** Bản sạch (worktree tạm của HEAD, `npm ci && npm test`): tất cả PASS.
- [ ] **Step 2:** Review cả nhánh bằng reviewer mới (model mạnh nhất), xử lý Critical/Important theo TDD.
- [ ] **Step 3:** Gộp `feat/tach-index` vào `dev`, chạy `npm test` trên `dev`, push **chỉ** `dev`. Khởi động lại server trên máy (`npm start`) để chủ dự án xem.
