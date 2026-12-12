# Rừng procedural C# — giữ luật và tỷ lệ web

Nguồn: `world-generation.ts`, `forest-ecology.ts`, `forest-placement.ts`, `forest.ts`, `props.ts`, `prop-visual-variants.ts`, `village-clearance.ts`, `village-dock.ts`, `instanced-shadows.ts`.

- Sinh ứng viên trong tọa độ toàn cục, cùng seed/FNV/Mulberry32 và thứ tự luật; cùng phép chọn patch/độ hiếm.
- Kiểm tra biome, đất, độ cao, độ ẩm, canopy, nhiệt, khoảng cách bờ và độ dốc. Giữ restrictions riêng cho thông tuyết và tài nguyên vùng.
- Giải quyết khoảng cách giữa các loài qua cả ranh chunk; không thay layout vì tải chunk theo thứ tự khác.
- Giữ clearing quanh làng, sân/đường/bến, vùng di tích, Hồ Bạc và Cổng Nguyệt; footing kiểm tra quanh chân cây/quặng.
- Render theo kích thước/foot/UV của 51 mẫu dựng thật từ web, không theo chiều PNG và không áp chung cây=7/quặng=2.4. Biến thể rộng/cao/tint theo ID dùng đúng hàm web. Bóng silhouette dùng alpha gốc và luật chiếu/giới hạn vùng của renderer web.
- Batch theo loại trong chunk 28 đơn vị; trạng thái thu thập vẫn dùng ID gốc. Ẩn/hiện lại không tạo ID mới.
- Bộ rải gần đúng đã bỏ khỏi exporter và các world JSON đang dùng. Runtime còn có guard để bỏ dữ liệu cũ nếu một lần export ngoài pipeline mang nó trở lại.

Bằng chứng: `forest-parity-result.json`; fixture được tạo trực tiếp từ source web qua `Tools/export-forest-reference.mjs`. Kiểm tra gồm 52 chunk, 4 seed (cả âm), ID/thứ tự/vị trí/spacing/scale/appearance/clearance/biến thể, thứ tự tải đảo, toàn bộ 51 template và 12 hướng bóng.

Giới hạn: chưa có normal-lighting/wind của sprite tương đương đầy đủ, fauna/AI và luật harvest/loot/cooldown hoàn chỉnh. Không dùng kiểm tra bộ sinh này để kết luận các hệ thống đó đã xong.


## Cỏ/lá phủ nền và cây ven nước

Đã chuyển `ShorePlantGenerator`, `groundCoverForChunk` và `buildGroundCover` sang `NativeShorePlants`/`NativeGroundCover`. Cùng seed và thứ tự RNG, kiểm tra habitat/patch/vegetation, ưu tiên ứng viên rừng, cạnh tranh hàng xóm, giới hạn 64 cây ven nước và 96 cụm phủ mỗi chunk. Mesh cỏ/lá giữ vị trí, màu linear và trọng số bend/height. Shader GroundCover giữ công thức gió/ép cỏ gần chân người; một mesh/chunk, không thêm GameObject cho từng lá hay ngọn cỏ. Unload terrain hủy cả mesh phủ nền.

Runtime rải cây ven nước vào batch forest hiện có; vẫn dùng ID `shore:...` gốc, hình và pivot gốc. Cỏ tránh cả ứng viên rừng và cây ven nước như terrain-job.ts. Không sửa thuật toán rừng để ép fixture qua kiểm tra.

Bằng chứng: `understory-parity-result.json`, 32 chunk/4 seed, 57 cây ven nước, 901 cụm phủ, 33.909 đỉnh; so trực tiếp ID, loại, transform, vị trí mesh, màu và bend/height với web. Sai số tối đa 8.94e-8. Shader và runtime render đã chạy thành công trong Unity. Kiểm tra này chưa chứng minh lighting/PBR và chuyển động gió khớp từng pixel, cũng chưa hoàn thành toàn map hay gameplay thu thập.
