# Rừng Khởi Nguyên — Fixcel 2.5 Unity

Source Unity C# riêng tại `D:\New world\fixcel 2.5 Unity`. Không sửa hoặc thay thế source web. Dùng Unity **6000.6.11f1** đã cài trên máy.

> **Cảnh báo Render Pipeline:** Unity 6.6.11f1 có thể hiện thông báo Built-In Render Pipeline đã deprecated từ Unity 6.5; pipeline vẫn được hỗ trợ đến Unity 6.7. Project đang ghim đúng Editor `6000.6.11f1`, nên đây không phải lỗi lệch version hay nguyên nhân làm scene trống. Unity khuyến nghị URP cho dự án mới hơn. Đây là nâng cấp kỹ thuật phù hợp cho tương lai, nhưng project hiện có `PixelPresentation.OnRenderImage` và nhiều shader 2.5D dùng `UnityCG.cginc`/luồng Built-In; chỉ gán URP asset sẽ không hoàn tất migration và có thể làm mất hậu kỳ, ánh sáng hoặc hiệu ứng. Giữ Built-In để chạy đúng bản hiện tại; chuyển URP trong một đợt riêng gồm hậu kỳ Renderer Feature, chuyển shader/lighting, rồi nghiệm thu lại toàn cảnh so với bản web.

## Mở source

1. Unity Hub → Add project from disk → chọn folder này.
2. Mở `Assets/Scenes/OriginForest.unity`. Nếu scene chưa được tạo: menu **Fixcel 2.5D → Tạo và mở scene Rừng Khởi Nguyên**.
3. Dùng menu **Fixcel 2.5D → Chạy Rừng Khởi Nguyên** để Unity mở đúng scene, chuyển sang tab **Game** và chạy. Màn hình mở đầu sẽ hiện ba ô lưu để tạo mới hoặc chơi tiếp. Có thể bấm **Play** thủ công hoặc dùng nút trong Inspector thay thế.

**Lưu ý về tab Scene:** `OriginForest.unity` là scene bootstrap C#; địa hình, camera, nhân vật và giao diện được tạo khi nhấn Play. Vì vậy tab **Scene** có thể chỉ thấy đối tượng `Fixcel 2.5D • C# bootstrap` và lưới trống trước khi chạy. Đây là thiết kế khởi tạo runtime, không phải lỗi Render Pipeline hay project mở sai version. Dùng tab **Game** để xem game đang chạy; dừng Play để quay lại chỉnh scene.

Nếu chưa quen Unity, chọn `Fixcel 2.5D • C# bootstrap` trong Hierarchy rồi bấm **Mở Game và chạy Rừng Khởi Nguyên** ở Inspector; Unity tự chuyển sang tab Game và khởi động màn hình chọn bản lưu.

Chạy `Open-Unity.ps1` cũng mở project bằng Editor đã cài. Build EXE bằng menu **Fixcel 2.5D → Build Windows EXE** trong Unity Editor đã đăng nhập và có license Personal hoạt động. `Build-Windows.ps1` dùng `-batchmode -nographics`; trên phiên Personal không có access token headless, lệnh có thể thoát mã 198. Dùng menu Editor để build không mất phí thay vì chạy script batch này.

## License Unity miễn phí

Project không yêu cầu gói trả phí. Dùng Unity Personal nếu tài chính 12 tháng gần nhất nằm trong ngưỡng đủ điều kiện hiện hành của Unity. Mở Unity Hub, đăng nhập Unity ID, chọn **Manage licenses → Add/Activate license → Unity Personal**, rồi mở Editor/project từ Hub. Nếu Editor báo mã thoát 198 với `Access token is unavailable` hoặc `Found 0 entitlement groups`, trước tiên đăng nhập lại Hub và kiểm tra license Personal còn được kích hoạt; tránh chạy Editor bằng `-batchmode` cho đến khi license được xác nhận. Log ngày 03/12/2026 ghi Personal đã từng kích hoạt trên máy; log 10/12/2026 ghi phiên batchmode không có access token. Hướng dẫn eligibility: https://unity.com/products/unity-personal.

## Phạm vi hiện có

- Runtime C# Unity, không WebView, không trình thông dịch JavaScript.
- Ảnh gốc 2,5D giữ nguyên byte PNG; Point filtering, camera trực giao cố định.
- Hai nhân vật Lam Nhi / Phong Du: 22 hành động, bốn hướng, bốn frame; các lớp cơ thể, bàn tay, đầu, áo quần và tiền cảnh xuất từ bộ vẽ hiện hành. Đổi quần áo không vẽ lại cơ thể.
- Địa hình tải theo vùng, dùng bộ sinh C# cùng thuật toán với web; nước động; chu kỳ ngày đêm và glow của asset.
- Địa danh/Bến Lau dùng geometry + transform + UV gốc xuất từ bộ dựng web, không còn đồng loạt đặt kích thước 10/12 theo loại.
- Menu ba ô lưu riêng, xác nhận thay ô đã có; đọc trạng thái save một lần mỗi lượt vào menu; file lỗi không bị coi là ô trống. Tự lưu/backup; schema save Unity v1 được nâng trong bộ nhớ lên v2 và ghi thành v2 ở lần lưu kế tiếp, giữ file trước thành `.bak`. Chưa hỗ trợ nhập save web. Test 999 chỉ hiện trong Unity Editor hoặc build được cấp define `FIXCEL_ADMIN_TEST`, và không ghi thế giới. Build development thông thường không tự mở chế độ này; runtime cũng từ chối gọi `StartWorld`/`NewWorld` với cờ test nếu build không được cấp quyền. Đây là cổng build cho game offline, không phải xác thực tài khoản.
- Túi đồ, trang bị, hotbar, 477 định nghĩa vật phẩm, 211 công thức, hàng chế tạo và điều kiện thu thập nguyên liệu ánh trăng.
- Rừng tự nhiên sinh bằng C# theo luật web, giữ ID và tỷ lệ riêng từng mẫu; thông tuyết theo biome, cây không mọc vào sân/đường/đá di tích; bóng đổ silhouette theo giờ.
- Xem danh sách địa danh, nhiệm vụ và thử hành động/trang phục.
- Ánh Lam, Khiên Lá và Cầu Rễ có lệnh dùng phép/hiệu ứng; Cầu Rễ tạo mặt đi tạm và giữ thời gian khi lưu/tải.

**Đây chưa phải bản chuyển hoàn chỉnh có thể thay thế game web.** Xem [Docs/PORT-STATUS.md](Docs/PORT-STATUS.md) trước khi đánh giá độ tương đương. Dữ liệu/lore giữ lại không đồng nghĩa mọi hệ thống đã chuyển xong sang C#.

## Điều khiển

Trong menu chính hoặc tab Menu, chọn nhịp ngày đêm 40, 20 (mặc định) hoặc 10 phút mỗi ngày. Thiết lập dùng chung trên máy. Đồng hồ, mùa vụ, kho thực phẩm và lịch làm việc theo nhịp này. Chế tạo, thể lực và thời gian hồi chiêu giữ nhịp chơi bình thường.

WASD/mũi tên: di chuyển; Shift: chạy; Space: nhảy; vào nước sâu: bơi; E/G: tương tác; chuột trái: thu thập/animation công cụ; X khi di chuyển: né (20 thể lực, 0,22 giây, hồi 3 giây); I: túi; C: chế tạo; M: địa danh; 1–9: hotbar; K: nhật ký; B: công trường; F: uống nước; Q: đổi công cụ/vũ khí; giữ Z 0,25 giây: ghép hai ấn; chạm Z: dùng lại phép gần nhất (Cầu Rễ mở xem trước; di chuột xoay/đổi chiều dài, chuột trái xác nhận, Esc/chuột phải hủy); F5: lưu; Esc: menu. Con lăn: zoom, không xoay góc nhìn.

Trong **Mode test 999**, nhấn M → **Toàn rừng · xem thử** để xem bản đồ toàn cảnh của seed hiện tại; khung được tính từ bounds trong `maps.json`, không cập nhật khám phá hoặc ghi bản lưu.

Để cho phép Test 999 trong một bản build kiểm tra riêng, đặt scripting define `FIXCEL_ADMIN_TEST` trong **Project Settings → Player → Scripting Define Symbols** cho đúng build target. Không đặt define đó trong bản phát hành thường; build không có define sẽ ẩn nút test. Trong Editor, nút vẫn hiện để người quản trị phát triển và kiểm tra.

## Dữ liệu

`Assets/StreamingAssets/Fixcel25D`: ảnh gốc, lớp nhân vật, catalog, địa danh/lore, cấu hình bộ sinh và scene geometry gốc. Ba terrain snapshot chỉ còn làm tham chiếu; cảnh chơi không đọc độ cao từ chúng. Runtime không cần source web hoặc Node.

`ReferenceWebSnapshot`: bản tham chiếu TypeScript + tài liệu spec hiện hành để tiếp tục chuyển logic. Các file này KHÔNG chạy trong Unity.

`Tools/export-web.mjs` và `Tools/export-character-layers.mjs`: công cụ build-time dùng Node + sharp của source web để cập nhật tài nguyên. Chạy `Sync-Web-Assets.ps1` để cập nhật đúng thứ tự cả bộ dữ liệu, character layers, bộ tham chiếu terrain, shader nền và scene geometry. Không dùng những script Node này làm runtime.

Bản lưu Unity riêng: `%USERPROFILE%/AppData/LocalLow/RungKhoiNguyen/Fixcel 2.5 Unity/Fixcel25D/worlds`. Không tự đọc/chuyển bản lưu localStorage của web.


Đã nối mô hình di chuyển C# theo nguồn web (đi/chạy, nhảy/rơi, lội/bơi, va chạm, frame theo chuyển động) và mặt đi/giữ mép tháp canh. Xem Docs/hero-movement-result.json, Docs/hero-movement-runtime-result.json. Các platform theo quest, chiến đấu và toàn bộ G04 vẫn chưa hoàn tất. Đã sửa nhà đổi mặt/bị dẹt khi camera di chuyển và đưa một mặt tiệm vũ khí vẽ lại vào game. Toàn bộ ảnh nhà chưa nghiệm thu; xem Docs/ArtReview/README.md.


Nhóm nhà gỗ house_cabin đã có đủ 4 hướng vẽ lại, dùng cho cả 7 căn và giữ nguyên footprint nguồn. Đã kiểm tra trong Unity; xem Docs/cabin-redraw-result.json và ảnh Docs/Previews/Cabins. Nhà tranh, nhà đá và các công trình còn cần xử lý; chưa hoàn tất toàn bộ source.


## Residential grid alignment — 2026-12-08

All 14 current residential placements now use calibrated replacement artwork: seven cabins, three huts and four stone houses. Hut and stone families add eight logical views; three right-hand views use rigid whole-sprite UV reflection of a selected painting, without stretching pixels. Five unique paintings were selected for this group. Exact prompts and provenance are in Docs/ArtReview/residential/prompts.json.

The fixed orthographic view direction determines the building view, independently of camera position. Painted foundation axes follow the 2:1 terrain projection. Source width/depth are retained, including fractional tile sizes; this does not snap every foundation corner to an integer terrain intersection. Public/service/farm buildings remain pending visual replacement.

Unity batch verification completed with exit code 0: FIXED_BUILDING_PROJECTION_PASSED (102 source buildings, 34 live, 170 pan samples), RESIDENTIAL_REDRAWS_PASSED (14 residences, seven new live placements, eight new logical views, max new contact error 0.087027 world units). Reviewed all seven new live screenshots. HUT_WINDOW_REGIONS_PASSED: 32 GPU probes and four legacy false-glow controls; authored pane regions prevent golden straw from emitting at night.

Calibration audit: contour endpoint search now allows 12 pixels while retaining the 3-pixel fitted contour residual and 0.12-world contact acceptance. Cabin maximum measured error is now 0.092193 (supersedes the earlier 0.075441 endpoint estimate); all four cabin views still pass. The weapon-shop independent endpoint estimator was not included in this audit.

Evidence: unity-residential-redraws.log; Docs/residential-redraw-result.json; Docs/hut-window-region-result.json; Docs/Previews/Residential/unity-residence-0.png through -6.png. unity-hut-night.png is a 20:00 capture. The older-named unity-hut-day.png has noon scene lighting but the probe left the window clock at 20:00; do not use it as evidence of daytime window scheduling. GPU probes independently verify the 18:00–23:00 window schedule.

Whole-game native parity, remaining public artwork, interiors, quests, combat and final acceptance remain unfinished. This is a residential exterior group, not full-game completion.

## Tòa thị chính căn lưới — 2026-12-08

Đã cài bốn hướng ảnh mới của tòa thị chính, giữ mặt bằng 12×10, không ép méo ảnh. Unity kiểm tra bốn hướng đạt, sai số chân nền tối đa 0.107294 world; xem Docs/ArtReview/civic/README.md, prompts.json và civic-redraw-result.json. Chưa hoàn thành các công trình còn lại hay toàn game.

## Luật nội thất — 2026-12-08

Đã chuyển kernel C# cho ô đồ nội thất, chỗ trống cửa/vách/hầm, giới hạn giường và collider phòng, đối chiếu nguồn đạt 52.218 so sánh. Xem Docs/INTERIOR-PORT.md và Docs/interior-rules-result.json. Chưa nối vào/ra nhà hoặc dựng phòng trong màn chơi; G06 và toàn goal vẫn chưa hoàn thành.

Renderer nội thất 2026-12-08: sáu mẫu phòng đã render bằng sprite gốc; kiểm tra bounds/collider và giải phóng tài nguyên đạt (Docs/interior-render-result.json). Xem Docs/INTERIOR-PORT.md. Chuyển cửa trong PixelGame, đồ động và lưu nội thất vẫn chưa nối; không tính G06 hoàn thành.

## Cửa nhà đã nối — 2026-12-08

E/G vào/ra 14 nhà Bến Lau, movement/collider phòng riêng, lưu và tiếp tục vị trí trong nhà đã nối. Kiểm tra source proximity 672 trường hợp, runtime cả 14 cửa, 240 bước và khôi phục vị trí đạt; xem Docs/house-entry-result.json và Docs/INTERIOR-PORT.md. Đồ động/quyền sở hữu/rương/nhà công cộng/hang và nhiều nhóm gameplay khác vẫn còn.

## Đồ đạc riêng từng nhà — 2026-12-08

Đã nối snapshot riêng theo ID nhà, prefab đồ động từ source và cập nhật renderer/collider khi thay đổi qua API xem thử. Kiểm tra cô lập nhà, giữ bố trí khi vào lại, serialize/restore và deep-copy rương đạt; xem Docs/interior-state-result.json và Docs/INTERIOR-PORT.md. Chưa có UI sắp đồ, mua/quyền sở hữu và thao tác gửi/rút rương; G06 cùng toàn game còn việc.

Sắp đồ trong mode test: vào nhà → I → Sắp đồ; chọn đồ, dịch từng ô và xoay 90°. Lệnh chọn/dịch/xoay và giới hạn mode test đã kiểm tra (unity-interior-review.log, Docs/interior-state-result.json). GUI click/độ vừa màn hình chưa nghiệm thu; quyền sở hữu và sắp đồ mode thường còn phải nối.

## Mua nhà và quyền sắp đồ — 2026-12-08

Trong nhà → I → Nhà: điều kiện uy tín 10, giá cấp×180, giữ nội thất khi mua; quyền/tiền/uy tín có lưu native. Chủ nhà có Sắp đồ thường theo tầm với và bộ hình nguồn. 384 ca mua +120 preview và runtime đạt (Docs/house-ownership-result.json, unity-house-ownership.log). Nhiệm vụ/thương mại chưa cấp tiền/uy tín, thao tác rương và nhiều nhóm gameplay vẫn còn.

## Rương đã nối — 2026-12-08

Trong nhà thuộc sở hữu → đứng gần rương → I → Rương. Gửi/rút theo sức chứa, giữ phần chưa lấy và lưu riêng từng nhà; bảo toàn trang bị. Đạn đá xếp chồng và lưu/tải đúng vai trò nguyên liệu. 480 ca nguồn + runtime đạt (Docs/chest-transfer-result.json, unity-chest-transfers.log). Kho debug vô hạn, nền kinh tế nhiệm vụ/thương mại, trạm trong phòng và hang vẫn chưa đủ.


Trong Test 999, tab **Ấn Văn → Bộ thử 3 phép** học thử Ánh Lam/Khiên Lá/Cầu Rễ, nạp Nguyên khí và xóa hồi chiêu. Mode test không tốn vật dẫn, không ghi thế giới; thế giới thường giữ chi phí và mở khóa truyện. Chuẩn hình ảnh mới: [Docs/ART-DIRECTION.md](Docs/ART-DIRECTION.md).

## Hồ Gương Trăng (L08)

E/G gần bàn thờ → Nhìn Gương Hồ; cần ban đêm hoặc Mắt Mạch. Bốn đá bước hiện 60 giây, đi đúng thứ tự để đánh thức Lươn Chúa trong đêm. Mảnh Ấn thứ hai rơi sau khi hạ boss, nhặt bằng R. Mắt Mạch đã nối vào Ấn Văn/hotbar/Q và bộ thử 6 phép của Test 999. Chi tiết, bằng chứng và phần còn thiếu: Docs/LAKE-MIRROR-PORT.md.

Mắt Mạch nay hiện cả đường Mạch Lam trong cảnh chơi sau khi hoàn thành nhận Tàn Lửa. Tuyến L01 → L17 → L06 → L15 giữ vệt đứt, hoa văn nền và đốm sáng chạy theo nguồn; xem Docs/LEYLINE-PORT.md.

Rễ Trói và Tia Lửa Lam đã nối vào Ấn Văn/hotbar/Q, dùng hình gốc và tương tác với Slime phục kích/Lươn Chúa. Q nhắm theo con trỏ; Rễ Trói giữ quái 2 giây, boss 1 giây; đạn Tia Lửa Lam có va chạm thực. Bộ thử Test 999 hiện có 6 phép. Xem Docs/OFFENSIVE-SPELLS-PORT.md về phạm vi và phần còn thiếu.

Hang Pha Lê đã nối vào bản chơi chính: G gần cửa (420, -378) để vào; G sát gương để xoay, dùng Ánh Lam tẩy gương bị Mục; mở cửa rồi bước vào buồng để nhặt Mảnh Ấn 3/tượng hổ phách. Lưu/tải tiếp tục đúng vị trí trong hang; G tại vạch cửa để ra. Còn fauna, khai quặng và các loại hang khác. Xem Docs/CAVE-CRYSTAL-PORT.md.

### Unity menu preview

The scene is runtime-generated. In Edit mode, Scene/Game views do not preview the world. Press **Play** to open the start menu, then choose a save slot to enter the map. The start menu has a runtime camera; after a world loads, the fixed 2.5D world camera takes over. The Built-In Render Pipeline notice is a Unity 6 deprecation warning, not a startup failure.
