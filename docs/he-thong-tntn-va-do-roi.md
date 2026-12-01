Cập nhật ảnh mới nhất: đã đủ 319/319 hình, sửa sạch nền cung/rìu/lông vịt, chỉnh móng lửng và bỏ lọ thủy tinh của dịch nhớt cá trê. Kiểm tra ảnh không thiếu, không trùng hash, không lỗi alpha; 5 kiểm thử bách khoa đạt. Động vật mới chỉ có tranh bách khoa, chưa có hoạt ảnh và AI trong map. Các ghi chú quota/thiếu hình bên dưới là lịch sử.

Cập nhật mới nhất: xem [Rừng Khởi Nguyên — địa hình và động vật](rung-khoi-nguyen-dia-hinh-va-dong-vat.md). Các số 50 TNTN / 254 mục / 259 hình bên dưới là trạng thái trước đợt nâng cấp 26/11/2026.

# TNTN, nguyên liệu và vật phẩm rơi — Rừng Khởi Nguyên

## Phạm vi

Danh mục thiết kế nằm trong public/forest-catalog.json, được biên soạn bằng scripts/build-forest-catalog.py: 50 TNTN, 100 nguyên liệu thô, 50 gia công, 20 vũ khí/công cụ, 16 món mặc, 3 nhà và 15 nội thất. Mỗi ID có PNG riêng trong public/openworld-art/v6. Bách khoa có nhãn Thiết kế; việc có công thức trong danh mục không tự mở món đó trong bản chơi.

Bản chơi thực thi cơ chế đánh nhiều lần, độ bền, trạm chế tạo, bản vẽ nhà, nội thất riêng, rương vật liệu, kéo thả 1–9, nhặt và vứt vật phẩm. Toàn bộ 254 thiết kế chưa được đăng ký thành vật thể có thể sinh trong map. Những sơ đồ chia phòng, phục hồi TNTN, đồ mặc bốn ô, dệt và thủy tinh là thiết kế phát triển tiếp.

## Chuỗi dữ liệu

TNTN là nguồn ngoài bản đồ, không phải vật phẩm túi. Một nguồn cho nhiều loại vật liệu, mỗi sản lượng có min/max. Nguyên liệu thô có danh sách nguồn ngược được suy ra từ bảng rơi. Gỗ chung lấy từ nhiều cây; đá vụn là sản phẩm chính của tảng đá và phụ phẩm của mạch khoáng.

Mọi món gia công đều có nguyên liệu, trạm, thời gian và số đầu ra. Công thức được kiểm tra tồn tại đầu vào và không tạo chu trình. Nguyên liệu ăn/uống, phải chế biến, không ăn và dùng chế tạo được phân nhóm riêng. Định nghĩa thực phẩm là quy tắc trong game.

Bình nước mẫu gỗ + dây bị loại bỏ theo yêu cầu. Save cũ xóa bình mẫu, lượng nước trong bình và gán nhanh water. Thiết kế bình thủy tinh đi qua cát thạch anh, vôi, tro khoáng, nhiên liệu → lò thủy tinh → thủy tinh → bàn tạo hình → bình. Hai trạm thủy tinh thuộc giai đoạn sau, không có trong 15 nội thất map đầu; bản hiện tại chưa mở chuỗi này. F uống bằng tay khi sát nước: +25 nước, -2 máu do chưa xử lý; không tạo bình hay nước mang theo.

## Nhặt và vứt

GroundItems giữ dữ liệu độc lập khỏi renderer: ID, không gian outside/home, tọa độ, số lượng, mã nguyên liệu hoặc bản sao trang bị có UID và độ bền. Khai thác đủ đòn tạo loot, không thay đổi túi. Nhấn R hoặc click gần vật phẩm để chuyển sang túi; kiểm tra khoảng cách 2.8 và độ cao 0.8. Tương tác khi chết bị chặn.

Vứt nguyên liệu phải thanh toán đủ số lượng trước khi tạo loot; vứt trang bị tháo khỏi ô đang mặc. Nhặt xóa loot và chuyển đúng một lần; trang bị giữ nguyên UID và độ bền. Giới hạn một món của mỗi loại trang bị trong túi là hạn chế hiện tại của SurvivalState, không phải mô hình túi hoàn chỉnh về sau.

GroundItemView dùng hình riêng của vật phẩm, vòng chỉ vị trí, nảy rơi ngắn và chuyển động nhẹ. Chỉ dựng view trong bán kính 60 quanh người chơi. Vật phẩm không là vật cản cứng. Snapshot phiên bản 3 giữ groundItems và sát thương khai thác dở. Restore kiểm tra ID, số lượng, tọa độ, loại nguyên liệu, độ bền và trùng UID. Không gian nội thất và ngoài trời không được nhặt chéo.

## Nhà map đầu

Chòi lá 18 × 14: ngủ và thao tác. Nhà gỗ 26 × 20: ngủ, kho, xưởng. Nhà đá thô 34 × 26: sảnh, ngủ, kho, xưởng. Mỗi cấp có bản vẽ bắt buộc; các vị trí nội thất có ID ổn định. Bản chơi đã giữ trạng thái nội thất khi ra/vào; sơ đồ phân khu trong bách khoa là mục tiêu bố trí tiếp theo. Mô hình này cho phép tái dùng cho nhà dân, công trình và thành, nhưng chưa có hệ thế lực.

## Đối chiếu video và kỹ thuật

Đã xuất và đọc phụ đề tự động, đồng thời quan sát đoạn khoảng 00:45 của [Creating the world for my indie game](https://www.youtube.com/watch?v=wiMqixx-8EU&t=45s). Đoạn 00:45–00:54 dùng công trình làm trạm để tạo món; đoạn 02:19–03:20 trình bày noise/chunk và lưu seed cùng thay đổi của người chơi. Bản này duy trì trạm bắt buộc và lưu phần thay đổi; video này không cung cấp bằng chứng riêng cho toàn bộ yêu cầu nhặt/vứt hoặc hệ 254 món.

Tham khảo chính thức về [vùng tương tác Area3D](https://docs.godotengine.org/en/stable/classes/class_area3d.html): vùng xác định các đối tượng đang chồng lấp. Ở mã Three.js hiện tại dùng kiểm tra bán kính và độ cao cho cùng mục đích, không đưa engine Godot vào dự án. Giữ dữ liệu vật phẩm ngoài mesh giúp tháo renderer mà không mất trạng thái. Lưu hiện tại vẫn là JSON/localStorage; IndexedDB, multiplayer và vật lý ném đồ thực chưa được triển khai.

## Asset và kiểm tra

Ảnh gốc: assets/openworld/v6/*-source.png. Ảnh dùng trong web: public/openworld-art/v6/*.png, 320 × 320, giữ alpha. Prompt: assets/openworld/v6/prompts.json và used-prompts.json/extra-prompts.json, mode built-in image_gen. Mỗi mục được gọi sinh hình riêng; không cắt một sprite sheet để giả thành các loại khác nhau.

Chạy TypeScript, build openworld và các tests openworld-adventure, openworld-survival, openworld-ground-items, forest-catalog. Test cuối của forest-catalog yêu cầu từng ảnh PNG tồn tại; script kiểm tra art bổ sung kiểm kích thước, alpha và hash khác nhau. Kiểm thử UI đã vứt gỗ 21→20, tải lại còn loot, nhặt lại về 21; phép tính công thức ván 3 lượt dùng 6 gỗ tạo 6 ván.

## Trạng thái tại lần chốt hiện tại

Đã tạo 257/259 hình dự kiến (254 mục và 5 hình bổ trợ). Hai hình thiếu: bể ngâm sợi, bàn ghè đá. Hai hình cần làm sạch nền: cung gỗ, rìu đá. Hình sợi gai sạch nền đã được khôi phục từ kết quả sinh bị gián đoạn khi chờ lưu. Công cụ tích hợp báo usage_limit_reached, mở lại lúc 16:10 ngày 26/11/2026, múi giờ Asia/Bangkok. Chưa được phép chuyển CLI/API; pending-image-tasks.json lưu 4 yêu cầu còn lại.

45 kiểm thử openworld và 4 kiểm thử danh mục đã qua. Kiểm thử đủ ảnh vẫn thất bại vì 2 PNG chưa được sinh; không bỏ qua hay sửa kiểm thử để che phần thiếu. TypeScript và build mới nhất đã qua.
