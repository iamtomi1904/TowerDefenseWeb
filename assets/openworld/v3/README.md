# Asset rừng — bộ v3

Tạo bằng imagegen tích hợp ngày 25/11/2026: nấm đỏ, slime xanh, tảng đá,
gốc cây và cột đá cổ. Các file `*-source.png` giữ nguyên đầu ra gốc;
`prompts.json` lưu đầy đủ năm prompt. Không thay cây/nhân vật v2.

Chạy `node scripts/build-openworld-props.mjs` để xuất vào
`public/openworld-art/v3`: PNG 64×64, alpha nhị phân, palette 32 màu,
lề trong suốt và chân tại hàng 61 (pivot [32,62]). Normal map được tạo
từ dạng khối, không suy độ cao trực tiếp từ màu sáng/tối của tranh.

Game và trang thiết kế tải cặp albedo/normal dùng chung. Sprite v3 dùng
quad vuông để giữ đúng tỷ lệ của hình trong frame; slime vẫn nhún bằng
shader và phản hồi trúng đòn của gameplay hiện có. Bộ này có một tư thế
slime, chưa phải sprite sheet nhiều động tác/hướng.

Bách khoa và thư viện asset dùng cùng PNG như game. Quy tắc chiến đấu,
thu thập và bản lưu không đổi.
