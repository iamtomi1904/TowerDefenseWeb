# Lớp ánh trăng và dấu lấp lánh Hồ Bạc native

Nguồn: SilverLakeMoonlight (silver-lake-moonlight.ts), SilverSparkles (silver-sparkles.ts), vị trí sparkle trong SilverLakeView.build.

- Giữ lớp wash 73.1 × 55.9 trên hồ, ba shaft rộng 13/16/19 và cao 34, bốn halo 11 × 11 ở đèn khi chân nằm trên đất khô. Mặt đứng giữ camera billboard, mặt đất nằm ngang theo nguồn. Tám card được gộp thành hai mesh theo material.
- Shader giữ profile side/end/streak, màu và alpha additive, night strength và visibility threshold .001. Không dùng ảnh trắng đặc thay cho shaft/halo.
- Seed chính có 768 điểm sparkle tại đúng các cây/cụm qua bộ lọc habitat. Mesh quad mở rộng trong clip space để giữ kích thước gốc 4 pixel, có depth test, không ghi depth. Giữ seed float32, bob .08, shine sin^14 và mask cross/core. Một mesh cho toàn bộ sparkle, animation chạy trong shader.
- Cả hai dùng VisibleTime của NativeSilverLake. Các shader cũ dạng ShaderMaterial/Points đã không được ExactScene render nên không có lớp tĩnh vẽ trùng.

Bằng chứng: lake-light-parity-result.json, 4 seed, 128 trường hợp card/512 đỉnh theo bốn time/hour và 3.072 vị trí/seed sparkle. Sai số tối đa 0.0000153 world unit. unity-lake-light.log kết thúc exit 0 và không có lỗi shader. Kiểm tra GPU riêng cho thấy 163.192 pixel đổi khi bật card ban đêm và 2.520 khi thay sparkle time; ghi trong lake-light-render-result.json. Đã xem Docs/Previews/unity-lake-moonlight-scene.png.

Lịch sử: bản kiểm tra ban đầu chỉ xác nhận light card/sparkle; PointLight chưa được nối vào shader vật thể. Đường chiếu Standard/PBR và Lambert được thêm sau đó, nhưng có lỗi dấu Z khiến nguồn đặt đối diện hồ. Lỗi này đã sửa ngày 11/12/2026. Shader Unlit vẫn giữ cơ chế glow riêng; nhóm này chưa chứng minh parity toàn bộ tone mapping/PBR/ACES hay hoàn tất toàn game.

Còn lại ở phạm vi Hồ Bạc: đối chiếu ảnh với web ở nhiều giờ/seed và xác nhận phân bố sáng cuối cùng; nai/gameplay tài nguyên cùng các hệ thống port còn lại theo COMPLETION-PLAN.md.

### Cân năng lượng fill trong renderer Unity — 2026-12-11

Ảnh cô lập `unity-lake-fill-terrain.png` cho thấy fill ở mức thô 3.600 làm địa hình bạc trắng và mất màu. Giữ nguyên cường độ nguồn 3.600, vị trí `(224,-236)`, range 170, decay 2 và lịch đêm; áp dụng hệ số hiệu chuẩn radiance `0.22` riêng khi đóng gói màu sang shader Unity. Đây chỉ là chuyển đổi đơn vị renderer để giữ tint bạc, không đổi source web hay công thức nguồn. Mã tại `NativeLakeLight.UpdateLight`.

Thay đổi đã được Unity nạp trong Play Mode. Chưa có ảnh trước/sau ở cùng seed, cùng camera và 23:00 vì cửa sổ đang phủ tutorial và nút giờ test không đổi thời gian ổn định; do đó hiệu chỉnh đang chờ xác nhận hình ảnh, không tính là nghiệm thu ánh sáng Hồ Bạc.

## Hồ Bạc: ánh trăng chiếu vật thể — 2026-12-10

Đã nối PointLight nguồn `0xe9f2ff`, cường độ `night × 3600`, range `170`, decay `2` vào đường chiếu sáng custom của Standard/PBR và Lambert. Vị trí được lấy từ tâm Hồ Bạc, `waterLevel + 30`; bộ lọc nguồn chỉ hoạt động ban đêm và khi vùng hồ được stream. Bóng đổ tắt như nguồn. Không tạo hàng trăm Light component: một bộ uniform dùng chung chiếu lên terrain, nước, ground cover và địa danh dùng các shader nguồn có chiếu sáng. Sprite unlit vẫn giữ cơ chế phát sáng riêng.

Mã nguồn và Unity shader đã được biên dịch trong Editor sau khi nối feature. Đã mở Test 999 không lưu, dịch chuyển tới L22 Hồ Bạc và xem trực tiếp ở 08:00 lẫn 23:00. Ánh sáng đêm thay đổi trên mặt hồ, bờ và cảnh vật xung quanh; không thấy Console error/warning trong Editor. Đây là kiểm tra trực tiếp một cảnh/seed, chưa phải đối chiếu ảnh 1:1 toàn bộ cấu hình.

Trong Test 999, thẻ Menu có bốn mốc giờ test (08:00, 12:00, 18:00, 23:00). Chúng chỉ đổi đồng hồ runtime của thế giới không lưu để xem chu kỳ ngày/đêm; không ghi vào slot người chơi.

### Sửa tọa độ PointLight và kiểm tra GPU địa hình — 2026-12-11
- `WorldCoordinates.ToUnity` tự phản chiếu dấu Z. `NativeLakeLight` đã truyền `+236` dù Hồ Bạc ở tọa độ game `(224, -236)`, vì vậy đèn rơi sang phía đối diện. Nay truyền đúng `-236`; không đổi cường độ nguồn (`night × 3600`), range 170 hay decay 2.
- Thêm lệnh Editor review chỉ để đo phần terrain shader: giữ lại layer ban đầu của từng renderer, render một ảnh khi tắt/bật fill và so sánh pixel. Unity 6.6.11f1 biên dịch thành công; Test 999 dùng trong smoke setup và không ghi slot người chơi.
- Kết quả GPU: 49 renderer terrain, 413.351 pixel sáng lên, tổng độ tăng RGB 126.462.920 ở 23:00. Ảnh so sánh: `Previews/unity-lake-fill-disabled.png` và `Previews/unity-lake-fill-terrain.png`; dữ liệu: `lake-fill-terrain-result.json`.
- Đây chứng minh fill chạm địa hình quanh hồ sau khi sửa tọa độ. Ảnh phép đo chỉ render địa hình để cô lập đóng góp của đèn; chưa xác nhận mức phơi sáng cuối trong cảnh đầy đủ và chưa chứng minh parity ảnh 1:1.
