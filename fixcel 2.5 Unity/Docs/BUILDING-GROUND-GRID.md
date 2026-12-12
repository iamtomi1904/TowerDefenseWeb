# Lưới nền nhà và ô đất

Lưới F8 dùng cùng mốc ô địa hình (tileSize), trong hệ trục mặt đất của nhà. Trước đây mỗi nhà chia lại lưới từ -width/2 và -depth/2 nên các nhà kích thước lẻ có nhịp ô khác với sân và đường. Các đường chia nay được lấy từ gốc lưới thế giới, chuyển qua ma trận của nhà; đường biên vàng vẫn thể hiện đúng mặt bằng gốc, kể cả kích thước không nguyên ô.

Lưới được dựng thành một mesh sát mặt đất, có kiểm tra độ sâu, thay cho nét GUI đè lên mặt tiền và mái nhà. Mesh được dùng lại khi camera chưa sang ô khác và số nhà không đổi. F8 bật/tắt; lam là ô địa hình, vàng là mặt bằng nhà.

Không xoay bản đồ, đổi va chạm, thay kích thước hay ép ảnh. Những ảnh công trình cũ có góc chân nền vẽ chưa chuẩn vẫn cần sửa riêng; chỉnh lưới không chứng nhận tất cả tranh nhà đã khớp.

Kiểm tra: BuildingGridPhaseCheck.Run kiểm tra pha các đường chia của 102 định nghĩa nhà trên ba seed, kiểm tra cắt lưới qua mặt bằng, tạo cảnh native và chụp lưới thực tế. Kết quả ở building-grid-phase-result.json, ảnh ở Previews/unity-ground-aligned-grid.png, log ở ../unity-ground-grid.log.
