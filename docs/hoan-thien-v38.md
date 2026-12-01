# Rừng Khởi Nguyên — tiếp tục cập nhật v38

Ngày 29/11/2026. Tiếp tục các mục còn lại của [v37](hoan-thien-v37.md), theo kế hoạch Word ngày 29/11 lúc 4:29. Đã hoàn tất phép đo màu ba cảnh và thực hiện thêm tối ưu tải vùng, tìm đường, đèn và bóng cây. **T13 vẫn chưa đạt điều kiện tuyệt đối không khung nào quá 33 ms.**

## Những thay đổi đã đưa vào game

- **Tìm đường NPC theo từng bước:** giữ nguyên A* và kiểm tra cạnh quét/va chạm, nhưng chia công việc cho nhiều khung hình qua hàng đợi chung, ngân sách mặc định 1,2 ms mỗi lần cập nhật. Các NPC được xử lý luân phiên; đổi lịch ghi đè yêu cầu cũ, dỡ làng hủy công việc đang chờ. Tránh dồn nhiều phép tìm đường hoàn chỉnh vào một khung.
- **Bóng cây trên GPU:** bóng của các sprite cây/khoáng sản dùng chung bộ đệm ma trận với hình chính. Shader chiếu lên mặt đất theo hướng nắng và bỏ bóng quá xa. Không quét lại tất cả cây để dựng và tải lên một bộ ma trận bóng riêng mỗi khi hướng nắng/vùng gần người chơi đổi. Bóng của nhân vật tiếp tục dùng cơ chế riêng.
- **Cập nhật bộ đệm từng ô:** thêm/dỡ/đánh tài nguyên đánh dấu các khoảng ma trận/màu thực sự đổi. Khi xoay camera và phải thay toàn bộ ma trận, xóa các khoảng cục bộ để toàn bộ biến đổi vẫn được tải đúng.
- **Giữ cửa sổ tải vùng:** không tạo lại danh sách/Set các ô quanh nhân vật ở mỗi khung; chỉ lập lại khi sang ô vùng hoặc đổi bán kính. Vùng đang chờ, hủy vùng và tái sinh tài nguyên vẫn được xử lý.
- **Bộ đèn ngoài trời cố định:** ba đèn trong pool dùng chung cho cột đèn và đuốc, cộng đèn pha lê thành bốn. Đèn không dùng có cường độ 0; tránh thay số đèn trong shader theo từng lần đổi ngày/đêm hoặc cầm đuốc. Đang cầm đuốc còn hai đèn cột hoạt động. Vệt sáng mặt đất được giữ riêng.
- **Màu tự nhiên:** đất mùn sáng và rõ hơn, khu dân cư có nền đất bị giẫm, một phần cây lá rộng có sắc lá ấm theo seed; thông vẫn xanh. Tăng nhẹ ánh sáng ban ngày. Phủ cát/đất/đá sau màu nền biome để bờ cát trong đầm lầy không bị biome nhuộm lại thành xanh lá. Nước và đáy nông nghiêng lam, đáy sâu vẫn tối hơn và giữ tầng độ sâu.
- **Điểm xem thử bờ sông:** tìm nước thật và bờ khô trên bản đồ thủ tục, thay tọa độ `(32, 0)` của dòng sông cũ đã bỏ. Không thay vị trí sông hay địa hình để phục vụ kiểm tra.
- **Công cụ kiểm tra:** debug có nút đo màu cảnh, đợi tải vùng xong và camera ổn định rồi lấy pixel sau khi vẽ. Báo cáo lỗi v38 chứa cả cửa sổ FPS gần nhất lẫn bộ đếm toàn lượt.

Các thay đổi hiển thị không đổi ID tài nguyên, sản lượng, va chạm, công thức hoặc tọa độ công trình đã lưu.

## R8 — nghiệm thu màu ba cảnh

Đo trên framebuffer sRGB của cảnh, HSV giống quy ước trong tài liệu: xanh lá có hue 0,17–0,45. Loại các hình chữ nhật của HUD khỏi vùng đếm, không tính lớp menu DOM. Viewport 1280×720, hình render pixel 640×360, chất lượng đầy đủ và Bloom bật, seed 20261125, trời quang. Mọi mẫu có `pendingChunks: 0`.

| Cảnh | Tọa độ X, Z | Giờ game | V trung bình | Xanh lá | Kết quả |
| --- | --- | --- | --- | --- | --- |
| Trại khởi đầu | 2,4; 2,4 | 13:00 | 0,636 | 64,8% | Đạt |
| Làng | −99; 20 | khoảng 13:13 | 0,629 | 59,1% | Đạt |
| Bờ sông thủ tục | 128,61; 21,06 | khoảng 13:13 | 0,631 | 57,3% | Đạt |

**Cả ba mẫu đạt V≥0,62 và xanh≤70%.** [Dữ liệu gốc xuất từ giao diện](validation-v38/colors.json) ghi cả số pixel, độ bão hòa, vị trí, giờ và các vùng HUD bị loại. Phép đo này là nghiệm thu ba cảnh ban ngày; không áp ngưỡng sáng ban ngày cho đêm/hang. Mẫu trại lúc 08:00 có V khoảng 0,618, không được tính là một trong ba mẫu đạt ở bảng trên.

Không đọc pixel mỗi khung khi chơi bình thường: chỉ thực hiện khi người kiểm tra bấm nút trong `?debug=1`.

## T13 — kết quả di chuyển và giới hạn

Lượt cuối dùng URL thử riêng, hồi sinh ở trại rồi chờ nạp đủ vùng trước khi reset số đo. Đi bằng Shift+D 8 giây, Shift+W 8 giây, W 8 giây; không dịch chuyển trong lượt. Có sáu vùng 28 đơn vị được đi qua, cửa sổ 1280×720, chất lượng đầy đủ, không chạy bộ test cùng lúc.

| Chỉ số | Trước chuyển bóng cây sang GPU trong đợt này | Lượt cuối với bóng GPU |
| --- | --- | --- |
| Khung đã ghi | 1.200 | 1.320 |
| Số vùng đi qua | 6 | 6 |
| FPS trung bình toàn lượt | 50 | 56 |
| Khung lớn nhất | 83,2 ms | 83,2 ms |
| Khung >33 ms | 192 | 72 |
| CPU trước gửi lệnh vẽ, lớn nhất | 64,7 ms | 51,1 ms |
| Thời gian CPU gửi lệnh vẽ, lớn nhất | 55,3 ms | 40,0 ms |

Cửa sổ **600 khung cuối** của lượt sau: trung bình 59 FPS, trung vị 60 FPS, p95 16,8 ms, lớn nhất 50,1 ms; mẫu cuối CPU 4,7 ms và gửi lệnh vẽ 7,0 ms, 76 lệnh vẽ. Thời gian gửi lệnh vẽ được đo trên CPU, không phải truy vấn thời gian thực thi GPU.

Đây là hai lượt quan sát trong trình duyệt kiểm thử, không phải benchmark thống kê nhiều lần. Số liệu vẫn bao gồm lịch chạy trình duyệt; không loại các khoảng chờ dài khỏi FPS toàn lượt. Có cải thiện trong hai lượt này nhưng **chưa thể đánh dấu T13 đạt** hoặc tuyên bố 60 FPS ổn định. Cần tiếp tục tách các đợt khựng CPU/driver khi nạp vùng mới và kiểm tra trên máy/trình duyệt chơi thực tế.

## Kiểm chứng

- `npm run openworld:build`: TypeScript, Vite và hash tài nguyên đạt.
- `npm run openworld:check`: 353 mục hợp lệ; nguyên liệu/trạm/hình hợp lệ; công thức không có vòng lặp hoặc bị khóa; kiểm tra đường tới nước/hang ở năm seed đạt.
- `node --test tests/*.test.mjs`: **230 đạt, 0 lỗi, 0 bỏ qua**. Có kiểm thử thêm cho hàng đợi tìm đường, lịch bị thay thế, giới hạn công việc mỗi bước, màu HSV và vùng loại HUD, bờ cát trong wetland, điểm bờ nước thật, cập nhật bộ đệm cục bộ/toàn bộ, pool đèn và ma trận bóng dùng chung qua tăng dung lượng/khai thác.
- Các phiên quan sát trực tiếp: cảnh trại, làng, nước, bóng cây và sáu vùng; kiểm tra console trong các lượt trước không có warning/error. Không thay hành trình chính khi chơi thử.
- Bản lưu chính đọc lại vẫn ở **ngày 1, 13:42, gỗ 21, rìu sắt bền 160, nhà cách 115 bước, địa hình v1**. Không bấm chơi hoặc nâng cấp địa hình trên bản lưu này.

Log: [build](validation-v38/build.txt), [check](validation-v38/check.txt), [tests](validation-v38/tests.txt), [ghi nhận trình duyệt](validation-v38/browser.json).

## Mở game và phần còn lại

[Chơi bản mới](http://localhost:3011/adventure.html) → Ctrl+F5. I mở Nhân vật/túi/chế tạo; Q đổi vũ khí/công cụ. Muốn chuyển bản đồ lưu v1 sang địa hình mới, dùng nút **Nâng cấp địa hình · giữ đồ và công trình**, có bản sao trước khi chuyển.

R8 đã được đo và đạt trên ba cảnh nêu trên. Còn T13 chưa đạt tuyệt đối; tay cầm vật lý và âm lượng thực tế vẫn cần thiết bị/máy chơi để nghiệm thu. Những giới hạn này chưa được đánh dấu hoàn thành.
