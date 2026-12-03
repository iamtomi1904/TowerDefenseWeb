# Rà soát ảnh Rừng Khởi Nguyên theo chuẩn pixel mới

Đã xem 1592/1592 hình màu khác nhau trên 45 bảng đối chiếu, gồm mọi phiên bản trong public/openworld-art. Chuẩn so: [tiệm thuốc đã chốt](../art-map-upgrade/style-reference.png).

Kiểm kê 2860 PNG/SVG: 1682 file màu, 1178 normal/glow. 78 file màu PC/NPC/portrait được loại khỏi quyết định phong cách theo yêu cầu tạm không chỉnh nhân vật. File trùng byte được xem chung một hình; mọi đường dẫn vẫn nằm trong inventory.json.

Kết quả hình: 444 giữ, 1148 cần vẽ lại, 0 chưa duyệt. Đây là kết quả rà soát, không có nghĩa đã vẽ lại toàn bộ.

## Đường dẫn hiện hành và bản cũ

Có 333 ID được các loader/registry/catalog hiện hành chọn cần vẽ lại. Thêm 53 ID chỉ có bằng chứng từ bảng ảnh; cần xác minh nơi sử dụng trước khi thay. Phần này không suy đoán ảnh không được chọn là ảnh bỏ đi.

| Nhóm hiện hành cần vẽ lại | ID |
| --- | ---: |
| Nguyên liệu thô | 103 |
| TNTN | 51 |
| Đã gia công | 50 |
| Nguyên liệu động vật | 41 |
| Động vật | 20 |
| Vũ khí & công cụ | 20 |
| Đồ mặc | 16 |
| Nội thất & trạm | 15 |
| Quái chương 1 | 6 |
| Địa danh chương 1 | 4 |
| Nhà ở | 3 |
| Địa hình nước | 3 |
| Khác / không nhóm | 1 |

[Bảng từng ID và đường dẫn](current-art.csv) · [Danh sách xem ảnh/lọc kết quả](index.html) · [Kiểm kê, route và SHA-256](inventory.json) · [Quyết định từng hình](reviews.json).

## Ưu tiên triển khai sau rà soát

1. TNTN và cảnh vật đang trong rừng: cây, đá/quặng, cỏ, nấm; giữ silhouette dễ đọc, không biến nhiều chất liệu thành cùng một đống đá. Vẽ nguồn mới thay vì phóng những khối 64px cũ.
2. Nhà ở/nội thất/props Bến Lau: bản v6 thường là minh họa mịn, v8/v9/v39 có nhiều bản giản lược. Đồng bộ với tiệm thuốc, mái/gỗ/đá và đúng góc nhìn.
3. Nguyên liệu thô, nguyên liệu động vật và gia công: v12 thường quá thô; nhiều icon và vật phẩm rơi cần cùng một nguồn. Rêu nguyên liệu cũ cũng cần đồng bộ với thảm rêu mới.
4. Động vật/quái: nguồn v6 và atlas v11 chênh độ hạt; cần thiết kế chung icon/world/atlas. Đợt này chỉ ghi nhận; chưa thay nhân vật hoặc atlas.
5. FX và placeholder v39 được đánh dấu riêng trong reviews.json; cần xem pha trộn trong cảnh khi triển khai, không đánh đồng ảnh FX nhỏ với sprite vật thể đặc.

## Normal và glow

Đã đối chiếu 1178 file: 867 normal trùng alpha, 278 glow nằm trong ảnh màu, 33 normal có alpha khác ảnh màu. Không thấy lệch kích thước hay glow vượt silhouette.

Alpha normal khác không tự chứng minh lỗi hiển thị: shader lấy silhouette từ albedo. Đây là danh sách cần chuẩn hóa khi thay ảnh; giữ nguyên các file nhân vật được bảo vệ.

- public/openworld-art/v2/hooded-normal.png: 117793 pixel alpha khác.
- public/openworld-art/v2/hooded-run-normal.png: 40762 pixel alpha khác.
- public/openworld-art/v2/human-normal.png: 121929 pixel alpha khác.
- public/openworld-art/v2/human-run-normal.png: 42465 pixel alpha khác.
- public/openworld-art/v2/pine-normal.png: 2947 pixel alpha khác.
- public/openworld-art/v3/boulder-normal.png: 2079 pixel alpha khác.
- public/openworld-art/v3/mushroom-normal.png: 1654 pixel alpha khác.
- public/openworld-art/v3/pillar-normal.png: 2799 pixel alpha khác.
- public/openworld-art/v3/slime-normal.png: 2267 pixel alpha khác.
- public/openworld-art/v3/stump-normal.png: 2131 pixel alpha khác.
- public/openworld-art/v4/armor-normal.png: 12034 pixel alpha khác.
- public/openworld-art/v4/axe-normal.png: 3810 pixel alpha khác.
- public/openworld-art/v4/branch-normal.png: 2883 pixel alpha khác.
- public/openworld-art/v4/clay-normal.png: 2611 pixel alpha khác.
- public/openworld-art/v4/fiber-normal.png: 2789 pixel alpha khác.
- public/openworld-art/v4/hooded-normal.png: 117624 pixel alpha khác.
- public/openworld-art/v4/human-normal.png: 121116 pixel alpha khác.
- public/openworld-art/v4/ore-normal.png: 2419 pixel alpha khác.
- public/openworld-art/v4/pebble-normal.png: 3318 pixel alpha khác.
- public/openworld-art/v4/sword-normal.png: 3882 pixel alpha khác.
- public/openworld-art/v4/wood_axe-normal.png: 3737 pixel alpha khác.
- public/openworld-art/v4/wood_sword-normal.png: 3801 pixel alpha khác.
- public/openworld-art/v5/branch-normal.png: 2883 pixel alpha khác.
- public/openworld-art/v5/clay-normal.png: 2611 pixel alpha khác.
- public/openworld-art/v5/fiber-normal.png: 2789 pixel alpha khác.
- public/openworld-art/v5/ore-normal.png: 2419 pixel alpha khác.
- public/openworld-art/v5/pebble-normal.png: 3318 pixel alpha khác.
- public/openworld-art/v5/wood_axe-normal.png: 3737 pixel alpha khác.
- public/openworld-art/v5/wood_sword-normal.png: 3801 pixel alpha khác.
- public/openworld-art/v39/garden-stone-bowl-normal.png: 1461 pixel alpha khác.
- public/openworld-art/v39/hunter-scarred-trunk-normal.png: 9968 pixel alpha khác.
- public/openworld-art/v39/ruined-wall-low-normal.png: 36846 pixel alpha khác.
- public/openworld-art/v39/valley-field-wall-normal.png: 3367 pixel alpha khác.

## Các sửa đổi đã thực hiện trong đợt

- Vẽ lại nature_moss thành thảm rêu thấp bằng imagegen built-in. [Nguồn](sources/nature_moss.png), [prompt và cấu hình bake](redraws.json), [trước/sau](nature-moss-before-after.png). Native 192×96; world 384×192. Cùng nguồn cho icon/normal, giữ alpha và pivot, sửa aspect ratio của prop. Đã nối game, codex/gallery và ưu tiên asset mới trong bảng ảnh.
- Giảm một nửa hạt render so với lưới 540p cũ khi đang phóng pixel, tối thiểu 1 pixel render/CSS pixel. Ví dụ 1920×1080: từ 960×540 lên 1920×1080. Game, preview và FX dùng logicalPixels chung.
- Shader dùng đúng kích thước texture hoặc grid đã khai báo thay cho fallback ép ảnh cây/hoa lớn về 64×64. Vẫn nearest-neighbour, không làm mịn. Không thêm được chi tiết vốn thiếu trong ảnh nguồn.
- TypeScript và build Vite chạy qua; 7 kiểm tra liên quan đến grid, hiệu ứng và lớp sprite chạy qua. 202 file ảnh/atlas/portrait trong danh sách bảo vệ có SHA-256 không đổi sau tích hợp rêu. Chưa xác nhận bằng ảnh GPU hoặc đo FPS sau thay render.

## Phạm vi kết luận

Đã xem thêm 8 SVG UI ngoài thư mục openworld-art: nút âm thanh và sáu ký hiệu nhặt đồ. Giữ bộ UI 16px có nét vuông, hình tượng rõ ở nút nhỏ; 0 ảnh thay đổi/chưa duyệt. [Ảnh đối chiếu](ui-outside-art.png) · [Đường dẫn và SHA-256](additional-ui.json).

Giữ = đạt mức rà soát ảnh tĩnh theo chức năng và kích thước hình tượng, không phải phê duyệt mới của người dùng. Ảnh khung UI, rune và FX không bị ép về cùng kích thước với nhà. Atlas được xem như toàn bộ tấm ảnh để xét phong cách, chưa kiểm từng pha hoạt ảnh. Kích thước vật thể, độ che khuất và độ dày cây cối trong map cần kiểm khi chạy game.

Nhân vật PC/NPC/portrait không được chỉnh. Không xóa ảnh lịch sử và không đổi bản lưu thế giới.

## Bảng đối chiếu đã xem

- [Trang 1](sheets/01.png)
- [Trang 2](sheets/02.png)
- [Trang 3](sheets/03.png)
- [Trang 4](sheets/04.png)
- [Trang 5](sheets/05.png)
- [Trang 6](sheets/06.png)
- [Trang 7](sheets/07.png)
- [Trang 8](sheets/08.png)
- [Trang 9](sheets/09.png)
- [Trang 10](sheets/10.png)
- [Trang 11](sheets/11.png)
- [Trang 12](sheets/12.png)
- [Trang 13](sheets/13.png)
- [Trang 14](sheets/14.png)
- [Trang 15](sheets/15.png)
- [Trang 16](sheets/16.png)
- [Trang 17](sheets/17.png)
- [Trang 18](sheets/18.png)
- [Trang 19](sheets/19.png)
- [Trang 20](sheets/20.png)
- [Trang 21](sheets/21.png)
- [Trang 22](sheets/22.png)
- [Trang 23](sheets/23.png)
- [Trang 24](sheets/24.png)
- [Trang 25](sheets/25.png)
- [Trang 26](sheets/26.png)
- [Trang 27](sheets/27.png)
- [Trang 28](sheets/28.png)
- [Trang 29](sheets/29.png)
- [Trang 30](sheets/30.png)
- [Trang 31](sheets/31.png)
- [Trang 32](sheets/32.png)
- [Trang 33](sheets/33.png)
- [Trang 34](sheets/34.png)
- [Trang 35](sheets/35.png)
- [Trang 36](sheets/36.png)
- [Trang 37](sheets/37.png)
- [Trang 38](sheets/38.png)
- [Trang 39](sheets/39.png)
- [Trang 40](sheets/40.png)
- [Trang 41](sheets/41.png)
- [Trang 42](sheets/42.png)
- [Trang 43](sheets/43.png)
- [Trang 44](sheets/44.png)
- [Trang 45](sheets/45.png)
