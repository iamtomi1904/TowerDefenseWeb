# Chuẩn mỹ thuật cho phần mới

Bám cảnh Rừng Khởi Nguyên hiện hành: pixel nhỏ, cụm màu có chủ ý, bóng/chi tiết giúp đọc hình ở kích thước chơi. Giữ góc nhìn trực giao cố định và mặt đất 2:1. Vật thể có thể đổi hướng; camera không cần xoay.

Không coi khối vuông/cylinder một màu là hình cuối cùng của vật thể mới. Vẽ bề mặt, họa tiết, dấu tuổi đời và điểm nhấn phù hợp công dụng/lore. Vật tự nhiên cần đường viền hữu cơ, không đều như bóng nhựa. Kiến trúc cần chân nền đúng ô, đúng chiều mặt tiền; cùng loại giữ kích thước. Không ép méo ảnh để chữa lỗi phối cảnh.

Thảm thực vật và đồ trang trí cần silhouette rõ, chi tiết vừa đủ, màu tự nhiên thống nhất với cây/đá xung quanh. Địa danh thần thoại dùng dấu ấn và ánh sáng có trọng tâm; không thay nhận diện thiết kế bằng khối phát sáng chung chung. Vòng phép phải đọc được trên cả nền sáng lẫn tối.

Asset mới phải được đặt vào cảnh Unity để xem đúng tỷ lệ, ánh sáng ngày/đêm và quan hệ với nhân vật. Kiểm tra hình trong game ngoài kiểm tra kích thước/số học. Lưu PNG trong workspace cùng prompt/provenance và ảnh chụp thực tế. Giữ đường đi, mặt bằng, hitbox và save tương ứng khi thay mỹ thuật.

Ưu tiên ghép ít draw call, texture dùng chung, mip phù hợp cho mặt phủ để tránh nhiễu ở xa, tái sử dụng mesh/material; không thêm hạt/đối tượng động hàng loạt để bù cho hình thiếu chi tiết. Mỹ thuật mới không được che mất NPC hay làm khó nhìn đường.

Mẫu mới hiện tại: Cầu Rễ có root-weave-v1.png được vẽ bằng ImageGen tích hợp; hình rễ đan và mép tròn dùng mật độ UV theo thế giới để đổi chiều dài mà không kéo méo texture. Xem ROOT-BRIDGE-PORT.md và ArtReview/root-bridge/prompt-v1.json.
