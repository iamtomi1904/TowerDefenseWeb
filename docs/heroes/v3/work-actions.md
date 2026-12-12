# Sprite công việc nhân vật

Bổ sung till (xới đất), feed (cho ăn), build (đóng búa) cho Lam Nhi và Phong Du: 96 khung mới, mỗi hành động 4 hướng × 4 khung, ô 128×128, pivot 64/108. Dùng chung rig và trang phục rời hiện hành; không thay thiết kế đầu/tóc.

Nguồn: src/openworld/hero-poses.ts và hero-doll.ts. Tái xuất bằng node scripts/build-hero-motion-sprites.mjs. Ảnh ở public/openworld-art/hero-motion; actions-manifest.json chứa thời lượng và đường dẫn.

Xới đất đã nối vào thao tác làm vườn thành công. Cho ăn nối vào nút Cho ăn khi giao dịch thành công. Đóng búa chạy khi giữ xây và tiến độ tăng. Trong bảng lãnh địa chỉ bộ đếm hoạt ảnh feed/build chạy, không chạy chuyển động, vật lý, chiến đấu hay đồng hồ thế giới. Thất bại không kích hoạt hoạt ảnh.

Ảnh work-actions-preview.png: hàng trên Lam, hàng dưới Phong; cột xới đất / cho ăn / đóng búa, mỗi cột 4 khung phía trước.

## Chỉnh nhịp tay chân
Bốn pha tiếp xúc/đi qua luân phiên, gập khớp khuỷu/gối, giới hạn tầm tay, giữ chân chống ở mặt đất. Nhịp đi theo tốc độ di chuyển thực, bỏ nhún sprite trùng với nhún trong rig. Tái xuất ảnh động bằng node scripts/build-hero-gait-review.mjs sau khi xuất motion sprites.

## Nối vai và hông
Các mảng tay áo/thân và ống quần/hông được hợp silhouette trước khi vẽ nẹp, nút và nếp vải. Loại viền mực bị bao kín bên trong lớp trang phục, giữ viền ngoài và khe hở thật. Gấu áo dùng bóng vải thay đường mực đen. Giữ các slot trang phục độc lập. Preview: joint-seams-preview.png.
