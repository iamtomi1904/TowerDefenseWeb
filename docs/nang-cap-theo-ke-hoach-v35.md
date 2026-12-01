# Nâng cấp theo kế hoạch Rừng Khởi Nguyên — v35

> Đã có [báo cáo v36](hoan-thien-v36.md) cập nhật đường liên thị trấn, liên thông POI, biome, bản đồ 100.000 ô và hiệu năng. Các số đo v35 bên dưới được giữ làm lịch sử, không phải trạng thái mới nhất.

Đối chiếu với `C:/Users/Admin/Downloads/Ke-hoach-nang-cap-Rung-Khoi-Nguyen.docx`. Tài liệu Word được đọc làm yêu cầu phát triển; không sửa bản Word gốc. Mã và bản build nằm trong `D:/New world/TowerDefenseWeb`.

## Chơi và bản lưu cũ

- Game: http://localhost:3011/adventure.html. Tải lại bằng Ctrl+F5 nếu trình duyệt giữ bản cũ.
- Bản lưu cũ tiếp tục dùng địa hình v1. Trong Menu có **Nâng cấp địa hình · giữ đồ và công trình**: sao lưu dữ liệu trước khi chuyển, đưa nhân vật về trại và tải địa hình v2.
- Bản sao trước khi chuyển nằm tại khóa trình duyệt `the-world-adventure-v1:before-terrain-v2`.
- Giữ túi đồ, công thức, trang bị, nhà, nội thất, ruộng, trạm và trụ đã kích hoạt. Cố định nền của công trình và cửa hang đã lưu; khôi phục tâm/bố cục thị trấn từ nhà đã lưu. Đồ rơi ngoài trời được đặt lại cao độ sau chuyển địa hình.
- Hang đã lưu bằng thuật toán cũ giữ bố cục cũ và trạng thái quặng đã lấy. Chế độ xem thử `?preview=1` không ghi hành trình, kể cả chỉ mục hang đang vào.
- `?debug=1` mới hiện công cụ thử. Không bật bằng `?test=1` đơn lẻ.

## Các phần đã triển khai

| Nhóm trong kế hoạch | Thay đổi thực tế |
| --- | --- |
| Phút đầu | Bỏ bốn slime cạnh trại; không sinh quái thù địch trong 45 bước; vùng bảo vệ trung tâm 12 bước. Trại mới bằng phẳng, khô ráo; có cây sồi, đá và nguyên liệu khởi đầu gần người chơi. |
| Máu và hồi sinh | Hồi tự nhiên khi đủ no/nước và yên chiến đấu 5 giây; nhanh hơn gần lửa/nhà. Gợi ý khi máu thấp, nguyên nhân và vị trí chết; nút hồi sinh và phím Enter. Slime tái sinh sau 2–4 ngày trong game. |
| Nhặt và túi | Đồ rơi có thời gian đáp xuống trước khi tự hút trong 2,2 bước; kiểm tra độ cao, không gian và sức chứa. Vẫn nhặt bằng R. Đồ vừa chủ động vứt không lập tức bị hút lại. Gộp thông báo trong 600 ms cạnh hotbar. |
| Giao diện và chế tạo | Bỏ hotbar ẩn cũ; chữ trạng thái tối thiểu 12 px; hướng dẫn sáu bước có lưu tiến độ. Mặc định lọc món chế được; hướng dẫn dựng bàn thao tác 6 gỗ + 2 đá khi chưa có trạm. |
| Sinh thế giới | Bộ lấy mẫu site chung cho làng, hang, tàn tích, trại, giếng và trụ. Thị trấn thử 12 vị trí, kiểm tra nền/nước. Bố cục làng mới mọc theo frontier, đường nội bộ liên thông và cửa quay về đường. Cửa hàng có đặc sản và giá theo vùng. |
| Địa hình và thiên nhiên | Profile cao độ nhiều tầng, biển/hồ và bãi cạn; vùng xuất phát không bị con sông cố định cắt ngang. Sáu biome với nhiệt/ẩm hiệu chỉnh theo phân vị; dốc đất tự nhiên nội suy, không rải bậc thang xây dựng trong rừng. Sửa lỗi khoảng cách tới nước quá lớn khiến cây/đá khởi đầu bị đẩy đi xa. |
| Hang | Hang hướng dẫn nhỏ gần trại chỉ có tài nguyên thấp; hang ngoài tự nhiên cách gốc ít nhất 150 bước, có cổng xác suất 0,40. Ba cỡ hang mới, buồng và hành lang liên thông, quặng theo độ sâu và độ giàu; hạn chế quặng hiếm theo seed. |
| Độ khó và sinh vật | Năm vòng độ khó; HP/sát thương/chiến lợi phẩm ngoài rừng và hang thay đổi theo vị trí. Sản lượng khai thác ngoài trời tăng ở vùng xa; hang dùng vị trí cửa ngoài thế giới thay vì tọa độ phòng. Thêm bọ hang nổ có vùng cảnh báo, kỳ giông bắn xa và lươn nước sâu ban đêm. |
| Bản đồ và dịch chuyển | Bitmap thay danh sách 50.000 ô; bán kính lộ 36; cache màu, kéo/phóng/thu, ghim, marker POI. Trụ kích hoạt bằng G, chọn đích rồi giữ T hoặc nút 3 giây; hồi chiêu 180 giây và làm mốc hồi sinh. |
| Điều khiển và cài đặt | Lướt né X có thể lực/hồi chiêu; đọc tay cầm với dead zone và nút theo cạnh. Âm lượng, nhạc nền, rung camera, bloom, tốc độ ngày và chất lượng thấp được lưu. Lạnh tiêu thể lực trước máu, nóng tác động nhu cầu. |
| Công cụ và sửa bổ sung | Trang `/mapdev.html` đọc sinh thế giới thật và BFS thô; đường A* tránh nước sâu, cache LRU; đo khung hình thực; nút tải báo cáo lỗi/seed. Công thức thay thế dùng cánh dơi, độc cộng dồn có giới hạn, sự kiện hit dùng đúng loài, trạm đang hoạt động có hiệu ứng. |

## Hình ảnh mới

Dùng **image_gen tích hợp**, bốn lần tạo ảnh riêng. Bản gốc và toàn bộ prompt đã lưu trong dự án:

- `assets/openworld/v35/animal_cave_beetle-source.png`
- `assets/openworld/v35/animal_cave_spitter-source.png`
- `assets/openworld/v35/animal_giant_eel-source.png`
- `assets/openworld/v35/raw_eel_meat-source.png`
- Prompt/nguồn/đường dẫn sử dụng: `assets/openworld/v35/prompts.json`.
- Sprite atlas, icon và normal map chạy trong game: `public/openworld-art/v35/`.
- Ảnh đối chiếu ba sinh vật: `assets/openworld/v35/contact.png`.

Catalog có 338 mục; 343 ảnh tính cả 5 ảnh phụ. Ba sinh vật mới có 24 khung hình riêng mỗi loài. Các hình gốc được giữ trong workspace, không phụ thuộc thư mục ảnh sinh bên ngoài để game chạy.

## Kiểm tra và giới hạn còn lại

Log và số liệu gốc: `docs/reference-upgrade-plan/`.

- `tests-all.txt`: **198/198 đạt**, toàn bộ kiểm thử openworld và catalog; bao gồm bản lưu cũ, nhặt/vứt không nhân đồ, hang, nền công trình, cửa hang và độ khó vùng xa.
- `build.txt`: tạo catalog, TypeScript openworld và Vite build.
- `check.txt`: kiểm tra nguồn tài nguyên, chuỗi chế tạo đến cuốc sắt và các đường đi kiểm tra sẵn có. Những đường đi kiểm tra cũ không chứng minh liên thông toàn bộ thế giới v2.
- `art.txt`: 343/343 ảnh hợp lệ, không thiếu ảnh hay nền cần dọn.
- `world-check.json`: năm seed có 24–26 thị trấn dùng được trong bán kính 2.000, không nước trong vùng khởi đầu; nước khoảng 15,46–16,48%. Trong 300 hang mẫu có 32 hang chứa quặng hiếm (10,67%). Probe `hotDryPercent` dùng ngưỡng riêng temp > 0,80 và wet < 0,40; không phải phép kiểm ngưỡng temp > 0,70 và wet < 0,38 trong kế hoạch.
- Trình duyệt đã kiểm tra rừng mới, HUD, menu thường không hiện Mode Test, hướng dẫn chế tạo và bản đồ; không có lỗi console trong các luồng đó. Bản lưu thật cũ được mở tại menu để kiểm tra nút nâng cấp, không bấm chuyển hay chơi trên dữ liệu thật.

**Chưa đạt toàn bộ tiêu chí nghiệm thu của file:**

1. Đường giữa làng: probe hiện nối được **6/12 cặp (50%)**, dưới yêu cầu 90%. Thời gian tính trung bình của lần đo cuối khoảng **436 ms/cặp**, chưa đạt 5 ms. Không dựng đường đi xuyên nước sâu để nâng tỷ lệ một cách giả tạo.
2. Hiệu năng trình duyệt: lần đo 600 khung trong trình duyệt tích hợp cho trung vị khoảng **30 FPS**, p95 khoảng **33,7 ms**, khung chậm nhất **166,7 ms**. Chưa đạt mục tiêu 60 FPS/không khung vượt 33 ms; môi trường đo này không đại diện cho mọi máy.
3. Bản đồ mới đo khoảng **4 ms khi mở với 69 ô đã khám phá**. Lưu/khôi phục 100.000 ô đã có kiểm thử tự động, nhưng chưa xác nhận mở bản đồ 100.000 ô dưới 16 ms trên trình duyệt.
4. Chưa nghiệm thu bằng tay cầm thật, chưa xác minh đầy đủ hồi sinh chuột/Enter trên máy thật; luồng trạng thái đã có kiểm thử. Chưa có phép đo chứng minh BFS v2 đạt 95% tới mọi loại POI hoặc từng biome đạt mọi ngưỡng ±3%/ba loài đặc trưng.

Vì những tiêu chí trên còn mở, bản này được ghi nhận là bản nâng cấp đã chạy và kiểm tra các chức năng nêu trên, **không tuyên bố đã hoàn tất 100% kế hoạch hoặc giống từng pixel của video**.
