# Nâng cấp cảnh Rừng Khởi Nguyên — 27/11/2026

Đối chiếu lại phụ đề video ez68sFkO6Qo đoạn 05:40–06:51 và khung hình 06:10: profile cao độ lớn cộng noise chi tiết. Áp dụng bằng Three.js, không sao chép shader hay asset của tác giả.

Địa hình: biến dạng tọa độ bằng noise trước khi tính dãy núi, tách đồi chân núi với vùng cao. Sông đổi bề rộng dần theo tọa độ; nhánh suối thu nhỏ ở đầu nguồn. Giữ mực nước chung, chưa có thủy văn hay thác. Không thêm bậc thang hoang dã.

Nền rừng dùng texture hiện có nhưng bỏ đường kẻ viền ô. Đá chủ vẫn quyết định khoáng sản; mặt thấp phủ xanh/mùn, đá trơ lộ nhiều hơn ở vùng cao. Vùng an toàn quanh tâm 14 đơn vị; nền nhà/trạm cũ tiếp tục được bảo vệ.

47 TNTN: giữ từng tranh riêng; tạo map pháp tuyến 192px từ độ nổi xấp xỉ của ảnh để phản ứng với hệ đèn hiện có. Đây là dữ liệu relighting suy ra, không phải normal map gốc của video hoặc hình vẽ mới. Alpha khớp ảnh màu, vector có độ dài đơn vị. Chiều cao theo từng cây; tuyết tùng/thông cao, táo thấp, thân đổ sát đất. Bờ sét/cát/than bùn có chiều cao thấp; quặng nhỏ hơn tảng đá. Giới hạn gió tán cây cao, không phóng đại theo bình phương chiều cao.

Nguồn chuẩn bị: scripts/build-live-forest.mjs. Ảnh màu và normal dùng trong map: public/openworld-art/v6/world. Dữ liệu hiển thị sinh lại trong src/openworld/forest-data.ts; tranh bách khoa 320px không đổi.

Xác minh: TypeScript, build và 54 kiểm thử openworld đạt, gồm kiểm tra normal/alpha của 47 loại. Đã vào game qua tab mới, quan sát cây, quặng, địa hình, bóng; console không ghi nhận lỗi. Tiến trình cũ (nhà, 21 gỗ, trang bị) vẫn hiện. Tab cũ lỗi thao tác nên dùng tab xem mới. Chưa đo FPS ở nhiều thiết bị.
