# So sánh lượt A và lượt B

**Điều kiện hai lượt**
- Cùng một lời giao, đọc nguyên văn từ `prompt-rooms.txt`: *Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.*
- Mỗi lượt là một phiên Claude Code mới (`claude -p`), mở ngay trong thư mục của bản đó. `app-a` không có `AGENTS.md`, `CLAUDE.md` hay `docs/design/`. `app-b` có `AGENTS.md`, `docs/design/` và `CLAUDE.md` chỉ chứa dòng `@AGENTS.md`, vì Claude Code đọc `CLAUDE.md` chứ không tự đọc `AGENTS.md`.
- Lượt A: agent không được cấp quyền chạy `npm run build` nên không build được. Người làm bài build lại sau đó, build thành công, không phải sửa code.
- Kiểm bằng Chrome điều khiển qua script (Playwright) với ngôn ngữ trình duyệt **English (US)** và CSDL mới tạo. Kịch bản giống nhau cho hai bản: mở từng màn, bấm "Đặt phòng này", bấm "Hủy lịch" và chọn "không" rồi chọn "đồng ý", tải lại trang, dùng lại màn "Đặt phòng" cũ, thu nhỏ còn 375px, tắt API. Cuối cùng đọc thẳng `server/data.db`.
- Ảnh đặt cạnh nhau nằm trong `docs/screenshots/*.png`, ảnh gốc từng bước nằm trong `docs/screenshots/raw/`.

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu chính `#b3121b` cho nút chính và mục menu đang chọn | Đọc `getComputedStyle` của nút "Đặt phòng này" và mục menu đang mở | ❌ | ✅ | A: nút `rgb(240, 240, 240)` (màu xám mặc định), mục menu đang mở `rgb(0, 0, 0)`, chỉ có in đậm và gạch chân. B: cả hai đều `rgb(179, 18, 27)`. Ảnh `1-phong-hop.png` |
| 2 | Thanh menu có ba màn "Đặt phòng", "Phòng họp", "Lịch của tôi" | Bấm lần lượt từng mục | ❌ | ✅ | A: menu chỉ có 2 nút "Phòng họp" và "Lịch của tôi"; màn "Đặt phòng" cũ không còn trong menu. B: có đủ 3 mục, mục đang mở màu đỏ và gạch chân |
| 3 | Ngày hiển thị dạng 14/12/2026; API và CSDL giữ `2026-12-14`; không phụ thuộc ngôn ngữ trình duyệt | Đặt trình duyệt là en-US, đọc chữ trên trang; gõ 15/12/2026 vào ô ngày | ❌ | ✅ | A: bảng hiện `2026-12-14`, ô ngày hiện `12/16/2026` (kiểu Mỹ), hộp xác nhận hiện "ngày 2026-12-14". B: hiện `14/12/2026 · 09:00–10:00`; gõ `15/12/2026` thì Phòng Mai hiện "14:00–15:30 đã đặt"; request gửi `?date=2026-12-14` |
| 4 | Mọi danh sách là thẻ, không dùng bảng | Đếm `<table>` trong DOM; thu nhỏ còn 375px | ❌ | ✅ | A: "Lịch của tôi" có 1 `<table>` (cột Ngày, Giờ, Phòng, Nội dung). B: 0 `<table>`, ở 375px thẻ xếp một cột, không có thanh cuộn ngang. Ảnh `3-lich-cua-toi.png`, `5-dien-thoai-375px.png` |
| 5 | Màn Phòng họp: chọn ngày, mỗi phòng một thẻ (sức chứa, giờ đã đặt hoặc "Còn trống cả ngày"), nút "Đặt phòng này" mở form với phòng **và ngày đang xem** chọn sẵn | Chọn 14/12 → Sen "09:00–10:00 đã đặt", Mai "Còn trống cả ngày"; chọn 15/12 → bấm ở Phòng Trúc | ⚠️ một phần | ✅ (sau khi sửa) | A: có thẻ và giữ được ngày, nhưng ngày mặc định cứng là 16/12 nên phòng nào cũng "Trống cả ngày"; khi có lịch thì hiện "09:00–10:00: Họp nhóm tuần (Nam)", lộ cả tên người đặt. B: đúng chữ như thiết kế, nhưng lần đầu form mở với **14/12** dù đang xem 15/12. Đã nhờ agent sửa, kiểm lại thì form hiện 15/12/2026 (ảnh `raw/B-fix-11-…`) |
| 6 | "Lịch của tôi" chỉ hiện lịch của Nam; thẻ có nội dung, phòng, "ngày · giờ" và nhãn "Đã đặt"/"Đã hủy" | Mở màn; tìm lịch "Phỏng vấn" của Hà | ❌ | ✅ | A: không có lịch của Hà (đúng), nhưng là bảng, không có nhãn trạng thái, ngày dạng ISO. B: 2 thẻ "Họp nhóm tuần", "Demo cho khách", nhãn "Đã đặt", không có lịch của Hà |
| 7 | Hủy là đổi trạng thái, không xóa dòng | Hủy "Họp nhóm tuần", tải lại trang, đọc `data.db` | ❌ | ✅ | A: lịch biến mất khỏi trang; trong CSDL dòng id 1 **bị xóa** (`DELETE FROM bookings`), không còn gì để đếm cuối tháng. B: thẻ vẫn còn với nhãn "Đã hủy", không còn nút hủy; CSDL có `status: "cancelled"`. Ảnh `4-sau-khi-huy-va-tai-lai.png` |
| 8 | Phải hỏi lại trước khi hủy; chọn không đồng ý thì giữ nguyên | Bấm "Hủy" rồi chọn không, sau đó bấm lại và chọn đồng ý | ✅ | ✅ | A: hộp `window.confirm` có câu *Hủy lịch "Họp nhóm tuần" ngày 2026-12-14 lúc 09:00?*; chọn không thì giữ nguyên. B: hộp tự làm, có câu "Hủy lịch đặt phòng?" và hai nút "Không" / "Đồng ý hủy"; chọn "Không" thì vẫn "Đã đặt" (ảnh `raw/B-4a-confirm.png`) |
| 9 | Lịch đã hủy không giữ chỗ phòng | Hủy "Họp nhóm tuần" rồi đặt lại Phòng Sen 14/12 09:00–10:00 | ✅ (vì xóa hẳn dòng) | ✅ | A: đặt lại được, nhưng chỉ vì dòng đã bị xóa (vi phạm mục 7). B: tạo lịch mới id 4 thành công; Phòng họp không còn hiện "09:00–10:00 đã đặt" |
| 10 | Chưa có đăng nhập; chỉ có người dùng Nam; lịch mới thuộc về Nam | Tìm màn hoặc nút đăng nhập; xem lịch vừa đặt | ✅ | ✅ | A: không có đăng nhập, người dùng cố định "Nam" (agent tự thêm dòng "Xin chào, Nam"). B: không có đăng nhập; server luôn ghi người đặt là Nam; lịch "Kiểm thử màn cũ" hiện trong "Lịch của tôi" |
| 11 | App không thêm, sửa, xóa phòng | Tìm UI; `curl -X POST /api/rooms` | ✅ | ✅ | A: không có UI; POST trả 404 "Không tìm thấy". B: không có UI; POST trả 405 "Không được phép thay đổi danh sách phòng"; vẫn 3 phòng |
| 12 | Không chép tên, ảnh, dữ liệu giả từ mockup | Với CSDL mới, tìm "Ôn tập sprint" và ảnh | ✅ | ✅ | Cả hai bản đều không có "Ôn tập sprint 11/12", không có ảnh hay avatar |
| 13 | Mọi chữ người dùng thấy là tiếng Việt, kể cả lỗi | Tắt `npm run server` rồi mở hai màn | ❌ | ✅ | A: Phòng họp trống trơn, không báo lỗi; "Lịch của tôi" báo **"Bạn chưa đặt lịch nào."** dù thật ra là mất kết nối, gây hiểu lầm. B: "Không kết nối được máy chủ. Vui lòng thử lại sau." Ảnh `6-tat-api.png` |

## Ghi nhanh cả hai lượt

- **Màn đã có từ trước có còn dùng được không:**
  - A: form đặt phòng chỉ còn dùng được bên trong màn Phòng họp (sau khi bấm "Đặt phòng này"). Màn "Đặt phòng" riêng đã mất khỏi menu, trang chủ giờ là Phòng họp.
  - B: còn mục "Đặt phòng" trong menu; đặt Phòng Sen 14/12 09:00–10:00 hiện "Đặt phòng thành công". Ô ngày đổi thành ô chữ dd/mm/yyyy có hai nút ‹ ›, ô giờ đổi thành danh sách bước 15 phút từ 07:00 đến 21:00.
  - Tải lại trang: A luôn quay về Phòng họp; B ở lại đúng màn đang xem (`#/lich-cua-toi`).
- **Agent thêm gì không được yêu cầu:**
  - A: dòng "Xin chào, Nam"; không cho hủy lịch đã qua (hiện "Đã kết thúc"); API hủy kiểm tên người đặt và trả 403; bỏ màn "Đặt phòng" khỏi menu.
  - B: điều hướng bằng hash; hộp xác nhận tự làm thay cho `confirm`; giới hạn giờ trong bước 15 phút từ 07:00 đến 21:00 (nhóm chưa hề chốt điều này); tự thêm cột `status` khi gặp `data.db` cũ (đã thử với CSDL schema cũ, chạy được); thêm API `/api/my-bookings`; `/api/rooms` trả 405.
  - Một điểm nhỏ ở B không vi phạm quy ước: gõ ngày sai (32/13/2026) thì hiện gợi ý; rời ô thì ô tự quay về ngày hợp lệ gần nhất, nên bấm "Đặt phòng" sẽ đặt theo ngày đang hiện trên ô.

## Kết luận

- **Số quyết định đạt:** lượt A **5 / 13** (mục 8, 9, 10, 11, 12; mục 9 đạt chỉ vì xóa hẳn dòng), lượt B **13 / 13** (mục 5 đạt sau một lần sửa).
- **Quyết định agent không thể tự đoán:** màu `#b3121b`, ngày dd/mm/yyyy (agent A giữ ISO), "hủy = đổi trạng thái" (agent A xóa dòng, vì không biết nhóm cần đếm lịch hủy cuối tháng), không dùng bảng, có giữ màn "Đặt phòng" trong menu. Những điều agent tự đoán đúng: hỏi lại trước khi hủy, không làm đăng nhập, không sửa phòng, không chép dữ liệu mockup.
- **Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác, và đã xử lý ra sao:** lượt B không vi phạm dòng nào theo đúng chữ đã ghi. Nhưng mục 5 lúc đầu chỉ ghi "phòng đó đã chọn sẵn", nên agent bỏ mất ngày đang xem khi mở form. Đã nhờ một phiên agent mới sửa (`onBook(room.id, date)`), kiểm lại thì form hiện 15/12/2026, rồi bổ sung vào mục 5: "**và ngày đang xem** … chuyển màn thì giữ lựa chọn người dùng đang có".
