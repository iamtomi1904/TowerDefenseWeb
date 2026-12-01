# Rừng Khởi Nguyên — cập nhật v37

> Tiếp nối: [v38 — màu ba cảnh đã đạt, tối ưu NPC/tải vùng/bóng GPU](hoan-thien-v38.md). Các giới hạn và phép đo v37 bên dưới là lịch sử; xem v38 để biết trạng thái mới nhất.

Ngày 29/11/2026. Triển khai theo file `C:/Users/Admin/Downloads/Ke-hoach-nang-cap-Rung-Khoi-Nguyen_11_29_2026_4_29.docx`, ưu tiên các nhận xét mới ở 7.5 và yêu cầu ở mục 10–11. Không sửa tài liệu gốc. Phần sinh bản đồ, hang, đường đi và lưu nhiều không gian của v36 tiếp tục được dùng; xem [báo cáo v36](hoan-thien-v36.md).

## Chơi bản mới

- [Vào game](http://localhost:3011/adventure.html), nhấn Ctrl+F5 nếu trang đang mở bản cũ.
- **I → Nhân vật**: trang bị, so sánh chỉ số, XP và kỹ năng. **Q** đổi tay cầm vũ khí/công cụ.
- [Bách khoa](http://localhost:3011/adventure-encyclopedia.html), [thư viện hình](http://localhost:3011/openworld-art/), [trang thiết kế](http://localhost:3011/openworld.html) vẫn được giữ.
- Bản lưu địa hình v1 vẫn đọc được. Nút **Nâng cấp địa hình · giữ đồ và công trình** giữ bản sao trước khi chuyển. Không tự nâng cấp hành trình của người chơi trong quá trình QA.

## Nhân vật và trang bị — mục 10

| Nội dung | Kết quả triển khai |
| --- | --- |
| Trang Nhân vật | Tab đầu khi mở hành trang, gồm hình nhân vật dùng chung khung và lớp quần áo với nhân vật trong game; xoay trước/nghiêng/sau. |
| 11 ô | Nón, áo, quần, giày, vũ khí, công cụ, tay phụ, túi đeo, nhẫn, dây chuyền, bùa. Ô trống, đồ hư và cấp mở khóa được thể hiện riêng. |
| Chỉ số | Máu tối đa, công, giáp, tốc độ, độ ấm, sức chứa và thân nhiệt. Đang cầm công cụ không nhận công của vũ khí cất ở ô khác. |
| So sánh | Rê chuột hoặc focus bằng Tab để xem chỉ số sau khi thay/tháo món đang chọn; Δ xanh/đỏ/không đổi. Chỉ xem trước không thay trang bị. Enter hoặc bấm mới mặc/tháo. |
| Tiến trình | XP từ khai thác lần đầu tại vị trí, khám phá và hạ sinh vật. Lên cấp nhận điểm cho Khai thác/Chiến đấu/Sinh tồn; giới hạn 10 điểm mỗi nhánh. |
| Phụ kiện | Nhẫn cấp 3, dây chuyền cấp 5, bùa cấp 7. Túi đeo thêm 8 ô, khiên gỗ tay phụ. Bộ 3 món cùng chất liệu tăng giáp/độ ấm. |
| Sức chứa | Kiểm tra sức chứa khi nhặt, nhận hàng, lấy rương, tháo hoặc vứt túi đeo. Không cho tháo túi khi vật phẩm đang vượt sức chứa còn lại. |
| Bản lưu | Survival snapshot v2 có UID từng ô, tay đang dùng, XP/kỹ năng. Nhận bản v1 và chuyển công cụ cũ sang đúng ô, giữ độ bền. |
| Điều khiển | Tab/Enter, focus rõ, LB/RB đổi tab, D-pad chọn và A kích hoạt trong hành trang. Tay cầm thật chưa được kiểm thử. |

Hai kích thước đã kiểm tra trực tiếp: 1920×1080 dùng 3 cột; 1024×576 dùng 2 cột rồi túi ở dưới và cuộn trong bảng. Không tràn ngang. Đã kiểm tra mặc giáp vỏ cây bằng Enter: giáp thực tăng từ 11 lên 15 đúng với Δ +4 đã xem trước.

## Cảnh vật, căn cứ và giao diện — mục 11

| Yêu cầu | Thay đổi |
| --- | --- |
| R1 — HUD | Đưa no/nước/thể lực, máu và 9 ô nhanh về một cụm gọn phía dưới. Giữ các nút túi/bản đồ/menu. |
| R2 — Đường lát | Đá lát xám ấm/hồng, lệch nhẹ theo seed; khoảng 18% ô đá nhỏ được bỏ để đường bớt đều. Đường làng và đường nối dùng các batch đá lát. |
| R3 — Ánh đèn | Cột đèn có vệt sáng ấm theo giờ. Chọn đèn thật gần người chơi, dành ngân sách cho pha lê và đuốc: tối đa 4 nguồn sáng điểm ngoài trời đang phát sáng. Đây là giới hạn đèn đang bật, không phải tổng số đối tượng PointLight đã cấp phát. |
| R4 — Ruộng | Ba giai đoạn hình học riêng: mầm, đang lớn, chín; rãnh đất và đất ẩm. Hạt lúa mì → bó lúa mì → bột → bánh mì; cối gió nghiền nhanh hơn 50%. |
| R5 — Hàng rào | Nối thẳng/góc/T theo ô cạnh, có va chạm. Kéo trên đất để đặt tối đa 12 đoạn liên tiếp; mỗi đoạn vẫn xét vật liệu, bản vẽ và vị trí. Đường lát cũng đặt theo hàng được. |
| R6 — Căn cứ | Thêm đe, thùng, giếng, cối gió, cột đèn, rào, đường lát. Thùng chứa đồ; giếng uống tại chỗ; đe là trạm hỗ trợ một số đồ rèn. Lò/bếp đang làm việc có lửa, khói và tiến độ; thiếu nhiên liệu thì dừng hiệu ứng. |
| R7 — Bờ và bậc đất | Giữ ô vuông, sườn bậc và bờ cát của v36, tích hợp đường và cảnh vật mới. Không thêm cầu thang nhân tạo rải trong rừng. |
| R8 — Màu sinh thái | Pha màu bằng trọng số chuẩn hóa của 6 biome; giảm chuyển màu đột ngột, thêm sắc đất mùn và bờ cát ấm. Mật độ cây chuyển nhẹ theo mức phù hợp sinh thái nhưng vẫn tuân thủ đất/khí hậu. Chưa nghiệm thu số đo V và tỷ lệ xanh ở 3 cảnh. |
| R9 — Hiệu năng | Có tùy chọn hiện FPS trong menu; debug có trung vị, p95, max và bộ đếm toàn lượt, số vùng đi qua, khung >33 ms. Reset xóa cả cửa sổ 600 mẫu và toàn lượt. |

Vườn và một số trạm của NPC trong làng có chuyển động trang trí theo giờ; chúng không thay thế dữ liệu ruộng/công việc thuộc người chơi. Chuỗi trồng–nghiền–nướng của người chơi dùng vật liệu, thời gian và nhiên liệu thật.

## Sửa lỗi từ mục 7.5 và kiểm tra thực tế

- Gộp danh sách và vòng đời spawn/respawn slime vào Wildlife; tiếp tục dùng cơ chế chiến đấu và dữ liệu cũ. Loại vị trí trong công trình/làng; kiểm tra lại cả khi công trình vừa xuất hiện. Sửa điều kiện slime đã chết có thể trở lại sau ngày hồi sinh khi người chơi đi đủ xa.
- Hang có ánh sáng nền tăng và đèn dịu theo người chơi, kèm thanh chỉnh độ sáng hang. Đã vào/ra bằng G và kiểm tra sàn/vách; giá trị cài đặt trả về mặc định 0,55 sau QA.
- Khi nhiều cư dân cùng ở gần, có nút chọn đúng người thay vì phụ thuộc riêng NPC gần nhất. Đã mở cửa hàng An và bán 5 gỗ lấy 5 đồng trong bản thử riêng.
- Đã bấm hồi sinh bằng chuột: từ 0/100 trở lại 100/100 và tiếp tục chơi. Nút bị khóa khi cảnh chưa tải xong; cửa sổ kiểm thử nền nạp chậm, mở cửa sổ thì hoàn tất. Không xác nhận đây là lỗi cơ chế hồi sinh.
- Đã quan sát thời gian, no/nước và máu giữ nguyên khi mở hành trang; đóng lại thì tiếp tục. Chỉ thử game trong URL `preview=1` để không ghi vào hành trình thật.
- Bách khoa cập nhật 353 mục, phụ kiện, trạm hỗ trợ và hướng dẫn Nhân vật/Q. Sửa chỉ số khai thác `undefined` trên phụ kiện và nhãn công gây nhầm trên công cụ. Thư viện hiện tại dùng đúng đường dẫn ảnh của danh mục.
- Bản chơi chính cuối cùng vẫn ở ngày 1, 13:42, gỗ 21, rìu sắt bền 160, nhà cách 115 bước, địa hình v1. Không bấm chơi hoặc nâng cấp trên bản lưu này.

## 17 hình riêng mới

Tạo bằng **image_gen tích hợp**, từng hình riêng có nền trong suốt; không dùng CLI/API dự phòng. Gồm cột đèn, túi đeo, khiên, nhẫn, dây chuyền, bùa, lúa mì chín, cối gió, hàng rào, đường lát, thùng, đe, giếng, hạt lúa mì, bó lúa mì, bột và bánh mì.

- Prompt đầy đủ và nguồn từng ảnh: [art-v37.json](../assets/openworld/art-v37.json).
- Bản gốc: `assets/openworld/v37/*-source.png`.
- Icon, ảnh trong thế giới và normal map: `public/openworld-art/v37/` và `world/`.
- [Xem bộ hình](../assets/openworld/v37/contact.png). Có thêm 2 icon bản vẽ hàng rào/cột đèn dạng SVG vẽ bằng mã.
- Icon chuẩn hóa lưới 64 px, xuất phóng nguyên lần bằng nearest-neighbor; normal map giữ đúng silhouette alpha. 17 icon đã được kiểm tra không trùng nội dung.

Danh mục tăng từ 338 lên **353**, vì khiên gỗ đã có được chuyển thành tay phụ và vẽ lại. Hiện có 50 TNTN, 3 loại địa hình nước, 24 động vật, 42 nguyên liệu động vật, 105 nguyên liệu thô, 52 đã gia công, 23 vũ khí/công cụ, 21 đồ mặc, 3 nhà, 24 nội thất và 6 vật phẩm dùng ngay.

## Kiểm chứng và giới hạn

- `npm run openworld:build`: đạt TypeScript/Vite và cập nhật hash script/CSS.
- `npm run openworld:check`: 353 ID/hình/nguyên liệu/trạm hợp lệ, công thức không có vòng lặp; khởi đầu đi tới nước và hang ở 5 seed; lộ trình đạt cuốc sắt và 271 danh tính, không có công thức bị khóa.
- `node --test tests/*.test.mjs`: **222 đạt, 0 lỗi, 0 bỏ qua**. Trong đó 13 kiểm thử mới cho chỉ số, preview, di trú save, sức chứa, XP, rào/đèn, hồi sinh slime, trạm phụ, nghiền/nướng và hình riêng. Đây là bộ kiểm thử openworld trong `tests/`, không phải mọi chế độ khác của website.
- Console các phiên QA cuối không có error/warn. Log: [build](validation-v37/build.txt), [check](validation-v37/check.txt), [tests](validation-v37/tests.txt), [ghi nhận UI](validation-v37/browser.json).

**T13 chưa đạt tiêu chí tuyệt đối không khung nào >33 ms.** Lượt đi bằng phím qua 6 vùng 28 đơn vị, không dùng dịch chuyển, ghi nhận 1.020 khung: toàn lượt trung bình 42 FPS, lớn nhất 1.016,6 ms, 18 khung >33 ms. Cửa sổ 600 khung cuối đạt trung bình/trung vị 60 FPS, p95 16,8 ms, max 33,3 ms, CPU 3,1 ms và render 3,3 ms tại mẫu cuối. Phép đo phản ánh cả lịch chạy trình duyệt kiểm thử; chưa tách được tất cả khựng do nạp cảnh và do công cụ kiểm thử. Không dùng cửa sổ cuối để tuyên bố toàn lượt mượt 60 FPS.

Các bước nghiệm thu còn lại: loại khung giật trong T13; đo V≥0,62 và xanh≤70% ở 3 cảnh như file yêu cầu; thử tay cầm vật lý và cân âm lượng trên máy chơi thật. Đã triển khai các chức năng nêu trên, nhưng chưa đánh dấu toàn bộ tiêu chí trong Word là hoàn thành.
