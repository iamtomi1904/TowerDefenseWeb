# Rừng Khởi Nguyên — bản v32

Giữ chế độ chơi và trang thiết kế riêng trong web hiện tại. Bản v32 nối tiếp nền tảng v31, dùng ảnh và tài liệu phân tích người dùng cung cấp làm định hướng. Đây là phần triển khai cho game hiện có; các thuật toán và hình vẽ được tạo cho dự án.

## Chơi và xem

- `/adventure.html`: hành trình có lưu tiến trình.
- `/openworld-scenes.html`: rừng, sông, làng, hang, ba cấp nhà, 17 nội thất, 20 động vật và xem trang phục chuyển động. Không ghi hành trình.
- `/adventure-encyclopedia.html`: phân loại, môi trường, cách tìm, sản lượng và công thức.
- `/openworld-art/`: thư viện hình đang dùng.
- `/openworld-responsive.html`: xem giao diện trong khung điện thoại, máy tính bảng và máy tính. Khung này dùng `?preview=1`, tách khỏi bản lưu của người chơi.

## Các hệ thống đã nối vào bản chơi

| Nhóm | Hành vi |
|---|---|
| Thế giới | Ô vuông, camera dimetric, độ cao theo tầng, khí hậu theo vùng; phân bố tài nguyên theo nền đất, độ ẩm, nhiệt độ, độ cao và khoảng cách. Sông/hồ có đáy theo tầng; người chơi bơi và lên bờ phù hợp độ cao. |
| Hang | Cửa hang theo sector; mỗi cửa có seed, bố cục noise, tầng đáy, quặng theo độ sâu, đồ đã khai thác và điểm trở về riêng. Than, muối, nấm sáng và quặng sâu có thể khai thác. |
| Khai thác | Năm đòn tay không cho cây/đá thông thường; công cụ đúng loại giảm đòn. Quặng cứng cần đúng cấp cuốc. Vật liệu rơi xuống đất, R để nhặt; vứt đồ giữ nguyên số lượng, độ bền và không gian. |
| Hành trang | Túi 32 ô, giới hạn xếp chồng; bốn ô giáp; kéo vật phẩm vào thanh 1–9. Túi đầy thì chỉ nhặt phần còn chứa được; rương giữ phần chưa lấy hết. |
| Trang bị | Vũ khí chỉ hiện khi hành động; giáp đầu/thân/chân/giày theo hướng và khung di chuyển. Đồ hư không cộng chỉ số, sửa tại trạm bằng vật liệu của công thức. Giữ cả hai nhân vật có sẵn. |
| Chế tạo | Catalog là nguồn công thức. Trạm là công trình thật đã đặt; hàng đợi riêng cho từng trạm, trừ vật liệu một lần, tiếp tục sau tải lại. Bếp/lò chỉ tiêu hao nhiên liệu khi đang sản xuất. Ngủ xử lý hàng đợi theo thời gian và nhiên liệu thực tế. |
| Thủy tinh và thép | Tự xây lò thủy tinh và bàn tạo hình rồi chế bình. Bình chứa ba phần nước đã đun; không có bình miễn phí khi bắt đầu. Thép được luyện từ sắt, than và vôi; có rìu, cuốc và kiếm thép. |
| Sinh tồn | No, khát, thể lực trên máu; thân nhiệt, thời tiết theo khí hậu, ngày/đêm. Băng vải hồi phục, thuốc giải chữa nhiễm độc nước sống, súp/thịt nướng để ăn, đuốc sáng năm phút. |
| Nhà ở | Ba cấp nhà có nội thất 18×14, 26×20, 34×26. Có thể dựng nhiều nhà. Mỗi nhà có ID, bản đồ nội thất, rương và đồ rơi riêng; túi và kiến thức bản vẽ thuộc nhân vật. Nhà dân có thể vào thăm; mua nhà mới được xây và dùng rương. |
| Làng | Đường nối liền làm khung; các ô còn lại thu gọn miền lựa chọn và truyền ràng buộc vị trí xây. Nhà quay cửa về đường. Làng đầu gần −80,0; các làng xa phụ thuộc seed và điều kiện địa hình khô. |
| NPC/lãnh địa | T để nói chuyện, mua bán, giao đơn hàng, mua nhà, mời định cư. Lập lãnh địa cần nhà và vật liệu; phân năm nghề, kho lương, sản lượng theo ngày, ngân khố và nâng cấp cấp 1–5. Tối đa 40 cư dân, 120 nhà bổ sung; không tính ngoại tuyến. |
| Ánh sáng | Màu trời theo giờ, sao/trăng, hạt môi trường, lửa gần, đuốc, bóng mây trôi và bloom nhẹ có thể tắt. Giữ ảnh gốc sắc nét, AO tiếp giáp và dither che nhân vật. |
| Hiệu năng | Sinh hình học và ứng viên tài nguyên bằng Worker, chuyển buffer; tối đa hai tác vụ chờ và nạp một chunk mỗi khung. Phạm vi chunk theo zoom; giảm bóng và thảm phủ ở xa. Có đường dự phòng đồng bộ nếu Worker không chạy được. |

## Hình ảnh

- v7: 47 tài nguyên thiên nhiên vẽ riêng; v8: vật phẩm cơ bản và ba nhà; v9: 15 nội thất cơ bản.
- v10: 11 hình mới cho vật phẩm dùng trực tiếp, trạm thủy tinh và công cụ thép. Nguồn và prompt: `assets/openworld/v10/sources.json`.
- v11: 20 spritesheet, mỗi loài 24 khung (hai nhóm hành động, ba hướng, bốn khung). 480 khung đã kiểm tra alpha, biên ảnh và điểm đặt chân. Nguồn và prompt: `assets/openworld/v11/sources.json`; thông số đăng ký: `public/openworld-art/v11/manifest.json`.
- v12: 217 icon nguyên liệu, vật liệu động vật, đồ gia công và trang bị được vẽ lại riêng theo pixel đơn giản. Nguồn/prompt và các bảng đối chiếu đã lưu trong `assets/openworld/v12/`; bốn bảng đối chiếu `contact-1.png` đến `contact-4.png` đã được xem kiểm tra. Script đăng ký: `scripts/prepare-v12-icons.mjs`.
- Các ảnh mới dùng công cụ **image_gen tích hợp**, không dùng CLI/API trả phí thay thế. Chỉ đăng ký kích thước, alpha, khung/pivot và normal cho game bằng Sharp; bản gốc được giữ riêng.

## Kiểm chứng

- Build: `npm run openworld:build` (kiểm catalog, TypeScript openworld, Vite).
- Quy tắc: `node --test --test-reporter=spec tests/openworld-*.test.mjs tests/forest-catalog.test.mjs`.
- Chuỗi chế tạo: `node scripts/check-catalog-progression.mjs`, không còn công thức không thể mở do thiếu nguồn/trạm.
- Ảnh: `node scripts/check-forest-art.mjs`.
- Hiệu năng: `node scripts/benchmark-openworld.mjs`; 30 chunk trên năm seed: median 48,9 ms, p95 82,7 ms, max 121,6 ms trong Node cho hàm chạy trong Worker. Đây là thời gian sinh, không phải cam kết FPS.
- Trình duyệt: đã mở cảnh rừng/làng, hoạt ảnh động vật, nội thất và đồ mặc; mở túi/dùng đuốc, giao dịch NPC; khung điện thoại có chiều rộng nội dung 386 px trong iframe ngoài 390 px, không tràn ngang.
- Bản lưu v1/v2/v3 được đọc qua hàm migrate hiện có. Không xóa túi khi chết; không ghi hành trình trong phiên `preview=1`.

Kết quả cuối: **145/145 bài kiểm tra qua**, **330/330 bitmap hợp lệ, không thiếu hoặc trùng ảnh**, TypeScript và build qua; không có công thức bị khóa do thiếu nguồn/trạm. Trình duyệt tải các icon v12 trong túi mà không có ảnh lỗi; đơn hàng NPC trả đúng 40 đồng và 10 uy tín.

Kết quả kiểm tra cuối lưu tại `docs/validation-v32/`. Các trang tài liệu v31 giữ lại để đối chiếu lịch sử triển khai.
