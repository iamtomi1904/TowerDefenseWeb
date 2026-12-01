Cập nhật ảnh mới nhất: đã đủ 319/319 hình, sửa sạch nền cung/rìu/lông vịt, chỉnh móng lửng và bỏ lọ thủy tinh của dịch nhớt cá trê. Kiểm tra ảnh không thiếu, không trùng hash, không lỗi alpha; 5 kiểm thử bách khoa đạt. Động vật mới chỉ có tranh bách khoa, chưa có hoạt ảnh và AI trong map. Các ghi chú quota/thiếu hình bên dưới là lịch sử.

# Rừng Khởi Nguyên — địa hình và động vật

Cập nhật 26/11/2026.

Đã tích hợp 47 TNTN có hình riêng vào bản chơi. Mạch nước, vũng sau mưa và suối được chuyển sang nhóm địa hình trong bách khoa; không còn nằm trong danh sách vật thể TNTN hay generator vật thể.

Địa hình chế độ phiêu lưu dùng một noise tần số thấp cho vùng núi và một noise chi tiết cho bề mặt. Sông chính có đường tâm uốn cong theo tọa độ thế giới; hai nhánh suối nối vào sông. Lòng nước và bờ được tạo bằng cao độ đất, mặt nước vẫn dùng renderer hiện có. Đây là mô hình sông thung lũng ở cùng mực nước, chưa mô phỏng thủy văn, nước chảy theo độ dốc, xói mòn hay thác nước.

Phân bố cây, thảm thấp và khoáng sản dùng các trường noise riêng, thêm cụm theo loài. Sậy, cỏ nến, liễu, rêu, bạc hà, bờ sét và cát ở gần nước; tuyết tùng, granite, obsidian và lưu huỳnh ở vùng cao. Chưa có mô phỏng đầy đủ nhiệt độ hay hệ hang cho mọi mô tả sinh cảnh trong thiết kế.

Mỗi TNTN có bảng rơi lấy trực tiếp từ danh mục tác giả: một nguồn có thể cho nhiều nguyên liệu, với sản lượng trong khoảng thiết kế. Cây và đá cần 5 lực đánh; rìu phù hợp tăng lực lên cây. Vật phẩm rơi rồi mới nhặt; 100 ID nguyên liệu thô đã được hỗ trợ trong túi, rương, ô nhanh và save, nhưng sáu nguyên liệu thuộc địa hình nước chưa có thao tác thu gom mới. Các công thức mở rộng vẫn là thiết kế, không tự kích hoạt toàn bộ công thức.

Giữ seed và tiến trình cũ. Vùng trại được giữ phẳng; nền dưới nhà và trạm có sẵn được bảo vệ, không sinh cây/quặng lên nền đó. Nhân vật, nhà, đồ, công cụ và nội thất không bị reset.

20 loài được thiết kế trong scripts/forest-wildlife.py: hươu, lợn rừng, thỏ, sóc, cáo, sói, gấu, lửng, nhím, gà lôi, cút, cú, vịt trời, hải ly, rái cá, cá chép, cá trê, cá hồi suối, cua và tôm. Có sinh cảnh, giờ hoạt động, hành vi, chỉ số, phương pháp thu và 40 nguyên liệu riêng. Các loài mới chưa được đưa vào bản chơi: thiếu hình/sprite và AI. Không thay bằng hình loài khác. Cú cho lông rụng/viên nhả; cút có trứng từ tổ; cá và giáp xác cần thiết kế câu/lưới/giỏ, không đấm nước để lấy cá.

Hình TNTN dùng lại đúng tranh đã vẽ cho từng loài, chuẩn bị bản 192px có chân chạm đất tại public/openworld-art/v6/world. scripts/build-live-forest.mjs tạo dữ liệu TypeScript từ public/forest-catalog.json và chuẩn bị các ảnh này, không tạo loài mới từ một hình chung.

Hình mới đang bị quota công cụ image_gen chặn tới 16:10 ngày 26/11/2026 (Asia/Bangkok). 60 hình động vật/nguyên liệu mới cùng hai hình nội thất cũ còn thiếu; hai hình công cụ cũ cần làm sạch nền. Các prompt được lưu tại assets/openworld/v6/prompts.json và pending-image-tasks.json; chưa chạy CLI/API.

Đối chiếu lại phụ đề đã lưu video [Adding 3D Terrain to my 2D Game](https://www.youtube.com/watch?v=ez68sFkO6Qo&t=261s), 04:21–06:51, cùng khung hình 06:10: noise chi tiết cộng profile độ cao lớn, sau đó xác định vùng nước. Đây là thích nghi bằng Three.js, không sao chép shader/source Unity của tác giả. Video [Creating the world](https://www.youtube.com/watch?v=wiMqixx-8EU) là cơ sở seed/chunk đã đối chiếu trước đó. Đã tham khảo thêm [mã địa hình và sông Mapgen4](https://github.com/redblobgames/mapgen4/blob/main/map.ts); chưa triển khai thuật toán tích lũy dòng chảy của tài liệu này.

Xác minh: TypeScript và build. Bộ openworld có 49 kiểm thử, gồm kiểm tra 47 ảnh chạm đất, khai thác từng loại, nhặt/lưu đúng ID, sông/suối/núi xác định bởi seed, giữ nền công trình và schema 20 loài/40 nguyên liệu. Kiểm tra ảnh đầy đủ của bách khoa vẫn báo thiếu; không coi trạng thái này là hoàn tất bộ hình. Browser đã xác nhận 47 TNTN, 20 động vật, 40 nguyên liệu và chi tiết cá; console game không có lỗi được ghi nhận. Screenshot browser chưa lấy được do viewport 0, nên chưa xác minh trực quan cảnh chơi mới.
