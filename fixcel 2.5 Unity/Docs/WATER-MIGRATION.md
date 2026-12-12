# Nước sông và chi tiết ven bờ native

Nguồn: `river-surface.ts`, `water-garden.ts`, `terrain.ts:createWaterTexture`, cấu hình mặt nước trong `main.ts`.

- Bỏ nước ghép từng ô của bộ dựng terrain trước đây. Mặt nước sông cơ sở nay là mặt phẳng 240 × 240 theo nhân vật, cao tại waterLevel cộng sin(time × 1.4) × 0.03, opacity 0.38 như web. Đây là mặt nước cơ sở; nước thượng nguồn/hồ/thác riêng vẫn nằm trong cảnh địa danh.
- Dùng texture Canvas 32 × 32 xuất trực tiếp từ hàm web, lọc nearest và lặp. Shader dùng cùng world-coordinate pixel quantization, tốc độ trôi UV, wave/crossWave, glint, seeded ripple-ring và mặt nạ diversion. Nối trạng thái gameplay diversion còn chờ chuyển logic.
- NativeWaterDetail giữ quy tắc wet-tile sở hữu cạnh khô, cả biên chunk; kích thước dải sóng .06–.18, cao waterLevel + .045, opacity/chuyển động theo nguồn.
- Lá nổi sinh cùng RNG/depth/channel/bank và giới hạn 12/chunk. Dùng ảnh lily gốc, plane 2 × 2, foot/alphaTest/UV lấy trực tiếp từ buildWaterGarden; batch một mesh/chunk và billboard theo camera gốc. Không tạo một GameObject cho từng lá.

Bằng chứng: `water-parity-result.json`, 40 chunk ở 4 seed, 282 đoạn sóng bờ, 83 lá và 2.024 đỉnh; kiểm tra vị trí/thứ tự/kích thước/angle, mesh sóng và mesh billboard lá với nguồn. Sai số float tối đa 0.0000611 world unit.

Giới hạn: shader đã chuyển công thức nền, chưa tương đương PBR/ánh sáng/ACES của renderer web. Hồ Bạc, bồn thác, mặt nước chuyển dòng và hiệu ứng ShaderMaterial riêng địa danh chưa được hoàn thiện bằng nhóm này. Không kết luận toàn hệ nước hay toàn map đã đạt 1:1.


Runtime/GPU: `unity-water-final.log` ghi WATER_PARITY_PASSED, RUNTIME_SMOKE_PASSED và RIVER_ANIMATION_CAPTURED (74.649 pixel đổi giữa t=0 và t=2.6 tại cùng camera). Hai ảnh ở `Docs/Previews/unity-river-still.png` và `unity-river-moving.png`. Điều này chứng minh nước đang chuyển động, không chứng minh hình ảnh từng pixel giống web. Lỗi Destroy khi unload chunk trong Edit Mode đã sửa bằng cách giải phóng object transient theo chế độ chạy; bản kiểm tra cuối không còn thông báo đó.


## Hồ Bạc, suối thượng nguồn và Thác Tơ Bạc

Mặt nước `Silver Falls terrain water` và `Silver Falls living plunge pool` giữ geometry/UV/world matrix gốc. Exporter nay ghi rõ loại hiệu ứng, grid chi tiết và ellipse Hồ Bạc từ uniform của material web. ExactScene chọn riêng shader FallsWater/FallsPool, không dùng material tĩnh chung.

Hai file cginc được sinh từ chính phần fragment mà `terrain-waterfall.ts` đưa vào `onBeforeCompile`: ribbon/fleck/glint, dòng suối, màu tĩnh chia độ sâu Hồ Bạc, viền phản chiếu bạc, ánh sáng nước ban đêm; bọt va đập, vòng sóng và dòng chảy ở bồn thác. Công thức không được thay bằng sin đơn giản. C# giữ pha modulo 1024, tốc độ 20/s, đổi chiều 18:00–18:30, fade 2.5 giây và twilight Hồ Bạc. Mặt hồ trong ellipse không đổi theo pha thác.

`falls-state-parity-result.json` đối chiếu 26 trạng thái từ StoryWorld.update thực, gồm khởi đầu ban ngày/trong lúc đảo dòng, fade vào/ra, wrap pha và bình minh. Đây là kiểm tra trạng thái hiệu ứng, chưa phải chuyển gameplay lối đi/rương thác.

Giới hạn còn lại: atlas bọt/cầu vồng/mote riêng, ánh trăng volumetric, glow thực vật/nai/côn trùng và các state gameplay chưa hoàn thiện. Shader nước cơ bản và shader Hồ Bạc/thác không đồng nghĩa mọi hiệu ứng của địa danh đã được chuyển.


Kiểm tra GPU cuối: `unity-falls-final.log` kết thúc exit 0, shader không báo lỗi. Render tại địa danh đổi 21.210 pixel khi pha tăng; probe nằm hoàn toàn trong Hồ Bạc không đổi pixel khi pha dòng chảy tăng và có đổi màu khi night strength tăng. Kết quả ở `falls-render-result.json`; ảnh `Docs/Previews/unity-falls-moving.png`. Đã xem ảnh và sửa lỗi texture bị bỏ qua ở material thông thường do nhánh effect/null khi deserialize; bản render cuối không còn các ô trắng của lỗi đó. Kiểm tra GPU này chứng minh các thuộc tính trên, chưa chứng minh từng pixel khớp renderer web.
