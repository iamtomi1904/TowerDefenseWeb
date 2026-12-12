# Tòa thị chính — ảnh theo lưới 2:1

Đã vẽ lại mặt trước và mặt sau bằng built-in image_gen.imagegen. Hai hướng bên phải dùng phản chiếu UV toàn bộ sprite; không ép ngang/dọc hay biến dạng PNG. Bộ bốn hướng giữ mặt bằng gốc 12×10 (đổi thành 10×12 ở hướng lẻ), ba tầng, mái ngói xanh, tháp chuông và huy hiệu/cờ ở mặt chính.

## Tài nguyên và cách tái tạo

- Ảnh runtime: Assets/StreamingAssets/Fixcel25D/building-redraws/village_council{,_r1,_r3,_r2}.png.
- Ảnh chọn, sketch và báo cáo đo: Docs/ArtReview/civic/village_council/.
- Prompt chính xác và cách tạo hướng phản chiếu: prompts.json cạnh tài liệu này.
- Tools/draw-civic-sketches.mjs tạo khung hình học, không phải ảnh thay thế trong game.
- Tools/calibrate-cabin-redraws.py --family village_council đo alpha chân nền và chỉ cài khi cả bốn hướng đạt. PNG giữ nguyên byte.
- Tools/author-civic-window-regions.py giữ vùng cửa sổ theo hash ảnh; không cho huy hiệu/cờ/ngói được coi là kính phát sáng. Tối đa 32 vùng mỗi sprite.

## Bằng chứng hiện hành

unity-civic-redraw.log kết thúc exit 0. CIVIC_COUNCIL_REDRAW_PASSED: bốn hướng render được, sai số chân nền lớn nhất 0.107294 world, dưới ngưỡng 0.12. Docs/civic-redraw-result.json giữ số đo từng hướng; Docs/Previews/Civic/unity-council-0.png đến -3.png là ảnh chụp Unity đã xem.

Bước này cũng kiểm tra lại 14 nhà ở và chụp lại unity-hut-day.png với cả ánh sáng lẫn đồng hồ cửa sổ ở 12:00. Ghi chú ảnh ngày bị giữ clock 20:00 trong lịch sử trước đây đã được khắc phục.

Các công trình công cộng khác, cửa/nội thất/gameplay và toàn bộ chuyển đổi game vẫn chưa hoàn thành. Góc nền song song lưới không đồng nghĩa mọi công trình có góc đặt ở giao điểm ô nguyên; kích thước gốc vẫn được giữ.

## Cửa sổ ngày/đêm

unity-civic-windows.log kết thúc exit 0: CIVIC_WINDOW_REGIONS_PASSED, 408 phép đọc GPU ở 17.99, 18, 22.99 và 23 giờ. Có 90 điểm kính qua bốn hướng và 12 điểm ngoài vùng kính; hash PNG được xác nhận. Ảnh thực tế: Docs/Previews/Civic/unity-council-day.png và unity-council-night.png, đã xem cả hai. Vùng kính dùng bbox nên đây không phải chứng minh mọi pixel trang trí ở mọi góc đều đã được phân loại hoàn hảo.
