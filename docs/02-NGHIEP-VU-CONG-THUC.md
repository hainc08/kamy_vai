# Kamy vải: quy tắc nghiệp vụ và công thức

Tên hàm trong ngoặc là hàm tương ứng trong mã app, để đối chiếu: phần lớn ở `web/js/10-cong-thuc.js` (có unit test trong `test/core/`), còn lại ở file khu `web/js/NN-<khu>.js`.
Ký hiệu: `RL` = các bản ghi `rolls` của nơi đang xem, `MV` = `moves`, `PA` = `partners`, `PY` = `payments`, `EX` = `expenses`, `FU` = `funds`. Mọi số tiền làm tròn đồng; số mét làm tròn 2 chữ số.

## 1. Loại phiếu (`moves.type`) và số phiếu

| type | Tên | Tiền tố số phiếu | Ảnh hưởng |
|---|---|---|---|
| `in` | Nhập vải | N | Tạo cây mới; nợ NCC tăng |
| `out` | Bán vải (có `liq:1` là Thanh lý) | B / TL | Trừ cây; nợ khách tăng; doanh thu, giá vốn |
| `ret` | Khách trả | T | Tạo cây mới (`ret:1`); nợ khách giảm |
| `rs` | Trả NCC (vải lỗi) | TN | Trừ cây; nợ NCC giảm |
| `adj` | Kiểm kho / sửa tồn | K | Đổi `left` các cây; vào lãi lỗ, trừ khi `ob:1` |
| `open` | Tồn đầu kỳ | DK | Tạo cây `open:1`; vào Vốn ban đầu, không vào lãi lỗ |
| `tr` | Chuyển kho giữa chi nhánh | CK | Trừ cây nơi gửi, tạo cây nơi nhận, giá 0 |

Số phiếu = tiền tố + `YYMMDD-HHMMSS` (giờ lưu) (`slipNo`).
Sửa phiếu = hủy phiếu cũ + tạo phiếu mới (trường `edited` = số phiếu cũ, `edAt` = lúc sửa). Phiếu mới, tiền và phí ghi kèm giữ `at` của phiếu cũ (phiếu nhập, khách trả: trừ khi đổi ngày); số phiếu trùng phiếu đang có hoặc đã hủy thì thêm `-2`, `-3`… (CR-022). Hủy phiếu trả lại kho, xóa các khoản tiền, chi phí gắn với phiếu. Đơn chuyển hàng hủy lúc chưa xong: phiếu giữ lại ở trạng thái `cx`, chi phí vận chuyển gắn với phiếu cũng bị xóa (CR-011).
Phiếu bị hủy được cất nguyên ở bảng `voids` (CR-015), **không tham gia phép tính nào**. Khôi phục dựng lại đúng các bản ghi cũ, nên tồn, giá vốn, công nợ, quỹ, vốn, lãi lỗ về như chưa từng hủy.

## 2. Tồn kho

- Mỗi **cây** là một bản ghi `rolls`: `len` (số mét lúc vào), `left` (còn lại), `cost` (giá vốn 1 đơn vị), `lot`, `n` (số thứ tự trong lô), `src` (phiếu tạo ra cây).
- **Tồn kỳ trước**: bản ghi `rolls` có `bulk:1`, `n:0`, là tổng số mét không chia cây; bán dần theo mét, lấy bản ghi cũ trước (`bulksOf` sắp theo `at`).
- Tồn của mã + màu = Σ `left` các bản ghi `left > 0.0001` (`stockOf`). Giá trị tồn = Σ `left × cost`.
- **Tổng mọi nơi** của một mã (`stockAll`, CR-010) = Σ tồn ở cửa hàng chính và mọi chi nhánh + hàng đang chuyển. Đang chuyển = Σ `cuts.qty` các phiếu `tr` chưa xong (`wait`, `recv`, `rej`, `ask`). Chỉ để xem: không vào giá trị tồn, vốn, lãi lỗ của nơi nào.
- Hủy phiếu kiểm kho: `left` trừ lại phần chênh của phiếu (`left + from − to`), không đặt về `from`, để số đã bán sau lúc kiểm không bị cộng lại (LT-003). Ra số âm thì không cho hủy. Khôi phục: cộng lại phần chênh, chỉ khi `left` chưa đổi từ lúc hủy.
- Hủy phiếu nhập: `fabrics.cost` về giá của cây nhập gần nhất còn lại. Khôi phục: từ lúc hủy chưa đổi gì thì trả lại giá cũ; đã nhập thêm hoặc hủy, khôi phục phiếu khác thì theo cây nhập gần nhất; giá đã sửa tay thì giữ.
- Giá vốn trung bình mẫu vải = Σ(left × cost) / Σ left (`costInfo`). Giá vốn từng đợt nhập = Σ(len × cost) / Σ len theo phiếu nguồn.
- Sắp hết: tổng còn > 0 và ≤ `fabrics.min`.
- Bán cắt lẻ: app chọn **cây ngắn nhất đủ dài**; bán nguyên cây: tích từng cây; chọn nhanh N cây ưu tiên cây còn nguyên, dài nhất (`pickRolls`).
- Số m thực tế khi bán (`cuts[].book` = số trên sổ, `qty` = thực tế): cây bị trừ theo số sổ (`book`); khách trả theo thực tế. Chênh lệch × giá vốn: thiếu → **hao hụt khi bán** (`sLoss`), dư → **lợi nhuận phát sinh** (`sGain`).
- Giữ hàng: số mét đang giữ cho khách (`holds` status `open`) bị trừ khỏi số "có thể bán" khi bán cho người khác (có nhắc).
- Ước số cây của tồn kỳ trước: 95 yard/cây (đơn vị m: 95 × 0,9144 m); đơn vị kg không ước.

## 3. Nhập hàng, giá vốn

Cho một khối mẫu vải trên phiếu nhập (`bCalc`):
- `q` = tổng số đã gõ (theo đơn vị gõ); `K` = hệ số đổi (yard → mét: mặc định 0,9144, sửa được; mét, kg: 1); `Q = q × K` (đơn vị kho).
- Tiền vải VND: giá VND → `q × giá`; giá tệ → `q × giá_tệ × tỷ_giá`.
- Cước: nếu gõ số thì lấy số đó, không thì `kg × giá_1kg` (`shipAuto`).
- Tổng khối = tiền vải + cước. **Giá vốn 1 đơn vị kho** `ppu = round(tổng / Q)` → ghi vào `rolls.cost` của mọi cây trong khối.
- Số tiền tệ của khối: `cy = q × giá_tệ`; tính cả cước theo tệ: `cyT = cy + cước / tỷ_giá`.
- Phiếu khách trả (`ret`): giá vốn cây trả về = giá nhập hiện tại của mẫu (`fabrics.cost`), tiền trừ nợ = số × giá trả.
- Giá trả lại gợi ý (`retPrice`, CR-033): khách có nhóm giá: `lastSale` → `tierPrice`; khách khác: `price`.
- Lưu phiếu nhập cập nhật `fabrics.cost` = giá vốn mới, thêm màu mới, ảnh mới.
- Số chuẩn của mẫu vải (CR-046), chỉ để tham khảo, không vào công nợ, quỹ, lãi lỗ:
  - Khổ đổi ra mét (`widM`); `kg/m = khổ × gam/m² / 1000` (`kgM`); cước 1 m = `kg/m × giá cước 1 kg`.
  - Giá vốn chuẩn 1 đơn vị kho (`stdCalc`) = giá nhập đổi về đơn vị kho + cước. Kho mét, nhập yard: `giá_1y / K + kg/m × giá cước × 0,9144 / K`. Nhập kg, kho mét: `(giá_1kg + giá cước) × kg/m`.
  - Số kg chuẩn của khối (`stdKg`) = số mét thật × kg/m; nhập yard thì mét thật = `q × 0,9144`, không theo `K`; kho kg thì không tính. Lệch = kg thật − kg chuẩn.
- Giá vốn hàng nhập bằng tệ cố định theo tỷ giá lúc nhập, không tính lại khi trả tiền sau với tỷ giá khác. Chủ dự án chấp nhận sai số này (PH-035, 22/12/2026); trả tiền ngay lúc nhập thì không sai.

## 4. Bán hàng

- Dòng bán: `amt = qty × price`; `cost` = Σ(qty_cắt × cost_cây).
- Phiếu: `sub` = Σ amt; `total = sub − disc`; `cost` = Σ cost dòng.
- Giá tự điền (CR-033): `lastSale` (lần bán gần nhất cho đúng khách) → `tierPrice` (khách `si`: `priceSi`, khách `le`: `price`) → trống; thiếu quyền `b_price` thì cuối cùng lấy `listPrice`. Khách `si` mà mẫu chưa có `priceSi` thì luôn để trống. Chỉ là gợi ý, không đổi số đã lưu.
- Bán dưới giá vốn (bất kỳ dòng nào giá < giá vốn) → cần PIN, phiếu có `liq:1` (Thanh lý).
- Ngày bán (CR-042): để hôm nay thì `at` = lúc lưu; ngày khác thì 12:00 trưa ngày đó; không nhận ngày sau hôm nay. Tiền thu, phí vận chuyển, hoa hồng của phiếu cùng `at`. Sửa phiếu mà không đổi ngày thì giữ `at` gốc.
- Ngay trước khi lưu, app hỏi server số còn lại của các cây trên phiếu (`/api/left`); thiếu thì không lưu. Lấy vào phần đang giữ, đang chờ giao của khách khác (kể cả cắt lẻ từ đúng cây đang giữ, dù tổng còn đủ), hoặc ghi vào ngày đã chốt của nơi đó, phải có PIN (CR-041).
- Khách lẻ (`partner` rỗng, người bán tự chọn) phải trả đủ.
- Phiếu mới `in`, `ret`, `rs` phải có `partner`; `in`, `out`, `ret`, `rs` phải có giá mọi dòng lớn hơn 0 (`in`: tiền vải từng khối, chưa kể cước, lớn hơn 0). Server cũng kiểm (`slipLack`), trừ admin, để khôi phục được sao lưu cũ (CR-008). Phiếu nhập cũ không ghi NCC giữ nguyên, vẫn coi như đã trả đủ.
- Tiền khách đưa ghi thành `payments` (`dir:'in'`, `move` = id phiếu). Đã trả của phiếu = Σ payments gắn phiếu, không tính khoản gắn chi phí và khoản trả cước của phiếu nhập (`paidOf`).
- Phí vận chuyển, hoa hồng của phiếu bán ghi thành `expenses` (cat `ship` / `comm`, `move` = id phiếu, `partner` = người nhận). Trả ngay thì thêm `payments` `dir:'out'` với `exp` = id chi phí.

## 5. Công nợ (`balance`)

Số dương = **người đó nợ shop** (khách) hoặc **shop nợ người đó** (NCC, chi phí).

Khách hàng (`kind:'customer'`):
```
nợ = ob + Σ total phiếu out − Σ total phiếu ret − Σ payments dir 'in' + Σ payments dir 'out'
```
NCC (`kind:'supplier'`) và đơn vị chi phí (`kind:'service'`):
```
nợ = ob
   + Σ (total − cước ghi cho đơn vị khác) phiếu in của NCC này
   − Σ total phiếu rs
   + Σ cước các phiếu in có shipTo = người này
   + Σ amount chi phí có partner = người này      (chỉ kind service)
   − Σ payments dir 'out' + Σ payments dir 'in'
```
Ghi chú:
- Cước phiếu nhập có thể ghi nợ cho người khác (`moves.shipTo`, `moves.ship`): NCC chỉ nợ phần tiền vải; người nhận cước nợ phần cước. Giá vốn hàng vẫn gồm cước.
- Trả ngay cho bên vận chuyển trên phiếu nhập: `payments` `dir:'out'`, `partner` = `shipTo`, `move` = id phiếu, `ship:1`. Đã trả cước của phiếu = `paidShip`; còn nợ tiền vải = `total − cước − paidOf`, còn nợ cước = `cước − paidShip` (CR-007).
- **Quá hạn**: khách có nợ > 0, tính ngược từ phiếu bán mới nhất tới khi đủ số nợ; ngày phiếu cũ nhất trong đó (hoặc ngày nợ đầu kỳ) cách hôm nay > `settings/shop.dueDays` (mặc định 30) là quá hạn (`dueInfo`).

**Xem công nợ nơi khác** (CR-016): `atPlace(br, fn)` chạy công thức trên dữ liệu của nơi `br` rồi trả lại nguyên dữ liệu nơi đang làm; `linkedOf(id)` là những tên cùng nhóm `same`. Chỉ dùng để hiện, không đi vào `balance`, `pnl`, `realCap`, `fundBal` của nơi đang làm.

### 5.1. NCC tính theo tệ (`cnyBal`)
- NCC là "tệ" khi `cur === 'cny'`, hoặc chưa chọn (`cur` trống) mà có phiếu nhập giá tệ. `cur === 'vnd'` thì luôn VND.
- Tỷ giá dùng: `partners.rate` → tỷ giá của phiếu nhập tệ mới nhất → tỷ giá nhớ trên máy.
- Nợ ¥ = obCny (hoặc ob / tỷ giá) + Σ ¥ phiếu in + Σ cước NCC này chở cho phiếu nhập (`shipTo`) / tỷ giá − Σ ¥ phiếu rs − Σ ¥ trả + Σ ¥ hoàn.
  - ¥ phiếu in = Σ (vnd / rate) các khối giá tệ + (phần VND còn lại − cước ghi cho người khác) / tỷ giá.
  - ¥ một khoản tiền = `payments.cny` nếu có; khoản trả kèm phiếu nhập (`move`) thì amount × ¥ của phiếu / phần VND nợ NCC của phiếu, tức đúng tỷ giá lúc mua (LT-004); còn lại amount / tỷ giá.
  - ¥ phiếu rs = Σ (số trả × giá trả / tỷ giá của phiếu đã nhập cây đó), phần không rõ phiếu nhập thì / tỷ giá (LT-004).
- Sổ VND vẫn giữ để tính giá vốn, báo cáo, vốn. Màn hình hiện ¥ trước, VND bên cạnh.

## 6. Tồn quỹ (`fundBal`)

- `funds`: các lần nhập số dư, bổ sung (`add`), rút (`out`, số âm), đặt lại (`set`, số = chênh lệch), tiền dư kỳ trước (`open:1`). Tài khoản `acc`: `cash` | `bank`.
- Mỗi quỹ có **mốc riêng** `t0[acc]` (CR-013): bản ghi sớm nhất của quỹ đó trong số các lần đặt số tiền thật (`set`) và tiền dư kỳ trước có ngày chốt (`open` có `moc:1`; bản ghi `open` cũ không có `moc` chỉ là mốc khi nó là bản ghi quỹ sớm nhất của nơi đó). Bổ sung, rút không tạo mốc. Màn Tiền dư kỳ trước gợi ý ngày chốt là ngày có dòng tiền đầu tiên của quỹ (thu, chi, bổ sung, rút); mốc mới không bao giờ muộn hơn tiền dư đã nhập trước đó.
- Chưa có mốc: tính từ 0, từ phiếu đầu tiên. Quỹ có thể âm.
```
số đầu   = funds.to nếu mốc là 'set' (tiền thật lúc đó), funds.amount nếu mốc là 'open', 0 nếu chưa có mốc
quỹ[acc] = số đầu
         + Σ funds.amount khác của acc (at ≥ t0)
         + Σ payments (at ≥ t0, method ≠ 'none'): dir 'in' cộng, dir 'out' trừ   (transfer → bank, còn lại → cash)
         − Σ expenses (at ≥ t0, không có partner, không gắn hold, method ≠ 'none')
```
- Đặt số tiền thật lưu `amount` = số thật − số app đang tính, kể cả lần đầu. Lần đầu có ghi chú "Số dư ban đầu", phần `amount` này vào Vốn ban đầu: tiền shop đã thu trong app không bị tính thành vốn ban đầu.
- `fundLines()` trả từng dòng tiền của quỹ, dùng cho Lịch sử quỹ; dòng trước mốc có `on: 0`, không cộng.
Chi phí có `partner` không trừ quỹ ngay; chỉ trừ khi trả (payments).

## 7. Vốn ban đầu (`capInfo`)
```
Vốn ban đầu = tiền mặt kỳ trước + tiền tài khoản kỳ trước        (funds open:1)
            + Σ qty × cost các dòng phiếu open (DK)
            + Σ (to − from) × cost các phiếu adj có ob:1
            + Σ ob khách − Σ ob NCC − Σ ob đơn vị chi phí
```
Không đổi theo thời gian chọn; chỉ đổi khi sửa số dư kỳ trước hoặc sửa tồn lý do "đầu kỳ". Tính theo nơi đang xem (chi nhánh).

## 8. Vốn thực tế (`realCap`)
```
hàng   = Σ left × cost mọi cây còn hàng
kd     = Σ nợ dương của khách
quỹ    = tiền mặt + tài khoản (luôn tính, kể cả khi chưa nhập số dư đầu)
ap     = Σ tiền shop trả trước: tổng phần nợ âm (sổ VND) của NCC, đơn vị chi phí (CR-023)
Chưa trừ công nợ   = hàng + kd + ap + quỹ
sd, xd = Σ nợ dương của NCC (sổ VND), của đơn vị chi phí
cp     = Σ tiền khách trả trước: tổng phần nợ âm của khách, gồm cọc đang giữ (CR-022)
Sau khi trừ công nợ = Chưa trừ − sd − xd − cp
Tăng/giảm = Sau khi trừ − Vốn ban đầu − Hàng nhận từ nơi khác + Hàng chuyển đi  (và % so với vốn ban đầu)
```
Trả trước NCC 10 triệu: quỹ giảm 10 triệu, `ap` tăng 10 triệu. Hàng về 10 triệu: `ap` về 0, hàng tăng 10 triệu. Vốn không đổi ở cả hai bước (CR-023).

Hàng nhận, hàng chuyển đi (`capGap`) tính theo giá vốn trên phiếu `tr`, không tính phiếu đã hủy (`cx`). Hàng chuyển đi gồm cả đơn chưa xong; hàng nhận chỉ tính đơn đã xong. Nhờ vậy chuyển hàng giữa các nơi không làm vốn nơi nào trông như lãi hay lỗ (CR-014).

### 8.0a. Đã rút khỏi shop (`drawSum`, CR-026)
Tổng `−amount` các bản ghi `funds` kind `out` ở nơi đang xem, chia theo `why` (không có = "Chưa ghi lý do"). Chỉ để biết: rút đã làm giảm tiền mặt, tài khoản trong Vốn thực tế, không trừ thêm; không vào lãi lỗ.

## 8.1. Báo cáo tổng hợp mọi nơi (`sumPlaces`, `repPlaces`)
```
Tổng = Σ số của từng nơi (mỗi nơi tính bằng đúng công thức của nơi đó)
Vốn hàng tổng = Σ vốn hàng từng nơi + Hàng đang chuyển
Hàng đang chuyển = Σ qty × cost các dòng phiếu tr ở trạng thái wait, recv, rej, ask
Tăng/giảm vốn tổng = Σ (vốn sau khi trừ công nợ) + Hàng đang chuyển − Σ vốn ban đầu = Σ tăng/giảm từng nơi
Hòa vốn tổng = Σ chi phí cố định / (Σ lãi gộp / Σ doanh thu thuần)
```
- Phiếu chuyển không phải doanh thu; chi phí vận chuyển chỉ có ở nơi gửi, nên không cộng trùng.
- Công nợ cộng theo từng tên ở từng nơi. Hai tên nối với nhau (CR-016) vẫn là hai khoản nợ riêng, mỗi khoản tính một lần.
- Màn Báo cáo và file xuất làm tròn giá vốn, hao hụt ở từng nơi trước khi cộng (`pnlR`), nên tổng luôn bằng đúng các dòng cộng lại.
- Khách dư tiền (nợ âm) ở nơi này không bù cho khách nợ ở nơi khác.

## 9. Lãi lỗ theo kỳ (`pnl(a,z)`)
```
Tiền bán        = Σ sub phiếu out trong kỳ
Chiết khấu      = Σ disc
Hàng trả        = Σ total phiếu ret
Doanh thu thuần = Tiền bán − Chiết khấu − Hàng trả
Giá vốn         = Σ cost dòng phiếu out − Σ (cost × qty) dòng phiếu ret
Lãi gộp         = Doanh thu thuần − Giá vốn
Hao hụt         = Σ (from − to) × cost phiếu adj (trừ ob:1)  + Σ (cost − total) phiếu rs (gồm cước lần nhập nằm trong giá vốn, CR-022)
Chênh số mét    = hao hụt khi bán (sLoss) và lợi nhuận phát sinh (sGain), mục 2
Chi phí         = Σ expenses.amount trong kỳ (theo loại)
Lợi nhuận ròng  = Lãi gộp − Hao hụt − sLoss + sGain − Chi phí
```
Phiếu `open`, `tr` và adj `ob:1` không vào lãi lỗ. Thanh lý thống kê riêng (số phiếu, doanh thu, giá vốn).
Loại chi phí (`expenses.cat`): rent (thuê mặt bằng), salary (lương), ship (vận chuyển), util (điện nước mạng), comm (hoa hồng), mkt (quảng cáo), pack (bao bì), tax (thuế, phí), other.

**Hòa vốn** (theo tháng): `doanh thu cần bán = Σ chi phí cố định tháng (settings/costs.items) / tỷ lệ lãi gộp`, tỷ lệ lãi gộp = lãi gộp / doanh thu thuần của tháng này (tháng này chưa bán thì lấy toàn bộ thời gian). Hiện % đã đạt = doanh thu thuần tháng / doanh thu cần bán.

### 9.1. Thu khác, chi đầu tư (CR-018)
```
Thu khác       = Σ −amount các expenses cat 'inc' (lưu số âm)
Chi đầu tư     = Σ amount các expenses cat 'inv'
Chi phí        = Σ amount các loại còn lại
Lợi nhuận ròng = Lãi gộp − Hao hụt − sLoss + sGain − Chi phí + Thu khác
```
Cả hai đi qua quỹ như chi phí (mục 6). Chi đầu tư không làm giảm lợi nhuận, nhưng làm vốn thực tế giảm đúng số tiền đã chi: app không theo dõi giá trị máy móc còn lại. Báo cáo hiện dòng riêng để giải thích.

Khoản chi ghi "Trả ngay" cho một người gồm hai bản ghi: `expenses` và `payments` có `exp` = id khoản chi. Sửa hoặc xóa khoản chi thì khoản trả đi theo trong cùng một gói; bỏ tên người nhận thì khoản trả bị xóa (khoản chi tự trừ quỹ). Người sửa cần cả `e_edit` và `p_pay`.

Giới hạn: chi đầu tư **ghi nợ rồi trả sau** thì lúc trả tiền xếp vào "Trả vận chuyển, dịch vụ" ở Thu chi và "chi phí đã trả" ở dòng tiền, vì khoản trả nợ không gắn với khoản chi nào. Tổng quỹ, công nợ và lợi nhuận không bị ảnh hưởng.

## 10. Lương nhân viên (`stNet`)
```
Còn lại = max(0, lương tháng − ngày nghỉ × lương tháng / ngày công)   (ngày công mặc định 30)
```
Tổng còn lại điền vào số tiền chi phí loại `salary`; chi tiết lưu ở `expenses.staff`. Danh sách tên + lương tháng nhớ ở `settings/costs.staff[<mã chi nhánh hoặc "_">]`.

**Ứng lương (CR-036)**: mỗi lần ứng là một `expenses` loại `salary` có `adv` = tên, ghi đúng ngày ứng (trừ quỹ, vào chi phí ngày đó).
```
Nhận thêm = Còn lại (công thức trên) − tổng tiền ứng chưa trừ − phần âm của lần ghi lương trước
Số tiền khoản lương = tổng các "Nhận thêm" dương
```
Ứng chưa trừ = khoản ứng chưa nằm trong `staff.list[].advs` của khoản lương nào. Nhận thêm âm: người đó nhận 0, phần âm trừ tiếp ở lần ghi lương sau. Số tiền gõ tay khác tổng thì app hỏi có trừ tiền ứng không. Lương ghi từ Chi phí cố định, Ghi nhiều khoản không trừ tiền ứng, app hỏi trước.

## 11. Chi phí cố định
`settings/costs.items` (key, cat, name, amount, br). Đầu tháng, mục nào chưa có chi phí `fixed = key` và `month = YYYY-MM` thì nhắc; bấm một lần tạo chi phí.

## 11.1. Nên nhập lại (`restock`, CR-029)
Với từng mẫu ở nơi đang xem: `b30` = tổng số lượng các phiếu bán (`out`, kể cả thanh lý) trong 30 ngày gần nhất − số lượng khách trả lại (`ret`) trong 30 ngày đó; `q` = số còn (`stockOf`). Nên nhập khi `b30 ≥ 10` và `q ≤ b30 / 30 × 15` (đủ bán 15 ngày trở xuống). Còn đủ bán `q / (b30/30)` ngày (làm tròn xuống); gợi ý nhập `ceil(b30 − q)`.

## 11.2. Đơn đặt NCC (`poLeft`, `poOpen`, `poMap`, CR-044)

- Đã về của một dòng = tổng các dòng cùng mã, cùng màu trong phiếu nhập (`type:'in'`) có `po` = id đơn. Dòng không ghi màu nhận phần mà các dòng có màu cùng mã không nhận. Còn = max(0, đặt − đã về).
- Đặt theo yard: phiếu nhập yard lấy số yard gốc, phiếu nhập mét chia 0,9144. Mẫu có đơn vị kho là yard: số trên phiếu nhập đã là yard, đặt theo mét thì nhân 0,9144. Đặt kg chỉ khớp mẫu tính kg.
- Đơn đang về: chưa đóng và còn dòng thiếu. Không công thức tồn, nợ, quỹ, vốn, lãi lỗ nào đọc đơn đặt.

## 12. Chốt sổ cuối ngày (`daySum`, `closeDay`)
Theo ngày: số phiếu bán, tiền bán, số lượng theo đơn vị, khách nợ thêm (Σ max(0, total − đã trả)), thu nợ cũ, tiền cọc; thu, chi, chi phí tách tiền mặt / chuyển khoản.
```
Tiền mặt phải có = Tiền mặt đầu ngày + thu tiền mặt + góp quỹ − chi tiền mặt − chi phí tiền mặt − rút quỹ
Chênh lệch       = Đếm thực tế − Phải có
```
Góp, rút quỹ là `funds` `kind:'add' | 'out'`; số dư đầu và "đặt lại theo số thực tế" không tính (LT-008). Tiền mặt đầu ngày (`tillOpen`) = số đếm của lần chốt trước **của đúng nơi đang xem** + thu − chi tiền mặt từ lúc chốt đó tới đầu ngày đang chốt (CR-022); chốt trễ sang hôm sau thì tính từ hết ngày đã chốt. Ngày đã chốt giữ số đã lưu; chốt lại mà số đếm không đổi thì giữ giờ chốt cũ. Lưu ở `closings/<YYYYMMDD>` (chi nhánh có tiền tố mã chi nhánh).

## 13. Giữ hàng, đặt cọc
Cọc là `payments` `dir:'in'` gắn `hold`. Khách lấy hàng: phiếu bán tự trừ cọc (khoản cọc được gắn `move`). Hủy giữ: trả cọc (payments `dir:'out'`, `method` do người dùng chọn), giữ cọc cho lần sau, hoặc khách bỏ cọc (`holds.dep` ghi cách xử lý).

## 14. Chuyển kho giữa chi nhánh
Phiếu `tr` (`br` nơi gửi, `to` nơi nhận): mỗi cây cắt ở nơi gửi tạo cây mới ở nơi nhận (`br = to`, `tr:1`, `from`, cùng `cost`, `src` = id phiếu). Không doanh thu, không công nợ. Chi phí chuyển → `expenses` cat `ship` ở nơi gửi. Hủy chỉ khi các cây mới chưa bị bán, cắt.

### 14.1. Đơn bàn giao (CR-019)
| Bước | Kho | Vốn hàng | Doanh thu, công nợ khách, cước |
|---|---|---|---|
| Chờ giao, Xin hủy | không đổi, hiện "đang chờ giao" | không đổi | không đổi |
| Chờ xác nhận (người giao đã hoàn thành) | trừ theo số thật | không đổi: `realCap` cộng thêm giá vốn hàng ở bước này | không đổi |
| Chốt, đi khách | bằng tồn trước đơn − số chốt | trừ giá vốn hàng bán | như phiếu bán thẳng |
| Chốt, đi chi nhánh | trừ theo số thật | như phiếu `tr` | chỉ có cước, ở nơi gửi |
| Hủy, trả lại | trả đủ số đã trừ | không đổi | không đổi |

## 15. Số dư đầu kỳ
- Tồn đầu kỳ từ Excel/ảnh/AI: tạo phiếu `open` (DK) + cây `open:1`, lô "Đầu kỳ"; dòng chỉ có tổng tạo cây `bulk:1`, lô "Tồn kỳ trước". Mã mới tự tạo mẫu vải.
- Nợ đầu kỳ: trường `ob` (VND), `obCny` (¥ cho NCC tệ), `obAt`, `obNote` trên `partners`. Không vào chi phí, lãi lỗ, dòng tiền.
- Tiền kỳ trước: `funds` `open:1` (`kind:'open'`) cho tiền mặt, tài khoản; đồng thời là số dư đầu của tồn quỹ.

## 16. Quy tắc chung
- Mọi thao tác hủy, sửa, xóa, giữ hàng, chốt sổ, nhắc nợ, phân quyền, sao lưu, khôi phục, đổi PIN ghi `logs`.
- Số lượng gõ `1.250` hay `1,250` là 1,25; `1250` là 1250. App hiện số lượng không có dấu chấm hàng nghìn (`qf`), tiền thì có (CR-022).
- Ghi dữ liệu luôn ghi cả bản ghi (`set` ghi đè), không ghi từng trường.
- Bản ghi mới tự gắn `br` của nơi đang xem; sửa bản ghi cũ giữ nguyên `br`.

## 17. Rà soát dữ liệu (`audit`, CR-023)
Phiếu đã lưu mà không làm đổi kho hay công nợ là có vấn đề. `audit()` trả danh sách mục `{k, id, c, msg}` (bảng, mã bản ghi, câu báo), chỉ xét bản ghi còn hiệu lực (không `cx`):
- `out`, `rs`, `tr`, `adj`: dòng trỏ tới cây không còn (`roll` hoặc `cuts[].roll`).
- `in`, `rt`, `open`: dòng có `rolls` mà cây không còn.
- Cây (không xét cây tồn kỳ trước `bulk`): số còn âm; còn nhiều hơn lúc vào kho quá 0,01 mà không có phiếu `adj` nào cho cây đó; bán nguyên cây (`whole`) trên phiếu `out` còn hiệu lực mà vẫn còn đủ số mét lúc vào kho. Không tính lại số còn từ mọi phiếu, vì số mét còn đổi ở kiểm kho, đánh dấu mất, việc cắt, chuyển hàng.
- `in`, `open`: cây trong `rolls` có `src` khác phiếu.
- `payments`, `expenses` có `move` mà phiếu không còn, hoặc phiếu đã hủy mà khoản tiền vẫn còn hiệu lực.
- Phiếu có `partner` không có trong `partners`.
- Tổng tiền phiếu `out` khác Σ `amt` dòng − giảm giá quá 1 đ.
- Giữ hàng `done` mà phiếu bán không còn.
Không có mục nào thì không báo gì.
