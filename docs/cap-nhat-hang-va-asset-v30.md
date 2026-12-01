# V30 — asset, rừng, nhà và hang đầu tiên

Ngày 28/11/2026. Tham chiếu trực quan: các ảnh người dùng cung cấp trong cuộc trò chuyện. Không tuyên bố bản này giống hoàn toàn video.

## Đã đưa vào game

- Vẽ riêng 16 icon: gỗ, đá, sợi, nấm sống/chín, lõi slime; rìu đá/sắt, cuốc đá/sắt; bàn, lửa trại, lò rèn; chòi lá, nhà gỗ, nhà đá. Lõi slime có mặt đã bị loại, thay bằng vật liệu không có mặt. Ảnh gốc lưu trong `assets/openworld/v8`, ảnh dùng trong game ở `public/openworld-art/v8`.
- Vẽ thêm cửa hang khung gỗ, đất cỏ và ray ngắn. Ba mẫu nhà vẽ mới thay khối nhà ngoài trời; giữ diện tích xây dựng, cấp và nội thất cũ. Nền icon trong túi tối hơn để hình và số lượng dễ đọc.
- Cây vẫn dùng ô ứng viên toàn cục có jitter, luật môi trường và kiểm tra đỡ gốc; tăng tương phản giữa cụm rừng và khoảng trống bằng đường cong mật độ liên tục, không đổi hệ tọa độ ứng viên.
- Hang đầu tiên ở `(16,-8)`. Đến gần cửa bấm G. Đây là không gian riêng, seed suy từ seed thế giới và tọa độ cửa. Dải noise `.45–.55` tạo vùng đi; giữ thành phần liên thông lớn nhất và khắc lối vào rộng để có đường về cửa. Quay về vạch sáng, G để ra.
- Vị trí trong hang lưu riêng; không ghi đè tọa độ ngoài trời. Tạm dừng, chỉ số sinh tồn, thoát và tải lại đã được nối vào game. Ngoại cảnh và AI ngoài trời không hoạt động ở tọa độ local của hang. Không nhận nhầm trạm chế tạo bên ngoài ở cùng tọa độ.
- Trang `/openworld-scenes.html` dùng chính mesh hang/nội thất trong bản chơi để xem tổng thể; trang này không thay bản lưu. Trang thiết kế và chế độ chơi tiếp tục tách riêng.

## Giới hạn hiện tại

Hang mới phục vụ khám phá và kiểm tra sinh bản đồ; chưa có quặng, quái hay xây dựng bên trong. Vứt đồ trong hang hiện bị chặn để không trộn vào vật phẩm ngoài trời. Chưa có nhiều cửa hang hay hệ thị trấn WFC. Các hệ này không được coi là đã hoàn thành chỉ vì đã có hình tham chiếu.

## Xác minh

109 kiểm tra openworld đạt. Các kiểm tra mới bao gồm 50 seed hang, liên thông đến cửa, biên bản đồ, vào/ra, lưu/tải lại và giữ tọa độ ngoài trời. Đã xem icon trong túi, toàn cảnh hang và nội thất qua trình duyệt, không ghi nhận lỗi console. TypeScript và build cuối đều đạt.
