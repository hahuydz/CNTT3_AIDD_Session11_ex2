# Nhật ký giao việc

- Sinh viên: Hoàng Thiên Sơn · Lớp: HN-K24-CNTT3 · Bài: Session 11 — Bài 04 (`ex04/app`)

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | `Đọc docs/specs/weekly-booking.md (mục 4 và 5) và tests/booking-basics.test.js. Lập bảng đối chiếu từng tiêu chí và trường hợp biên của chuỗi lặp với test hiện có, nêu rõ mục nào chưa có test. Chưa sửa code hay tệp test.` | Agent lập bảng đối chiếu đủ 8 trường hợp biên (Mục 4) và 7 tiêu chí (Mục 5), chỉ ra bộ test cũ chỉ phủ 2 ca đặt lặp cơ bản và bỏ trống phạm vi `weeks`, `skipConflicts: true`, trùng toàn bộ tuần, và `scope: 'following'`. | Mở trực tiếp `tests/booking-basics.test.js` đọc dòng 35–54 đối chiếu lại 3 dòng bảng: khớp thực tế. Chọn 3 chỗ đáng lo nhất (Mục 4.1, Mục 5.2/5.3, Mục 5.6). |
| 2 | `Với từng chỗ trong 3 chỗ đã chọn (phạm vi weeks 2..12, nhánh skipConflicts, và hủy scope: 'following'), lần lượt làm hỏng một dòng trong server/index.js, chạy npm test rồi trả code về nguyên bản để kiểm chứng bộ test cũ có phát hiện không.` | Agent thực hiện 3 phép làm hỏng lần lượt trên `server/index.js`, chạy `npm test` sau mỗi lần (cả 3 đều xanh `8/8`), lưu đầu ra vào `evidence/02-mutations-before-new-tests.txt` và hoàn trả `server/index.js`. | Đọc đầu ra thấy cả 3 lỗi đều qua `8/8`, kiểm `git diff -- server/index.js` trống. Quyết định giữ bằng chứng để chuyển sang viết test mới. |
| 3 | `Viết thêm tệp tests/weekly-gaps.test.js canh 3 chỗ bỏ trống đã chọn theo đúng kết quả mong đợi ở docs/specs/weekly-booking.md (mục 4.1, 5.2, 5.3, 5.6). Không sửa code sản phẩm trong server/ hay src/. Chạy npm test rồi làm hỏng lại đúng 3 chỗ đó để kiểm chứng mỗi lỗi đều làm test đỏ, sau đó trả code về sạch.` | Agent tạo `tests/weekly-gaps.test.js` (4 ca `G1`, `G2a`, `G2b`, `G3`), chạy `npm test` đạt `12/12`, lặp lại 3 phép làm hỏng (cả 3 đều đỏ `11 pass, 1 fail`) rồi hoàn trả `server/index.js`. | Đọc từng ca trong `tests/weekly-gaps.test.js` đối chiếu với đặc tả, xem `evidence/04-mutations-after-new-tests-red.txt` thấy đúng 3 lỗi (`201 !== 400`, `409 !== 201`, `'cancelled' !== 'booked'`), kiểm `git diff -- server src` trống. Quyết định **Giữ** và commit riêng tệp test (`5d25fcb`). |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm (bộ test cũ) | `npm test` | `tests 8, pass 8, fail 0` | Không có lỗi (nhưng làm hỏng cả 3 chỗ vẫn xanh `8/8`) | `86bacc5` |
| Đỏ (làm hỏng lại sau khi thêm test) | `npm test` (3 lần làm hỏng) | Mỗi lần: `tests 12, pass 11, fail 1` | M1: `201 !== 400` (`G1`); M2: `409 !== 201` (`G2a`); M3: `'cancelled' !== 'booked'` (`G3`) | `5d25fcb` |
| Xanh (sau khi trả code về nguyên bản) | `npm test` | `tests 12, pass 12, fail 0` | Không có lỗi (`12/12` qua) | `5d25fcb` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| `server/index.js` dòng 127: tắt kiểm `weeks < 2 \|\| weeks > 12` | Trước khi thêm test: **Xanh** (`8/8`). Sau khi thêm `weekly-gaps.test.js`: **Đỏ** (`G1`: `201 !== 400`) | Hoàn trả `server/index.js`, xác nhận `G1` canh được biên số tuần lặp. |
| `server/index.js` dòng 145: bỏ `&& !skipConflicts` (luôn chặn khi có tuần trùng) | Trước khi thêm test: **Xanh** (`8/8`). Sau khi thêm `weekly-gaps.test.js`: **Đỏ** (`G2a`: `409 !== 201`) | Hoàn trả `server/index.js`, xác nhận `G2a` canh được luồng đặt các tuần còn trống. |
| `server/index.js` dòng 191: đổi `AND date >= ?` thành `AND date <= ?` khi hủy `scope: 'following'` | Trước khi thêm test: **Xanh** (`8/8`). Sau khi thêm `weekly-gaps.test.js`: **Đỏ** (`G3`: tuần 1 bị đổi thành `'cancelled' !== 'booked'`) | Hoàn trả `server/index.js`, xác nhận `G3` canh được hướng ngày khi hủy các buổi còn lại. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không phát hiện agent làm lệch phạm vi trong 3 lượt giao (không tự sửa `server/` hay `src/`, không sửa test cũ `tests/booking-basics.test.js`). Tuy nhiên cần lưu ý khi kiểm tra đặc tả Mục 5.2 và 5.3 có tới 2 nhánh (trùng 1 phần với `skipConflicts: true` và trùng toàn bộ tuần), nên đã tách rõ thành hai ca riêng `G2a` và `G2b` thay vì gộp chung.
- Phát hiện bằng cách nào: Đọc lại từng dòng `tests/weekly-gaps.test.js` đối chiếu với Mục 4 và Mục 5 của `docs/specs/weekly-booking.md`, và chạy `git status --short` cùng `git diff -- server src`.
- Đã xử lý và kiểm lại ra sao: Giữ 4 ca test độc lập (`G1`, `G2a`, `G2b`, `G3`), chạy `npm test` đạt `12/12` và kiểm tra lại cả 3 phép làm hỏng đều báo đỏ đúng ca tương ứng.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  Tệp `tests/weekly-gaps.test.js` bổ sung 4 ca test cho 3 lỗ hổng lớn của chuỗi lặp:
  - `G1` gửi `POST /api/bookings` lặp với `weeks` lần lượt là `1`, `13`, `2.5` → mong mã `400` và không có bản ghi nào được lưu trong `GET /api/bookings`.
  - `G2a` đặt sẵn lịch chặn ngày `2099-08-10`, sau đó gửi chuỗi lặp 3 tuần từ `2099-08-03` kèm `skipConflicts: true` → mong mã `201`, `createdCount === 2`, chỉ tạo đúng `2099-08-03` và `2099-08-17` cùng chung `seriesId`, còn lịch chặn `2099-08-10` vẫn nguyên vẹn.
  - `G2b` chặn kín cả 2 tuần (`2099-08-24`, `2099-08-31`) rồi gửi chuỗi lặp 2 tuần (kể cả `skipConflicts: true`) → mong mã `409`, `partialConflict !== true` và không lưu bản ghi nào.
  - `G3` tạo chuỗi lặp 3 tuần (`2099-09-07`, `14`, `21`) rồi gọi `PATCH /api/bookings/:id/cancel` với `{scope: 'following'}` vào buổi tuần 2 → mong mã `200`, `cancelledIds` gồm đúng ID tuần 2 và tuần 3, tuần 1 giữ `booked`, tuần 2 & 3 đổi thành `cancelled`.
- **Bộ test còn chưa canh điều gì?**
  - Mục 4.3: đặt chuỗi lặp đè lên khung giờ của một buổi trước đó đã `cancelled` (phải coi là trống).
  - Mục 4.4 & 4.5: hủy `scope: 'following'` khi một buổi phía sau đã bị hủy lẻ trước đó, hoặc hủy ở buổi cuối cùng của chuỗi.
  - Mục 4.6: cộng 7 ngày qua ranh giới tháng/năm (ví dụ `2026-12-28` → `2027-01-04` hoặc năm nhuận tháng 2).
  - Mục 5.1 & 5.5 trên endpoint `GET /api/rooms?date=...` (xác nhận khung giờ đã hủy không còn xuất hiện trong `bookedSlots`) và các tiêu chí hiển thị giao diện di động (Mục 4.8, 5.4, 5.7).
