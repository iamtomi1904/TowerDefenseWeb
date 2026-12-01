# Rừng Khởi Nguyên — nâng cấp v36

> Bản cập nhật mới theo file Word ngày 29/11 lúc 4:29: [v37 — nhân vật, trang bị và cảnh vật](hoan-thien-v37.md). Các số đo v36 bên dưới là lịch sử, không phải kết quả nghiệm thu v37.

Ngày 29/11/2026. Tiếp tục kế hoạch trong `C:/Users/Admin/Downloads/Ke-hoach-nang-cap-Rung-Khoi-Nguyen.docx`; không sửa tài liệu gốc. Báo cáo này cập nhật các phần còn thiếu và số đo trong [báo cáo v35](nang-cap-theo-ke-hoach-v35.md).

## Mở game

- [Chơi phiêu lưu](http://localhost:3011/adventure.html) — Ctrl+F5 để tải bản mới.
- [Bách khoa sinh tồn](http://localhost:3011/adventure-encyclopedia.html), [trang thiết kế](http://localhost:3011/openworld.html), [kiểm tra bản đồ](http://localhost:3011/mapdev.html).
- Bản lưu địa hình v1 vẫn mở được. Để dùng địa hình mới, chọn **Nâng cấp địa hình · giữ đồ và công trình** trong menu. Hệ thống tạo bản sao trước khi chuyển, giữ túi/trang bị/công trình và đưa người chơi về trại. Không tự chuyển hoặc ghi đè hành trình trong quá trình kiểm tra.
- Nút vào game chờ chín vùng gần nhân vật dựng xong; bản lưu trong nhà/hang không bị chờ vùng ngoài trời vô hạn. Chế độ thử chỉ xuất hiện khi bật `?debug=1`.

## Những phần hoàn thiện thêm

| Phần | Thay đổi trong v36 |
| --- | --- |
| Đường giữa thị trấn | A* trên lưới 4 đơn vị, kiểm tra cạnh mỗi 2 đơn vị, tránh nước sâu và vách, không cắt chéo góc hẹp. Cache địa hình/cạnh và hàng đợi ưu tiên mới; mở rộng các cặp thị trấn hợp lệ. Mép đường rộng cũng được lọc nước sâu. |
| Liên thông thế giới | Công cụ kiểm tra dùng lưới 4 đơn vị với bước dò 2 đơn vị; đánh dấu POI không tới được. Chạy trong worker để không khóa giao diện mapdev. |
| Thiên nhiên theo vùng | Sáu biome có ba TNTN đặc trưng mỗi vùng, tổng 18 loại. Luật biome kết hợp điều kiện đất, độ cao, ẩm và bờ nước. Mỏ muối ngoài trời chỉ xuất hiện ở vùng khô phù hợp; muối trong hang dùng luật hang riêng. |
| Bách khoa | Đồng bộ mô tả nơi tìm, sinh cảnh và luật sinh tài nguyên với catalog/runtime. Sửa ghi chú than/nấm sáng cũ nói chưa có hang. Giữ 338 mục và hình riêng đã có. |
| Bản đồ lớn | Mỗi vùng khám phá có bitmap và số phiên bản riêng. Worker tô màu biome/độ cao/độ dốc; giao diện ghép ảnh cache thay vì tính lại mọi ô. Chuẩn bị các vùng nhìn thấy trước khi mở. Ghim, kéo bản đồ và marker tiếp tục dùng dữ liệu thật. |
| Dựng cảnh | Worker tái sử dụng bộ sinh thế giới và tính trước cỏ, bờ nước, lá nổi, cây thủy sinh. Mesh cùng loài dùng chung batch giữa các chunk. Dựng cảnh chia thành bước với ngân sách 2 ms mỗi khung; hủy công việc khi vùng bị bỏ, tránh cảnh mọc lại muộn. |
| Cache | LRU dùng danh sách liên kết để cập nhật/loại bỏ O(1), tránh thời gian quét Map tăng khi khám phá lâu. Collider cache làm mới theo thay đổi cảnh. |
| Ánh sáng | Giữ vật liệu Standard, sprite và normal map hiện tại. Bóng cập nhật theo thay đổi hướng sáng/camera/nhân vật, giảm việc lặp trên mọi instance. Không hạ chất lượng hình mặc định. |
| Trạm chế tạo | Nội thất đang có công việc hợp lệ phát sáng và chuyển động nhẹ theo loại trạm; hết việc trả lại màu/kích thước gốc. Giữ hình và normal map riêng của món nội thất. |
| Menu và tải | Nút vào game phản ánh trạng thái tải thật. Khi tạm dừng và đã nạp xong cảnh, giảm nhịp vẽ xuống 10 FPS; khi tab bị ẩn thì ngừng vẽ. Thời gian sinh tồn vẫn tạm dừng trong túi/bản đồ/menu. |
| Bản build | URL CSS/JS/catalog mang hash nội dung; sinh dữ liệu bằng ghi file tạm rồi đổi tên và bỏ qua file không đổi. Tránh cache trình duyệt cũ và file runtime bị ghi dở. |

## Đối chiếu kế hoạch

- P0: giữ các sửa v35 về trại an toàn, hồi máu/hồi sinh, nhặt đồ, lọc chế tạo, hướng dẫn, thị trấn và hang đầu tiên; v36 bổ sung xác minh hồi sinh bằng chuột/Enter, bản đồ 100.000 ô và menu thường không có Mode Test.
- P1: hoàn thiện luật tài nguyên đặc trưng, đo phân bố biome trên năm seed, đo liên thông POI, tối ưu worker/cache/batch và dựng cảnh. Các vòng khó, site chung, trụ dịch chuyển, làng frontier, hang ba cấp, thời tiết và cài đặt từ v35 tiếp tục được kiểm thử.
- P2: đường liên thị trấn, mapdev kiểm liên thông và biểu hiện trạm đang chạy được hoàn thiện thêm. Dốc tự nhiên, lướt né, đọc tay cầm, công thức cánh dơi, giới hạn độc và báo cáo lỗi đã có từ v35.

Đây là trạng thái triển khai chức năng, không có nghĩa mọi ngưỡng hiệu năng và mọi kiểm tra thủ công trong Word đều đã đạt. Các giới hạn được ghi ở cuối.

## Kết quả kiểm tra

`npm run openworld:build` đạt TypeScript và build. `node --test tests/*.test.mjs`: **209/209 đạt**, không bỏ qua. Log: [build](validation-v36/build.txt), [kiểm thử](validation-v36/tests-all.txt), [kiểm tra thế giới/công thức](validation-v36/check.txt).

| Seed | Đường nối được / cặp hợp lệ | A* sau khi có cache cạnh, ms/cặp | Chuẩn bị lạnh + tìm đường, ms/cặp | POI tới được |
| --- | --- | --- | --- | --- |
| 20261125 | 12/12 | 1,118 | 35,54 | 286/286 |
| 42 | 10/10 | 0,821 | 25,61 | 275/275 |
| 7 | 5/5 | 0,864 | 40,97 | 312/312 |
| 1337 | 8/8 | 0,872 | 48,42 | 289/290 |
| 2026 | 11/11 | 0,846 | 38,48 | 286/286 |

Tổng **46/46 đường**, không có điểm đường được probe lấy mẫu nằm trên nước sâu. Phép đo A* ấm là một lần tìm mới trên cache địa hình/cạnh, không lấy kết quả đường đã lưu. Chuẩn bị lạnh diễn ra trong worker nhưng vẫn có chi phí thực, chưa đạt 5 ms.

BFS đạt **99,66–100% POI** ở mỗi seed trong bán kính kiểm tra 1.500. Đây là kiểm tra địa hình, bỏ qua cây/đá có thể khai thác; không thay thế việc điều khiển nhân vật qua mọi tuyến. [Đường](validation-v36/roads.json), [liên thông](validation-v36/reachability.json); chạy lại bằng `node scripts/check-road-network.mjs` và `node scripts/check-world-connectivity.mjs`.

Phân bố sáu biome nằm trong ±3 điểm phần trăm so với mục tiêu 35/20/15/15/5/10 ở năm seed. Mỗi biome có ba TNTN đặc trưng với sinh cảnh hợp lệ. Vùng nóng khô thực sự (`temp > 0,70`, `wet < 0,38`) chiếm **10,03–12,04%** mẫu. Kiểm tra sinh cảnh không đồng nghĩa mọi điểm hợp lệ đều mọc tài nguyên: mật độ và khoảng cách vẫn do bộ rải quyết định. [Probe](validation-v36/ecology-probe.txt).

**600 hang** (200 mỗi cấp nhỏ/vừa/lớn) có sàn liên thông duy nhất và tỷ lệ sàn ≥15%. Kiểm thử mới còn bao gồm hủy vùng dựng dở, batch tăng dung lượng, chỗ trống sau khai thác, màu/shadow source, structured clone dữ liệu worker, tọa độ âm của bitmap và phục hồi ngoại hình trạm.

## Chơi thử trên trình duyệt máy này

Dùng chế độ xem riêng `?preview=1` để không ghi hành trình. Quan sát và thao tác bằng giao diện thật:

- Hồi sinh bằng chuột và Enter đều trả máu về 100, đóng màn hình chết; nguyên nhân chết hiện đúng và không có nút Mode Test trên màn hình chết.
- Bản đồ thử có 100.000 ô: sau bước chuẩn bị vùng nhìn thấy, lần mở đầu đo **7,10 ms**, vẽ ban đầu **2,00 ms**, vẽ lại quan sát được **1,30 ms**. Trước tối ưu đã đo tới 129,70 ms; các số đo được tách để không nhầm thời gian vẽ lại với lần mở đầu. Đây là mẫu đo, không bảo đảm mọi lần mở đều dưới 16 ms.
- Bản đồ màu biome/cao độ, nút phóng/thu và chú giải hiển thị đúng. Không có warning/error console trong các phiên kiểm tra cuối.
- Bản chơi thường tải hành trình cũ: ngày 1 lúc 13:42, 21 gỗ, rìu sắt bền 160, nhà cách 115 bước, địa hình v1. Có nút nâng cấp; không bấm chuyển địa hình và không tiếp tục chơi trên dữ liệu thật. Không hiện Mode Test.

Đo chuyển động trên chất lượng **Đầy đủ**, viewport IAB khoảng 527×625, 600 mẫu rAF:

| Phiên | FPS trung bình theo tổng thời gian | FPS trung vị | p95 khung hình | Khung lớn nhất |
| --- | --- | --- | --- | --- |
| Đi gần trại | 55 | 60 | 33,3 ms | 82,8 ms |
| Chạy/nhảy qua các vùng mới, tới khoảng (-128, 132) | 46 | 60 | 49,9 ms | 366,5 ms |

Các phép đo này dùng bản Standard + batch + dựng cảnh theo bước; trước thay đổi cuối về nhịp vẽ khi menu tạm dừng và glow trạm. Không gọi đây là 60 FPS ổn định. [Ghi nhận trình duyệt](validation-v36/browser.json).

## Giới hạn còn lại

1. **Chưa đạt tiêu chí không có khung nào trên 33 ms khi băng qua sáu chunk.** Vẫn có đỉnh tải cảnh/shader; cần tối ưu thêm và nghiệm thu ở độ phân giải chơi thật. Chưa có bằng chứng đạt ngưỡng này trên mọi máy.
2. **Chi phí tìm đường lạnh còn 25–48 ms/cặp**, dù tìm mới trên cache cạnh chỉ khoảng 0,8–1,1 ms. Không đánh đồng hai trường hợp để tuyên bố đạt toàn bộ T14.
3. Tay cầm đã có logic và kiểm thử đầu vào, **chưa thử bằng thiết bị vật lý**. Chưa nghiệm thu mọi tình huống thủ công dài hạn về âm thanh, thời tiết, đêm, mỗi công trình và mỗi loài.
4. Lệnh rộng `node --test` còn chạy cả chế độ thủ thành ở thư mục `test/`: **584/658 đạt, 74 lỗi** về kỹ năng/animation/mock ở phần đó. Các lỗi đều được báo ở `test/`, ngoài phần Rừng Khởi Nguyên đang sửa; chưa xác minh bằng baseline nên không kết luận nguyên nhân. Giữ [log toàn dự án](validation-v36/repository-tests.txt), không sửa phần thủ thành trong đợt này. Bộ `tests/` của rừng/catalog đạt 209/209.

Giữ phong cách pixel và lưới ô vuông hiện có; không tuyên bố sao chép video chính xác 1:1 hoặc mọi tiêu chí trong tài liệu đã hoàn thành 100%.
