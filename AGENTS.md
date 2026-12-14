# AGENTS.md — App đặt phòng họp

Các quyết định của nhóm mà code hiện tại chưa thể hiện. Mỗi mục có cách kiểm trên web
(`npm run server` + `npm run dev`, mở http://localhost:5190). Thiết kế tham khảo: `docs/design/rooms.png`, `docs/design/my-bookings.png`.

## Giao diện

1. **Màu chính là `#b3121b`.** Dùng cho nền nút chính ("Đặt phòng", "Đặt phòng này") và mục menu đang chọn (chữ + gạch chân). Nút "Hủy lịch" dùng viền và chữ màu này trên nền trắng.
   *Kiểm:* DevTools → Computed: `background-color` của nút chính và `color` của mục menu đang mở là `rgb(179, 18, 27)`.

2. **Có thanh menu với ba màn "Đặt phòng", "Phòng họp", "Lịch của tôi".** Mục của màn đang mở được tô theo mục 1.
   *Kiểm:* bấm lần lượt từng mục, nội dung đổi và chỉ mục đang mở có màu đỏ, gạch chân.

3. **Ngày hiển thị dạng ngày/tháng/năm (14/12/2026); API và CSDL giữ `2026-12-14`.** Áp dụng cho mọi chỗ người dùng nhìn thấy ngày, kể cả ô chọn ngày. Không dựa vào định dạng theo ngôn ngữ trình duyệt.
   *Kiểm:* đặt ngôn ngữ trình duyệt là English (US), ngày vẫn hiện 14/12/2026; tab Network cho thấy request/response dùng `2026-12-14`.

4. **Mọi danh sách trình bày bằng thẻ, không dùng bảng.**
   *Kiểm:* DOM không có `<table>`; ở chế độ điện thoại (rộng 375px) các thẻ xếp một cột, không có thanh cuộn ngang.

5. **Màn "Phòng họp": chọn một ngày, mỗi phòng một thẻ** gồm tên, "Sức chứa: N người", các khung giờ đã đặt trong ngày đó (hoặc "Còn trống cả ngày") và nút "Đặt phòng này" mở form đặt phòng với phòng đó **và ngày đang xem** đã được chọn sẵn. Chuyển màn thì giữ lựa chọn người dùng đang có (phòng, ngày), không tự đặt lại về hôm nay.
   *Kiểm:* chọn 14/12/2026 → Phòng Sen hiện "09:00–10:00 đã đặt", Phòng Mai hiện "Còn trống cả ngày"; đổi sang 15/12/2026, bấm "Đặt phòng này" ở Phòng Trúc → form chọn sẵn Phòng Trúc **và** 15/12/2026. *(Bổ sung sau lượt B: agent đã mở form với ngày hôm nay.)*

6. **Màn "Lịch của tôi" chỉ hiện lịch của Nam**, mỗi thẻ gồm nội dung, tên phòng, "ngày · giờ bắt đầu–giờ kết thúc" và nhãn trạng thái "Đã đặt" hoặc "Đã hủy".
   *Kiểm:* lịch "Phỏng vấn" của Hà không xuất hiện; "Họp nhóm tuần" hiện "14/12/2026 · 09:00–10:00" và nhãn "Đã đặt".

## Hủy lịch

7. **Hủy lịch là đổi trạng thái thành đã hủy, không xóa dòng** (cuối tháng cần đếm số lịch bị hủy). Thẻ lịch đã hủy vẫn còn, mang nhãn "Đã hủy" và không còn nút "Hủy lịch".
   *Kiểm:* hủy một lịch, tải lại trang → thẻ vẫn còn với nhãn "Đã hủy", không có nút hủy.

8. **Phải hỏi lại trước khi hủy.** Chọn không đồng ý thì lịch giữ nguyên.
   *Kiểm:* bấm "Hủy lịch" → hiện hộp xác nhận; chọn không đồng ý → nhãn vẫn "Đã đặt"; chọn đồng ý → nhãn thành "Đã hủy".

9. **Lịch đã hủy không giữ chỗ phòng** (suy ra từ mục 7, nhóm đã đồng ý khi soát). Không tính khi kiểm trùng giờ và không hiện là "đã đặt" ở màn "Phòng họp".
   *Kiểm:* hủy "Họp nhóm tuần" → màn Phòng họp ngày 14/12/2026 không còn "09:00–10:00 đã đặt" ở Phòng Sen; đặt lại Phòng Sen 09:00–10:00 ngày đó thành công.

## Phạm vi

10. **Chưa có đăng nhập; chỉ có một người dùng thử là Nam.** Không làm màn đăng nhập, đăng ký, đăng xuất; lịch mới luôn thuộc về Nam.
    *Kiểm:* không có màn hay nút đăng nhập; lịch vừa đặt xuất hiện trong "Lịch của tôi".

11. **App không thêm, sửa, xóa phòng** (phòng do hành chính quản lý).
    *Kiểm:* không có nút hay form thêm/sửa/xóa phòng; gửi `POST`, `PUT` hoặc `DELETE` tới `/api/rooms` không làm thay đổi danh sách phòng.

12. **Không chép tên, ảnh hay dữ liệu giả từ mockup vào app.** Mọi dữ liệu hiển thị lấy từ API; ảnh trong `docs/design` chỉ dùng để tham khảo bố cục.
    *Kiểm:* với CSDL mới tạo, "Lịch của tôi" không có lịch "Ôn tập sprint" ngày 11/12/2026; trang không có ảnh hay avatar lấy từ mockup.

13. **Mọi chữ người dùng thấy đều bằng tiếng Việt có dấu**: nút, nhãn, hộp xác nhận hủy, thông báo thành công và lỗi (kể cả lỗi từ API mới thêm).
    *Kiểm:* bấm "Hủy lịch" → câu hỏi xác nhận bằng tiếng Việt; tắt `npm run server` rồi tải lại → thông báo lỗi bằng tiếng Việt, không phải "Failed to fetch".
