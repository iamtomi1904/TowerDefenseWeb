# Cánh hoa Hồ Bạc native

Nguồn: silver-lake-petals.ts, silverPetalPose và SilverLakePetals.update.

- 240 cánh rơi, chọn từ kế hoạch lê trắng gốc, giữ fraction/phase/fall/flutter, nửa hướng về hồ và nửa rơi dưới tán. Cao độ dùng max(ground,water); khi phase > .96 giữ thu nhỏ trước vòng lặp.
- 72 cánh trên mặt hồ giữ vị trí và drift sin/cos chậm, chỉ có scale 1 khi ở trong hồ và thật sự có nước; các điểm khô có scale 0.
- Shape sáu đỉnh và bốn tam giác, màu #f1eef5, xoay billboard + spin khi rơi và nằm ngang trên mặt nước đúng nguồn. Không đổi thành hạt tròn hoặc sprite khác.
- Hai mesh dynamic, bộ đệm vertex dùng lại; không tạo GameObject cho từng cánh mỗi frame. Dùng cùng VisibleTime và visibility 220 đơn vị của NativeSilverLake. Cánh hoa tĩnh trên đất vẫn ở shader nền.
- Exporter đánh dấu snapshot petals theo parent moon-blossom-petals, ExactScene bỏ đúng 312 instance L22 đã được native thay thế. Không bỏ các hiệu ứng khác chỉ vì cùng tên mesh chung.

Bằng chứng: lake-petals-parity-result.json so trực tiếp với SilverLakePetals.update ở 4 seed, 6 thời điểm (có fade cuối vòng), 7.488 pose và 44.928 đỉnh, gồm wet/dry, scale, phase, chiều cao và xoay. Sai số tối đa 0.0000306 world unit. unity-lake-petals.log kết thúc exit 0; runtime, shader và GPU render đạt. Kiểm tra riêng hai mesh thấy 814 pixel thay đổi giữa t=0 và 2.5; kết quả trong lake-petals-render-result.json. Đã xem Docs/Previews/unity-lake-petals-scene.png.

Giới hạn: kiểm tra này không nghiệm thu ánh sáng/PBR/pixel-post toàn map. Ánh trăng, sparkles, nai, gameplay tài nguyên và những hệ thống còn lại vẫn cần chuyển.


Lớp light card/sparkle đã chuyển native, xem LAKE-LIGHT-MIGRATION.md; local fill lên vật thể vẫn chưa hoàn tất.
