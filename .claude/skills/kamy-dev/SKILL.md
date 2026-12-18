---
name: kamy-dev
description: Dùng khi sửa code, thêm tính năng hoặc sửa lỗi trong dự án Kamy vải (index.html, server Node trong local/, test trong test/). Nêu mô hình phát triển (golden master, TDD), vòng làm một tính năng, quy trình superpowers, cổng review và khi nào được cập nhật golden master.
---

# Phát triển Kamy vải

Đọc [CLAUDE.md](../../../CLAUDE.md) trước. Skill này nói **cách làm**.

## Mô hình phát triển

| Loại việc | Cách làm |
|---|---|
| Chuyển code đã có (tách `index.html`, kế hoạch 2) | **Golden master**: số liệu của app cũ trên bộ dữ liệu mẫu đã chụp ở `test/golden/*.snapshot.json`. Bản mới phải ra y hệt. Hàm tách ra có thêm unit test. |
| Code mới (quyền phía server, PIN server, tính năng khách duyệt) | **TDD**: test đỏ → code → xanh → dọn. |
| Sửa lỗi | Viết test tái hiện lỗi trước, thấy đỏ, rồi mới sửa. |

## Vòng TDD cho một tính năng

1. Đọc mục spec liên quan (`docs/01`, `docs/02`) và ca kiểm thử (`docs/04`).
2. Viết test trong `test/features/<tên>.test.mjs`:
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

Trong lúc chỉ viết test (chưa được phép sửa `index.html`): ghi vào `docs/PHAN-HOI-KHACH.md` mục "Lỗi phát hiện khi viết test" (mã LT-…), để test ở dạng `test.todo('… (LT-xxx)')`, báo chủ dự án.
