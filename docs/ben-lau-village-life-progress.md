# Bến Lau: sinh hoạt và khả năng quan sát

## Đã triển khai ngày 05/12/2026

- 8 lính gác cổng và 4 lính tuần tra; dân đi bộ, trẻ chơi, hát rong, múa và người xem quanh quảng trường.
- 11 bộ nhân vật, mỗi bộ 32 khung 128px; nguồn và prompt lưu trong `art-map-upgrade/village-life-prompts.json`.
- Nốt nhạc, tiền thưởng biểu diễn; múa 15 giây, nghỉ 10 giây. Đường của NPC sinh hoạt giới hạn trên đường lát.
- Sách phát sáng cho năm NPC cốt truyện; thêm đèn quảng trường, vùng sáng đêm và cửa sổ sáng 18–23h.
- Thêm ruộng và chuồng ngoài tường, luống theo ô và gộp nền ruộng thành một batch.
- Bỏ cây sát mặt tiền thị chính, chừa một ô quanh các thửa nhà cho tán cây. Mật độ hiện tại 74 cây và 114 ô hoa, ưu tiên khả năng nhìn rõ mặt tiền.
- Mái phía trước NPC có vùng dither để lộ người; áp dụng cả NPC sinh hoạt. Lò rèn mở rộng thành công trình 6×4, kích thước hình 7.2, thay tỷ lệ cũ 3.3.

- Sửa ngưỡng đến đích NPC theo sai số đầu cuối A*, tránh đứng khựng khi cách đích 0,5–0,65 đơn vị. Tất cả cạnh vòng đi bộ/tuần tra tìm được đường qua đường lát và vật cản công trình.
- Kiểm tra 180 ô trồng và sáu đàn (26 con) giữ nguyên sau lưu/tải, không phát sinh bản sao.
- Đồng bộ điểm đặt chân của NPC atlas mới (0.9) với chiều cao khung, tránh chìm chân.

## Kiểm tra

- Sửa nhóm NPC cũ: chấp nhận cùng độ cao bậc với A*, tự thử lại sau khi tuyến bị chặn hoặc tìm đường thất bại; tránh yêu cầu đường mới liên tục khi job còn chờ.
- Kiểm trực tiếp dữ liệu ảnh: 11 atlas, 352 khung không rỗng, alpha của normal khớp hoàn toàn với ảnh màu. Kết quả chi tiết ở `.tmp/village-life-art-check.json`.
- Sau sửa cuối: TypeScript và build đạt; 25/25 bài kiểm tra tập trung về sinh hoạt, quy hoạch và nông nghiệp đạt. Lượt kiểm tra rộng trước đó 46/46 đạt.

- TypeScript và Vite build thành công; đã version lại entry assets.
- 46/46 bài kiểm tra tập trung về làng, nông nghiệp, lối đi, khoảng trống tán cây và thời gian biểu thành công.
- Chưa xác nhận trực quan trong trình duyệt và chưa đo FPS. Phát sáng cửa sổ hiện nhận diện màu ấm trên ảnh, chưa có mask riêng cho từng tòa nhà.
- Chưa thể kết luận toàn bộ spec Rừng Khởi Nguyên hoàn thành từ nhóm thay đổi này.

## Đối chiếu yêu cầu và phần chờ

| Yêu cầu | Bằng chứng hiện tại |
|---|---|
| Hạt pixel nhỏ hơn cho nhân vật làng | Atlas 128px, UV giữ nguyên độ phân giải, shader nhận kích thước atlas thật; đã kiểm ảnh child/bard/dancer |
| Người bán trước cửa hàng | `VILLAGE_SHOPS` có 10 dịch vụ, `RealmWorld` tạo người bán theo cửa và độ dời công trình; có thêm người tiếp đón nhà hàng/hội/nhà thờ |
| Hai lính mỗi cổng, tuần tra quanh làng | 8 sentry + 4 patrol, kiểm đường đi qua vật cản công trình; roster thật trong kinh tế công cộng |
| Dân, trẻ chơi và chạy quanh | `villageLifePlan`, sprite chạy/nhảy riêng; các điểm sinh hoạt trong quảng trường |
| Hát, nhận tiền và ngồi nghỉ | 24 giây hát, 6 giây nghỉ; khung ngồi hàng 3; tiền từ người xem và nhạc/nốt nhạc chỉ lúc biểu diễn |
| Múa 15 giây, nghỉ 10 giây, có người xem | 16 khung múa, 8 khung nghỉ, 3 người xem và hiệu ứng vàng |
| Thêm ruộng/chăn nuôi ngoài tường | 180 ô trồng không tính cây ăn quả; 6 đàn/26 con; lưu/tải giữ nguyên, không nhân đôi |
| Luống theo ô | Nền đất 2×2, cây không vượt bề ngang ô; gộp nền thành một batch |

### Kiểm tra trình duyệt sau khi kết nối phục hồi

- Đã khởi động `npm run dev`, source phục vụ tại localhost:3011.
- Đã mở cảnh `town` và `town-wide` trực tiếp trong trình duyệt. Trạng thái cuối: “Cảnh đã sẵn sàng”, 22 cư dân kinh tế công cộng, 242 luống tổng (gồm các ô được scene chuẩn bị thêm), 6 chuồng, 73/73 lối vào nối đường. Con số 180 phía trên chỉ các ô của sáu thửa ruộng được kiểm riêng bằng test, không phải tổng mọi ô trong cảnh.
- Quan sát qua nhiều ảnh kế tiếp: dân và trẻ thay đổi vị trí trên quảng trường; bard có tư thế ngồi và đứng biểu diễn, dancer thay đổi tư thế, người xem hiện quanh hai điểm biểu diễn. Bộ hình không bị lỗi shader hoặc thiếu atlas.
- Đã chuyển giờ 12 → 20 → 12: đèn đường có vùng sáng trên nền và cửa sổ chuyển sáng vào buổi tối. Nhận diện cửa sổ còn dùng màu ấm nên có thể sáng cả một phần chi tiết vàng của công trình; đây là giới hạn hình ảnh đã biết, chưa phải mask riêng.
- Toàn làng ở mức thu phóng 0.8 hiển thị ruộng theo ô, các chuồng ngoài tường và cổng có vệ binh. Cảnh quảng trường thu phóng 1.8 giữ được chi tiết nhân vật và khoảng trống mặt tiền tốt hơn trước.
- Không có lỗi JavaScript trong log tab. Bộ đếm tại thời điểm quan sát khoảng 45–56 FPS ở cảnh quảng trường đã ổn định; toàn vùng rộng khoảng 25–39 FPS. Đây là số quan sát tại máy hiện tại, không phải cam kết trên mọi thiết bị; không còn bước đo này bị chặn bởi kết nối.

Nhóm yêu cầu sinh hoạt NPC, vệ binh, người bán, ruộng và chăn nuôi mở rộng đã triển khai và kiểm tra. Những phần khác của toàn spec Rừng Khởi Nguyên nằm ngoài kết luận này.
