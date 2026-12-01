# V4 — thân tay không và lớp trang bị

Imagegen tích hợp, 25/11/2026. Giữ nguyên nguồn v2/v3. `*-source.png` là đầu ra
gốc; `prompts.json` lưu prompt. Chạy `node scripts/build-openworld-equipment.mjs`
để tạo PNG/normal trong `public/openworld-art/v4`.

- Human/hooded: mỗi người 36 frame, 4 cột × 9 hàng. Walk/action tay không/hit ở
  ba hướng; trái phản chiếu side. Chạy hiện dùng cadence nhanh từ bộ walk tay
  không, không dùng sheet chạy cũ có khả năng mang đồ vẽ sẵn.
- Body frame 64×64, chân [32,54]. Vũ khí là ảnh độc lập 64×64, grip [32,54].
- Armor sheet 192×64: front/side/back, torso khoảng hàng 31–42 trên cùng grid.
- `ExplorerCharacter` gắn layer vào sprite và định vị weapon theo socket của
  view/action/frame. Weapon chỉ visible trong thao tác, không visible khi idle,
  di chuyển, tay không hoặc hit. Armor đổi hướng cùng body và vẫn mặc khi idle.

Normal được tạo từ dạng khối và lưu linear. Lớp tay trước, grip riêng cho từng
avatar và góc chém chuyên biệt cho từng weapon còn cần chỉnh art QA; chưa phải
rig skeleton đầy đủ. Shadow silhouette hiện theo body, chưa cộng riêng weapon.
