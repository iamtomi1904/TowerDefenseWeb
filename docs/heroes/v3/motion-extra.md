# Sprite chuyển động bổ sung cho Lam Nhi và Phong Du

- Bốn hành động: idle (đứng thở), jump (đang lên), fall (đang rơi), land (tiếp đất).
- Mỗi nhân vật: 4 hướng × 4 khung × 4 hành động = 64 khung, tổng 128 khung mới.
- Ô 128×128, pivot [64,108]. Atlas mỗi nhân vật 512×2048; hàng = chỉ số hành động × 4 + chỉ số hướng (trước/phải/sau/trái), cột là khung 0–3.
- Ảnh/normal/manifest ở public/openworld-art/hero-motion. Xem nhanh: motion-extra-preview.png (trái Lam, phải Phong; các hàng đứng/nhảy/rơi/tiếp đất).
- Nguồn là bộ vẽ pixel và khớp đang dùng trong hero-poses.ts, hero-doll.ts. Giữ đầu theo hướng, ghép đồ theo slot, không gắn trang phục cố định vào nhận diện nhân vật.
- Runtime chọn tư thế theo vận tốc đứng, tình trạng chạm đất và thời gian tiếp đất. Không đổi thông số nhảy/di chuyển. Atlas xuất là bản lưu của sprite runtime, không tải toàn bộ atlas để thay cơ chế ghép đồ.
- Tái tạo: node scripts/build-hero-motion-sprites.mjs. Đã thêm bước này vào openworld:build.
- 12 kiểm tra hero-actions/hero-doll đạt; TypeScript/Vite đạt. Không dùng trình duyệt để duyệt theo yêu cầu người dùng.

- Bộ xuất đầy đủ: 17 hành động × 4 hướng × 4 khung × 2 nhân vật = 544 khung, tách từng hành động thành sheet 512×512. Tra cứu actions-manifest.json trong cùng thư mục; thời lượng lấy trực tiếp từ rig runtime. Không tải các sheet thừa vào cảnh chơi.
