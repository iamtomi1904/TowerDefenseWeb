# Cuốc và tiến trình khai thác — 27/11/2026

Áp dụng bài học liên kết công cụ, nguồn nguyên liệu và tiến triển từ video WgYpjPIWCnY (07:18–08:34) và 29I27vQM15o (01:08–01:31). Đây là bước công cụ trước khi phát triển hang/mỏ, chưa phải hệ hang hoàn chỉnh.

Cuốc đá: bàn thao tác, 2 gỗ + 6 đá + 2 dây bện, bền 90, công 7, lực khai thác 3. Cuốc sắt: lò rèn, 3 thỏi sắt + 2 gỗ + 1 than củi + 1 dây bện, bền 180, công 12, lực 5. Công thức đã đồng bộ dữ liệu bách khoa. Công thức dùng nguyên liệu cơ bản để tránh phụ thuộc vòng qua bàn ghè đá/cán công cụ chưa có trong bản chơi; đây là thay đổi cân bằng có chủ ý so với thiết kế cũ.

Đá tảng, đất sét, cát, than bùn, cành, cây và thảm thấp vẫn có đường thu cơ bản. Đá lửa, thạch anh, sắt, đồng, thiếc, đá vôi và trụ đá cần cuốc đá trở lên. Granite cần cuốc sắt. Các nguồn than/muối/lưu huỳnh/obsidian có cấp cuốc sắt nhưng vẫn không sinh khi chưa có hang/vùng núi lửa, theo quy tắc sinh cảnh.

Tổng lực cần cho nguồn cứng vẫn là 5: tay không 5 đòn với nguồn cơ bản, cuốc đá 2 đòn, cuốc sắt 1 đòn. Rìu không thay cuốc; cuốc không có thưởng lực chặt cây. Chọn tay không hoặc công cụ hết bền không vượt điều kiện. Đòn không hợp lệ không tăng tiến độ, không tạo đồ rơi và không mất độ bền; đòn hợp lệ mất 1 bền và dùng cơ chế thể lực cũ. Nguyên liệu vẫn rơi xuống đất rồi nhặt, không tự vào túi.

Hai lớp hình cầm và normal 64px được chuẩn bị từ đúng hai tranh v6, đặt điểm cầm tại socket bàn tay hiện có. Không dùng lại ảnh rìu để giả cuốc, không tạo ảnh AI mới trong đợt này. Ảnh trong public/openworld-art/v6/equipment; script build-pickaxe-sprites.mjs.

Save giữ cả hai cuốc, UID, độ bền và tiến độ đập dở. Giới hạn kiểm tra gear lúc restore được mở theo số loại thực tế (8), tránh làm mất toàn bộ gear khi người chơi đã chế đủ bộ mới. Gear cũ không bị tặng hoặc reset.

Xác minh: TypeScript và build đạt. Bộ openworld cũ sau thay đổi có 65 kiểm thử đạt, sau đó thêm kiểm thử ảnh/công thức và chuỗi chế cuốc. Browser hiển thị đúng hai công thức, số nguyên liệu đang có và nút chế bị khóa khi xa trạm; không lỗi console. Chưa chế cuốc trực tiếp trên save của người dùng vì đang thiếu đá/dây và bàn. Logic chế/khai thác/lưu được kiểm thử tự động. Chưa thay cơ chế sửa đồ tổng quát cũ, chưa có hoạt ảnh đào riêng hoặc độ hiếm quặng theo tầng hang.
