# CR-004 đợt 2: việc cắt và đơn giao

> **Tạm dừng 20/12/2026, không thực hiện bản này:** phần đơn giao đã chuyển sang [CR-019](../../change-requests/CR-019-ban-giao-bao-hang-phieu-giao.md). Phần việc cắt: [bản mới 21/12/2026](2026-12-21-cr-004-viec-cat.md).

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Các bước dùng ô `- [ ]`.

**Goal:** Phiếu bán có cắt lẻ hoặc cần giao tự sinh việc; chủ shop giao người; người cắt, người giao chỉ thấy và làm việc của mình.

**Architecture:** Server tự lập mọi việc từ phiếu bán, trong cùng gói ghi với phiếu; trình duyệt chỉ gửi kèm lựa chọn (người nhận, địa chỉ, ghi chú) và không bao giờ ghi thẳng bảng `jobs`. Đổi trạng thái đi qua một API riêng. Người cắt, người giao nhận ảnh chụp dữ liệu riêng, chỉ gồm việc của mình. Luật nằm trong file thuần `server/viec.mjs`.

**Tech Stack:** Node ≥ 20 thuần, node:test, Playwright. `jobs` nằm trong bảng `docs` có sẵn, không cần nâng cấp cấu trúc DB.

**Spec:** [thiết kế](../specs/2026-12-19-cr-004-tai-khoan-viec-cat-giao-design.md) mục 4, 6; [CR-004](../../change-requests/CR-004-tai-khoan-phan-quyen-viec-cat-giao.md) ý 10–17. Mục "Khác với thiết kế" dưới đây thay phần tương ứng trong thiết kế, sau khi chủ dự án duyệt.

## Khác với thiết kế, cần duyệt

Thiết kế viết trước CR-005, CR-015, CR-016. Ba điểm đầu đổi cách dùng, cần chủ dự án trả lời; các điểm sau là quyết định kỹ thuật.

| # | Điểm | Đề xuất | Vì sao |
|---|---|---|---|
| 1 | Cửa hàng chưa có tài khoản cắt (hoặc giao) nào đang dùng | Không sinh loại việc đó, hộp Tính tiền không hiện phần đó | Không thì mọi phiếu cắt lẻ nằm mãi ở "Chưa giao cho ai" |
| 2 | Người cắt, giao quên bấm hoặc nghỉ giữa chừng | Admin, chủ shop bấm hộ được **Đã cắt xong**, **Đã giao**, có ghi nhật ký. Bảng quyền trong CR đang để "–" | Không thì đơn giao kẹt ở "Chờ cắt" |
| 3 | Khóa hoặc xóa tài khoản còn việc dở | Cho khóa, xóa ngay; việc chưa xong về "Chưa giao cho ai". Đổi vai thì vẫn từ chối như thiết kế | Khóa phải có hiệu lực ngay |
| 4 | Hủy rồi khôi phục phiếu (CR-015) | Việc đã xong giữ là đã xong; việc đang làm về chưa làm; người nhận không còn đúng vai, bị khóa thì về chưa giao | Thiết kế chưa nói |
| 5 | Phiếu bán lưu từ trước đợt này | Không sinh việc | Đã cắt, giao xong ngoài đời |
| 6 | Chi nhánh | Việc ghi nơi bán; danh sách chưa giao gồm mọi nơi, mỗi dòng ghi tên nơi | Người cắt, giao không gắn chi nhánh |
| 7 | Khách lẻ cần giao | Thêm ô Điện thoại cạnh Địa chỉ, điền sẵn theo khách. Đã tích giao thì bắt buộc có địa chỉ | Khách lẻ không có số điện thoại lưu sẵn |
| 8 | Phần nào phải cắt | Mỗi phần tử `cuts` không có `whole: 1`, kể cả phần lấy từ tồn kỳ trước trong dòng nguyên cây | Một dòng có thể vừa nguyên cây vừa cắt |

## Global Constraints

- Không công thức nào đọc `jobs`; golden master số liệu không đổi.
- Việc không chứa giá, vốn, công nợ, ghi chú phiếu. Người cắt, giao không nhận trường nào ngoài danh sách ở Task 3.
- Chỉ admin, chủ shop đặt, đổi người nhận, mở lại việc. Server kiểm, không chỉ giao diện.
- Không chọn gì thì lưu phiếu bán vẫn đúng số lần bấm như hiện nay.
- "Hôm nay" theo giờ Việt Nam, tính từ `doneAt`.
- Chữ trên nút: `Bắt đầu cắt`, `Đã cắt xong`, `Đã giao`, `Chưa giao cho ai`, `Chủ shop sẽ giao việc`. Nhãn: `Chờ cắt`, `Đang cắt`, `Đã cắt`, `Chờ giao`, `Đã giao`.
- Không push `demo`, `prod`, `main`.

## Review Focus

- Người cắt gọi thẳng `/api/batch`, `/api/pin`, `/api/assets`, `/_blob/…`, `/api/accounts`: đều 403 (Task 3).
- Chủ shop đổi người trong lúc người cũ bấm "Đã cắt xong": một bên thắng, bên kia nhận `conflict`, việc không hỏng (Task 2).
- Sửa phiếu rồi bỏ dở, sau đó khôi phục phiếu cũ: việc cũ quay lại, không nhân đôi (Task 2).
- Mở app qua nửa đêm: số "Đã giao hôm nay" về 0 mà không cần tải lại (Task 5).
- Máy còn mở bản app cũ lưu phiếu cắt lẻ: vẫn có việc, ở "Chưa giao cho ai" (Task 2).

---

### Task 1: Hai vai mới

**Files:** Modify `server/tai-khoan.mjs`, `server/quyen.mjs`, `server/server.mjs`, `web/js/00-nen.js`, `web/js/86-nhan-vien-phan-quyen.js`; Test `test/server.tai-khoan.test.mjs`, `test/server/quyen.test.mjs`, `test/features/tai-khoan.test.mjs`

**Interfaces:** Produces
- `tai-khoan.mjs`: `WORK = { cutter: 'cut', shipper: 'ship' }`, `isWorker(role): boolean`; `isMemberRole` đúng cho cả bốn vai (chủ shop quản được)
- `cleanRights('cutter'|'shipper', bất kỳ)` luôn trả mọi quyền `false`
- `rightsOf(db, u).member` vẫn `false` với hai vai này
- `staff/<uid>` có thêm `locked: 1` khi tài khoản đang khóa
- Web: `TKR.cutter = 'Nhân viên cắt'`, `TKR.shipper = 'Nhân viên giao'`; `ROLES` không đổi (hai vai không có ô tích quyền)

- [ ] Test đỏ, server: chủ shop tạo `cutter`, `shipper` được, email để trống được; gửi kèm `rights: { b_out: true }` thì quyền lưu vẫn toàn `false`; khóa tài khoản thì `staff/<uid>.locked === 1`, mở khóa thì trường này mất
- [ ] Test đỏ, giao diện: ô vai trò có đủ bốn vai member; chọn Nhân viên cắt thì không có ô tích quyền, có câu mô tả vai, nhãn email là "không bắt buộc"
- [ ] Viết mã; chạy ba file test trên: xanh; commit

### Task 2: Luật việc và gói ghi phiếu bán

**Files:** Create `server/viec.mjs`, `test/server/viec.test.mjs`, `test/server.viec.test.mjs`; Modify `server/server.mjs` (`applyOps`, `updateAccount`, `deleteAccount`, đường dẫn mới), `server/quyen.mjs`, `server/kamy-shim.js`, `test/server/quyen.test.mjs`

**Interfaces:**
- Consumes: `WORK`, `isWorker` (Task 1); `back`, `swap` của `voidSteps`
- Produces, bản ghi `jobs/<mã phiếu>-cut|-ship`:
  `{ kind: 'cut'|'ship', move, no, br, to, toName, st: 'wait'|'doing'|'done'|'cancel', lines, note, at, by, startAt?, doneAt?, doneBy?, was?, cust?, phone?, addr?, waitCut? }`,
  `lines[]` = `{ code, name, color, unit, qty, rolls?: [{ lab, qty }] }` (`rolls` chỉ ở việc cắt; `lab` như `rollLab` của app); `was` = trạng thái trước khi hủy phiếu
- Produces, `viec.mjs` (thuần, không đọc kho):
  - `makeJobs(id, m, want, { db, crew, old, now, by }): { jobs: {[id]: job} } | { error }`; `crew = { cut: {[uid]: tên}, ship: {[uid]: tên} }` gồm tài khoản đúng vai, không khóa; `old` = việc của phiếu bị thay, để giữ người nhận
  - `cancelJobs(jobs, now)`, `reviveJobs(jobs, crew)`, `freeJobs(uid, jobs)`: trả `{[id]: job}` các việc cần ghi lại
  - `stepJob(job, act, { to, from }, { uid, owner, name }, { crew, pair, now }): { jobs } | { error }`; `act` = `start|done|assign|reopen`; `pair` = việc còn lại của cùng phiếu
- Produces, gói ghi: lệnh `set moves/<id>` mang thêm `job: { cutTo?, ship?: true, shipWho?, phone?, addr?, note? }`, không lưu vào phiếu. Shim: `ref.set(data, { job })`
- Produces, API: `POST /api/jobs/<mã việc>` `{ act, from, to? }` → `{ ok }`. `from` = trạng thái máy đang thấy
- Mã lỗi: `job-to` (người nhận không đúng vai hoặc bị khóa), `job-addr` (giao mà thiếu địa chỉ), `job-wait` (đơn còn chờ cắt), `conflict`, `permission-denied`

Cách server xử lý từng lệnh trong `applyOps`, bỏ qua lệnh `raw` của admin:

| Lệnh | Việc |
|---|---|
| Phiếu `out` mới (gồm thanh lý) | `makeJobs`; nếu gói có `swap` trỏ tới phiếu này thì `old` = việc của phiếu cũ |
| Xóa phiếu `out` | `cancelJobs` |
| Phiếu trong `back` | `reviveJobs` |
| Sửa ảnh hoặc ghi đè phiếu đã có | Không đổi việc |
| Ghi thẳng `jobs` | 403, trừ admin với `raw` |

- [ ] Test đỏ `test/server/viec.test.mjs`:
  - phiếu 1 dòng cắt 12,5 m và 1 dòng nguyên cây, có cần giao: việc cắt chỉ có phần cắt, đơn giao có cả hai dòng và `waitCut: 1`; `JSON.stringify` của hai việc không chứa `price`, `cost`, `amt`, `total` hay ghi chú phiếu
  - dòng nguyên cây kèm 5 m tồn kỳ trước: việc cắt ghi đúng 5 m; phiếu toàn nguyên cây, không giao: không có việc
  - `crew.cut` rỗng: không có việc cắt, đơn giao không `waitCut`
  - `stepJob`: `wait → doing → done`; xong việc cắt thì đơn giao mất `waitCut` trong cùng kết quả; giao khi còn `waitCut` → `job-wait`; `from` khác trạng thái thật → `conflict`; người khác không phải chủ → `permission-denied`
  - `assign` lúc `doing` về `wait`, bỏ `startAt`; việc `done` không đổi người được; `reopen` việc cắt khi đơn đã giao → `conflict`, khi chưa giao thì đơn giao có lại `waitCut`
  - `cancelJobs` rồi `reviveJobs`: `done` vẫn `done`, `doing` về `wait`, người nhận đã khóa thì `to: ''`
- [ ] Test đỏ `test/server.viec.test.mjs` (server thật):
  - Bán hàng lưu phiếu cắt lẻ: có việc, `to: ''`; gửi kèm `cutTo` hoặc `shipWho` → 403 và **phiếu cũng không được ghi**; chủ shop gửi `cutTo` là tài khoản Bán hàng → `job-to`, không ghi gì
  - gửi phiếu không kèm `job` (máy còn bản cũ) vẫn sinh việc cắt
  - sửa phiếu do Bán hàng làm: việc mới giữ người nhận cũ, `st: 'wait'`; bỏ dở rồi khôi phục: đúng một việc cắt cho phiếu đó, không `cancel`
  - hai lời gọi `assign` và `done` cùng lúc với cùng `from`: đúng một lời gọi 200, lời kia 409
  - khóa, xóa tài khoản còn việc dở: việc về `to: '', st: 'wait'`; đổi vai khi còn việc dở → 409, câu lỗi nêu số việc
  - chủ shop, Bán hàng ghi thẳng `jobs` qua `/api/batch` → 403
- [ ] Viết mã; cập nhật bảng quyền trong `quyen.test.mjs`. `assign`, `reopen` và lần chủ shop bấm hộ ghi vào `logs` với `act: 'job'`
- [ ] Chạy `node --test "test/server/*.test.mjs" test/server.viec.test.mjs test/server.tai-khoan.test.mjs test/features/khoi-phuc-phieu.test.mjs`: xanh; commit

### Task 3: Dữ liệu gửi cho người cắt, người giao

**Files:** Modify `server/viec.mjs`, `server/server.mjs` (`snapshotFor`, `broadcast`, `/api/events`); Test `test/server.viec-du-lieu.test.mjs`

**Interfaces:**
- Consumes: bản ghi `jobs` (Task 2)
- Produces: `workView(uid, db, now): docs`, gồm đúng:
  - `jobs`: việc có `to === uid`, `st` khác `cancel`, việc `done` chỉ của hôm nay; chỉ các trường `kind, no, st, lines, note, at, startAt, doneAt, cust, phone, addr, waitCut, place` (`place` = tên nơi bán)
  - `settings/shop`: `{ name }`; `staff/<uid>`: `{ role }`
- Máy của hai vai này chỉ nhận sự kiện `snapshot` (không nhận `op`, `ops`), và chỉ khi `workView` của họ đổi. `$v.docs` là `{}`

- [ ] Test đỏ: so **toàn bộ** ảnh chụp bằng `deepEqual`, trong kho có sẵn giá, công nợ, quỹ và việc của người khác; giao việc cho người khác thì máy người cũ nhận ảnh chụp không còn việc đó; thay đổi không liên quan (thu tiền, sửa khách) không gửi gì xuống; chuỗi gửi xuống không chứa mã phiếu, mã người khác
- [ ] Test đỏ: vai cắt gọi `/api/batch`, `/api/pin`, `/api/assets`, `/_blob/<ảnh có thật>`, `/api/accounts` → 403
- [ ] Test đỏ: người cắt mở app thì `members/<uid>.seenAt` được server ghi, nhiều nhất một lần mỗi giờ, để màn Tài khoản hiện đúng "mở app gần nhất"
- [ ] Viết mã, xanh, commit

### Task 4: Giao việc lúc bán và theo dõi

**Files:** Create `web/js/29-viec-cat-giao.js`; Modify `web/index.html`, `web/app.css`, `web/js/00-nen.js` (`RAW.JB`), `20-kho.js`, `26-ban-vai.js`, `34-xem-phieu-hoa-don.js`, `40-danh-sach-phieu.js`, `52-mat-ma-nhat-ky.js` (nhãn nhật ký), `62-sao-luu-khoi-phuc.js`, `66-huong-dan-su-dung.js`, `88-ket-noi-du-lieu.js`, `server/kamy-shim.js`; Test `test/features/viec-cat-giao.test.mjs`

**Interfaces:**
- Consumes: `ref.set(data, { job })`, `POST /api/jobs/<mã>` (Task 2)
- Produces: `claude.jobs.act(id, act, { from, to }): Promise`; web `crew(kind): [uid, tên][]` đọc từ `staff`; `jobsOf(moveId): { cut?, ship? }`; `jobTag(m): html`; `jobBox(m): html`; `jobList()` mở danh sách chưa giao
- `BKC` có thêm `'jobs'`; file sao lưu cũ không có trang `jobs` vẫn khôi phục được

- [ ] Test đỏ, bán hàng:
  - chưa có tài khoản cắt, giao: hộp Tính tiền y như cũ
  - có tài khoản: phiếu cắt lẻ hiện ô Người cắt với chủ shop, hiện "Chủ shop sẽ giao việc" với Bán hàng; phiếu nguyên cây không hiện phần cắt
  - tích Cần giao hàng: địa chỉ, điện thoại điền sẵn theo khách và sửa được, không làm đổi hồ sơ khách; bỏ trống địa chỉ thì không lưu và báo tại chỗ
  - sửa phiếu: người nhận, ô giao, địa chỉ, ghi chú việc được điền lại
- [ ] Test đỏ, theo dõi: trang chủ của chủ shop có khung "Có 2 việc chưa giao cho ai", gồm việc của chi nhánh và ghi tên nơi; Bán hàng không thấy khung; chọn người thì số giảm; nhãn trạng thái hiện trên phiếu và danh sách phiếu, không có trong ảnh, PDF, chữ gửi khách
- [ ] Test đỏ, hủy và sửa: phiếu đang cắt, đã cắt, đã giao thì câu hỏi mật mã nói rõ trạng thái; chủ shop đổi người, mở lại việc, bấm hộ ngay trên phiếu
- [ ] Test đỏ, sao lưu: xóa toàn bộ rồi khôi phục thì số việc đúng như cũ, không sinh thêm
- [ ] Viết mã; `npm run test:golden` xanh mà **không** cập nhật ảnh chụp (bộ mẫu không có tài khoản cắt, giao); commit

### Task 5: Màn của người cắt, người giao

**Files:** Create `web/js/87-man-viec-cua-toi.js`; Modify `web/index.html`, `web/app.css`, `web/js/88-ket-noi-du-lieu.js`, `server/kamy-shim.js`; Test `test/features/man-viec.test.mjs`

**Interfaces:**
- Consumes: ảnh chụp của Task 3, `claude.jobs.act` (Task 4)
- Produces: `workApp(role)`, gọi trong `88-…js` ngay sau khi biết vai, trước mọi lệnh nghe dữ liệu khác, rồi dừng ở đó

- [ ] Test đỏ, người cắt: chỉ thấy màn Việc cắt và nút đăng xuất, không thanh menu, ⚙, ô lệnh AI; ba số `Tổng cần làm` = `Đang làm` + `Chưa làm`; bấm `Bắt đầu cắt`, `Đã cắt xong` thì số đổi đúng và việc vào mục thu gọn "Đã cắt hôm nay (1)"; việc cũ nhất ở trên; bấm một số thì lọc
- [ ] Test đỏ, người giao: ba số `Tổng số đơn` = `Chưa giao` + `Đã giao`; số điện thoại là liên kết `tel:`; đơn "Chờ cắt" không bấm được `Đã giao`, người cắt xong thì bấm được mà không cần tải lại
- [ ] Test đỏ, hai máy: chủ shop giao việc thì việc tự hiện; đổi sang người khác thì tự mất; hai người cắt không thấy việc của nhau; đổi vai thì máy tải lại đúng màn; qua nửa đêm (đồng hồ giả) số hôm nay về 0
- [ ] Test đỏ, kết nối: ẩn trang thì đóng kết nối `/api/events`, hiện lại thì mở và nhận dữ liệu mới. Giảm số kết nối giữ mãi vì Hostinger chỉ chịu khoảng 12
- [ ] Test đỏ, bố cục: 375 và 1366 không tràn ngang; nút cao ít nhất 44px; ghi chú 300 ký tự và địa chỉ dài xuống dòng, không cắt
- [ ] Viết mã, xanh, chụp màn hình hai cỡ để soát bằng mắt, commit

### Task 6: Tài liệu, review, đưa lên dev

**Files:** `docs/01` mục 2.1, 2.3, 4.1, 4.3, 4.6, 4.8 và mục mới 4.12 "Việc cắt, đơn giao"; `docs/03` mục mới `jobs` và mục sao lưu; `docs/04` mục B, D; `docs/05` API, quyền đọc; thiết kế mục 4; CR-004; `docs/change-requests/README.md`; `docs/PHAN-HOI-KHACH.md` (PH-006)

- [ ] `npm test` xanh
- [ ] Người đọc mới review toàn nhánh, theo mục Review Focus; `/security-review` cho dữ liệu gửi xuống và API `jobs`. Sửa lỗi bằng test đỏ trước
- [ ] Gộp vào `dev`, đẩy, kiểm site: `/app.js` có "Việc cắt", `/` 200, `/api/me` 401
- [ ] Tích nghiệm thu, ghi tiến độ trong CR-004; báo chủ dự án kèm các bước thử: tạo một tài khoản cắt, một tài khoản giao, bán một phiếu cắt lẻ có giao, làm hết các bước trên hai máy

## Đối chiếu nghiệm thu của CR-004

| Dòng còn trống | Task |
|---|---|
| Admin tạo đủ 5 vai; chủ shop chỉ 4 vai member | 1 |
| Chỉ chủ shop, admin chọn, đổi người cắt, giao | 2, 4 |
| Hai người cắt chỉ thấy việc của mình; ba số khớp | 3, 5 |
| Dữ liệu gửi xuống không có giá, công nợ, quỹ, việc người khác | 3 |
| Chờ cắt chưa giao được; hủy phiếu thì việc biến mất | 2, 5 |
| Golden master số liệu không đổi | 4, 6 |

Việc của giới hạn 12 kết nối trên Hostinger vẫn phải giải quyết riêng trước bản thật.
