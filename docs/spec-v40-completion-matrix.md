# Ma trận hoàn thiện Spec Rừng Khởi Nguyên v40

## 1. Địa hình và tài nguyên
- [x] Địa hình v2, sông, suối nhánh, nước sâu và bơi
- [x] TNTN theo khu vực, hồi tài nguyên, công cụ và độ bền
- [x] Cân Bằng Mạch, đập Hải Ly và cửa hang theo lựa chọn
- [x] Atlas mặt đất T01–T07 cho bản đồ hiện có: đá cuội, phiến đá cổ khảm ấn, bùn, đồng hoa, tuyết, luống cày và decal Linh Mạch. Mỹ thuật riêng của các vùng thuộc chương tương lai đi cùng bản đồ của từng chương.

## 2. Hang, nhà và công trình
- [x] Hang Rễ, Hang Tinh Thạch, Hang Sói, phòng gương 5×5
- [x] Cầu Đá Cổ có mặt đi thật; Cầu Rễ tạm; nhà và nội thất lưu tải
- [x] Không gian ký ức riêng, lớp sepia/lam, cổng Đông khóa/mở theo Q11
- [x] Thác Tơ Bạc có sprite nguồn nước native và dải nước rơi động; [x] nội thất cấp 2–3 có decor native riêng; [x] Công trình P2 B11–B14 ở Bến Lau có hình riêng: bến ván và thuyền buộc dây, giàn phơi hai tầng, cổng tre có bảng tên, đèn lồng lam dọc đường

## 3. Sinh tồn, vật phẩm và chế tạo
- [x] Máu/no/khát/thể lực, ô nhanh 1–9, nhặt/vứt vật phẩm
- [x] Độ bền, sửa đồ, chế tạo qua trạm, vật chứa nước chế tạo
- [x] Cung, cần câu tốt, áo lông, Canh Sen, tinh lọc Nhựa Đen
- [x] P2/P3 có trạm thủy tinh/thuộc da với hình riêng và điều kiện chế tạo; [ ] hoàn thiện toàn bộ công thức ngoài Chương 1

## 4. Quest, NPC, boss và phép
- [x] 11 quest chính, 14 side quest, NPC Bà Mơ/Đồng/Lão Chài/Khải/Già Lau
- [x] Boss Vua Slime, Thủ Hộ Rễ, Lươn Chúa, Sói Bạch Mao; telegraph và khiên
- [x] Rune, seal, phép, Gương Hồ, Cổng Nguyệt, Hồn Lính Gác
- [x] Phase boss hiển thị scale/màu/HUD và aura native theo trạng thái; [x] Atlas riêng cho Vua Slime Mục pha 2–3 và Thủ Hộ Rễ pha 2. Hồn Lính Gác P2 có hiệu ứng bay và ánh lam.

## 5. Asset, VFX, UI và lưu tải
- [x] 123 asset native có alpha, world/icon, normal/glow; bách khoa 408 mục
- [x] VFX native Ánh Lam/Gọi Mầm/Khiên Lá đã nối renderer; UI hang, boss, ký ức và bách khoa
- [x] Lưu tải quest, loot, boss, cave, farm, memory, gate và bridge
- [x] Màn hình bắt đầu 3 ô lưu: Chơi tiếp, Chơi mới ở ô trống, xóa trước khi tạo lại, Mode Test 999 admin-only không ghi lưu
- [x] Nhạc nền Rừng Khởi Nguyên và 5 hiệu ứng OGG riêng cho nhặt đồ, khai thác, chế tạo, xây dựng và bị thương. – [ ] Bộ VFX G-series mở rộng đầy đủ.

Kiểm tra chốt hiện tại: TypeScript đạt, build đạt, `openworld:check` đạt, bộ test 288 bài đạt sau khi bổ sung VFX renderer.


Cập nhật v41: renderer đã dùng cả ba VFX native hiện có; mục G-series vẫn để mở cho các hiệu ứng bổ sung ngoài ba phép Chương 1.

- [x] Boss phase 2–3 dùng frame ct authored với nhịp animation riêng, đồng bộ aura/HUD.
- [x] Tất cả pha chiến đấu bổ sung hiện có trong Chương 1 dùng atlas 24 khung hình và normal map riêng. Lươn Chúa và Sói Bạch Mao dùng atlas gốc theo cơ chế một pha.

