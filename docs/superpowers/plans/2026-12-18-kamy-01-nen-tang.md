# Kamy vải – Kế hoạch 1: Nền tảng TDD + golden master

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Có bộ test chạy bằng `npm test` khóa lại hành vi hiện tại của server, **số liệu nghiệp vụ của app cũ** (golden master) và 2 tính năng mới nhất. Từ đó mọi tính năng sau đều làm theo TDD (test đỏ trước). Kèm tài liệu dự án, `CLAUDE.md` và 2 skill.

**Architecture:** Không sửa `index.html` hay logic server. Test server chạy `local/server.mjs` thật trong tiến trình con (`KAMY_DB=file`, thư mục dữ liệu tạm). Test app mở app trong Chromium (Playwright). Khi tải trang, test chặn yêu cầu HTML và chèn **móc test** `window.__kamy` vào cuối khối script chính, để gọi được các hàm nghiệp vụ (vốn nằm trong khối `{ … }`, bên ngoài không gọi được). Golden master và test tính năng đều dùng chung bộ mở app này.

**Tech Stack:** Node 22, `node:test` + `node:assert/strict`, `playwright` (Chromium), server hiện có (`local/server.mjs`, `local/store.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-18-kamy-web-service-design.md`, nghiệp vụ ở `docs/01-SPEC-CHUC-NANG.md`, `docs/02-NGHIEP-VU-CONG-THUC.md`, ca kiểm thử ở `docs/04-KIEM-THU.md`.

## Global Constraints

- **Nhánh:** làm trên nhánh `feat/nen-tang-tdd` tách từ `dev`, xong gộp vào `dev`. Không commit vào `main`. Không merge, không push `demo` hay `prod`.
- Node `>=20` (`package.json` → `engines`); test chạy trên Node 22.
- Không sửa `index.html`, `local/kamy-shim.js`, `local/server.mjs`, `local/store.mjs` trong kế hoạch này. Test mô tả hành vi **hiện có**. Test nào lộ lỗi thì ghi vào `docs/PHAN-HOI-KHACH.md` mục "Lỗi phát hiện khi viết test", đánh dấu `test.todo`, không sửa code.
- Phụ thuộc mới duy nhất: `playwright` (devDependencies). Không thêm thư viện test khác.
- Test không được chạm MySQL hay Docker: luôn `KAMY_DB=file` với `KAMY_DATA_DIR` là thư mục tạm.
- Múi giờ, ngôn ngữ cho mọi test chạy app: `Asia/Ho_Chi_Minh`, `vi-VN`.
- **Chỉ dữ liệu giả.** Repo công khai: không đưa vào test, fixture hay tài liệu bất kỳ tên, số điện thoại, địa chỉ, email, số tài khoản thật. Không commit file `*.xlsx` (sao lưu, xuất dữ liệu).
- Tài liệu viết tiếng Việt, theo giọng `docs/01`…`docs/04`. Tên hàm, biến giữ nguyên như trong code.

## Review Focus

1. **Ranh giới ngày theo giờ Việt Nam**: phiếu lúc 23:30 phải nằm trong chốt sổ của đúng ngày đó, không sang ngày sau. Kịch bản có 1 phiếu bán lúc 23:30; golden master chụp `daySum` của từng ngày (Task 4).
2. **Lọc theo chi nhánh**: cùng dữ liệu, số của cửa hàng chính khác số của chi nhánh; nhớ giá theo khách chỉ dùng phiếu của nơi đang xem. Golden master chụp riêng từng nơi (Task 4); test nhớ giá có ca chi nhánh (Task 5).
3. **NCC tính theo tệ**: công nợ `cnyBal` có tỷ giá. Kịch bản có 1 NCC giá tệ (Task 3), golden master chụp `cnyBal` (Task 4).
4. **Cửa hàng chưa có dữ liệu**: app mở không lỗi, mọi số bằng 0. Golden master chạy cả trên bộ dữ liệu rỗng (Task 4).
5. **Đăng nhập sai, dữ liệu xấu gửi thẳng API**: mật khẩu ngắn, email sai, tên bảng có `../` phải bị từ chối, không ghi gì (Task 2).

---

## File Structure

| File | Trách nhiệm |
|---|---|
| `package.json` (sửa) | script `test`, `test:golden`, `golden:update`; devDependency `playwright` |
| `.gitignore` (sửa) | thêm `*.xlsx` (chặn file sao lưu, xuất dữ liệu) |
| `test/helpers/server.mjs` | Khởi động / dừng server thật trên cổng trống với thư mục dữ liệu tạm, nạp sẵn dữ liệu |
| `test/helpers/app.mjs` | Mở app trong Chromium, chèn móc `window.__kamy`, ghi lỗi trang |
| `test/server.api.test.mjs` | Test hành vi API server hiện tại |
| `test/app.hook.test.mjs` | Test móc `window.__kamy` đủ tên, app mở không lỗi |
| `test/fixtures/shop-basic/KICH-BAN.md` | Kịch bản nhập liệu cố định tạo ra dữ liệu mẫu |
| `test/fixtures/shop-basic/db/*.json` | Dữ liệu mẫu (định dạng file store: mỗi bảng một file `{id: data}`) |
| `test/fixtures/shop-basic/index.mjs` | Xuất `FIXTURE_DIR`, `CN1` (id chi nhánh) |
| `test/features/seed.mjs` | `seedSale(...)`: dựng phiếu bán tối thiểu cho test tính năng |
| `test/fixtures.test.mjs` | Kiểm tra dữ liệu mẫu đủ loại, tham chiếu đúng |
| `test/golden/capture.mjs` | Chụp số liệu nghiệp vụ qua móc |
| `test/golden/golden.test.mjs` | So số liệu với ảnh chụp chuẩn |
| `test/golden/shop-basic.snapshot.json`, `test/golden/empty.snapshot.json` | Ảnh chụp chuẩn |
| `test/features/nho-gia.test.mjs` | Nhớ giá bán gần nhất theo khách |
| `test/features/tao-ma-tiep.test.mjs` | Tạo mã liên tục khi nhập vải |
| `docs/00-TONG-QUAN.md`, `docs/05-KIEN-TRUC.md`, `docs/PHAN-HOI-KHACH.md`, `CLAUDE.md` | Tài liệu dự án |
| `.claude/skills/kamy-dev/SKILL.md`, `.claude/skills/kamy-deploy/SKILL.md` | Skill cho Claude khi phát triển, deploy |
| `test/docs.test.mjs` | Kiểm tra tài liệu, skill tồn tại, liên kết không gãy |

---

### Task 1: Hạ tầng test + bộ khởi động server

**Files:**
- Modify: `package.json`, `.gitignore`
- Create: `test/helpers/server.mjs`
- Test: `test/server.api.test.mjs` (ca khói đầu tiên)

**Interfaces:**
- Produces:
  - `startServer({ env?: Record<string,string>, seedDir?: string }) -> Promise<{ url: string, dataDir: string, stop: () => Promise<void> }>`. Chép `seedDir/*.json` vào `dataDir/db/` nếu có; chạy `node local/server.mjs` với `PORT` (cổng trống), `KAMY_DB=file`, `KAMY_DATA_DIR=dataDir`, `KAMY_THEME=old` cộng `env`; chờ đến khi `GET /` trả 200 (tối đa 10 giây, quá thì ném lỗi kèm stderr).
  - `api(url, path, { body?, cookie? }) -> Promise<{ status: number, json: any, cookie: string|null }>`: POST JSON khi có `body`, GET khi không; `cookie` lấy từ `Set-Cookie: kamy_sid=…`.

- [ ] **Step 1: Tạo nhánh làm việc**

```bash
git switch dev && git pull && git switch -c feat/nen-tang-tdd
```

- [ ] **Step 2: Sửa `package.json`, `.gitignore`**

Script: `"test": "node --test test/"`, `"test:golden": "node --test test/golden/"`, `"golden:update"` chạy `test:golden` kèm `UPDATE_GOLDEN=1` (Git Bash: `UPDATE_GOLDEN=1 npm run test:golden`; cmd: `set UPDATE_GOLDEN=1&& npm run test:golden`; ghi cả hai vào `CLAUDE.md` ở Task 6). devDependency: `playwright`. Chạy `npm install` rồi `npx playwright install chromium`. `.gitignore` thêm dòng `*.xlsx`.

- [ ] **Step 3: Viết test khói thất bại**

```js
test('server phục vụ trang app có chèn shim', async () => {
  const s = await startServer();
  try {
    const r = await fetch(s.url + '/');
    assert.equal(r.status, 200);
    assert.match(await r.text(), /<script src="\/kamy-shim\.js"><\/script>\s*<script>/);
  } finally { await s.stop(); }
});
```

- [ ] **Step 4: Chạy `npm test`, thấy FAIL vì chưa có `test/helpers/server.mjs`**

- [ ] **Step 5: Viết `test/helpers/server.mjs` theo Interfaces**

Cổng trống: `net.createServer().listen(0)`, đọc cổng, đóng lại. `stop()` gửi `SIGTERM`, chờ tiến trình thoát, xóa `dataDir` (`fs.rm(..., {recursive:true, force:true})`).

- [ ] **Step 6: Chạy `npm test`, PASS**

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json .gitignore test/helpers/server.mjs test/server.api.test.mjs
git commit -m "test: hạ tầng node:test và bộ khởi động server"
```

---

### Task 2: Test đặc tả API server

**Files:**
- Test: `test/server.api.test.mjs`

**Interfaces:**
- Consumes: `startServer`, `api` (Task 1).

Mỗi ca dưới đây là một `test(...)` riêng, server riêng. Các ca mô tả hành vi **đang có**: viết test, chạy, phải PASS ngay. Ca nào FAIL nghĩa là hiểu sai code: đọc lại `local/server.mjs` rồi sửa test (không sửa server).

- [ ] **Step 1: Viết các ca đăng nhập**

| Tên test | Gọi | Khẳng định |
|---|---|---|
| `chưa đăng nhập thì /api/me trả 401` | `GET /api/me` | `status 401`, `json.error === 'login'` |
| `chế độ mở: người đăng ký đầu tiên là chủ` | login `a@x.vn`/`123456` rồi `/api/me` | `owner === true`, `member === true` |
| `người thứ hai không phải chủ` | sau ca trên, login `b@x.vn` | `/api/me` của b: `owner === false`, `member === false` |
| `sai mật khẩu` | login lại `a@x.vn` với `654321` | `status 401`, `json.error === 'Sai mật khẩu'` |
| `mật khẩu dưới 6 ký tự` | `password: '12345'` | `status 400`, `json.error === 'Mật khẩu cần ít nhất 6 ký tự'` |
| `email sai dạng` | `email: 'abc'` | `status 400`, `json.error === 'Email không hợp lệ'` |
| `chế độ mời: người lạ bị từ chối` | env `KAMY_SIGNUP=invite`, `OWNER_EMAILS=chu@x.vn`; login `la@x.vn` | `status 403`, `json.error === 'Email này chưa được chủ cửa hàng mời'` |
| `chế độ mời: chủ và người được mời vào được` | chủ login; chủ `POST /api/set {c:'invites', id:'nv@x.vn', data:{role:'ban'}}`; `nv@x.vn` login | cả hai `status 200` |
| `KAMY_AUTH=none: không cần đăng nhập, là chủ Demo` | env `KAMY_AUTH=none`; `GET /api/me` không cookie | `status 200`, `email === 'demo@kamy.local'`, `owner === true` |

- [ ] **Step 2: Viết các ca quyền ghi (theo `mau-code/firestore.rules`)**

Chuẩn bị chung: env `KAMY_SIGNUP=invite`, `OWNER_EMAILS=chu@x.vn`; chủ mời `nv@x.vn`; nv đăng nhập.

| Tên test | Khẳng định |
|---|---|
| `nhân viên không ghi được settings, staff, invites` | mỗi bảng: `status 403`, `json.error === 'permission-denied'` |
| `nhân viên ghi được bảng nghiệp vụ` | `set fabrics/f1` → 200 |
| `nhân viên chỉ ghi members của chính mình` | `set members/<uid nv>` → 200; `set members/khac` → 403 |
| `tên bảng hoặc id lạ bị từ chối` | `c: '../x'` → 400 `invalid-argument`; `id: 'a/b'` → 400 |
| `data không phải object bị từ chối` | `data: 5` → 400 |
| `xóa bản ghi` | chủ `set fabrics/f1` rồi `POST /api/delete {c:'fabrics', id:'f1'}` → 200; file `dataDir/db/fabrics.json` không còn khóa `f1` |

- [ ] **Step 3: Viết các ca đồng bộ thời gian thực**

| Tên test | Khẳng định |
|---|---|
| `SSE gửi snapshot ngay khi kết nối` | đọc sự kiện đầu của `GET /api/events` (fetch stream, cắt theo `\n\n`): `event: snapshot`, data chứa `fabrics.f1` đã ghi trước |
| `người chưa được mời không thấy dữ liệu` | chế độ mở: `a@x.vn` đăng ký (chủ), ghi `fabrics/f1`; `c@x.vn` đăng ký (không là member): snapshot của c có `fabrics` là `{}` hoặc không có khóa `fabrics` |
| `ghi xong thì máy khác nhận op` | mở SSE của nv, chủ `set fabrics/f2` → nv nhận `event: op` với `{type:'set', c:'fabrics', id:'f2'}` trong 3 giây |

- [ ] **Step 4: Viết các ca chặn Google và chọn giao diện**

- `chặn index khi KAMY_NOINDEX=1`: header `x-robots-tag: noindex, nofollow`; `GET /robots.txt` chứa `Disallow: /`.
- `KAMY_THEME=old thì không chèn CSS giao diện`: HTML không chứa `theme-`.

- [ ] **Step 5: Chạy `npm test`, tất cả PASS**

- [ ] **Step 6: Commit**

```bash
git add test/server.api.test.mjs
git commit -m "test: đặc tả API server (đăng nhập, quyền, SSE, noindex)"
```

---

### Task 3: Mở app có móc test + dữ liệu mẫu cố định

**Files:**
- Create: `test/helpers/app.mjs`, `test/fixtures/shop-basic/KICH-BAN.md`, `test/fixtures/shop-basic/db/*.json`
- Test: `test/app.hook.test.mjs`, `test/fixtures.test.mjs`

**Interfaces:**
- Consumes: `startServer` (Task 1).
- Produces:
  - `openApp(url: string, { branch?: string = '', viewport?: {width,height} = {width:1280,height:860} }) -> Promise<{ page: Page, errors: string[], close: () => Promise<void> }>`. Chờ đến khi `window.__kamy.loaded === true` (tối đa 15 giây) rồi thêm 500 ms cho `scope()`.
  - `HOOK_NAMES`: mảng tên móc dưới đây (test và golden master dùng chung).
  - Thư mục `test/fixtures/shop-basic/db/` làm `seedDir`; hằng `CN1` (id chi nhánh) export từ `test/fixtures/shop-basic/index.mjs` cùng `FIXTURE_DIR`.

**Móc `window.__kamy`** (chèn trước `}\n</script>` cuối cùng của khối script chính; `index.html` kết thúc bằng `})();\n}\n</script>\n</body></html>`):

```js
;window.__kamy={get loaded(){return loaded},get F(){return F},get MV(){return MV},get PA(){return PA},get RL(){return RL},
 get BR(){return BR},get BP(){return BP},set BP(v){BP=v},get SL(){return SL},
 scope,balance,cnyBal,stockOf,pnl,fundBal,realCap,capInfo,daySum,stNet,lastSale,autoPrice};
```

Mọi tên trên đã có trong `index.html` (đã dò ngày 18/12/2026). `MV`, `F`… bị gán lại khi đổi chi nhánh nên phải là getter.

- [ ] **Step 1: Viết test móc thất bại (`test/app.hook.test.mjs`)**

```js
test('móc test có đủ tên và app mở không lỗi', async () => {
  const s = await startServer({ env: { KAMY_AUTH: 'none' } });
  const app = await openApp(s.url);
  try {
    const got = await app.page.evaluate(n => n.filter(k => !(k in window.__kamy)), HOOK_NAMES);
    assert.deepEqual(got, []);
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); await s.stop(); }
});
```

- [ ] **Step 2: Chạy `npm test`, FAIL vì chưa có `test/helpers/app.mjs`**

- [ ] **Step 3: Viết `test/helpers/app.mjs`**

`chromium.launch()`; `newContext({ timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', viewport })`; `addInitScript` đặt `localStorage.kv_br = branch` (app đọc khóa `kv_br`). `page.route(url + '/', …)`: `route.fetch()`, thay **lần xuất hiện cuối** của `}\n</script>` bằng móc + `}\n</script>`; nếu không tìm thấy thì ném lỗi "Không chèn được móc test". Ghi `pageerror` và `console` loại `error` vào `errors`, bỏ lỗi tải từ `cdnjs`, `fonts.googleapis`, `fonts.gstatic` (máy không có mạng).

- [ ] **Step 4: Chạy `npm test`, PASS**

- [ ] **Step 5: Viết `KICH-BAN.md`: danh sách thao tác cố định (chỉ tên giả)**

Thứ tự và số liệu (VND, mét):
1. ⚙ Cài đặt: thêm chi nhánh "Chi nhánh 1" (ghi id thật app sinh ra vào `KICH-BAN.md` và `index.mjs`).
2. Đối tác: khách "Chị Lan"; khách "Anh Minh"; NCC "Xưởng A" (VND); NCC "Quảng Châu B" tính theo tệ, tỷ giá 3.500 đ/tệ; đơn vị vận chuyển "Xe Hùng".
3. Số dư đầu kỳ: tiền mặt 5.000.000; tài khoản 10.000.000; Chị Lan nợ đầu kỳ 2.000.000.
4. Tồn đầu kỳ: K01 Kate Ý, màu Đen, 3 cây 50 / 48,5 / 52, giá vốn 40.000/m.
5. Nhập từ Xưởng A: K02 Lụa satin, Trắng 2 cây 60 / 60, Đỏ 1 cây 55, giá 45.000/m, cước 200.000 ghi nợ Xe Hùng, trả ngay 1.000.000 tiền mặt. (Hộp "tạo mã mới tiếp" hiện ra: chọn Không.)
6. Nhập từ Quảng Châu B: K03, 2 cây 50 / 50, giá 12 tệ/m.
7. Bán cho Chị Lan: K01 Đen nguyên cây 50 m + cắt 10 m, 65.000/m, giảm 20.000, thu chuyển khoản 2.000.000, còn nợ.
8. Bán cho Anh Minh lúc **23:30** cùng ngày (sửa giờ phiếu): K02 Trắng cắt 15 m, 80.000/m, thu đủ tiền mặt.
9. Khách trả: Chị Lan trả 5 m K01 Đen.
10. Trả NCC: trả Xưởng A 1 cây K02 Đỏ (55 m) vì lỗi.
11. Kiểm kho: cây K01 Đen 48,5 m đo lại còn 47 m.
12. Chi phí: tiền điện 1.500.000 tiền mặt.
13. Thu nợ Chị Lan 1.000.000 tiền mặt.
14. Chuyển kho: K02 Trắng 1 cây 60 m sang Chi nhánh 1.
15. Ở Chi nhánh 1: bán Anh Minh 20 m K02 Trắng, 80.000/m, tiền mặt.
16. Giữ hàng, đặt cọc: Chị Lan giữ 10 m K03, cọc 300.000.
17. Lương: 1 nhân viên lương 6.000.000, nghỉ 2 ngày.
18. Chốt sổ cuối ngày cho ngày có phiếu 7, 8.

Ghi rõ ngày giờ thật đã nhập từng bước.

- [ ] **Step 6: Nhập kịch bản vào app**

Chạy `KAMY_DB=file KAMY_AUTH=none KAMY_THEME=old KAMY_DATA_DIR=<thư mục tạm> PORT=8095 node local/server.mjs`, mở `http://127.0.0.1:8095`, làm đúng 18 bước qua giao diện (tay hoặc script Playwright để trong thư mục tạm, không commit). Dữ liệu phải do app tạo ra, không viết tay JSON.

- [ ] **Step 7: Chép `<thư mục tạm>/db/*.json` vào `test/fixtures/shop-basic/db/`**

Bỏ `logs.json`, `members.json`. Dò lại: không có email nào ngoài `demo@kamy.local`.

- [ ] **Step 8: Viết `test/fixtures.test.mjs`, chạy `npm test`, PASS**

```js
test('dữ liệu mẫu có đủ loại phiếu', () => {
  const types = new Set(Object.values(load('moves')).map(m => m.type));
  for (const t of ['open', 'in', 'out', 'ret', 'rs', 'adj', 'tr']) assert.ok(types.has(t), t);
});
test('mọi phiếu tham chiếu mẫu vải và đối tác có thật', ...);   // lines[].fab ∈ fabrics; partner rỗng hoặc ∈ partners
test('có dữ liệu ở cả cửa hàng chính và CN1', ...);             // moves có br rỗng và br === CN1
test('có NCC tính theo tệ', ...);                              // partners có cur === 'cny'
test('không có email thật', ...);                              // mọi chuỗi dạng email trong db/*.json === 'demo@kamy.local'
```

Loại phiếu thực tế đọc từ `docs/02-NGHIEP-VU-CONG-THUC.md` mục 1; nếu tên khác danh sách trên thì sửa test theo tài liệu.

- [ ] **Step 9: Commit**

```bash
git add test/helpers/app.mjs test/app.hook.test.mjs test/fixtures test/fixtures.test.mjs
git commit -m "test: mở app có móc __kamy, dữ liệu mẫu shop-basic tạo bằng app"
```

---

### Task 4: Golden master số liệu nghiệp vụ

**Files:**
- Create: `test/golden/capture.mjs`, `test/golden/golden.test.mjs`
- Create (sinh ra): `test/golden/shop-basic.snapshot.json`, `test/golden/empty.snapshot.json`

**Interfaces:**
- Consumes: `startServer` (Task 1), `openApp`, `FIXTURE_DIR`, `CN1` (Task 3).
- Produces: `captureNumbers(url: string, { branch: string }) -> Promise<Snapshot>`; kế hoạch 2 gọi lại hàm này với bản đã tách. `Snapshot`:
  - `stock`: `{ [fabId]: stockOf(fabId) }` cho mọi khóa của `F`
  - `partners`: `{ [pid]: { balance: balance(pid), cny: cnyBal(pid) } }` cho mọi khóa của `PA`
  - `fund`: `fundBal()`, `cap`: `capInfo()`, `realCap`: `realCap()`
  - `pnl`: `{ all: pnl(a0, z0), [ngày dd/mm]: pnl(d, d + 864e5) }`, `a0` = `at` nhỏ nhất của `MV`, `z0` = lớn nhất + 1, `d` = 0 giờ VN của mỗi ngày có phiếu
  - `day`: `{ [ngày dd/mm]: daySum(d) }` (bỏ khóa `rows`, giữ số)
  - `salary`: kết quả `stNet` cho từng nhân viên theo cách màn Lương gọi (đọc chỗ dùng `stNet` trong `index.html` để lấy đúng tham số `days`)
  - `errors`: `app.errors` (phải rỗng)

- [ ] **Step 1: Viết test thất bại**

```js
for (const [fixture, branches] of [['shop-basic', ['', CN1]], ['empty', ['']]]) {
  test(`golden master ${fixture}`, async () => {
    const s = await startServer({ env: { KAMY_AUTH: 'none' }, seedDir: fixture === 'empty' ? undefined : FIXTURE_DIR });
    try {
      const got = {};
      for (const b of branches) got[b || 'chinh'] = await captureNumbers(s.url, { branch: b });
      for (const k in got) assert.deepEqual(got[k].errors, []);
      const file = new URL(`./${fixture}.snapshot.json`, import.meta.url);
      if (process.env.UPDATE_GOLDEN) writeJson(file, got);
      assert.deepEqual(got, readJson(file));
    } finally { await s.stop(); }
  });
}
```

- [ ] **Step 2: Chạy `npm run test:golden`, FAIL vì chưa có `capture.mjs`**

- [ ] **Step 3: Viết `captureNumbers`**: `openApp(url, { branch })`, một `page.evaluate` dựng `Snapshot` từ `window.__kamy`, `close()`.

- [ ] **Step 4: Sinh ảnh chụp bằng `golden:update` (lệnh ở Task 1 Step 2). Expected: PASS, có 2 file snapshot**

- [ ] **Step 5: Đối chiếu tay 3 con số**

Tính tay theo `docs/02-NGHIEP-VU-CONG-THUC.md` rồi ghi phép tính vào cuối `KICH-BAN.md` mục "Đối chiếu tay": (a) công nợ Chị Lan, (b) tổng mét còn của K01, (c) doanh thu `pnl.all`. Khớp snapshot thì tiếp. Lệch thì **dừng, báo chủ dự án** (có thể là lỗi app: ghi vào `docs/PHAN-HOI-KHACH.md`).

- [ ] **Step 6: Chạy lại `npm run test:golden` không có `UPDATE_GOLDEN`, PASS; chạy 2 lần liên tiếp vẫn PASS**

- [ ] **Step 7: Commit**

```bash
git add test/golden
git commit -m "test: golden master số liệu nghiệp vụ của app"
```

---

### Task 5: Test 2 tính năng mới (tạo mã liên tục, nhớ giá theo khách)

Hai tính năng này đã có trong code (commit `913cbe1`) và spec (`docs/01-SPEC-CHUC-NANG.md` mục 4.2, 4.3; `docs/04-KIEM-THU.md` mục C, D) nhưng chưa có test. Task này viết test theo spec. Test FAIL mà spec rõ ràng nghĩa là **lỗi của code**: ghi vào `docs/PHAN-HOI-KHACH.md`, để `test.todo` kèm mã lỗi, báo chủ dự án, không sửa `index.html` trong kế hoạch này.

**Files:**
- Test: `test/features/nho-gia.test.mjs`, `test/features/tao-ma-tiep.test.mjs`

**Interfaces:**
- Consumes: `startServer`, `api` (Task 1), `openApp`, `FIXTURE_DIR`, `CN1` (Task 3).
- Produces: hàm dựng dữ liệu `seedSale({ partner, fab, color, price, at, br?, liq? }) -> moveRecord` trong `test/features/seed.mjs`: bản ghi phiếu bán dạng `moves` tối thiểu đủ cho `lastSale` (đọc `lastSale` trong `index.html` để biết trường bắt buộc: `type:'out'`, `partner`, `at`, `no`, `liq`, `lines[{fab,color,price}]`, `br`). Ghi qua `api(url,'/api/set',{body:{c:'moves',id,data}})` trước khi `openApp`.

- [ ] **Step 1: Viết test nhớ giá (`nho-gia.test.mjs`), mỗi ca dữ liệu riêng**

| Tên test | Dữ liệu | Khẳng định (qua `__kamy`: đặt `BP = khách` rồi gọi `lastSale(fab, color)`) |
|---|---|---|
| `lấy giá lần bán mới nhất, không phải dòng đầu danh sách` | X mua A 50.000 lúc t1, 55.000 lúc t2 > t1, phiếu t2 ghi trước phiếu t1 | `.price === 55000` |
| `phiếu sửa lại là lần mới nhất` | thêm phiếu X mua A 53.000 lúc t3 > t2 | `.price === 53000` |
| `khách khác không có giá` | khách Y chưa mua | `lastSale` trả `null` |
| `phiếu thanh lý không tính` | X mua A 40.000 lúc t4 > t3 với `liq: true` | `.price === 53000` |
| `chi nhánh chỉ dùng phiếu của chi nhánh` | X mua A 60.000 lúc t5 tại `CN1` | `openApp({branch:''})` → `53000`; `openApp({branch:CN1})` → `60000` |
| `ô giá tự điền khi chọn khách và mã` | như ca 2 | qua giao diện: màn Bán, chọn khách X, thêm dòng A: ô `input[data-k="price"]` có giá trị `53000` (hoặc dạng hiển thị app dùng; đọc `autoPrice`) |

- [ ] **Step 2: Chạy `node --test test/features/nho-gia.test.mjs`. Ca PASS giữ nguyên; ca FAIL xử lý như đầu Task**

- [ ] **Step 3: Viết test tạo mã tiếp (`tao-ma-tiep.test.mjs`) qua giao diện, server rỗng `KAMY_AUTH=none`**

| Tên test | Thao tác | Khẳng định |
|---|---|---|
| `mã mới thì hỏi tạo mã tiếp` | màn Nhập vải, mã mới `T01`, 1 màu, 1 cây 50 m, giá, NCC mới; lưu | hộp hỏi chứa `Đã tạo mã T01` và `Bạn có muốn tạo mã mới tiếp không?` |
| `chọn Có: giữ thông tin, trống mã và ảnh` | tiếp ca trên, bấm nút chữ bắt đầu `Có` | đang ở màn Nhập; ô mã vải rỗng và đang được focus; tên vải, màu, số mét, giá, NCC giữ như phiếu trước |
| `lưu mã thứ hai thành phiếu riêng` | nhập mã `T02`, lưu, chọn Không | `__kamy.MV` có 2 phiếu `type:'in'`, mỗi phiếu đúng 1 mã |
| `chọn Không: về Kho vải` | lưu một mã mới, bấm nút chữ bắt đầu `Không` | `#v-kho` có class `on` |
| `chỉ nhập mã có sẵn: không hỏi` | nhập thêm cây cho `T01` | không có hộp hỏi; hiện hóa đơn như mục 4.4 |
| `khách trả lại: không hỏi` | chế độ Khách trả lại | không có hộp hỏi |

Chọn phần tử: dùng id có sẵn trong `index.html` (`#nmode`, `#nsave`, `#nblocks` …) và `page.getByRole('button', { name: … })` cho nút trong hộp; không thêm id mới.

- [ ] **Step 4: Chạy `npm test`. Mọi test PASS hoặc là `todo` có mã lỗi trong `docs/PHAN-HOI-KHACH.md`**

- [ ] **Step 5: Commit**

```bash
git add test/features docs/PHAN-HOI-KHACH.md
git commit -m "test: nhớ giá theo khách, tạo mã liên tục khi nhập vải"
```

---

### Task 6: Tài liệu dự án, CLAUDE.md, skill

**Files:**
- Create: `docs/00-TONG-QUAN.md`, `docs/05-KIEN-TRUC.md`, `docs/PHAN-HOI-KHACH.md` (nếu Task 5 chưa tạo), `CLAUDE.md`, `.claude/skills/kamy-dev/SKILL.md`, `.claude/skills/kamy-deploy/SKILL.md`
- Modify: `README.md` (thêm mục "Tài liệu")
- Test: `test/docs.test.mjs`

- [ ] **Step 1: Viết test thất bại**

```js
test('tài liệu dự án có đủ', ...);                    // các file trên tồn tại, không rỗng
test('liên kết tương đối trong docs không gãy', ...); // mọi [x](đường dẫn) không phải http trong *.md ở gốc, docs/, .claude/skills trỏ tới file có thật
test('skill có frontmatter name, description', ...);  // 2 SKILL.md bắt đầu bằng --- và có name:, description:
```

- [ ] **Step 2: Chạy `npm test`, FAIL**

- [ ] **Step 3: Viết nội dung**

- `docs/00-TONG-QUAN.md`: mục đích, phạm vi, không làm, coi là thất bại, lộ trình 4 kế hoạch kèm "xong khi". Chép từ spec mục 1, 2, 8, viết cho người đọc không kỹ thuật.
- `docs/05-KIEN-TRUC.md`: sơ đồ; cấu trúc thư mục hiện tại và đích; bảng API server (đường dẫn, quyền, mã lỗi đúng như test Task 2); bảng MySQL (`local/mysql-init/01-schema.sql`); biến môi trường (`local/.env.example`, thêm `KAMY_THEME`); bảo mật (điều đang hở, kế hoạch 3 vá gì); nhánh git (bảng ở spec mục 3) và triển khai Hostinger (site, nhánh `demo` tự deploy, quy tắc thay cả bộ biến môi trường từ `local/.env.hostinger-<site>`).
- `docs/PHAN-HOI-KHACH.md`: hướng dẫn 3 dòng + bảng `Mã | Ngày | Màn hình | Khách nói | Quyết định | Spec đã sửa` + mục "Lỗi phát hiện khi viết test".
- `CLAUDE.md` (tối đa ~80 dòng): dự án là gì; đọc gì trước (`docs/00`, `05`, spec, kế hoạch đang làm); lệnh (`docker compose up -d` trong `local/`, `npm start`, `npm test`, `golden:update`); **cách làm tính năng theo TDD**: viết test trong `test/features/` dùng `openApp` + `__kamy` hoặc thao tác giao diện → chạy thấy đỏ → sửa `index.html` → xanh → golden master vẫn xanh; nếu cần gọi hàm chưa có trong móc thì thêm tên vào móc ở `test/helpers/app.mjs`. Quy tắc cứng: làm trên nhánh tách từ `dev`; không commit `main`; không push `demo`/`prod` khi chưa được chủ dự án đồng ý; mọi thay đổi công thức phải có test trước; golden master phải xanh trước khi commit; không commit `.env*`, `*.xlsx` hay dữ liệu thật (repo công khai); góp ý khách ghi vào `docs/PHAN-HOI-KHACH.md`.
- `.claude/skills/kamy-dev/SKILL.md`: `description` nêu khi nào dùng (sửa code, thêm tính năng, sửa lỗi Kamy vải). Nội dung: bảng mô hình phát triển (spec mục 6); vòng TDD như `CLAUDE.md`; quy trình superpowers; cổng review (`/code-review` sau mỗi task, `/security-review` trước bản thật); khi nào được cập nhật golden master (chỉ khi thay đổi số liệu là cố ý và đã ghi vào `docs/02` + `docs/PHAN-HOI-KHACH.md`).
- `.claude/skills/kamy-deploy/SKILL.md`: `description` nêu khi nào dùng (deploy demo hoặc bản thật lên Hostinger, đổi biến môi trường). Nội dung: site và nhánh (`demo` → fabric.manabihub.me; `prod` chưa có site); luồng `dev` → `demo` (khách xem) → `prod` (bản thật), mỗi bước cần chủ dự án đồng ý; đổi biến môi trường luôn gửi cả bộ từ `local/.env.hostinger-<site>`; không dùng `hosting_databases_setup-website` lại; kiểm tra sau deploy (`hosting_get-deployment`, `curl /api/me`, header noindex).

- [ ] **Step 4: Chạy `npm test`, PASS**

- [ ] **Step 5: Commit**

```bash
git add docs/00-TONG-QUAN.md docs/05-KIEN-TRUC.md docs/PHAN-HOI-KHACH.md CLAUDE.md .claude/skills README.md test/docs.test.mjs
git commit -m "docs: tổng quan, kiến trúc, sổ góp ý khách, CLAUDE.md, skill kamy-dev và kamy-deploy"
```

---

### Task 7: Kiểm tra cuối, gộp vào `dev`

- [ ] **Step 1: `npm ci && npm test` trên bản sạch (xem trước bằng `git clean -xdn`), tất cả PASS hoặc `todo` có mã lỗi**
- [ ] **Step 2: Chạy `/code-review` trên nhánh, xử lý mục được báo**
- [ ] **Step 3: Cập nhật spec mục 8: đánh dấu kế hoạch 1 xong, ghi những gì kế hoạch 2 cần biết (hàm nào khó gọi, số nào khó chụp, lỗi đã tìm thấy)**
- [ ] **Step 4: Commit, dùng `superpowers:finishing-a-development-branch` để gộp `feat/nen-tang-tdd` vào `dev` và push `dev`. Không đụng `main`, `demo`, `prod`**
