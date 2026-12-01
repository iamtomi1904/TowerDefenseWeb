# Rừng Khởi Nguyên — bản chơi v33

Bản này tiếp tục các hệ thống đã triển khai trong [v32](hoan-thien-v32.md), giữ game, trang thiết kế, trang đối chiếu và bách khoa trong cùng website. Không xóa bản lưu hiện có.

## Vào chơi

- `/adventure.html`: hành trình có lưu. I mở túi, kéo vật phẩm vào ô 1–9, R nhặt, G vào/ra nhà hoặc hang, T nói chuyện và quản lý lãnh địa.
- `/openworld-scenes.html?scene=forest`: xem rừng, sông, làng, hang, ba cấp nhà, 17 nội thất, trang phục và 21 động vật chuyển động.
- `/adventure-encyclopedia.html#thiet-ke-rung`: 333 mục có hình riêng; tra môi trường, công cụ, sản lượng, nguyên liệu và công thức.
- `/openworld.html`: giữ trang thiết kế cũ.
- `?preview=1&test=1`: phiên thử riêng, không ghi hành trình hoặc chỉ mục cửa hang của người chơi.

## Các phần hoàn thiện thêm

| Phần | Hành vi trong game |
|---|---|
| Tìm đường | Bấm đất để nhân vật tìm đường quanh vật cản bằng A*. Quét đoạn di chuyển, không cắt chéo qua góc kín; có thể nhảy một tầng tự nhiên, từ chối vách cao. Tìm trong phạm vi 64 bước, giới hạn 4.096 nút; dùng WASD hoặc chọn điểm gần hơn khi chưa tìm được lối. |
| Trồng trọt | Chế tạo và cầm xẻng; V bật làm vườn, bấm đất thịt/mùn/phù sa bằng phẳng, trống và khô để xới. Chọn hạt từ túi hoặc thanh nhanh rồi bấm luống để gieo. Sáu cây: cỏ sợi, lanh, bông, bạc hà, quả mọng và táo. Trừ đúng hạt; xới hao thể lực và độ bền. |
| Nước và cây lớn | Luống mất ẩm, mưa làm ẩm; tưới cần nước sạch hoặc nước đã chứa trong bình thủy tinh. Khí hậu lạnh/nóng và đất khô làm cây lớn chậm. Ngủ xử lý thời gian cây lớn; không tính thời gian đóng trình duyệt. Tối đa 256 luống. |
| Thu hoạch | Cây chín có sắc vàng nhẹ. Bấm luống hoặc R khi gần cây chín để thu hoạch; nguyên liệu rơi rồi nhặt vào túi. Không cộng thẳng tài nguyên và không thu cùng một vụ hai lần. Tiến độ, độ ẩm và số vụ lưu cùng hành trình. |
| Săn cá | Cầm lao gỗ hoặc lao đá, đến gần cá/cua/tôm rồi đánh. Có thời gian ra đòn, tốn thể lực và độ bền; đổi vũ khí trước khi chạm sẽ hủy đòn. Vật liệu từ đòn lao nổi gần mặt nước để có thể nhặt khi bơi. Đây là săn bằng lao; chưa có cơ chế thả cần câu. |
| Hang | Dơi ở xa cửa nghe bước chạy, tiếng khai thác và giao chiến. Đi chậm ít gây chú ý; đuốc đẩy dơi gần ra xa. Dơi báo đòn trước khi gây sát thương, có thể né hoặc đánh trả. Vật liệu rơi trong đúng hang; máu và dơi đã hạ lưu riêng theo cửa hang. Mạch tinh hốc chỉ ở vùng sâu, cần cuốc sắt. |
| NPC | Có lịch đi làm, nghỉ trưa, về nhà và nghỉ đêm. Người đã tuyển xuất hiện gần nhà thuộc lãnh địa; nghề quyết định điểm làm việc, vệ binh tuần tra. Sản lượng vẫn tính theo ngày từ hệ thống kho/lương thực, không phải mô phỏng chặt từng cây/quặng. |
| Nhặt đồ | R vẫn là thao tác chủ động. Khi nhặt thành công, icon bay ngắn về nhân vật và có âm thanh nếu đã bật; vật phẩm không bị hút chỉ vì đi ngang. |
| Lưu nhiều tab | Phát hiện tab đã dùng bản lưu cũ, dừng phiên đó và giữ snapshot phục hồi riêng thay vì tiếp tục ghi đè tiến trình mới. Có nút tải lại hành trình mới nhất. Không xóa snapshot thua xung đột. Bộ nhớ bị chặn/lỗi có thông báo riêng. |

## Danh mục và hình ảnh

333 mục: **50 TNTN**, 3 địa hình nước, **103 nguyên liệu thô**, 51 gia công, 5 tiêu hao, **23 vũ khí/công cụ**, 16 đồ mặc, **3 nhà**, **17 nội thất**, **21 động vật**, 41 nguyên liệu động vật. Mạch nước, vũng sau mưa và suối thuộc địa hình, không quay lại danh sách TNTN khai thác.

v13 thêm tám ảnh gốc riêng: mảnh băng, quả tuyết, tinh hốc thô, cánh dơi, mỏ băng, bụi quả tuyết, mạch tinh hốc và dơi hang. Dơi có 24 khung, nâng tổng hoạt ảnh động vật lên **504 khung**. Giữ nét pixel vuông, bảng màu gọn, nền trong suốt và điểm đặt chân/khung nhất quán. Normal của tài nguyên có độ nổi nhẹ, cùng alpha và không thay ảnh màu.

Nguồn và prompt gốc: `assets/openworld/v13/sources.json`; bản gốc PNG nằm cùng thư mục. `scripts/prepare-v13-art.mjs` đăng ký icon, sprite thế giới, atlas và normal; `scripts/extend-v33-catalog.mjs` bổ sung dữ liệu. Các bộ v7–v12 vẫn giữ riêng từng hình, không dùng một ảnh thay cho nhiều vật phẩm.

## Kiểm chứng

- `npm run openworld:build`: catalog, TypeScript openworld và Vite qua.
- `node --test --test-reporter=spec tests/openworld-*.test.mjs tests/forest-catalog.test.mjs`: **156/156 qua**, gồm tìm đường/vách, canh tác, tưới, thu hoạch rơi, săn cá/nhặt khi bơi, dơi nghe tiếng, lịch NPC và xung đột bản lưu.
- `node scripts/check-forest-art.mjs`: **338/338 bitmap hợp lệ**, không thiếu, không trùng ảnh. Con số gồm 333 mục và 5 hình phụ, không tính các khung atlas.
- `npm run openworld:check`: năm seed đều có đường từ trại tới nước và cửa hang; không có công thức chế tạo bị khóa do thiếu nguồn hoặc trạm.
- Trình duyệt: đi tới nhà dân, G vào nội thất và G trở ra; chọn hạt trong túi, nút dùng bật đúng, đóng túi và chuyển sang gieo; G vào/ra hang; tìm TNTN mới trong bách khoa và xác nhận PNG 320 px tải được; xem 21 động vật chuyển động. Không ghi hành trình trong các phiên thử. Không ghi nhận lỗi console tại các cảnh đã kiểm tra.

Kết quả kiểm tra lưu ở `docs/validation-v33/`. Các kiểm tra trạng thái có kiểm soát xác nhận trọn vụ trồng/thu hoạch và săn cá; chưa tự động chơi xuyên suốt nhiều ngày trên mọi máy. Đây là game một người chơi, dùng hình gốc riêng theo hướng tham chiếu, không phải bản sao từng pixel của video.
