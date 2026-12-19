---
name: kamy-dev
description: Dùng khi sửa code, thêm tính năng hoặc sửa lỗi trong dự án Kamy vải (mã app trong web/, server Node trong local/, test trong test/). Nêu mô hình phát triển (golden master, TDD), vòng làm một tính năng, quy trình superpowers, cổng review và khi nào được cập nhật golden master.
---

# Phát triển Kamy vải

Đọc [CLAUDE.md](../../../CLAUDE.md) trước. Skill này nói **cách làm**.

## Mô hình phát triển

| Loại việc | Cách làm |
|---|---|
| Chuyển code đã có (dời hàm giữa các file, đổi sang module) | **Golden master**: số liệu của app cũ trên bộ dữ liệu mẫu (`test/golden/*.snapshot.json`) và ảnh chụp giao diện (`test/golden/ui.snapshot.json`). Bản mới phải ra y hệt. |
| Code mới (quyền phía server, PIN server, tính năng khách duyệt) | **TDD**: test đỏ → code → xanh → dọn. |
| Sửa lỗi | Viết test tái hiện lỗi trước, thấy đỏ, rồi mới sửa. |

## Mã nằm đâu

- `web/index.html`: trang khung (HTML các màn). `web/app.css`: CSS.
- `web/js/10-cong-thuc.js`: công thức (tồn, công nợ, tệ, lãi lỗ, quỹ, vốn, lương, chốt ngày, nhớ giá). Chỉ đọc biến trạng thái; **không** đụng DOM hay `db`, vì test Node nạp nó riêng (cùng `00-nen.js`). Biến của file giao diện mà công thức đọc (`BP`, `H`, `CL`, `LSG`) được `test/helpers/core.mjs` thay bằng giá trị trình duyệt mới mở; công thức cần biến mới của file khác thì thêm vào đó.
- `web/js/00-nen.js`: nền thuần. `web/js/NN-<khu>.js`: giao diện từng khu.
- Server ghép `web/js/*.js` theo tên thành một khối ở `/app.js`. Mã chạy lúc nạp chỉ thấy `let/const` của file đứng trước.

## Unit test công thức

```js
import { loadCore } from '../helpers/core.mjs';
const { set, k } = loadCore();          // nạp 00-nen.js + 10-cong-thuc.js trong node:vm, giờ VN
set({ fabrics, rolls, partners, moves, payments, expenses, funds, settings }); // dạng bảng db/*.json, mỗi bảng {id: bản ghi}
assert.equal(k.balance('kh'), 350000);
```

Mẫu: `test/core/cong-thuc.test.mjs`. Công thức mới cần dùng trong test: khai báo trong `10-cong-thuc.js` và thêm tên vào `NAMES` của `test/helpers/core.mjs`.

## Vòng TDD cho một tính năng

1. Yêu cầu thay đổi mới: lập change request trong `docs/change-requests/` (mẫu ở README của thư mục), cập nhật spec tổng, commit và đẩy `dev`. Đọc mục spec liên quan (`docs/01`, `docs/02`), CR liên quan và ca kiểm thử (`docs/04`).
2. Viết test. Đổi công thức: unit test trong `test/core/` (mục trên). Tính năng có giao diện: `test/features/<tên>.test.mjs`:
   - bật server: `startServer({ env: { KAMY_AUTH: 'none' } })` (`test/helpers/server.mjs`);
   - dữ liệu: ghi qua `api(url, '/api/set', { body: { c, id, data } })` như `test/features/seed.mjs`, hoặc `startServer({ seedDir: FIXTURE_DIR })` với bộ mẫu `test/fixtures/shop-basic`;
   - mở app: `openApp(url, { branch })` (`test/helpers/app.mjs`) → `page`, `errors`, `close()`;
   - gọi nghiệp vụ: `page.evaluate(() => window.__kamy.lastSale(...))`, hoặc bấm giao diện bằng id có sẵn;
   - luôn khẳng định `app.errors` rỗng.
3. `node --test test/features/<tên>.test.mjs` → **đỏ, đúng lý do** (không phải lỗi gõ, lỗi chọn phần tử).
4. Sửa code tối thiểu cho xanh.
5. `npm test` → toàn bộ xanh, gồm golden master.
6. Dọn code, chạy lại, commit.

Hàm hay biến chưa có trong móc: thêm vào `HOOK_NAMES` và `HOOK` trong `test/helpers/app.mjs`.

Mẹo giao diện đã gặp: ô giá ở màn Nhập chỉ hiện sau khi chọn loại tiền (`[data-bcur]`); số mét từng cây chuyển thành danh sách khi nhấn Tab nên ô nhập luôn trống; lưu phiếu nhập cần bấm `#nsave` rồi xác nhận `#sh [data-sv]`.

## Quy trình superpowers cho mỗi đầu việc

`brainstorming` → `writing-plans` → nhánh `feat/<tên>` từ `dev` (`using-git-worktrees`) → `subagent-driven-development` hoặc `executing-plans` → `requesting-code-review` → `verification-before-completion` → `finishing-a-development-branch`.

## Quyền và PIN phía server

- Server kiểm quyền chi tiết của nhân viên và PIN bằng `server/quyen.mjs` (`canWriteDoc`, `needsPin`), unit test ở `test/server/quyen.test.mjs`, test API ở `test/server.quyen.test.mjs`, `test/server.pin.test.mjs`, test giao diện vai nhân viên ở `test/features/nhan-vien.test.mjs`.
- Thêm chỗ ghi mới trong `web/js`: thêm quyền vào bảng của `server/quyen.mjs` (và `needsPin` nếu giao diện hỏi PIN), viết ca unit test trước. Quên là nhân viên bị 403 dù giao diện cho làm.
- Test giao diện bằng vai nhân viên: `const chu = await admin(s)`, `const { cookie } = await taoTk(s, chu, { username, role, rights })` (`test/helpers/server.mjs`), rồi `openApp(s.url, { cookie })`. Mẫu: `test/features/nhan-vien.test.mjs`.

## Cổng review

- `/code-review` sau mỗi task tách code và trước khi gộp vào `dev`.
- `/security-review` trước khi bản thật lên mạng (kế hoạch 3, 4).

## Khi nào được cập nhật golden master

Chỉ khi **cả ba** đúng:
1. Thay đổi số liệu là cố ý (góp ý khách đã duyệt, hoặc sửa lỗi công thức đã được chủ dự án đồng ý).
2. Công thức mới đã ghi vào `docs/02-NGHIEP-VU-CONG-THUC.md`.
3. Lý do đã ghi vào `docs/PHAN-HOI-KHACH.md` (mã PH-… hoặc LT-…).

Rồi `npm run golden:update`, xem `git diff test/golden` từng số thay đổi, ghi trong commit số nào đổi và vì sao. Golden master đỏ mà không có ba điều trên nghĩa là **code sai**, không phải ảnh chụp sai.

## Test lộ lỗi của app cũ

Trong lúc chỉ viết test (chưa được phép sửa mã app trong `web/`): ghi vào `docs/PHAN-HOI-KHACH.md` mục "Lỗi phát hiện khi viết test" (mã LT-…), để test ở dạng `test.todo('… (LT-xxx)')`, báo chủ dự án.
