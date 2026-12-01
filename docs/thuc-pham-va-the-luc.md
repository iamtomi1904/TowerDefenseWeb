# Thực phẩm và thể lực — 27/11/2026

Áp dụng bài học WgYpjPIWCnY 07:18–08:34: thực phẩm hoang dã phục vụ giai đoạn đầu, thức ăn chế biến phục hồi tốt hơn, công cụ tiết kiệm sức. Giá trị cân bằng dưới đây do dự án đặt, không sao chép con số của tác giả.

Quả mọng hồi 12 độ no/10 thể lực; táo rừng 18/15. Không hồi máu. Nấm chín hồi 55 độ no/30 thể lực/45 máu, giữ tác dụng hồi máu của món chín hiện có. Nấm sống không còn là món hồi 35 HP; phải nấu. Hạt dẻ, nấm sò, tầm xuân, củ cỏ nến và măng vẫn chỉ là nguyên liệu cần chế biến, chưa kích hoạt công thức tương lai. Nấm phát sáng và nguyên liệu chế tạo không ăn được.

Nấm chín đã là item cooked_mushroom trong kho chung. Công thức 2 food → 1 cooked_mushroom yêu cầu campfire, dùng cùng hệ công thức/trạm hiện tại. Có thể chế bằng tab Chế tạo hoặc nút Nấu nấm. Chưa có timer nấu 12 giây dù danh mục thiết kế có thời lượng, tương tự các công thức prototype đang chạy tức thời.

Trong túi: chọn vật phẩm rồi bấm Ăn món đã chọn; chỉ bật cho món thực sự ăn được và còn trong kho. Kéo vào ô nhanh để dùng ngoài menu. Chỉ tiêu đúng 1 item, không tự chọn món khác khi cạn. Nếu mọi chỉ số mà món đó phục hồi đều đầy, không tiêu vật phẩm. Độ no/thể lực/máu chặn ở 100. Nhân vật chết không ăn hoặc nấu được. H ngoài nhà chỉ dùng nấm chín, không ngầm ăn nấm sống; nghỉ tại nhà vẫn giữ nguyên.

Save cũ: chuyển survival.cooked sang homestead.extra.cooked_mushroom rồi đặt counter cũ về 0; save mới không cộng lại. Item chín dùng cùng cơ chế quickbar, chest, ground loot, discard/pickup và validation như các nguyên liệu khác. Không phát bình nước hay vật chứa mới. Ảnh dùng đúng các hình v6 đã tạo, không dùng chung hình loại khác.

TypeScript, build và 72 kiểm thử openworld đạt. Các kiểm thử mới kiểm tra giá trị dinh dưỡng, không tiêu khi đầy, từ chối nguyên liệu sống/không ăn được, trạm và nguyên liệu nấu, migration một lần, quickbar và vòng vứt/nhặt/lưu. Các công thức nấm khớp dữ liệu bách khoa.
