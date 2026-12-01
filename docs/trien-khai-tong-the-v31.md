# Nâng cấp tổng thể theo ảnh và tài liệu

Nguồn: `phan-tich-chi-tiet-tham-chieu.md` (bản sao tài liệu người dùng gửi) và ảnh trong chat. Các đoạn “đề xuất” trong tài liệu là phương án mở rộng, không phải khẳng định video dùng đúng các thông số đó. Trang thiết kế, bách khoa và chế độ chơi vẫn thuộc web hiện tại.

## Đã đưa vào bản chơi

- Giữ lưới vuông, vách phân tầng, nước trong thấy đáy và bơi qua nước sâu; bơi tiêu hao thể lực. Không sinh cầu thang nhân tạo trong rừng.
- 5 vùng khí hậu theo seed; giữ trại ôn đới. Nhiệt độ/độ ẩm chi phối nền đất, màu cây và TNTN. Cọ/cây nhựa mủ cần vùng ấm. Rừng có tầng cây lớn, bụi/cỏ và cây ven nước, cụm loài và khoảng trống quanh công trình/cửa hang.
- Sông/hồ bằng noise ở vùng xa, giữ tuyến nước và nền nhà cũ. Kiểm tra 5 seed có đường từ trại đến nước và cửa hang đầu tiên: `validation-v31/five-seeds.svg`, `world-check.json`.
- Nhiều cửa hang theo jittered grid. Mỗi cửa có seed, bản đồ và bản lưu khai thác riêng; chỉ giữ một bản đồ hang hoạt động. Hang có lối vào liên thông, thềm thấp, than/muối/nấm phát sáng và quặng theo độ sâu đường đi. Click/WASD di chuyển, đánh tại thời điểm trúng đòn, R nhặt, G ở cửa để ra.
- Tàn tích/trại cũ có nguyên liệu tìm kiếm một lần, lưu trạng thái đã lấy.
- 20 động vật có sprite riêng, sinh cảnh đất/nước, di chuyển, chạy trốn/phản công, vật liệu rơi và hồi sinh theo ngày. Cá được đặt dưới mặt nước. Hoạt ảnh và hành vi hiện ở mức cơ bản.
- Palette ngày đêm, sao/trăng pixel, đèn điểm giới hạn và hạt môi trường. Mưa/sương/tuyết, gió theo thời tiết, thân nhiệt và giữ ấm theo giáp. Âm thanh gió/mưa/bước chân/hành động bật tùy chọn trong menu.
- AO tính ở đỉnh chung giữa chunk; vách có sắc độ theo chiều cao; dither phần địa hình/cây che nhân vật; viền sáng khi trỏ tài nguyên. Camera xoay mượt, nhìn trước hướng đi, đồng bộ vùng nạp/sương với zoom; cache thu hồi từng phần.
- Catalog nối runtime: 20 mẫu công cụ/vũ khí, 16 mẫu giáp, 50 loại gia công, 15 nội thất, 3 cấp nhà. 48 công thức gia công có đường tiến triển trong map đầu; thủy tinh/bình thủy tinh chờ hai trạm giai đoạn sau.
- Chế tạo trừ nguyên liệu khi bắt đầu, hàng đợi theo từng trạm thật; hai bàn làm song song. Tiếp tục khi đi xa, lưu thời gian còn lại, không chạy theo giờ ngoại tuyến. Mở túi tạm dừng thế giới.
- Bể ngâm đã xây gần bờ chứa 20 phần nước nguyên liệu; chỉ dùng khi đứng gần bể/trạm. Nước ở trong bể, không thành bình nước mang theo. Mở chuỗi đun nước, ngâm sợi và dệt mà không tặng bình thủy tinh.
- Bốn ô nón/áo/quần/giày, chỉ số, độ bền và lớp hình. Vũ khí gắn ở tay khi thao tác. Cung bắn tên thật, mỗi phát trừ đạn và độ bền; tên có thể trượt hoặc bị cây/vách cản. Chế 5 mũi tên mỗi lượt.
- Sửa đồ tại đúng trạm bằng vật liệu từ công thức. Đồ hỏng được giữ lại.
- Túi 32 ô, xếp chồng theo loại (thường 50 thô, 20 gia công). Nhặt phần đủ chỗ; phần dư vẫn ở đất. Thành phẩm khi túi đầy rơi cạnh trạm đã chế. Save cũ quá sức chứa không bị cắt bỏ đồ. Mode Test dùng túi không giới hạn.
- Thanh nhanh 1–9 kéo thả, bốn ô giáp, lọc công thức/đủ điều kiện, hàng đợi. Không dựng lại toàn bộ danh sách công thức mỗi khung khi đi ngoài bản đồ.
- Drop theo seed/nút/lượt khai thác, phụ phẩm có xác suất và độ hiếm. Gộp vật rơi cùng loại gần nhau. Cây/cỏ/nấm ngoài trời hồi theo ngày thiết kế khi ở xa người chơi; quặng không tự mọc lại.
- 15 nội thất vẽ lại bằng ImageGen tích hợp, mỗi món có ảnh riêng: `assets/openworld/v9/contact-sheet.png`. Ảnh nguồn và toàn bộ prompt: `assets/openworld/v9/sources.json`. Bản dùng trong game/túi/bách khoa: `public/openworld-art/v9/`, kèm manifest pivot/kích thước/normal. Giữ ảnh gốc cũ.

## Phần mở rộng chưa hoàn thiện

- Thị trấn WFC, NPC/thương nhân, phát triển thế lực và nhiều nhà sở hữu độc lập chưa triển khai. Hiện có nhà người chơi ba cấp, tàn tích và trại cũ.
- Động vật chưa có đủ hoạt ảnh nhiều khung/hành vi riêng cho mọi loài; trang bị chưa có atlas riêng cho mọi món ở mọi động tác.
- Các vật mới như băng bó/thuốc giải/món hầm, nhiên liệu duy trì hàng đợi và vũ khí thép còn là phần mở rộng. Hai trạm thủy tinh chưa mở ở map đầu.
- Bloom, mây có bóng, LOD đầy đủ/worker sinh chunk và đo hiệu năng trên nhiều cấu hình chưa được xác nhận. Không công bố cam kết FPS.

## Kiểm tra và tương thích

`npm run openworld:build` kiểm tra catalog (id, nguyên liệu, trạm, chu trình, ảnh), TypeScript rồi mới build. `scripts/check-catalog-progression.mjs` duyệt từ nguyên liệu khai thác được qua trạm/công cụ tới cuốc sắt và các công thức map đầu.

Có kiểm tra 10.000 mẫu khí hậu tất định, xác suất rơi, đường đi qua 5 seed, quặng hang, lưu/tải cũ, hàng đợi song song, túi đầy, tên bắn, bơi và đăng ký ảnh. Kết quả: `validation-v31/test-results.txt`; catalog ảnh: `assets/openworld/v6/art-audit.json`.

Giữ yêu cầu trực tiếp: nhặt bằng thao tác, ô nhanh 1–9, không tặng bình nước, không mất hành trang khi chết và giữ hai nhân vật hiện có. Trường save mới có mặc định cho bản lưu cũ; không đặt lại hành trình người chơi.

Kết quả xác nhận bản build này: 133/133 kiểm tra đạt; kiểm tra ảnh xác nhận 319/319 mục, không thiếu, không trùng bitmap và không còn tác vụ tách nền chờ. Đã mở bản chơi, túi đồ, hang, phòng nhà và bảng trưng bày 15 nội thất trên trình duyệt; không có lỗi console trong các cảnh kiểm tra. Bộ điều khiển viewport chưa áp dụng được kích thước hẹp trong phiên kiểm tra, vì vậy chưa khẳng định đã QA trực quan đầy đủ trên điện thoại.
