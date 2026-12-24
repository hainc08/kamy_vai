# Kamy vải: mô hình dữ liệu

Đọc từ code bản 1797493711-8ea8. Kho dữ liệu dạng tài liệu (document store, kiểu Firestore): mỗi collection là tập bản ghi `id → object`. Id do kho dữ liệu tự sinh (`collection(c).doc()`), trừ chỗ ghi rõ.

Quy ước chung:
- `at`: thời điểm (mili giây, `Date.now()`). `by`: tên người làm (`user.me().name`).
- Tiền: số nguyên VND. Số mét: số thực 2 chữ số.
- `br`: mã chi nhánh; rỗng hoặc không có = cửa hàng chính. Có ở các collection: `rolls, moves, partners, payments, expenses, holds, closings, funds, voids` và `settings/costs.items[]`. `fabrics` dùng chung, không có `br`.
- `imgs`: mảng id ảnh (từ `assets.upload`), hiển thị qua `/_blob/<id>`.
- App luôn **ghi đè cả bản ghi** (`set`), không cập nhật từng trường.

## 1. `fabrics`: mẫu vải (dùng chung mọi chi nhánh)
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| code | string | Mã vải (in hoa), ví dụ `K01`. Duy nhất, so bỏ qua hoa thường, dấu, khoảng trắng, chấm, gạch (CR-009) |
| name | string | Tên vải |
| comp | string | Chất liệu |
| width | string | Khổ |
| unit | `m` \| `yd` \| `kg` | Đơn vị bán |
| cost | number | Giá nhập gần nhất / 1 đơn vị |
| gsm | number? | Gam/m² (CR-046) |
| shipKg | number? | Giá cước 1 kg để tính giá vốn chuẩn |
| std | object? | Khối giá đã điền: `{u: đơn vị nhập, cur, cny, rate, price, k}` |
| stdCost | number? | Giá vốn chuẩn / 1 đơn vị kho, đã gồm cước; điền sẵn cho tồn đầu kỳ |
| price | number | Giá bán gợi ý (giá lẻ) |
| priceSi | number? | Giá sỉ (CR-033) |
| colors | string[] | Danh sách màu |
| min | number | Mức báo sắp hết (0 = không báo) |
| locs | object | Vị trí để hàng từng nơi, `{'' : 'Kệ A2', <mã chi nhánh>: '…'}`, chữ tự do tối đa 60 (CR-031) |
| note | string | Ghi chú |
| imgs | string[] | Ảnh vải |
| at | number | Lúc tạo |
| off, offBy | number, string | Lúc dừng kinh doanh và người dừng (CR-017). Không có = đang kinh doanh. Server tự bỏ khi mã có hàng trở lại |

Chỉ xóa mẫu vải chưa từng dùng (không cây, phiếu, phiếu đã hủy, giữ hàng, đơn giao, việc cắt; CR-030). Không đổi `code` khi đã có phiếu hoặc cây vải (server từ chối; trừ admin khôi phục sao lưu, xóa toàn bộ).

## 2. `rolls`: từng cây vải và tồn kỳ trước
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| fab | id fabrics | Mẫu vải |
| color | string | Màu |
| lot | string | Lô (mặc định ngày nhập; "Đầu kỳ", "Tồn kỳ trước", "Phát sinh") |
| n | number | Số thứ tự cây trong lô (0 với tồn kỳ trước) |
| len | number | Số mét lúc vào kho |
| left | number | Số mét còn lại (0 = hết) |
| cost | number | Giá vốn / 1 đơn vị (đã gồm cước) |
| unit | string | Đơn vị |
| src | id moves | Phiếu tạo ra cây |
| yd | number? | Số yard gốc khi nhập theo yard |
| bulk | 1? | Tồn kỳ trước (tổng mét, không chia cây) |
| open | 1? | Hàng đầu kỳ |
| ret | 1? | Cây do khách trả |
| tr, from | 1?, string? | Cây nhận từ chuyển kho, `from` = chi nhánh gửi |
| lost | {at, old}? | Đánh dấu mất số mét |
| br | string? | Chi nhánh |
| at | number | Lúc tạo |

Dữ liệu cũ có thể có `lot: "Tồn gộp"` (tên cũ); app đọc thành "Tồn kỳ trước".

## 3. `moves`: phiếu
Trường chung: `type` (xem bảng loại phiếu ở tài liệu 02), `no` (số phiếu), `partner` (id partners hoặc rỗng), `lines[]`, `total`, `note`, `at`, `by`, `br?`, `imgs?` (ảnh hóa đơn, chứng từ), `chan?` (kênh bán của phiếu `out`, CR-024), `edited?` (số phiếu cũ khi sửa), `edAt?` (lúc sửa).

### `in` (nhập), `ret` (khách trả)
- `lines[]`: `{fab, color, lot, lens:number[] (số mét từng cây), qty, price, cost, rolls:id[], yd?:number[], k?:hệ số yard}`
- `buy[]` (chỉ `in`, mỗi khối mẫu vải): `{code, cur:'vnd'|'cny', cny (giá tệ/đv), rate (tỷ giá), vnd (tiền vải VND), kg, kgp (giá 1 kg), ship (cước), k, std?:{m (mét thật), kgm (kg/m), kg (kg chuẩn)}}` (`std` chỉ có khi so được số kg; `set:1` khi phiếu này đặt giá vốn chuẩn của mã, sửa phiếu thì đặt lại theo; CR-046)
- `shipTo?`, `ship?`: cước ghi nợ cho người khác (id partners, số tiền)

### `out` (bán), `tr` (chuyển kho)
- `lines[]`: `{fab, color, qty, price, amt, cost, whole:0|1, cuts[]}`
- `cuts[]`: `{roll (id rolls), qty (số thực tế), cost, whole?:1, bulk?:1, book? (số trên sổ nếu khác thực tế), nr? (id cây mới ở nơi nhận, chỉ tr)}`
- `sub`, `disc`, `total`, `cost`, `liq?:1` (thanh lý)
- `tr`: thêm `to` (chi nhánh nhận), `ship` (chi phí chuyển), `shipM` (cách trả); `price = amt = total = 0`
- `tr` duyệt hai bước (CR-002): `st` = `wait` | `recv` | `rej` | `ask` | `done` | `cx` (không có = `done`), `why` (lý do trả về cửa hàng chính), `shipTo` (đơn vị vận chuyển), `shipPaid`; từng cây trong `cuts`: `rq` (số nơi nhận ghi nhận), `bad` (1 = trả về kho do lỗi/hỏng), `sq` (số gửi, ghi khi chốt; lúc đó `qty` = số nhận), `nr` (cây mới ở nơi nhận, chỉ có khi `done`); `recvAt`, `recvBy`, `recvNote`, `rejWhy` (lý do nơi nhận hủy), `doneAt`, `doneBy`. Yêu cầu hủy (CR-011): `was` (bước trước khi yêu cầu), `askAt`, `askBy`, `askWhy`; nơi nhận không đồng ý: `noAt`, `noBy`, `noNote`

### `rs` (trả NCC)
- `lines[]`: `{fab, color, qty, price (giá trừ nợ), amt, cost, cuts:[{roll, qty, whole?}]}`, `total` (tiền trừ nợ NCC), `cost` (giá vốn phần trả), lý do trong `note`. NCC hoàn tiền ngay thì có thêm `payments` `dir:'in'`.

### `adj` (kiểm kho, sửa tồn)
- `lines[]`: `{fab, color, roll, from, to, cost}`
- `kk?`: `{reason, diff, amt}`; `ob?:1` = phát sinh tồn đầu kỳ (vào Vốn ban đầu, không vào lãi lỗ)

### `open` (tồn đầu kỳ, DK)
- `lines[]`: `{fab, color, lot, lens, qty, price, cost, rolls, bulk?:1}`, `total`; `qa?:1` (tạo từ "Sửa số lượng tồn kho")

## 4. `partners`: khách, NCC, đơn vị chi phí
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| kind | `customer` \| `supplier` \| `service` | Loại |
| name, phone, addr, note | string | Thông tin. `name` là duy nhất ở mọi nơi, mọi loại (CR-016); dữ liệu cũ có thể còn trùng |
| same | string? | Mã nhóm của những tên là cùng một người ở các nơi khác nhau, cùng `kind`, mỗi nơi một tên (CR-016) |
| role | `ship` \| `comm` \| `other` | Chỉ `service`: vận chuyển, hoa hồng, khác |
| tier | `le` \| `si`? | Khách: nhóm giá (CR-033) |
| ob | number? | Nợ đầu kỳ (VND) |
| obAt | number? | Ngày nợ đầu kỳ |
| obNote | string? | Ghi chú nợ đầu kỳ |
| obCny | number? | Nợ đầu kỳ bằng ¥ (NCC tệ) |
| cur | `cny` \| `vnd`? | NCC: tính nợ theo tệ / ép tiền Việt |
| rate | number? | Tỷ giá đ/tệ của NCC |
| at | number | Lúc tạo |

## 5. `payments`: thu, chi công nợ, tiền cọc
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| partner | id \| '' | Người (rỗng = khách lẻ) |
| dir | `in` \| `out` | Tiền vào shop / ra khỏi shop |
| amount | number | Số tiền VND |
| method | `cash` \| `transfer` \| `none` | `none` = không đi qua quỹ (khách bỏ cọc) |
| cny, rate | number? | Số ¥ và tỷ giá (trả NCC tệ) |
| ship | 1? | Khoản trả cước kèm phiếu nhập (`move`), người nhận là đơn vị vận chuyển (CR-007) |
| move | id moves? | Gắn phiếu |
| exp | id expenses? | Gắn chi phí |
| hold | id holds? | Gắn giữ hàng (cọc) |
| imgs | string[]? | Ảnh chuyển khoản |
| note, at, by, br | | |

## 6. `expenses`: chi phí
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| cat | rent, salary, ship, util, comm, mkt, pack, tax, other; inv, inc (CR-018) | Loại. `inv` = chi đầu tư, `inc` = thu khác (lưu số âm) |
| amount | number | Số tiền (có thể âm: khách bỏ cọc) |
| method | `cash` \| `transfer` | |
| partner | id \| '' | Trả cho ai (có partner thì là nợ của người đó, trả qua payments) |
| move | id? | Phí của phiếu bán, phiếu chuyển kho |
| rate, qty | number? | Hoa hồng: giá / mét, số mét |
| fixed, month | string? | Chi phí cố định: key, `YYYY-MM` |
| staff | {days, list:[{name, sal, off, adv?, advs?, owe?, net}]}? | Chi tiết lương; `adv` tiền ứng đã trừ, `advs` id các khoản ứng, `owe` phần âm tháng trước, `net` âm được (CR-036) |
| adv | string? | Khoản ứng lương: tên nhân viên (CR-036) |
| hold | id? | Gắn giữ hàng |
| imgs, note, at, by, br | | |

## 7. `holds`: giữ hàng, đặt cọc
`{partner, lines:[{fab, color, mode:'roll'|'cut', qty, sel:id[] (cây đã chọn), …}], until (hẹn lấy), note, status:'open'|'done'|'cancel', move? (phiếu bán khi lấy), doneAt?, cancelAt?, cancelBy?, dep? ('refund'|'keep'|'lose'), at, by, br}`

## 7b. `deliv`: đơn bàn giao (CR-019)
`{no, br, partner | dest (chi nhánh nhận), lines:[{fab, color, whole, cuts:[{roll, qty, whole?, bulk?}]}], real? (cùng dạng, số người giao đã giao), shipTo, ship (cước), phone, addr, note, who, whoName (người giao, rỗng = chưa giao cho ai), shop? (1 = Shop tự giao), chan (kênh bán, CR-024), st:'wait'|'sent'|'ask'|'done'|'cancel', why?, move? (phiếu bán hoặc phiếu chuyển), hist:[{at, by, act, txt}], at, by, byId}`. Không có giá. Lập, sửa đơn chờ giao ghi như bản ghi thường; mọi bước khác qua `POST /api/deliv/<id>`; lịch sử của đơn nằm ngay trong đơn, không ghi thêm vào Nhật ký. Phiếu sinh ra có trường `deliv` = id đơn.

## 7d. `cutjobs`: việc cắt (CR-004)
Id = id đơn bàn giao hoặc id phiếu bán, phiếu chuyển lập thẳng. `{src:'deliv'|'move', no, br, lines:[{fab, color, cuts:[{roll, qty, real? (số cắt thật, CR-035)}]}] (chỉ phần cắt lẻ), note (lời dặn), who, whoName (người cắt, rỗng = chưa giao cho ai), st:'wait'|'doing'|'done'|'cancel', was? (bước trước khi hủy), startAt?, endAt?, say? (ghi chú của người cắt), at, hist:[{at, by, act, txt}]}`. Chỉ server ghi (`server/cat.mjs`), cùng gói với đơn, phiếu; các bước qua `POST /api/cut/<id>`. Khi lập, sửa đơn hay phiếu, app gửi kèm trường tạm `cut:{to?, note?}`; server đọc rồi bỏ, không lưu. Phiếu, đơn có từ trước khi có tính năng này thì không có việc cắt.

## 7e. `porders`: đơn đặt hàng NCC (CR-044)
`{no, partner, br, lines: [{fab, code, name, color, qty, unit: 'm'|'yd'|'kg', price}], cur: 'vnd'|'cny', eta: 'YYYY-MM-DD' hoặc rỗng, note, st: 'open'|'closed', at, by}`. Không xóa đơn, chỉ đóng. `fab` rỗng khi đặt mã chưa có. Phiếu nhập làm từ đơn có trường `po` = id đơn; số đã về luôn tính từ các phiếu đó, không lưu trong đơn. Không công thức tồn, nợ, quỹ, vốn nào đọc bảng này.

## 7c. `chat`: tin nhắn nhóm (CR-019)
`{text (tối đa 2.000 ký tự), by (tên), byId, role, at, deliv?, auto? (dòng server tự thêm khi đơn mới lập, xong, hủy)}`. Tên, vai, giờ do server ghi; không sửa được tin. Tin đã đọc nhớ trên từng máy. `br` (CR-047): nơi của người gửi khi tài khoản gắn một nơi; không có = người Mọi nơi gửi, ai cũng thấy. Hạn tự xóa ở `settings/chat` `{keep: số ngày, 0 = không tự xóa; at, by}`; server xóa tin quá hạn lúc khởi động và mỗi 10 phút (CR-020).

## 8. `funds`: tồn quỹ
`{acc:'cash'|'bank', amount, kind:'add'|'out'|'set'|'open', open?:1 (tiền dư kỳ trước), moc?:1 (`open`: `at` là ngày chốt, tính quỹ từ ngày này), to? (số tiền thật lúc đặt), why? (lý do rút, chỉ với `out`: `self` chi tiêu cá nhân, `profit` chủ lấy lãi, `ext` việc chung ngoài shop, `debt` trả nợ riêng, `lend` cho mượn, `other` khác; CR-026), note, at, by, br}`

## 9. `closings`: chốt sổ cuối ngày
Id = ngày `YYYYMMDD` (chi nhánh có tiền tố mã chi nhánh).
`{date, opening, expected, counted, diff, note, sum:{out, nOut, inC, inT, outC, outT, debt}, at, by, br}`

## 10. `logs`: nhật ký
`{act, what, ref, at, by, why?, br?}`. `br` (CR-047): nơi xảy ra; người gắn một nơi chỉ thấy dòng có `br` là nơi mình, dòng cũ không có `br` thì chỉ người Mọi nơi thấy. `why`: lý do hủy phiếu, hủy giữ hàng, yêu cầu hủy đơn chuyển (CR-012); ghi cùng gói với lệnh hủy. `act`: tr, branch, fund, open, cancel, edit, del, editpay, editexp, hold, unhold, close, remind, lost, back (khôi phục phiếu), fabstop, fabopen (dừng, mở lại mã vải), account (tài khoản, server ghi), perm (bản cũ), backup, restore, wipe, pin.

## 10b. `voids`: phiếu đã hủy (CR-015)
Id = id phiếu. Không tham gia công thức nào.

| Trường | Ý nghĩa |
|---|---|
| m | Nguyên bản phiếu lúc hủy |
| py, ex, rl, ho | `[{id, d}]`: nguyên bản khoản tiền, chi phí, cây vải (cây bị xóa; với `adj` là cây trước khi hủy), phần giữ hàng gắn với phiếu |
| af | `[{id, left, lost}]`: chỉ `adj`, số mét cây ngay sau khi hủy |
| co | `[{id, from, to, nw}]`: chỉ `in`, giá vốn mẫu vải trước và sau khi hủy, `nw` = giờ của cây nhập gần nhất còn lại |
| nm | `{id: tên}`: tên khách, NCC, mã vải lúc hủy, để báo khi đã bị xóa |
| no, type, br, why, vAt, vBy | Số phiếu, loại, nơi lập, lý do, giờ, người hủy |
| edit | 1 = hủy do bấm Sửa phiếu |
| rep, repId | Số và id phiếu mới đã thay (chỉ khi `edit`); có thì không khôi phục được |

## 11. Nhân viên, quyền
- Tài khoản (tên, email, vai, khóa, mật khẩu đã băm) nằm ở bảng riêng `accounts` ([06](06-THIET-KE-DB.md)), không gửi xuống trình duyệt cùng dữ liệu cửa hàng.
- `staff/{uid}`: `{rights:{<key quyền>:bool}, role, name, at, place?}` (`place`, CR-047: không có = mọi nơi, `''` = cửa hàng chính, còn lại là mã chi nhánh): quyền của từng người, chỉ server ghi (qua `/api/accounts`). `uid` là `accounts.uid`.
- `members/{uid}`: `{name, seenAt}`: mỗi nhân viên tự ghi khi mở app (lần cuối mở app). `invites` của bản cũ không còn dùng.
Key quyền: xem tài liệu 01 mục 2.2.

## 12. `settings`
- `settings/shop`: `{name, phone, addr, foot (dòng cuối hóa đơn), bank (số tài khoản), dueDays (hạn nợ, mặc định 30), chans? (danh sách kênh bán, CR-024; không có = mặc định), stt, liqh (mã băm mật mã chung), …}`
- `settings/costs`: `{items:[{key, cat, name, amount, br?}] (chi phí cố định), staff:{<mã chi nhánh hoặc "_">:{days, list:[{name, sal}]}}}`
- `settings/branches`: `{list:[{id, name, addr, phone}]}`

## 13. Lưu trên từng máy (không lên máy chủ)
- localStorage: `kv_br` (chi nhánh đang xem), `kv_draft_<uid>` (phiếu nháp), `kv:*` (tỷ giá, giá kg, đơn vị, hệ số yard, dung sai kiểm kê, lệnh ghim `kv:pin_*`), `kv_*` (nhạc, cài đặt công cụ).
- IndexedDB `kamyvai-nhac` (bài hát người dùng tự thêm).

## 14. Sao lưu (file Excel)
Mỗi collection trong `fabrics, rolls, moves, partners, payments, expenses, holds, closings, funds, logs, voids` là một trang tính, cột `id` và `data` (JSON của bản ghi); trang `settings` (shop, costs, branches); trang `thong-tin`. Không gồm ảnh (chỉ id ảnh), không gồm `staff, members, invites`.

## 15. Gợi ý chỉ mục, truy vấn
App đọc **toàn bộ** mỗi collection (onSnapshot không lọc), chỉ `moves` và `logs` sắp `at` giảm dần; lọc chi nhánh làm ở trình duyệt; riêng tài khoản gắn một nơi thì server lọc trước khi gửi (`server/noi-lam.mjs`, CR-047). Khi dữ liệu lớn (vài chục nghìn phiếu), cân nhắc: chỉ mục `at` cho `moves`, `logs`; đổi sang tải theo khoảng thời gian (cần sửa app).
