# Thực vật Hồ Bạc — C# và sprite 2.5D

Nguồn: silver-lake-habitat.ts, silver-lake-view.ts, silver-lake-art.ts, lunar-plant-visual.ts.

- SilverLakePlants sinh kế hoạch 354 vị trí theo cùng thuật toán góc/radius/phase/size, bỏ lối bậc bờ và lọc theo ground/water. Seed chính còn 344 cây/cụm sau lọc. Không dùng các vị trí snapshot để thay bộ sinh.
- NativeSilverLake gộp một mesh theo mỗi loại, giữ bitmap/ratio/foot .94/alphaTest .45 gốc. ExactScene bỏ các batch thực vật silver-lake: đã được native thay thế để tránh vẽ trùng; giữ các phần khác của cảnh và collider gốc.
- Sen nổi ở water + .055 và dao động sin(time × .7 + phase) × .015. Thời gian riêng chỉ tiến khi vùng Hồ Bạc hiển thị trong 220 đơn vị như web.
- Shader giữ multiplier ban đêm .94, glow map màu linear, power 2.6 hoặc 3.8 với đèn tàn tích. Không dùng glow trắng áp chung.
- Có callback PlantReady, clip phần trên UV .28 và giảm màu .55 khi moonflower/moon-grass/moon-stone bị depleted, tắt glow ở trạng thái đó. Callback chưa được nối với hệ node/respawn gameplay hoàn chỉnh; mặc định các cây sẵn sàng. Không coi đây là hoàn thành gameplay thu hoạch.

Bằng chứng:

- lake-plants-parity-result.json: kế hoạch 354 điểm, 4 seed, 5.504 pose và 22.016 đỉnh đối chiếu với SilverLakeView.update thực tại 4 thời điểm/giờ. Sai số tối đa 0.0000153 world unit. Giữ cả thứ tự trong từng batch.
- unity-lake-plants.log: shader, runtime và render thành công, exit 0. 167.477 pixel thay đổi khi riêng strength glow chuyển ngày → đêm; 9.668 pixel thay đổi khi callback kiểm tra đặt cây depleted. Đây là kiểm tra shader thực vật riêng, không phải bằng chứng renderer ban đêm toàn cảnh đã khớp web.
- Docs/Previews/unity-lake-plants-day.png, unity-lake-plants-glow.png, unity-lake-plants-depleted.png đã được render. Đã xem ảnh glow.

Côn trùng Hồ Bạc đã chuyển native, xem LAKE-INSECTS-MIGRATION.md. Cánh hoa rơi/trôi đã chuyển native, xem LAKE-PETALS-MIGRATION.md. Shore tĩnh giữ hiện trạng của snapshot. Tia trăng/sparkles và glow/shader động vật chưa hoàn thiện. Thu hoạch/respawn phải chuyển theo đúng luật tài nguyên. Lighting/PBR/ACES/pixel post và scene hoàn chỉnh vẫn chưa đạt 1:1.


Lớp light card/sparkle đã chuyển native, xem LAKE-LIGHT-MIGRATION.md; local fill lên vật thể vẫn chưa hoàn tất.
