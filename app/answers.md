# Trả lời Bài tập 04 (Session 11): Bộ test xanh nhưng bỏ trống ba chỗ

- Họ tên: Hoàng Thiên Sơn
- Lớp: HN-K24-CNTT3

## 1. Bảng đối chiếu đặc tả (`docs/specs/weekly-booking.md`) với bộ test ban đầu (`tests/booking-basics.test.js`)

| Mục đặc tả | Tiêu chí / Trường hợp biên của chuỗi lặp | Test ban đầu ứng với mục này | Đã được canh? |
|---|---|---|---|
| Mục 4.1 | Số tuần lặp ngoài phạm vi `2..12` hoặc không phải số nguyên (`< 2`, `> 12`, số thập phân) → trả `400`, không lưu | *(Chưa có test)* | Chưa |
| Mục 4.2 | Dữ liệu cơ bản không hợp lệ (`Từ >= Đến`, thiếu nội dung, ngày sai) | `giờ kết thúc không sau giờ bắt đầu thì bị từ chối` (chỉ thử lịch đơn `10:00–10:00`) | Một phần (chưa thử cho chuỗi lặp) |
| Mục 4.3 | Trùng với một buổi trước đó đã `Đã hủy` → vẫn được coi là trống và đặt mới được | *(Chưa có test)* | Chưa |
| Mục 4.4 | Hủy "các buổi còn lại" khi một số buổi phía sau đã hủy lẻ trước đó (không lỗi) | *(Chưa có test)* | Chưa |
| Mục 4.5 | Hủy "các buổi còn lại" ở buổi cuối cùng của chuỗi | *(Chưa có test)* | Chưa |
| Mục 4.6 | Cộng 7 ngày qua ranh giới tháng / năm (ví dụ `28/12/2026` → `04/01/2027`) | *(Chưa có test; test cũ chỉ chạy trong tháng 5: `04`, `11`, `18/05/2099`)* | Chưa |
| Mục 4.7 | Chỉ còn 1 tuần trống khi chọn `Đặt các tuần còn trống` (`skipConflicts: true`) | *(Chưa có test)* | Chưa |
| Mục 4.8 | Giao diện di động, tải lại trang không tràn ngang | *(Chưa có test tự động — kiểm thủ công trên trình duyệt)* | Chưa |
| Mục 5.1 | Tạo chuỗi lặp `3` tuần không trùng, cách nhau `7` ngày | `đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày` | Có (chưa kiểm `GET /api/rooms?date=...`) |
| Mục 5.2 | Trùng một phần tuần: (a) chưa skip → báo `conflictDates` và chưa lưu; (b) chọn `skipConflicts: true` → lưu các tuần còn trống, không ghi đè tuần trùng | `chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì` (chỉ canh nhánh (a), **bỏ trống nhánh (b) `skipConflicts: true`**) | Một phần (thiếu `skipConflicts: true`) |
| Mục 5.3 | Trùng toàn bộ các tuần → trả `409`, không hiện lựa chọn đặt tuần trống, không lưu | *(Chưa có test)* | Chưa |
| Mục 5.4 | Hủy thao tác trong hộp thoại xác nhận (`Quay lại`) | *(Thuộc giao diện frontend)* | Chưa |
| Mục 5.5 | Chỉ hủy 1 buổi trong chuỗi (`scope: 'single'`), các buổi khác giữ nguyên `Đã đặt` | `hủy lịch chỉ đổi trạng thái, không xóa dòng` (chỉ thử trên lịch đơn, **chưa thử trên chuỗi lặp**) | Một phần |
| Mục 5.6 | Hủy "các buổi còn lại" (`scope: 'following'`) từ tuần 2 của chuỗi 3 tuần: tuần 1 giữ `Đã đặt`, tuần 2 & 3 thành `Đã hủy` | *(Chưa có test)* | Chưa |
| Mục 5.7 | Định dạng `DD/MM/YYYY`, thẻ card, màu `#b3121b` | *(Thuộc giao diện frontend)* | Chưa |

### Tự kiểm lại 3 dòng bằng cách mở `tests/booking-basics.test.js` ra đọc trực tiếp
1. **Dòng 35–40 (`chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì`):** Đọc mã thấy test chỉ gửi `{repeatWeekly: true, weeks: 3}` (không gửi `skipConflicts: true`) và chỉ kiểm `status === 409`, `conflictDates === ['2099-04-13']`, chưa hề có bước gọi lại với `skipConflicts: true` như Mục 5.2 yêu cầu.
2. **Dòng 42–46 (`đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày`):** Chỉ gọi với `weeks: 3` và ngày `2099-05-04` (cùng trong tháng 5), hoàn toàn không thử `weeks < 2`, `weeks > 12`, hay chuyển tháng/năm (Mục 4.1, 4.6).
3. **Dòng 48–54 (`hủy lịch chỉ đổi trạng thái, không xóa dòng`):** Tạo 1 lịch đơn (`Sẽ hủy`) và gọi `PATCH /api/bookings/:id/cancel` với `{scope: 'single'}`; không có bất kỳ lời gọi nào với `{scope: 'following'}` nên toàn bộ nhánh hủy các buổi còn lại ở `server/index.js` không có test nào canh (Mục 5.6).

## 2. Ba chỗ bỏ trống đáng lo nhất được chọn

1. **Chỗ 1 — Biên số tuần lặp (`2..12`, Mục 4.1):** Nếu mất kiểm tra `weeks < 2 || weeks > 12` hoặc số không nguyên, người dùng/API có thể tạo chuỗi 1 tuần hoặc hàng trăm tuần làm đầy phòng họp.
2. **Chỗ 2 — Luồng đặt các tuần còn trống (`skipConflicts: true`, Mục 5.2) & trùng toàn bộ tuần (Mục 5.3):** Đây là luồng nghiệp vụ chính khi đặt lặp có xung đột; nếu bỏ sót điều kiện `skipConflicts` thì người dùng không đặt được các tuần trống, hoặc nếu mất kiểm `availableDates.length === 0` thì trùng hết vẫn trả `201`.
3. **Chỗ 3 — Hủy "các buổi còn lại" (`scope: 'following'`, Mục 5.6):** Sai dấu so sánh ngày (`date >= ?` thành `date <= ?` hoặc quên lọc `date >= ?`) sẽ hủy nhầm các buổi đã diễn ra trước đó trong chuỗi hoặc bỏ sót các buổi phía sau.

## 3. Kết quả thử làm hỏng trước và sau khi thêm `tests/weekly-gaps.test.js`

| Chỗ bỏ trống | Cách làm hỏng trong `server/index.js` | Trước khi thêm test (`evidence/02-...`) | Sau khi thêm `tests/weekly-gaps.test.js` (`evidence/04-...`) |
|---|---|---|---|
| Chỗ 1 (Mục 4.1: phạm vi số tuần `2..12`) | Tắt nhánh `if (!Number.isInteger(weeks) \|\| weeks < 2 \|\| weeks > 12)` | **Xanh** (`tests 8, pass 8, fail 0`) | **Đỏ** (`tests 12, pass 11, fail 1` — `G1`: `weeks=1 phải trả 400`, `201 !== 400`) |
| Chỗ 2 (Mục 5.2 & 5.3: `skipConflicts` & trùng toàn bộ) | Đổi `if (conflictDates.length > 0 && !skipConflicts)` thành `if (conflictDates.length > 0)` | **Xanh** (`tests 8, pass 8, fail 0`) | **Đỏ** (`tests 12, pass 11, fail 1` — `G2a`: `409 !== 201`) |
| Chỗ 3 (Mục 5.6: hủy các buổi còn lại `scope: 'following'`) | Đổi `AND date >= ?` thành `AND date <= ?` trong câu lệnh `UPDATE bookings` | **Xanh** (`tests 8, pass 8, fail 0`) | **Đỏ** (`tests 12, pass 11, fail 1` — `G3`: tuần 1 thành `'cancelled' !== 'booked'`) |

## 4. Xác nhận trạng thái mã nguồn trước khi nộp

- Đã hoàn trả toàn bộ 3 phép làm hỏng về nguyên bản (`git diff -- server src` trống hoàn toàn).
- Commit `5d25fcb` chỉ thêm tệp test mới `tests/weekly-gaps.test.js` (4 ca test mới: `G1`, `G2a`, `G2b`, `G3`), không sửa bất kỳ dòng code sản phẩm nào.
- Chạy `npm test` ở trạng thái cuối: **12/12 qua** (`evidence/03-after-new-tests-green.txt`).
