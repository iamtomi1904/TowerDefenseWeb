# TNTN v7 — hướng hình ảnh theo ảnh tham chiếu

Ngày 28/11/2026. Phạm vi: 47 tài nguyên thiên nhiên hiện có. Mỗi loài hoặc mỏ có một tranh riêng; không đổi công thức, sản lượng, điều kiện sinh hay tiến trình lưu.

- 15 cây/thân gỗ, 13 cỏ/bụi/dây leo, 4 nấm, 15 khoáng sản.
- Mảng màu lớn, tán xanh sáng và bóng xanh đậm, thân nâu ấm, đường viền pixel gọn. Ảnh gốc và prompt được lưu trong `assets/openworld/v7/sources.json`.
- Chuẩn bị ảnh theo khung logic 64 × 64, neo đáy, alpha nhị phân. Game dùng 192 × 192, bách khoa dùng 320 × 320, phóng nearest-neighbor. Normal map phẳng giữ hình minh họa ít nổi khối.
- Chế độ phiêu lưu giảm độ chi tiết khi lấy mẫu sprite và số mức màu. Trang thiết kế giữ chế độ chiếu sáng cũ.
- Giữ địa hình ô vuông, làm rõ mép ô và giảm nhiễu bề mặt. Nước xanh ngọc trong hơn; nền đáy đổi sắc theo độ sâu. Không thêm bậc thang ở thiên nhiên.
- Bách khoa và thư viện asset trỏ tới đủ 47 tranh mới. Các ảnh nguyên liệu, công cụ, nhà và động vật thuộc bộ trước vẫn được giữ riêng.

Chạy lại chuẩn bị ảnh: `node scripts/build-simple-forest-art.mjs`. Bảng tổng hợp đã kiểm tra trực quan: `assets/openworld/v7/qa/nature.png`.

Xác minh: TypeScript đạt; build openworld đạt; 101 kiểm tra đạt, gồm đối chiếu đủ 47 ID, ảnh khác nhau, kích thước, alpha và neo chân/normal map. Đã mở bản chơi và chi tiết cây sồi trong bách khoa, không ghi nhận lỗi console. Bản chơi vẫn đọc được hành trình và vật phẩm cũ.

Ảnh/video tham chiếu là định hướng hình ảnh. Lần cập nhật này chưa triển khai bơi, AI động vật, hang tự sinh hoặc làng/thành.
