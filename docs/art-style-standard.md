# Chuẩn pixel art đã chốt

Người dùng chốt ngày 02/12/2026: “ok chốt pixcel này với mọi ảnh”.

Ảnh chuẩn: [Tiệm thuốc đã duyệt](art-map-upgrade/style-reference.png). Đây là bản chỉnh hạt pixel nhỏ còn một phần ba của bản pixel thô trước đó. Mọi ảnh mới/vẽ lại cần đối chiếu mẫu này.

## Hình ảnh

- Pixel vừa và nhỏ, rõ ô vuông và đường viền bậc thang; tương đương tiệm thuốc trên lưới gốc 192×192, thay cho 64×64 trước đó, khi giữ nguyên kích thước căn nhà.
- Giữ chi tiết đủ đọc: mái ngói, khung gỗ, lá, bình và vật dụng. Không dùng khối pixel quá lớn; không chuyển sang minh họa vector hoặc tranh tô mịn.
- Bảng màu gọn, khoảng 3 sắc độ cứng cho mỗi chất liệu; ánh sáng trên trái. Không gradient mượt, antialias hay blur làm nhòe viền.
- Phối cảnh, tỷ lệ và độ hạt phải đồng bộ với mẫu. Chọn lưới theo kích thước/chức năng vật thể, không ép mọi ảnh vuông 192×192. Nhân vật/spritesheet cần giữ pivot, số khung và tỷ lệ người trong game.
- Sprite trong cảnh có nền trong suốt, lề an toàn, chân đăng ký chính xác. Icon, world, normal và glow phải cùng hình; glow chỉ ở vùng thực sự phát sáng.

## Quy trình ảnh

1. Dùng ảnh chuẩn làm tham chiếu phong cách cho image_gen; khi chỉnh ảnh, đưa thêm ảnh đích để giữ hình dáng và nhận diện vật thể.
2. Kiểm ở kích thước trong game và phóng nearest-neighbour. Tăng số pixel thật/chi tiết khi cần hạt nhỏ hơn; không chỉ phóng lại những khối cũ.
3. Giữ nguồn đã duyệt trong workspace và lưu prompt. Bake bằng nearest-neighbour; không có bước ép về lưới 64 khiến tiệm thuốc trở lại hạt thô.
4. Áp dụng cho cảnh vật, địa danh, công trình, động/thực vật, nhân vật, vật phẩm và giao diện vẽ mới/vẽ lại. Chỉ ghi một ảnh đã đồng bộ sau khi kiểm ảnh cuối; chuẩn chung không có nghĩa mọi ảnh cũ đã tự động được vẽ lại.

Nguồn/prompt/bản world hiện hành: [manifest](art-map-upgrade/manifest.json). Các bản trước bị thay thế để trong revisions, không dùng làm tham chiếu mới.

## Độ hạt trong cảnh chơi

- Cập nhật theo yêu cầu giảm hạt pixel thêm 2 lần: render buffer có gấp đôi số pixel mỗi chiều so với mức 540p cũ khi đang phóng pixel; tối thiểu một pixel render cho một CSS pixel ở màn hình nhỏ.
- Cảnh chơi, trang test và hiệu ứng dùng chung `logicalPixels`. Sprite lấy đúng lưới ảnh nguồn, không ép cây/hoa 192px về 64px trong shader. Vẫn dùng nearest-neighbour và không bật làm mịn ảnh.
- Thay đổi render không bổ sung chi tiết vốn thiếu trong nguồn cũ. Những ảnh đó vẫn phải được vẽ lại theo bảng rà soát. Đợt rà soát rêu giữ nguyên nhân vật; yêu cầu nhân vật mới được thực hiện trong [bộ Lam Nhi/Phong Du v3](heroes/v3/README.md).
