# Đợt đối chiếu ảnh tham chiếu — v28

Ngày 28/11/2026. Đối chiếu các nhóm ảnh người dùng đã cung cấp, gồm cảnh rừng/công trình, nấu ăn và túi đồ, cửa hang, địa hình thử nghiệm, nước và bơi, hươu, sa mạc, bản đồ và sơ đồ sinh thế giới.

| Nhóm ảnh | Hướng hình ảnh và kết quả hiện tại |
| --- | --- |
| Rừng và ô đất | Giữ lưới ô vuông, hình chiếu 2:1; giảm chấm và vân nhỏ ở nền/vách. Nâng sáng cỏ và tán cây, lượng tử hóa màu trong không gian cảm nhận để tránh mất mảng tối. |
| Cây, cỏ, nấm, khoáng sản | 47 tranh v7 riêng được giữ cho bản chơi và bách khoa. Luật sinh, ID khai thác, nguyên liệu và sản lượng giữ nguyên. |
| Bờ sông và nước sâu | Tách màu cát trên bờ khỏi màu đáy nước. Giữ đáy nhiều tầng, tint theo độ sâu và gợn mặt nước. |
| Rong, sậy, cỏ nến, lá súng | Ba loại TNTN vẫn cần khai thác/nhặt. Thêm lá súng trang trí pixel chỉ ở nước nông sát bờ, theo seed và quyền sở hữu chunk; tối đa 12/chunk, không sinh vật phẩm giả. |
| Bơi | Đầu nổi, thân cắt dưới mặt nước, vòng gợn, hao thể lực; lên bờ và va chạm được kiểm tra. |
| Nhà ngoài trời | Chòi mái rơm, nhà gỗ mái đất nung, nhà đá tường sáng có ống khói. Hình thức phân biệt theo cấp; diện tích và nguyên liệu không thay đổi. |
| Nội thất | Sàn ván nhỏ có biến thiên màu, giường tông xanh, bốn đuốc góc, nền ngoài phòng tối và tường bên thấp để dễ nhìn. Giữ bản đồ nội thất và đồ đạc đã lưu. |
| Túi đồ và chế tạo | Ô tối viền nâu, 8 cột trên desktop, đủ hàng tối thiểu 32 ô hiển thị; số lượng góc dưới. Công thức và trạm vẫn là logic thật. |
| Bản đồ | Khung giấy ấm, dấu người chơi đỏ; vẫn chỉ hiện vùng đã khám phá, không lộ toàn thế giới. |
| HUD | Nhiệm vụ có thể mở/thu, thu gọn thương hiệu và nút; giữ các chỉ số trên máu, thanh nhanh 1–9. |
| Hang, thị trấn, sa mạc và động vật | Ảnh này được phân biệt với chức năng hiện có. Đợt v28 không tạo hang/làng/sa mạc mới hay triển khai AI cho 20 động vật; không coi các thiết kế trong bách khoa là nội dung đã chơi được. |

Không đổi cao độ/seed của rừng trong đợt này, tránh dịch chuyển nền nhà hoặc thay địa điểm khai thác cũ. Đây là đợt đồng bộ phần đồ họa đang có, không phải tuyên bố toàn bộ hệ thống trong video đã hoàn thành.

Xác minh: TypeScript và build đạt; 106 kiểm tra toàn bộ openworld đạt trước chỉnh chữ và số ô hiển thị cuối. Đã xem bản chạy thực tế tại sông, xác nhận lá súng, ô đáy, bơi, HUD, túi đồ và bản đồ; không có lỗi console. Nội thất cần được đối chiếu hình ảnh thêm khi vào nhà; thay đổi mesh được kiểm tra qua TypeScript.
