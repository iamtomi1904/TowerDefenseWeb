# Áp dụng video — bản đồ khám phá và di chuyển

27/11/2026. Áp dụng phần đọc địa hình/định hướng của video 29I27vQM15o (12:10–13:40), kết hợp tách vị trí logic trong video ez68sFkO6Qo. Đây là thích nghi cho Three.js.

Đã thêm phím M và nút Bản đồ. Bản đồ luôn hướng Bắc lên trên, có ba mức khung 96/192/384 đơn vị, hiện cao độ, vùng tán rừng, nước, mép cao độ, người chơi, nhà và quảng trường nếu nằm trong vùng đã khám phá. Không tiết lộ tọa độ nhà hoặc địa hình chưa mở. Chỉ hiển thị nhà trong tầm khung, chưa có mũi tên chỉ nhà ngoài khung. Chưa có đánh dấu tùy chọn, map POI, phát hiện đường đi tự động hay bản đồ trong nhà.

Khám phá lưu ô 8 đơn vị trong save phiên bản 3 dưới trường explored tùy chọn, mở khoảng 20 đơn vị quanh người chơi ngoài trời. Giới hạn 50.000 ô, dữ liệu restore được kiểm tra. Save cũ không có explored vẫn tải bình thường; chỉ mở vùng hiện tại vì không thể phục dựng lịch sử chưa lưu. Xem bản đồ và phóng to/thu nhỏ không tự mở thêm vùng. Khi xem, simulation tạm dừng; M/Esc hoặc nút đóng trở về game.

Độ dốc giờ dựa trên chênh tầng nhân chiều cao bậc rồi chia chiều rộng ô, thay vì trả 0.55 cho mọi vách. Một bậc 0.85 trên ô 2 có độ dốc đại diện 0.425; vách bốn bậc là 1.7. Đây là độ dốc rời rạc đại diện, không phải đo gradient liên tục trên một mặt ramp.

Di chuyển quét nhiều mẫu trên cả đoạn đi, không chỉ kiểm tra điểm cuối; kiểm lại cả sau khi collider đẩy nhân vật. Vách cao không thể đi xuyên chỉ vì hai đầu đoạn ở đất thấp. Khi bước khỏi mép đất, nhân vật rơi bằng trọng lực; không bám ngay mặt thấp như trước. Chưa có sát thương rơi, leo vách hoặc bộ tìm đường vòng. Không thêm cầu thang nhân tạo trong rừng. Nội thất được tắt forestLandscape để luôn dùng nền phẳng của map trong nhà.

Kiểm tra: TypeScript, build và 58 kiểm thử openworld đạt. Các kiểm thử mới bao gồm fog mở đúng vùng và tọa độ âm, save/restore và migration, giới hạn dữ liệu khám phá, quét qua vách mỏng, chênh cao có xét vị trí thân, phân biệt một bậc/vách cao. Browser đã kiểm tra nút bản đồ, các mức zoom, M/Esc, giữ nhà và 21 gỗ, console không có lỗi. Chưa kiểm tra nhiều thiết bị hoặc độ bao phủ đường đi toàn bộ thế giới.
