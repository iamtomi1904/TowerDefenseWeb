# Trạng thái chuyển nền tảng — 11/12/2026

## G11 — migration schema save Unity v1 → v2 — 12/12/2026

- `Saves.Load` nay chấp nhận schema hiện hành v2 và nâng save v1 (kể cả JSON cũ không ghi `version`) trong bộ nhớ; các mảng tiến trình/địa danh mới và các mảng mở khóa trong `chapterUnlocks` được chuẩn hóa thành rỗng khi trường bị thiếu.
- Nếu `questProgress` có version không hỗ trợ, Unity từ chối bản đó để thử `.bak`, tránh nạp một phần rồi ghi đè tiến trình. Save phiên bản tương lai không hỗ trợ cũng bị từ chối.
- Migration không ghi đè file khi chỉ tải. Lần lưu kế tiếp ghi schema v2 bằng cơ chế `.tmp`/`.bak` đang dùng, để giữ bản cũ có thể khôi phục.
- Chỉ rà source; chưa chạy compile/runtime hoặc kiểm tra file save thực. Không hỗ trợ import localStorage/web save, không nâng `worldGeneration` của web và không chứng minh mọi kiểu save đời cũ. G11/G12 vẫn mở.

### Menu save không đọc ổ đĩa mỗi frame — 12/12/2026

- `PixelHud.DrawMenu` trước đây gọi `Saves.Load` cho cả ba ô mỗi lần Unity vẽ OnGUI. Nay trạng thái được cache một lần khi mở menu và vô hiệu hóa sau lưu, quay về menu hoặc bắt đầu lại Play session.
- Nếu file chính/bản backup tồn tại nhưng không nạp được, ô hiện là “Bản lưu không đọc được”; Chơi tiếp bị khóa và Tạo mới yêu cầu xác nhận ghi đè thay vì báo ô trống.
- Nếu lần ghi đầu bị ngắt sau khi tạo `.tmp` nhưng trước khi đổi tên, loader thử file tạm sau file chính và `.bak`; file tạm hỏng hoặc quá lớn vẫn bị bỏ qua.
- Writer nay cũng giới hạn serialized save ở 64 MiB trước khi chạm file; nếu serialize/ghi/thay file thất bại, UI báo lưu không thành công thay vì báo đã lưu. Bản chính cũ chỉ được thay sau khi file tạm ghi xong.
- Chỉ sửa/rà mã nguồn; chưa đo frame time hoặc thao tác Unity. Luồng hiển thị và xác nhận vẫn cần đối chiếu sau.

## Bản đồ khám phá — khu vực dự phòng làng — 12/12/2026

- Exporter tạo `map-districts.json` trực tiếp từ 24 mục `VILLAGE_DISTRICTS` của source web; icon pixel cho ruộng và chuồng được tạo cùng bộ icon bản đồ.
- Unity nối vùng màu, viền, biểu tượng và nhãn va chạm theo source. Chỉ hiện sau khi tâm và bốn góc đã khám phá; ẩn fallback khi công trình công cộng tương ứng đã tồn tại.
- Dò POI được chuyển khỏi cập nhật riêng của câu đố tháp sang nhịp chơi ngoài trời bình thường; nhịp rà điểm là 0,75 giây và thị trấn đủ điều kiện hiện được phát hiện trong bán kính 40, lộ 120 bước như source.
- Xuất dữ liệu thành công (`EXPEDITION_MAP_EXPORTED 6 60 41`). Chưa compile/kiểm tra Unity GUI; phần này chưa nghiệm thu hình ảnh.

## Bản đồ khám phá và manh mối Khải — 11/12/2026

- Tại Trại Thợ Săn L10, trang cuối nhật ký của Khải nay tạo cờ `hunterTrail` có lưu, nhận Bùa Xương/Túi Cát Đỏ, mở hint Đồi Sói và mục F3 trong nhật ký. Ba vật chứng gốc bị ẩn sau khi đọc và được khôi phục theo save; bản đồ hiện dấu/nút căn giữa cửa Hang Sói (270, 300) cho tới khi nhiệm vụ cứu Khải hoàn tất.
- Sau khi lưu `summitSurveyed`, bản đồ có nút căn giữa Cây Mẹ, Đền Chìm và Cổng Nguyệt. Những nút này chỉ đổi khung nhìn, không dịch chuyển nhân vật.
- Chưa chạy Unity compile hoặc kiểm tra giao diện theo yêu cầu dồn kiểm tra về cuối. Các mục map còn thiếu ghi ở `Docs/EXPEDITION-MAP-PORT.md`; không coi G10 hay bản port hoàn thành.

## Ranh giới sinh vật hoang dã — 11/12/2026

- Đồng bộ thêm luật `spawnAllowed` của bản web: fauna thường và Hươu Bạc đều bị chặn sinh mới/di chuyển vào vùng thị trấn đủ điều kiện, vùng nhà động của người chơi theo bán kính từng cấp nhà, và vùng quanh công trình ngoài trời người chơi đã đặt.
- Ranh giới thị trấn dùng `NativeTerrainField`; nhà dùng toàn bộ cửa nhà người chơi sở hữu theo bán kính từng cấp; công trình dùng các trạm ngoài trời hiện có trong `Craft.Stations`. Callback được gắn sau khi khôi phục quyền sở hữu nhà, trạm và công trường trong `StartWorld`.
- Rà thêm ánh xạ `session.structures`: Unity bỏ qua trạng thái `unavailable` khi tính ranh giới vì luật web không lọc trạng thái; nội thất vẫn bị loại qua `room`, tương ứng với việc đồ trong nhà không thuộc danh sách công trình ngoài trời. Danh sách `Craft.Stations` được dùng làm nguồn cấu trúc ngoài trời trong port.
- Phần này chưa chạy Unity compile hoặc kiểm tra runtime theo yêu cầu hạn chế test. Chưa tuyên bố toàn bộ fauna đã parity.

## Cân lại độ sáng cảnh đêm — 11/12/2026

- Quan sát trực tiếp Game View Unity lúc 02:38 cho thấy cây/nền ngoài vùng đèn vẫn chìm tối dù `_NightExposure` trước đó đã đạt 1.32. Đã nâng fill đêm dùng chung (hemi +0.42, fill hướng +0.30, moon diffuse +0.68), exposure post-process lên 1.75 và giảm mức tối sprite ban đêm từ 0.76 xuống 0.90. Palette trời và công thức emission thần thoại được giữ riêng.
- Sau lượt chỉnh đầu (exposure 1.45, fill 0.90), ảnh 23:00 vẫn tối; lượt chỉnh cuối tăng các mức như trên. Đã dừng/chạy lại Unity, vào Test 999 và xem trực tiếp Game View lúc 23:01: đường, nền và tán cây đọc được hơn, Đèn Hiệu vẫn tách sáng; cảnh giữ tông đêm. Chưa kiểm tra Hồ Bạc/biome khác hoặc bloom dưới các hiệu ứng mạnh, nên không tính hoàn tất G10.

## Nối lịch NPC dịch vụ Bến Lau — 11/12/2026

- Các NPC `town:origin:npc` và `town:origin:host` có endpoint hợp lệ nay được chuyển sang runtime di chuyển; scheduler lấy đúng role merchant/smith/elder cùng home/work của placement và chạy lịch ngày/đêm nguồn. Người trực quầy có service ID vẫn đứng tại điểm dịch vụ như source web; NPC đã tuyển và cư dân công cộng giữ các nhánh lịch/care riêng.
- Chưa kiểm tra tuyến/ảnh trực tiếp trong Unity; các NPC xuất hiện có điều kiện, phản ứng, hội thoại, roster và nghiệm thu toàn G05 vẫn cần đối chiếu. Không coi việc nối scheduler là nghiệm thu đầy đủ NPC Bến Lau.

## Kết nối thú săn đuổi với hồi phục — 11/12/2026

- Hồi máu thụ động native nay nhận diện động vật có sát thương đang đuổi hoặc lên đòn trong tầm giao chiến; dùng vùng an toàn, cự ly riêng cho chase/windup và chênh cao để tránh báo nguy hiểm xuyên địa hình. Kết nối qua `SurvivalThreatNearby` cùng Slime rêu và Lươn Chúa.
- Chưa chạy test hoặc kiểm tra trận chiến bằng tay. Các luật tấn công, nhận sát thương, sinh vật khác và nghiệm thu toàn G07/G09 còn mở.

## Đồng bộ hệ số di chuyển sinh tồn — 11/12/2026

- `PixelGameMovement` nay lấy hệ số chậm do đói/khát qua `SourceSurvivalNeeds.MoveFactor`; điều kiện chạy nước rút cũng dùng `SourceSurvivalNeeds.CanSprint`. Như vậy ngưỡng và mức phạt chuyển động nằm cùng luật native thay vì bị lặp riêng trong adapter Unity. Dự phòng giữ hành vi cũ trước lúc khởi tạo survival runtime.
- Đây là gom nguồn luật, không đổi tốc độ theo thiết kế. Chưa chạy test theo yêu cầu hạn chế test.

## Sửa hướng dẫn tương tác công trình — 11/12/2026

- `PixelGame.Interact` không còn báo sai rằng nội thất/NPC đang chờ chuyển từ web. Khi đứng gần công trình mà chưa chạm đúng cửa, dịch vụ hay NPC, thông báo giờ chỉ tên công trình và chỉ người chơi đến cửa để vào. Luồng vào nhà và các tương tác dịch vụ hiện hữu vẫn được xử lý trước thông báo dự phòng.
- Đây là sửa thông tin hướng dẫn ở trạng thái tương tác dự phòng; không thay đổi luật mở cửa hay tự coi các NPC/dịch vụ còn thiếu đã hoàn tất. Chưa chạy test theo yêu cầu hạn chế test.

## Đã chuyển và hoạt động bằng C#

| Hạng mục | Phạm vi |
|---|---|
| Renderer | Sprite quad cố định, lọc Point, camera trực giao; địa hình chunk; water shader; emission theo giờ. Geometry/transform/UV/calibrated ground contacts của địa danh và Bến Lau lấy từ bộ dựng web, ánh xạ Z tại biên render. |
| Bộ sinh C# | Height profile, hydrology, Hồ Bạc/thác/suối nối, biome/climate, nền làng/courtyard, town site sampler, stair/ramp, weighted A* roads, surface và habitat; 3.432 điểm × 6 seed, 120.120 phép đối chiếu với web đều đạt. |
| Rừng tự nhiên | WorldPropGenerator C# giữ candidate, khoảng cách giữa loài, footing, biome/soil, vùng cấm làng/địa danh và ID; 51 template gốc, thông tuyết, tỷ lệ/tint theo ID, bóng silhouette theo sáng; đối chiếu 52 chunk/4 seed và thứ tự tải đảo ngược đều đạt. |
| Nhân vật | Ghép lớp pixel C# từ atlas gốc; hai nhân vật, 22 hành động × 4 hướng × 4 frame; thay lớp trang phục |
| Túi / hotbar / trang bị | Cộng dồn, tách UID trang bị, giới hạn sức chứa, độ bền, 9 ô hotbar, lưu/khôi phục |
| Chế tạo | 211 định nghĩa, vật liệu/đầu ra, trạm gần người, thời gian, fuel và hoàn vật liệu khi hủy |
| Lưu thế giới | 3 ô riêng, JSON + backup thay thế nguyên tử, autosave; test không lưu |
| Di chuyển | Đi/chạy/nhảy/bơi, sweep/slide/push, bậc tháp và dock, đường làng; còn platform quest/puzzle khác, dynamic colliders và nghiệm thu toàn tuyến với web. |
| Tài nguyên | Điểm chương 1 ngoài trời, drop cây/quặng và giới hạn giờ/trăng/dụng cụ của tài nguyên nguyệt |
| Lore / catalog | 477 vật phẩm, tên địa danh, 11 nhiệm vụ chính và nhiệm vụ phụ giữ nguyên dữ liệu gốc |

## Chỉ giữ dữ liệu, chưa tương đương logic game web

- Nhiệm vụ: đã nối một số chương/nhánh và trạng thái phép; vẫn thiếu các chương/nhánh còn lại, puzzle, boss, rune/phép và Cân Bằng Mạch. Không tự đánh dấu hoàn thành bằng cách bấm UI.
- NPC Bến Lau: 30 ambient actor, 10 cư dân công cộng, chủ tiệm/thợ rèn/trưởng làng/ngư dân và người đón tiếp có lịch ngày/đêm runtime đã được nối; người trực quầy vẫn neo tại dịch vụ đúng source; thương mại/quest book có một phần. Còn NPC xuất hiện theo điều kiện, phản ứng/hội thoại/quest state đầy đủ, roster lưu/khôi phục và nghiệm thu route/giao diện. Không coi cả đời sống Bến Lau đã hoàn thành.
- Nội thất/vào nhà/hang/kho/nhà sở hữu đã có nhiều phần runtime; còn shell động cấp bốn, nhà công cộng/hang và các phần được liệt kê trong G06. Xây dựng/chăn nuôi mới vẫn đang tạm gác; phần nông trại đã nối theo các mục kế hoạch nhưng chưa tương đương đầy đủ.
- Gameplay chiến đấu đã nối một phần: Slime rêu, Lươn Chúa, một số phép, cung với projectile/mesh bay, AI/săn động vật, câu cá và thao tác của một số landmark. Còn phần lớn mob/loài/boss, luật wildlife đầy đủ, kiểm tra trực tiếp cung/đạn và nghiệm thu UI/feedback; atlas hành động không đồng nghĩa mọi hành động đã có gameplay.
- Đói/khát, buff/thức ăn, sửa đồ, fuel/nước chế tạo, recipe gate và một phần sức chứa/trang bị đã có runtime. Còn chuyển khóa recipe từ nhiệm vụ, luật sinh tồn/combat còn thiếu, phần UI và đối chiếu save/gameplay toàn bộ.
- Nhựa liễu và bụi cổ vật dùng điều kiện Cân Bằng Mạch, Linh Lực, Bình Nguyệt và Ấn Nhãn theo từng loại. HUD hiển thị điều kiện ánh trăng còn thiếu khi đến gần. Bản đồ tính pha theo đêm trước lúc 00:00–05:59 và báo khung giờ thu nhựa liễu, cánh sen bạc. Xem PixelChapterHarvest.cs và SourceChapterHarvest.cs.

## Giới hạn bản đồ / hình ảnh

- Cảnh chơi đã tính độ cao/mực nước bằng `NativeTerrainField`, không đọc terrain snapshot. Bộ sinh số học đã đối chiếu cả seed ngoài ba seed mẫu. Menu còn giới hạn **20261125, 42, 701** vì scene và các hệ thống còn lại chưa sinh đầy đủ cho seed tùy ý.
- Cây/quặng tự nhiên đã chuyển sang `NativeForestGenerator`/`NativeForestView`, không dùng dữ liệu rải gần đúng. Kích thước, pivot và atlas UV lấy từ `buildPropTemplate` web; có 51 phép kiểm tra template và 554 vị trí/ID/tỷ lệ đối chiếu trên 52 chunk. Bóng giữ projection silhouette, vùng gần 48 đơn vị và công thức hướng sáng của web. Chưa chứng minh toàn bộ ánh sáng/normal mapping, wind shader và tương tác harvest/loot của game web.
- `ExactScene` giữ geometry, world matrix, UV, màu instance và ground contacts gốc cho địa danh/Bến Lau ở trạng thái khởi đầu. Runtime gộp mesh theo material/ô không gian, không đổi kích thước. Custom ShaderMaterial, points/lines và các animation/state variants chưa được render/tích hợp đầy đủ. Những hiệu ứng chưa chuyển không được thay bằng mặt phẳng trắng.
- Nền đã có blend atlas theo family, rune đá di tích và cánh hoa Hồ Bạc trong `ChapterGround.cginc`; mesh bậc/plaza dùng thuật toán gốc (21 chunk/20.412 đỉnh đã đối chiếu). Unity và Three chưa được so ảnh ở cùng camera/giờ/seed nên phần này chưa được nghiệm thu hình 1:1. Shader địa hình gốc không có normal map; `ExactStandard` dùng normal map của các mesh có nguồn cung cấp.
- Camera khởi tạo Unity nay dùng orthographic size 15 như `camera.ts` (trước đó Unity là 11, làm khung nhìn hẹp hơn). Góc 45°, pitch 30°, khoảng cách camera và tiêu điểm đã khớp công thức nguồn. Seed mặc định 20261125 và vị trí bắt đầu (2.4, 2.4) cũng khớp giữa web và Unity; cần render đối chiếu để xác nhận pixel parity toàn cảnh.
- Ghi chú Editor/Safe Mode và entitlement ở các lần mở trước là lịch sử, không phải trạng thái compile hiện tại. Chưa có lần mở/biên dịch Unity mới trong lượt này để xác nhận trạng thái Editor; không dùng cảnh báo Built-In Render Pipeline deprecated làm bằng chứng lỗi compile.
- Atlas nền chương 1 dùng PNG gốc, shader có blend và họa tiết riêng; thời điểm nhấp nháy rune vừa được nối vào đồng hồ scene. Các custom effects/animation và chất lượng ánh sáng của renderer Unity vẫn cần đối chiếu với web; chưa có ảnh nghiệm thu cuối.
- Số ô túi hiện 32. Thời gian ngày hiện 45 giây thực/giờ game; các giá trị gameplay này phải đối chiếu source web trước khi coi là parity.
- Admin test hiện dựa Editor/development build, chưa có xác thực tài khoản admin như ứng dụng hoàn chỉnh.

## Tiếp tục chuyển theo nhóm nguyên vẹn

1. Hoàn thiện mesh/lighting của terrain, normal mapping và chuyển động lá; giữ nguyên bộ sinh terrain/rừng cùng kích thước template gốc đã đối chiếu.
2. Bến Lau: layout + nền/sân/rào, công trình, NPC, nội thất và tương tác/dịch vụ.
3. Nhiệm vụ/rune/puzzle/combat/AI; điều kiện lưu và hồi phục thế giới.
4. Ánh sáng, hiệu ứng địa danh, nước/thác, fauna và giao diện hoàn thiện.
5. Chuyển save web có kiểm soát và kiểm tra parity cuối. Chưa thay thế game web trong lúc còn các mục trên.

## Bằng chứng nhóm bộ sinh và kích thước

- `terrain-parity-result.json`: bộ lấy mẫu gốc từ source web ở sáu seed, gồm cả negative và int32-max; kiểm tra height/water/slope/channel/biome/ground/road/surface/habitat. Chỉ chứng minh các phép tính đó.
- `scene-dimensions-result.json`: kết quả so kích thước geometry/transform xuất từ scene web với phép chuyển tọa độ trong C#. Chỉ dùng sau khi lệnh xác minh thành công; không suy ra rằng mọi effect hoặc toàn game đã tương đương.
- `forest-parity-result.json`: 52 chunk/4 seed, 554 prop × hai thứ tự tải, 51 template và 12 trường hợp hướng bóng từ web. Bản runtime còn kiểm tra đã nối rừng native và không còn placement rải gần đúng.
- `COMPLETION-PLAN.md`: giữ nguyên các nhóm còn lại của mục tiêu, chưa đánh dấu toàn bộ hoàn thành.


## Cập nhật lớp phủ bản đồ

- Cỏ/lá rụng procedural và cây ven nước bổ sung đã chuyển sang C#, cùng quy tắc web; xem `FOREST-MIGRATION.md` và `understory-parity-result.json`.
- Cỏ/lá gộp một mesh/chunk, có shader gió và ép cỏ quanh người. Cây ven nước dùng batch sprite tự nhiên, cùng kích thước/pivot/UV.
- Camera hiện lấy yaw/pitch/distance/default zoom của WorldCameraController; đã bỏ offset tự chọn trước đây và xuất lại scene theo hướng đúng. Tracking lead theo vận tốc đã chuyển; rung ngắn đã nối cho va chạm/thu hoạch và các callback sát thương combat hiện có. Pixel-post vẫn cần đối chiếu đầy đủ.
- Nước/sóng/bọt/lá mặt nước, ánh sáng/PBR, hiệu ứng địa danh và toàn bộ gameplay còn tiếp tục. Các kiểm tra dữ liệu từng nhóm không chứng minh toàn map đã khớp 1:1.


## Cập nhật nước sông / bờ

Mặt nước cơ sở đã chuyển về plane theo nhân vật cùng texture, UV trôi, glint/ripple từ web; bỏ nước ghép từng ô. Sóng mép bờ và lá nổi sinh bằng C#, giữ dữ liệu template gốc và gộp mesh/chunk. Xem `WATER-MIGRATION.md` và `water-parity-result.json`. Nhóm này chưa hoàn thiện nước/hiệu ứng riêng từng địa danh và PBR/ACES.


## Cập nhật shader Hồ Bạc / Thác Tơ Bạc

ExactScene đã phân loại và nối shader nước thượng nguồn/thác cùng bồn thác theo uniform gốc. Công thức lấy từ terrain-waterfall.ts, giữ hồ tĩnh, thác/suối/bọt động, nước hồ sáng ban đêm và đảo dòng 18:00–18:30. Có fixture 26 trạng thái StoryWorld.update; xem WATER-MIGRATION.md. Còn atlas FX, ánh trăng và flora/fauna glow, tương tác rương/lối đi thác và PBR/renderer toàn cảnh. Không đánh dấu toàn nhóm nước/địa danh hay toàn game đã hoàn thành.


## Cập nhật thực vật Hồ Bạc native

Kế hoạch vòng cây/hoa/cỏ/thủy sinh/sen/đèn đã chuyển sang SilverLakePlants và NativeSilverLake, giữ lọc ground/water và lối bậc, hình/pivot/scale gốc. Gộp mesh theo loại, có sen bob và shader glow/depletion. 4 seed/5.504 pose đối chiếu nguồn đã đạt; runtime render và kiểm tra glow/depleted đã chạy. Xem LAKE-PLANTS-MIGRATION.md. Callback depletion còn chờ nối gameplay; côn trùng/nai/cánh hoa/ánh trăng và hiệu ứng khác còn tiếp tục.


## Cập nhật côn trùng Hồ Bạc

NativeLakeInsects/LakeInsectFlight đã thay snapshot 54 bướm/chuồn chuồn L22: giữ đường bay, scale/flip, atlas wing rate và glow ban đêm. Có fixture 4 seed/1.080 pose/8.640 đỉnh và kiểm tra render riêng wing/flight/glow đã đạt. Xem LAKE-INSECTS-MIGRATION.md. Cánh hoa, ánh trăng, nai và hệ sinh thái/gameplay đầy đủ vẫn chưa xong.


## Cập nhật cánh hoa Hồ Bạc

LakePetalMotion/NativeLakePetals đã thay 312 snapshot L22 bằng hai mesh động cho 240 cánh rơi và 72 cánh trôi. Giữ wet/dry, tán lê, hình dạng, kích thước, spin và fade lặp gốc. Fixture 4 seed/7.488 pose/44.928 đỉnh và GPU render đã đạt; xem LAKE-PETALS-MIGRATION.md. Còn ánh trăng/sparkles, nai, gameplay tài nguyên và renderer/logic toàn game.


## Cập nhật light card / sparkle Hồ Bạc

NativeLakeLight và LakeLightLayout đã nối 8 card ánh trăng/halo và 768 sparkle ở seed chính, giữ hình học/seed gốc và shader động. Fixture 4 seed và GPU render đã đạt; xem LAKE-LIGHT-MIGRATION.md. SourceFillIntensity đã được nối vào ánh sáng point-fill của shader Standard/Lambert; đã xem trực tiếp L22 Hồ Bạc trong Test 999 ở 08:00 và 23:00. Chi tiết runtime kiểm tra tại mục “Ánh trăng Hồ Bạc chiếu vật thể” bên dưới. Còn lighting/PBR/normal/ACES, nai, gameplay tài nguyên và toàn bộ các nhóm logic chưa chuyển.


## Cập nhật đàn nai Bạc

SilverStagPopulation/NativeSilverStags đã chuyển home/ID, AI đi/nghỉ/ăn cỏ/né người, atlas theo hướng và glow/glints; nối active/dormant/cooldown vào WorldSave. Đối chiếu 4 seed/3.600 bước cùng hit backend, save/restore/dormant/respawn và 24 trường hợp sprite đã đạt, runtime cảnh có 7 con. Xem SILVER-STAG-MIGRATION.md. Ghi chú cũ về click combat/loot pickup đã được thay bằng nhóm `Silver stag melee` trong `COMPLETION-PLAN.md` ngày 10/12: chọn nai bằng chuột, đánh cận chiến, áp sát kiểm tra lại tầm/vũ khí, xử lý loot/XP; logic nhặt vật phẩm dùng chung `NativeGroundLoot`. Còn ward/farm/lure đầy đủ, normal/PBR, visual gameplay acceptance và nghiệm thu toàn hệ fauna.


## Cập nhật ground loot / nhặt nguyên liệu

GroundLoot/NativeGroundLoot đã nối vật phẩm rơi, nhặt R/tự nhặt, partial/full bag, timer và lưu cùng WorldSave. Harvest tự nhiên hiện dùng 65 profile nguồn cùng 3.835 cấu hình công cụ, stamina/độ bền, lượt rơi xác định, chu kỳ drop và hồi sinh theo ngày/khoảng cách; bằng chứng kiểm tra nguồn/native có ở nature-harvest-result.json. Vật phẩm vẫn rơi xuống đất theo luật nguồn. Còn nghiệm thu hình động tác/feedback và khóa không chồng harvest-combat sau khi tích hợp; quest/gear pickup cũng chưa đủ. GROUND-LOOT-MIGRATION.md chỉ mô tả nhóm nhặt đồ, không còn là mô tả đầy đủ cho harvest. Runtime/shader/transfer checks đã đạt; toàn combat, inventory rules, story và renderer vẫn còn tiếp tục.


## Sửa phạm vi tải map theo camera

Đã thay vùng tải cố định 5×5 chunk bằng quy tắc `openworld/streaming.ts` cho cả địa hình và rừng: radius phụ thuộc zoom/aspect, tải lại khi radius đổi dù nhân vật đứng yên, giới hạn zoom theo web. Ví dụ 16:9, zoom 11: radius 3 (7×7), thay vì radius 2. Đây là sửa vùng hiển thị; không phải bằng chứng toàn map đã khớp 1:1. Vẫn còn shader/lighting, hiệu ứng địa danh và state variants chưa chuyển đủ.


## Cập nhật sampler vật liệu địa danh

ExactScene đã giữ wrapS/wrapT gốc từng kênh ảnh; 7.446 mesh trên ba seed cần ảnh lặp, trước đây bị Clamp làm kéo mép họa tiết. Cache vật liệu phân biệt sampler, texture lặp có bản sao riêng. Content tự tải lại texture đã bị Unity giải phóng khi đổi scene. `scene-sampler-result.json`: 66.453 mesh, 648 tổ hợp vật liệu được kiểm tra, đạt. Runtime/render đã chạy thành công (unity-scene-samplers-verified.log, exit 0); ảnh `Previews/unity-watchtower-materials.png` đã kiểm tra trực quan, họa tiết gạch hiện trên tháp và cầu thang. Chưa coi lighting/PBR, shader đặc thù và toàn map đạt tương đương.


## Atlas địa hình và rune đêm

Đã bỏ vẽ lại atlas nền/vách bằng C#; dùng đúng canvas từ hàm web xuất thành PNG. Kiểm tra Unity đối chiếu 66.560 kênh RGBA, không có pixel sai (ground-texture-result.json). Rune nền dùng nhịp silverLakeNightStrength gốc. Render ngày/đêm của Tháp Canh đã chạy, ảnh `Previews/unity-ground-day.png` và `unity-ground-night.png`; log `unity-ground-textures.log` exit 0. Chỉ xác nhận dữ liệu ảnh/sampler và chuyển uniform; ánh sáng, tone mapping và trình bày toàn cảnh chưa tương đương đầy đủ.


## Quầng sáng di tích / tia trăng Cổng Nguyệt

Đã chuyển ba công thức ShaderMaterial gốc sang LandmarkLight: towerRelicHalo, moonGateHalo, moonGateBeam. Export giữ 39 mesh tương ứng trên ba seed, gồm tia trăng bị ẩn trong snapshot ban ngày nhưng phải tự hiện khi đêm. GPU kiểm tra sáu trạng thái ngày/đêm đạt, runtime và render Tháp Canh đạt; xem landmark-light-result.json và unity-landmark-light-final.log (exit 0). Các custom shader ẩn khác vẫn được thống kê là chưa hỗ trợ trong ExactScene (nhiều phần Hồ Bạc đã có renderer native riêng); không coi toàn hiệu ứng/story-state hoàn tất. Point-light vật lý lên các bề mặt chưa chuyển.


## Cánh hoa động Cổng Nguyệt

NativeMoonPetals thay snapshot 220 cánh hoa, một mesh/1.100 đỉnh, giữ công thức rơi/hướng về tâm/spin/fade của web và vùng hoạt động 150 đơn vị. 4 seed/4.400 pose đối chiếu nguồn, sai số lớn nhất 1.14e-13; runtime xác nhận 1.100 đỉnh thay đổi sau một giây. Render `Previews/unity-moon-garden-petals.png` đã kiểm tra; log unity-moon-petals-final.log exit 0. Xem moon-petal-result.json. Côn trùng/sparkles/depletion và ánh sáng vật lý của vườn chưa chuyển đầy đủ.


## Côn trùng động Cổng Nguyệt

Đã chuyển 54 cá thể theo đúng SilverLakeInsects với vùng vườn nguyệt 38×31, giữ atlas nhịp cánh/hướng bay/halo. Shader state riêng cho từng đàn tránh xung đột với Hồ Bạc. Đối chiếu 4 seed/1.080 pose/8.640 đỉnh đạt (max 1.53e-5); đối chiếu Hồ Bạc cũ vẫn đạt. GPU xác nhận wing/flight/night thay đổi, ảnh `Previews/unity-moon-insects-scene.png`; log unity-moon-insects.log exit 0. Xem moon-insects-parity-result.json và moon-insects-render-result.json. Còn sparkle, depletion/plant glow đầy đủ và lighting vật lý của vườn.


## Thực vật Cổng Nguyệt theo giờ

NativeMoonPlants thay 186 snapshot cây/cỏ/hoa/tàn tích seed chính bằng 9 batch giữ ảnh/pivot/flip gốc, lọc ground/water bằng C#. Shader chuyển glow nền .25 + night×3 và lunar depletion. Callback depletion có sẵn, chưa nối gameplay tài nguyên hoàn chỉnh. Đối chiếu 4 seed/2.956 pose/11.824 đỉnh đạt; GPU phát sáng và depleted thay đổi lần lượt 19.874/8.468 pixel. `moon-plants-result.json`, `unity-moon-plants.log` exit 0; ảnh `Previews/unity-moon-garden-native.png` đã kiểm tra. Còn sparkle, point-light vật lý, tone mapping và toàn gameplay.


## Lấp lánh Cổng Nguyệt

Đã nối 318 sparkle của seed chính bằng một mesh, vị trí theo cây/thực vật, shader 4 pixel và clock vườn riêng. Đối chiếu 1.264 điểm trên 4 seed đạt; GPU xác nhận đổi nhịp (881 pixel), thử ghi clock toàn cục khác không làm thay đổi hình. Runtime/render đạt, log unity-moon-sparkles.log exit 0; xem moon-sparkles-result.json và ảnh Previews/unity-moon-sparkles-scene.png. Vườn còn point-light vật lý, state truyện/depletion gameplay và renderer/tone mapping toàn cảnh.


## Presentation HDR / bloom / ACES

Camera chính đã nối PixelPresentation: HDR linear từ shader cảnh → glow nửa độ phân giải → bloom .24 → ACES exposure 1.12 → sRGB, cùng PixelPost web; không giảm kích thước render/pixel. Bộ lọc memory có API, chưa nối dream gameplay. Shader cảnh chuyển chế độ đầu ra theo camera để giữ HDR qua blend. GPU kiểm tra 5 màu ACES (max sai số 3.58e-7), bloom HDR và memory đạt; thử bật/tắt component trên camera thay đổi 57.600 pixel, chứng minh đã chạy trong cảnh. Runtime render đã kiểm tra ảnh unity-origin.png; log unity-presentation-final.log exit 0. Chưa đồng bộ toàn ánh sáng PBR/normal, point lights, sky/weather và state truyện.


## Đồng hồ / bảng màu trời

Đã sửa nhịp về 1.200 giây/ngày và giờ bắt đầu thế giới mới 08:00; save cũ giữ giờ lưu. SkyPalette chuyển sáu key gốc, nội suy và lượng tử mã màu đúng phép chuyển Three.js; NativeSky dựng sphere gốc và đổi màu trời/tint đêm liên tục. 105 trạng thái/2.105 phép so sánh cùng qua ngày đạt (max 1.33e-15), render trời ngày/đêm đạt; sky-clock-result.json, unity-sky-clock-final-verified.log exit 0. Bài render cô lập dùng far=600 để nhìn mặt trong sphere, sau đó khôi phục far=300 của camera web; không dùng test này để khẳng định cầu trời luôn thấy trong gameplay. Background fog color vẫn cập nhật theo source. Ánh sáng PBR trên vật thể, sao/trăng, thời tiết và fog shader còn thiếu.


## Sao / mặt trăng native

NativeCelestial đã nối 400 sao, opacity theo đêm, ảnh trăng 16×16 và quỹ đạo/lookAt gốc. Đối chiếu 1.305 thành phần từ source (400 vị trí sao + 7 tư thế trăng và đỉnh plane) đạt, max 1.07e-5. Render cô lập sao và trăng đã kiểm tra ảnh, ngày/đêm đổi 926 pixel sao. `celestial-result.json`, log unity-celestial.log exit 0. Bài render hướng camera lên trời riêng; camera chơi vẫn giữ góc và tầm nhìn web. Còn ambient motes, weather, fog và lighting vật thể.


## Thời tiết lưu được / mưa tuyết native

Đã nối WorldWeather với nhiệt độ biome, RNG/timer và lưu thế giới. NativeRain chuyển 420 đoạn mưa/tuyết, cùng Float32/RNG/reset/drift, màu và fade gốc. Cloud blend nối tint trời, còn cloud/fog shader và lighting thực chưa xong. 80 bước thời tiết có lưu/tải mỗi bước và 15.120 tọa độ mưa/tuyết đối chiếu nguồn đạt (max 2.28e-13). GPU chuyển động/đổi tuyết/ẩn trời quang đạt; weather-result.json, unity-weather.log exit 0, ảnh Previews/unity-rain.png và unity-snow.png đã kiểm tra. Chưa nối vào nhà/hang và toàn bộ ảnh hưởng sinh tồn của weather.


## Bóng mây / sương bản đồ

Đã nối bóng mây trên top/side terrain theo công thức gốc và fog smoothstep theo view depth, giữ khoảng gần/xa theo radius, weather fog 50–85. Snapshot material.fog được xuất riêng để tránh phủ các vật liệu không có fog; FX shader/sao/trăng giữ nguyên. GPU đối chiếu 135 giá trị cloud/fog đạt (max 1.54e-5); render cảnh xác nhận cloud/fog hoạt động, ảnh Previews/unity-atmosphere-fog.png đã xem. atmosphere-result.json, unity-atmosphere-final.log exit 0. Còn renderer bóng phụ, normal/PBR/physical point-light và toàn gameplay chưa chuyển.


## Chuẩn bị dữ liệu lighting gốc

Đã giữ normal hình học, roughness/metalness/normalScale/normal UV/side/layer/shadow flags trong export; mesh địa danh dùng inverse-transpose normal, terrain/ramp/stair và billboard rừng có normals. Chưa bật PBR mới, nên chưa khẳng định ánh sáng vật thể thay đổi đúng web. Kiểm tra 66.453 mesh/199.359 mẫu normal đạt (max 1.20e-7), 20.412 đỉnh terrain đối chiếu cặp vị trí+normal đạt; runtime xác nhận normals trên 423.925 đỉnh thuộc các mesh mục tiêu. geometry-normals-result.json và unity-geometry-normals-verified.log exit 0. Các renderer unlit phụ không nằm trong yêu cầu normal này.


## Nguồn sáng chính Lambert

ExactScene đã nối shader riêng cho MeshLambertMaterial, tính hemisphere + sun/fill theo layer nguồn, BRDF 1/PI và emission đúng cấu trúc nguồn. GPU 672 thành phần màu đối chiếu nguồn đạt (max 8.33e-8); 126 batch Lambert runtime được dựng, có kiểm tra ngày/đêm. lambert-lighting-result.json, unity-lambert-lighting.log exit 0. Chưa có đầy đủ point light, shadow map và PBR; không coi toàn lighting đạt.

## Sửa nhà Bến Lau dựng mép / sai mặt

Phát hiện và thay các mặt nhà snapshot phụ thuộc camera bằng NativeGroundedBuilding theo buildingGroundGeometry/updateGroundedBuilding. Giữ bốn ảnh/normal, contact calibration, footprint và tỷ lệ ảnh gốc; đổi hình học/ảnh khi camera đổi quadrant, không ép ảnh. 102 bản nhà trên 3 seed × 4 mặt = 408 trường hợp so sánh đạt, max 7.87e-6; 34 nhà runtime cập nhật sau camera follow. Ảnh Previews/unity-town-grounded-buildings.png và unity-town-grounded-close.png đã kiểm tra, không còn nhiều nhà trung tâm mỏng như tấm giấy. grounded-building-result.json, unity-grounded-buildings.log exit 0. Còn cửa sổ/hiệu ứng, nội thất, NPC/interaction và toàn bộ phần chưa chuyển.


## Sửa NPC hiện nguyên sprite sheet

Các cụm vệt đen quanh đài phun được xác định bằng render tách lớp: chúng là atlas NPC 8×4 bị vẽ nguyên tấm, không phải cây trồng. NativeVillageActors đã thay snapshot bằng 30 nhân vật/6 batch, giữ ô atlas, geometry, scale người lớn/trẻ em và normal gốc. villageLifePose, vòng hát 24+6 giây, múa 15+10 giây, watcher/rest và hopscotch đã chuyển. 1.980 trạng thái pose/hop, 120 góc UV nguồn và GPU animation đạt; village-actors-result.json, unity-village-actors.log exit 0. Ảnh Previews/unity-village-atlas-fixed.png đã kiểm tra, không còn các mảng atlas quanh quảng trường. Đường đi/navigation, phòng vệ của guard, tương tác/quest và music FX vẫn chưa hoàn tất; vị trí ambient actors hiện còn ở điểm đầu nguồn.


## Tìm đường gốc sang C# — 2026-12-07

SourceNavigation.cs chuyển navigation.ts: A* bước 1, kiểm tra mép mỗi 0,2 đơn vị, cấm cắt góc chéo, giới hạn bán kính 64, độ dốc lên/xuống 1,02/2,6, phạt rời đường ưu tiên, heap và thứ tự hàng xóm gốc. SourceNavigationJobs giữ thứ tự round-robin và thay job cùng ID tại vị trí cũ.

Đối chiếu trực tiếp findRoute gốc: 144 trường hợp, 359 waypoint trùng, gồm đường trống, chướng ngại, góc chéo, bậc cao, ưu tiên đường, tọa độ âm nửa ô, giới hạn node và đích ngoài bán kính. Unity biên dịch/chạy exit 0 trong unity-navigation-verified.log; Docs/navigation-result.json. Bộ job chưa có fixture lịch riêng. Chưa nối di chuyển vào NativeVillageActors: phải chuyển communityRoads.contains và state machine trước khi nghiệm thu NPC đi theo đường.

Hướng ô đất/nhà: chưa thay góc lưới toàn cảnh. Các điểm tiếp đất trái/phải của từng ảnh trong building-ground-data.ts có độ dốc khác nhau; quay lưới toàn cục không chứng minh sửa đúng mọi mẫu. Cần đối chiếu chân nhà trực tiếp, không ép méo sprite hoặc đổi hệ tọa độ terrain để che sai lệch.


## Nối NPC với đường Bến Lau — 2026-12-07

VillageRoadGrid chuyển RoadGrid gốc: floor cell, xét 9 ô lân cận, chênh cao <0,4 và bán kính <0,85. Export riêng 5.965 điểm đường mỗi seed từ communityRoads thực của RealmWorld (20261125, 42, 701). Fixture 23.232 vị trí trùng Contains nguồn. Không sửa source web.

VillageActorMotion chuyển state target/route/retry/wait, thời gian chờ từng hoạt động, vận tốc trẻ em/người lớn, kiểm tra vật cản và độ cao trước bước, lựa chọn hướng/flip. NativeVillageActors dùng trạng thái đó để dịch card, đổi ô animation và giữ 6 batch. Bộ điều hướng dùng ExactScene/Forest và terrain hiện có; không coi đây là bằng chứng toàn bộ vật cản đã tương đương.

Unity chạy 240 frame cập nhật, xác nhận 3 NPC đổi vị trí >0,1 đơn vị; log unity-village-motion.log exit 0. Không chứng minh tất cả tuyến tuần tra/dạo phố chạy thành công. Còn cần đối chiếu trajectory nguồn với lịch job cố định, kiểm tra mọi route/entrance trong làng; nhạc/ném tiền, chiến đấu vệ binh và lưu NPC chưa nối. Yêu cầu chỉnh nhà/lưới vẫn mở.


## Đối chiếu ô đất nhà — 2026-12-07

Đã thêm BuildingGridOverlay, bật/tắt F8: lưới terrain lam và footprint nhà vàng lấy từ matrix/width/depth thực. Chỉ phục vụ đối chiếu, không xoay địa hình, không ép ảnh, không đổi collision. Mặc định tắt. Unity biên dịch và kiểm tra 102 nhà/408 hướng qua unity-building-grid.log exit 0.

Docs/building-grid-alignment.json ghi 34 nhà/136 hướng của seed chính, so sánh độ dốc các điểm left/corner/right trong dữ liệu source với độ dốc lưới 26,565 độ: 132 hướng có ít nhất một cạnh chênh >5 độ. Đây là sai lệch của bộ điểm calibration, chưa chứng minh mọi điểm đó nằm đúng chân tường trong ảnh. Đã xem ảnh village_weapon_shop gốc; không được diễn giải toàn bộ số đo thành hình học thật của ảnh. Cần hiệu chỉnh/đối chiếu chân ảnh từng mẫu và phương án nền theo yêu cầu; chưa tuyên bố sửa xong nhà lệch ô.


## Nốt nhạc vàng biểu diễn — 2026-12-07

NativeVillageMusic chuyển village-music-effects.ts: atlas pixel 48×16 (3 glyph), 24 card chung 1 mesh, vị trí/kích thước bay theo đúng công thức nguồn, bật/tắt theo chu kỳ hát 24/6 giây và múa 15/10 giây. Dùng vật liệu cộng sáng, alphaTest 0,3, lọc Point và fog nguồn. Nối với đồng hồ NativeVillageActors, loại snapshot golden-music-notes đứng yên. Chưa có âm thanh bài hát hoặc hiệu ứng ném tiền.

Đối chiếu 240 trạng thái và 3.072 kênh RGBA với nguồn đều đạt. GPU hiển thị 24 pixel vàng trong cảnh cô lập; unity-village-music-render.log exit 0. Ảnh: Docs/Previews/unity-village-gold-notes.png.

Ảnh đối chiếu nhà thực tế: Docs/Previews/unity-building-footprint-review.png (tiệm vũ khí, lưới lam và footprint vàng). Đã xem ảnh: góc cạnh chân tường khác cạnh ô nền; chưa giải quyết bằng thay ảnh/góc terrain. Việc này vẫn chưa đạt yêu cầu người dùng, không tính phép so sánh geometry với web là bằng chứng sửa được lệch chân nhà.


## Hiển thị NPC và khán giả — 2026-12-07

NativeNpcLabels/NpcLabelText chuyển npc-nameplates.ts: tên/chức năng đúng thứ tự ưu tiên, nhãn Lính/Trẻ em, 28 NPC có tên/chức năng từ RealmWorld và 30 ambient actors theo vị trí đang đi. Quy tắc culling theo viewport và chiều cao 22 pixel, nhãn ở y+3,15, cỡ chữ 11. Hình thức GUI Unity chưa nghiệm thu pixel với DOM nguồn (font, bo góc, bóng chữ khác). Các NPC có tên vẫn dùng vị trí snapshot, chưa có schedule nguồn đầy đủ.

NativeVillageTips chuyển chu kỳ thưởng 1,5 giây sau hát/múa, 6 đồng xu với geometry Icosahedron .1 xuất từ Three và quỹ đạo gốc. Chỉ hiệu ứng, không tự cộng tiền vào kinh tế game. Vật liệu còn dùng fallback ExactOpaque như PBR chưa chuyển; chưa coi ánh kim/ánh sáng đồng xu tương đương.

NativeQuestBooks chuyển đúng tập NPC nhiệm vụ và glyph 32×32 nguồn, quad .7, nhấp nhô y+2,55+sin(t*2+i)*.08, không depth test. Nối 4 NPC nhiệm vụ hiện diện trong snapshot Bến Lau; không tự gắn cho NPC dịch vụ/ambient. Loại quest-books snapshot cũ. Chưa có quest state/gameplay; thời gian book hiện theo đồng hồ ambient group, chưa khớp artTime khi unload/reload vùng.

Kiểm tra: 64 nhãn, 78 pose đồng xu lấy trực tiếp từ VillageLifeView nguồn, sai số float tối đa 1,53e-6; 4.096 kênh RGBA glyph sách, 20 pose sách đạt. Runtime đã tạo nhãn/tips/books, GPU vẽ được 40 pixel sách. unity-village-social-books.log exit 0. Ảnh Docs/Previews/unity-quest-books.png; kết quả nhãn/tips trong Docs/village-social-result.json. Không dùng kiểm tra này để nghiệm thu toàn G05.


## Sửa lệch tuần tra dài hạn và đồng hồ tải vùng — 2026-12-07

Đối chiếu trực tiếp VillageLifeView gốc trong 180 giây, scheduler 1 lượt tìm đường mỗi frame cố định, 2 kịch bản (đường phẳng; vật cản + vùng hạn chế), lấy 3.600 trạng thái của 30 actor. Bản đầu lệch vệ binh patrol:2 ở tick 1.590: sqrt(x*x+z*z) không có cùng làm tròn với Math.hypot nguồn, gây quyết định khác ở ngưỡng đến đích. Đã thêm WebMath.Hypot chuẩn hóa trước bình phương và dùng trong A*, chuyển động ambient, RoadGrid. Không thay ngưỡng để che sai số.

Sau sửa: 3.600 trạng thái x/z/heading/target/key/retry/wait/routeCount khớp, sai số max 1,7882e-9. Kiểm tra lại 144 route/359 waypoint vẫn đạt. Hai kịch bản dùng nav tổng hợp để kiểm tra state machine; chưa chứng minh natural colliders và mọi tuyến Bến Lau thật tương đương nguồn.

ExactScene giữ RealmArtTime xuyên unload/reload; sách nhiệm vụ dùng đồng hồ này thay vì thời gian khởi tạo ambient group. Chu kỳ ambient/biểu diễn vẫn reset khi dựng lại group như VillageLifeView gốc. Runtime tải ra xa rồi quay lại chứng minh artTime 10,25, localTime 0,25. unity-village-navigation-gate.log exit 0. Đây chỉ xử lý trạng thái render vùng, không phải lưu NPC toàn game/quest/schedule.


## Đài phun nước Bến Lau chuyển động — 2026-12-07

MoonFountain.shader chuyển công thức mask nước/ánh kim và phát sáng từ moon-fountain.ts: dòng nước 12 tick/giây, gợn mặt hồ, quét/vệt ánh kim 10 tick/giây, moonFlow emission và chuyển mức emissive 0,6/1,1 ngày/đêm. Chỉ lấy mask gốc water-mask/metal-mask; giữ nguyên map/glow/geometry/matrix tượng nữ thần và bể. ExactScene nhận diện đúng map village_moon_fountain, không thay thế hình tượng. Shader vẫn dùng nền chiếu sáng fallback hiện có; BRDF/normal/point lights của MeshStandard chưa tương đương, không nghiệm thu toàn bộ vật liệu bằng việc flow hoạt động. Chưa chuyển nhánh spriteSimple snap UV riêng.

NativeMoonFountain chuyển 64 hạt từ nguồn (40 tia nước + 24 ánh trăng), một mesh 256 đỉnh/1 draw, đồng hồ RealmArtTime. Vị trí/màu lưu float32 như nguồn. Kích thước vẽ 1 pixel theo giới hạn điểm tối thiểu của chế độ orthographic, chưa đối chiếu raster điểm từng pixel với WebGL. Source exporter trước đây chỉ thu Mesh nên bỏ sót Points; giờ hạt được dựng native.

Đối chiếu 1.920 trạng thái hạt tại 6 mốc giờ quanh 6h/18h và 5 mốc thời gian: vị trí và màu float32 trùng. Render GPU nền đen cố định (loại ảnh hưởng thay màu trời): 30.922 pixel đổi theo flow, 94.914 pixel đổi theo ngày/đêm. unity-fountain-verified.log exit 0. Ảnh Docs/Previews/unity-fountain-day.png, unity-fountain-flow.png, unity-fountain-night.png đã xem trực tiếp. Kiểm tra này chứng minh hiệu ứng thay đổi và hạt khớp, chưa chứng minh màu toàn cảnh 1:1.


## Cửa sổ và vệt sáng đèn làng — 2026-12-07

BuildingWindows.cginc chuyển nhánh emissive cửa sổ của sprite-lighting.ts: giờ >=18 và <23, UV.y<0,48, đúng ngưỡng chọn màu kính tuyến tính, radiance (1;0,62;0,18)*2,3. Material từng NativeGroundedBuilding bật flag, không sửa map hoặc ép ảnh. ExactOpaque/ExactTransparent áp dụng nhánh này. Shader tổng thể vẫn fallback PBR, chưa coi là ánh sáng nhà 1:1 hoàn chỉnh.

NativeOutdoorLamps chuyển 48 vệt sáng Bến Lau từ realm.lamps và ảnh radial Canvas 64×64 xuất trực tiếp từ OutdoorLamps gốc. Plane 16×16 đơn vị thế giới (8×8 ô terrain khi tileSize=2), y+0,06, dùng một mesh chung, additive, alpha=lampPoolAlpha(hour)*0,78, texture linear/no-color-space và lọc mip/linear. Đây là vệt sáng trên mặt nền; chưa chuyển tối đa 3 PointLight thật, chọn đèn gần, torch budget hoặc BRDF nhận đèn. Không tạo point light giả mà shader chưa nhận.

Đã thêm metadata civicLamp và lịch intensity 0,08/2,4 cho đèn sprite theo civic-lamp.ts. Snapshot Bến Lau hiện có 0 material loại này vì cột đèn của làng dùng geometry buildVillageLamps, không sprite. Không coi cột đèn geometry đã bật/tắt kính theo civicLamp; kính nguồn emissive 0,9 cố định vẫn được giữ. Script export-civic-light-reference chạy sau export-scene-geometry để metadata/data đèn được tái tạo.

Unity kiểm tra 10 mốc giờ, 34 material nhà; GPU 18h/23h thay đổi 10.707 pixel; 48 pool ban đêm sáng hơn ngày ở cảnh cô lập 4,138 lần. unity-civic-light.log exit 0. Ảnh unity-building-windows-18.png và unity-lamp-pools-night.png đã xem. Chưa nghiệm thu tổng độ sáng/che khuất toàn cảnh hoặc vật liệu Standard của nguồn.


## Đèn đường chiếu lên NPC Lambert — 2026-12-07

OutdoorPointLights chuyển OutdoorLamps.update/pickLights gốc: bán kính chọn 28, sắp khoảng cách rồi x/z và thứ tự ổn định, budget 4-reserved với 3 slot thật, alpha>0,2 mới bật, intensity alpha*12, tâm y+2,5, màu #ffd078, cutoff24/decay2. Giữ trạng thái position khi inactive; hỗ trợ reserved và torch ở slot2 (intensity7, offset .6/1.5). Gameplay hiện chỉ nối reserved=1, chưa nối trạng thái đuốc/số đèn dành riêng từ nhân vật.

OutdoorPointLights.cginc dùng công thức getDistanceAttenuation từ Three hiện tại: inverse-square với max0,01 và cutoff window bình phương. Nối Lambert diffuse ở ExactLambertPass, nên các ambient NPC được chiếu sáng; không tự thay Standard/PBR bằng Lambert. Terrain, nhân vật chính, nhà và named NPC Standard chưa nhận đầy đủ nhánh point-light này. Không có bóng đèn đường trong source pool và không tự thêm shadow. Các model đèn không tăng thêm mỗi frame; chỉ cập nhật 3 bộ uniform.

Kiểm tra 10 trạng thái chọn/ẩn/reserved/torch với OutdoorLamps gốc; 180 thành phần GPU Lambert so với scalar attenuation lấy và thực thi từ ShaderChunk nguồn, max sai số 5,3864e-7. Runtime NPC cô lập khác 7.647 pixel khi bật/tắt point lights; unity-outdoor-points-verified.log exit0. Ảnh unity-npcs-point-lights.png đã xem. Đây không phải nghiệm thu ánh sáng toàn bộ game.

 
## Vật liệu Standard nguồn và normal map — 2026-12-07

SourceStandardCore.cginc được sinh trực tiếp từ các hàm ShaderChunk của Three đang cài trong source web (BRDF Lambert/Schlick, Smith GGX, D GGX, direct/indirect diffuse, multiscattering). Không dùng Unity Standard thay thế. Export cùng bảng DFG RG16F 16×16 đúng 1.024 byte; bản quyền MIT nguồn ở ThirdPartyNotices/three-MIT-LICENSE.txt. Optional extension defines tắt trong phần sinh này; không chuyển MeshPhysicalMaterial nâng cao.

ExactStandard/ExactStandardTransparent thay fallback unlit cho MeshStandardMaterial trong ExactScene, trừ nhánh đài phun đặc thù. Nối roughness/metalness, geometry roughness từ đạo hàm normal view, Fresnel/energy compensation theo DFG, hemi và sun/fill theo layer, cùng 3 đèn đường đã chuyển. Emission không có map dùng trắng làm hệ số nhân, giữ emissive color/intensity gốc; bỏ boost ban đêm giả của fallback cho Standard. Cửa sổ/civic flags đã nối sang shader mới.

Normal map dùng UV riêng TEXCOORD2 từ normalUvMatrix và normalScale nguồn; các building card cũng có channel này. Tangent frame không cần tangent dựng sẵn, dùng đạo hàm view-space và xử lý chiều dY của D3D/render target. Đã kiểm tra map nghiêng +X/+Y và cả thành phần hướng về camera, tránh chỉ kiểm tra x/y mà bỏ sót mặt sau.

Kiểm tra Unity: 512 half-value của LUT trùng bit, 108 trường hợp/324 thành phần GPU ở các mức roughness/metalness/góc nhìn/chiếu; sai số tuyệt đối lớn nhất 0,0016182 trong miền HDR, tiêu chí 1e-4 tuyệt đối hoặc 2e-4 tương đối. D_GGX tham chiếu có làm tròn float32 tại từng phép toán để không so GPU float với double ở điểm gương gần pháp tuyến. 837 batch Standard đang stream có đủ normal UV. GPU normal +X/+Y sáng phía đúng, phía ngược bằng 0; phép đọc normal view khớp (0,5;0,8;0,9). unity-standard-normal-verified.log exit 0; Docs/standard-core-result.json. Ảnh unity-standard-house.png đã xem.

Còn thiếu shadow maps, environment/IBL nếu có, các map roughness/metalness/alpha riêng chưa được export, flatShading metadata, clipping/focus dither/wind/simple palette và các hook shader đặc thù. Terrain nền, forest renderer và nhân vật chính còn shader riêng; đài phun chưa ghép Standard core. Không dùng kiểm tra scalar/ảnh một nhà để tuyên bố toàn cảnh hay game đã đạt 1:1. Yêu cầu căn nhà với ô đất vẫn chưa hoàn tất.

 
## Đài phun dùng chung Standard core — 2026-12-07

MoonFountain.shader đã ghép vào ExactStandardPass và SourceStandardLighting thay phần nhân màu ban đêm giả. Nối DFG, roughness/metalness, normal map/normal UV/normalScale, sun/fill/hemi và các đèn đường đang được chọn. Giữ nguyên hình tượng và geometry.

SourceMoonFountain.cginc giữ công thức nước/ánh kim riêng, trả sampledDiffuseColor tuyến tính trước khi chiếu sáng; emission tăng riêng theo mask và mức ngày/đêm nguồn. Tránh decode sRGB hai lần ở nhánh nước và tránh nhân ánh sáng vào emission. Shader Standard thường và đài dùng chung normal handling/BRDF, các hook riêng được bật bằng macro chỉ cho đài.

Unity kiểm tra lại 1.920 trạng thái hạt nguyên gốc; render GPU có 29.158 pixel chuyển động và 94.867 pixel khác theo ngày/đêm trên nền đen cố định. unity-fountain-standard.log exit 0; ảnh ngày/đêm đã xem. Còn các giới hạn Standard/shadow/simple palette nêu ở mục trước; phép kiểm này không chứng minh toàn cảnh 1:1. Phần nhà lệch ô và toàn gameplay vẫn chưa hoàn tất.

 
## Nhìn thấy nhân vật sau nhà — 2026-12-07

SpriteFocus.cginc chuyển điều kiện dither của sprite-lighting.ts cho 34 building card: hero ellipse 1,05×1,4 theo view quanh feet+cameraUp*1,15, bán kính tối thiểu 8/12 pixel, kiểm tra anchor-depth margin0,1. NPC dùng ellipse0,85×1,25 và margin0,15; chọn 12 người gần nhất (named rồi ambient, sort ổn định theo khoảng cách như nguồn). Loại 2 trong 3 pixel chỉ trong vùng foreground phủ người. Không giảm alpha cả nhà, không ép ảnh, không đổi footprint/collision.

Nối vị trí người chơi từ Follow, NPC chuyển động và named snapshot từ group hiện tại, giữ anchor world gốc của mỗi nhà. Uniform NPC được đổi sang view-space một lần mỗi frame như nguồn, tránh nhân ma trận 12 lần mỗi fragment. Nhánh hero hiện dùng phép tương đương cho orthographic cố định; không coi perspective đã chuyển. Chỉ bật trên building card; cây/forest và các card khác chưa nối đủ focus flag nguồn. Named NPC schedule vẫn chưa hoàn tất.

Đối chiếu GPU 98.304 pixel với công thức camera/mask nguồn ở orthographic size4/16, hero/NPC đứng trước và sau: trùng toàn bộ, 1.589 pixel bị loại trong 6 mẫu. Test đầu phát hiện unity_OrthoParams.y là half-height, đã sửa hệ số2 để min radius không nhỏ sai khi zoom xa. Kiểm tra live có12 NPC uniforms và34 material/anchor nhà. unity-sprite-focus-view.log exit0; Docs/sprite-focus-result.json. Không dùng fixture mask trắng để tuyên bố toàn cảnh/che khuất mọi đối tượng đã đạt.

 
## Bộ cây/thực vật dùng vật liệu và gió nguồn — 2026-12-07

Export forest-materials.json từ 51 template buildPropTemplate thực: Standard type, roughness/metalness, normalScale/UV matrix, color/emissive, focus flag và spriteMotion lấy qua onBeforeCompile. NativeForestView dùng Standard core thay ExactOpaque không chiếu sáng; UV normal và emission riêng, FillPass1 theo layer cây của chunks.ts. Giữ nguyên card vertices/kích thước/pivot/atlas/appearance tint và silhouette shadow đã chuyển.

Thêm anchor thế giới riêng cho từng card trong UV3, nên cây cùng một batch không dùng chung điểm neo khi làm thưa trước nhân vật. Standard vertex/fragment truyền anchor phù hợp; nhà vẫn dùng uniform anchor. Mỗi cây giữ 4 đỉnh, không tách từng lá thành object hoặc thêm draw call cho focus/wind.

ForestSpriteMotion.cginc chuyển wind của sprite-lighting.ts trước transform: phase theo world x/z, gust, min(localY²,12) và scaleX của instance. UV4 giữ local template Y và scaleX; shader dịch theo camera-right. Đồng hồ trình diễn dùng realtime, wind .8/1.8/1.3 theo clear/rain/snow như main.ts; dữ liệu quặng/mineral motion0 không biến dạng. Không chuyển bounce2 cho sinh vật qua nhánh forest; exporter chặn template bất ngờ thay vì giản lược.

Unity kiểm tra 51 binding material, 144 trạng thái gió tính bằng đoạn shader nguồn chuyển cú pháp scalar: max lệch 1,3845e-5 đơn vị. Cảnh stream kiểm tra 266 card/1.064 đỉnh có anchor/shape/normalUV; GPU một batch cây đổi65.153 pixel ở 0/0,7 giây và một batch mineral hiển thị không đổi pixel. unity-forest-materials-final.log exit0; ảnh unity-forest-wind-07.png đã xem. Không coi kiểm tra một batch là nghiệm thu mọi mẫu/biome. Còn simple palette, water/surface clipping, shadow fog và profiling shader; chi phí vật liệu tăng dù số card/draw call không tăng.


## 2026-12-07 — source hero movement and swimming presentation

Replaced PixelGame constant-speed, 1.1-unit step, 5.5 jump / gravity-14 and shallow swim placeholders with SourceHeroMovement, bound to native terrain, sampled water and source collider order. Runtime retains fixed source yaw π/4, A/left-positive input, diagonal normalization and ≤0.05-second delta. Normal play and Test 999 share collision/traversal physics; test mode is not noclip. Animation uses the source movement/action timer. Teleports/new worlds use the same place routine.

SourceTowerTraversal uses exported TOWER_STEPS for the spiral walking surface, deck and soft walking-edge guard; deliberate jumps bypass that guard as in source. The origin village dock deck and Moon Lake dock footprint/height are bound to Terrain.PlatformHeight. Lake-shore and revealed mirror stepping stones, Root Bridge, built/old bridges, falls approach and floating puzzle platforms are also composed into the height chain. Other quest/puzzle platforms remain to port. Forest colliders preserve source cx/cz/prop order, followed by captured exact-scene colliders. Dynamic Silver Lake white-pear/ruin and Moon Gate Garden blocking flora, walls, lamps and beasts now use source plans/radii. Handcrafted circle, hollow, well, mother-tree, waterfall, tower, gate, repaired old-bridge rails and currently available pick/dead-swamp resource colliders are composed from source data, with the source owned-house clearance applied. Remaining settlement and other session colliders are not all represented yet.

Swimming uses source depth threshold .95, root depth 1.05, vertical sprite lift .27 plus bob, world-Y water clipping and source 16-segment .32/.39 ring at water+.04. Character shadows, source Standard sprite lighting, equipment sockets, survival/buff movement factors and broader combat remain incomplete.

Validation: unity-hero-movement-runtime.log exited 0. Executed original ExplorerCharacter (including faceCamera sprite selection) for 3,840 states in flat/stairs/cliff/ledge/water/tower/action/collision scenarios with variable deltas. C# position, vertical velocity, facing, speed, animation time, swim/ground states and action/frame/direction match within 2.85e-14. Also checked 3,721 source tower heights and 336 walking edge cases. Runtime exercised walking/jumping, tower deck, real deep water, frame binding, vertical-only lift, ring height and shader clip. GPU clip probe retained 836 above-water samples and zero submerged samples. Docs/Previews/unity-hero-swimming.png inspected. This evidence covers this movement/presentation subset, not the full game.

## 2026-12-07 — building alignment redraw attempts

House/grid alignment remains open. Two built-in imagegen drafts were rejected because foundation directions did not consistently follow the fixed 2:1 terrain projection, even with a mathematical volume guide. Assets, prompts and rejection notes are in Docs/ArtReview. Neither draft is loaded by gameplay. Original web files, terrain orientation, house proportions and fountain statue remain unchanged. The legacy calibration-point slope report is not a measurement of audited wall pixels and cannot certify alignment.


## 2026-12-07 — fixed orthographic house projection and calibrated redraw

Corrected the house view-selection bug: camera translation previously changed a house's local camera quadrant, switching both facade image and billboard plane despite a fixed orthographic view. NativeGroundedBuilding now uses the fixed toward-camera direction transformed with w=0 into parent space. No grid, road, source camera angle, source placement or footprint dimensions changed. At the normal Bến Lau focus 14/34 houses had a different old quadrant.

The third weapon-shop redraw follows an architectural projection sketch. Its two painted foundation contours were measured (+.49149/-.49271 slope versus ±.5; 742 samples). BuildingRedraws loads this separate view using a uniform sprite scale and measured front ground corner. Projected left/corner/right contacts have maximum error .07885 world units against the 6×8-unit footprint, below the .12 tolerance. There is no image warp/resample, and the original normal map is disabled for the new drawing. Other source images still have unaudited or inconsistent painted base directions; this does not close the full house/grid art task.

unity-fixed-building-projection-final.log exited 0: 102 building definitions across three seeds, 408 preserved original view geometry samples, 34 live houses and 170 pan checks. No frame, texture or vertex changed under camera translation. Plane-axis error ≤4.01e-7. Rendered and inspected both Docs/Previews/unity-town-fixed-projection.png and unity-building-footprint-review.png. Original building map/normal/glow bytes were compared against current web/public files; see building-original-art-integrity.json.

The earlier failed run (unity-fixed-building-projection.log) was a verifier null-record handling error, fixed before the successful run. It is not an outstanding runtime failure. The corrected renderer intentionally fixes this source bug instead of reproducing its camera-position-dependent deformation.


## 2026-12-08 — full four-view cabin art group

Redrew the complete house_cabin set over explicit dimensional sketches and bound it to all seven original cabin placements. Front-left/front-right include an entrance; rear-left/rear-right have windows and timber bracing without a false rear entrance. The original logical footprint is retained at 9.18×6.426 (swapped for odd quarter turns), along with all original placement coordinates and plots. Original source PNGs are not modified.

The first low-pitch sketches were rejected because their omitted far roof plane would be visible from the source camera. Corrected the roof pitch before repainting. A first front-right candidate failed the foundation fit, and was replaced by a facade-only edit based on the passing rear-right geometry. All four selected candidates pass the same numeric limits without resampling or anisotropic image correction. Cabin-only maximum projected foundation error is .075441 world units.

BuildingRedraw metadata now carries normalized left/corner/right contacts. The shared renderer check measures each replacement's own contacts instead of reusing the weapon-shop fixture. The calibration tools preserve other installed redraw entries; the cabin group is installed only if all four views pass.

unity-cabin-redraws.log exited 0: 7 cabin placements, 4 views, original dimensions retained and each new texture bound. The shared check covers 102 source definitions/408 original shape samples, 34 live houses/170 camera pans and 8 calibrated redraw placements (cabins plus weapon shop), maximum contact error .07885 world units. Rendered all seven views with the actual terrain grid and inspected all seven PNGs in Docs/Previews/Cabins.

Still pending: other residential families and public-building art, dedicated normal maps for the new drawings, broader lighting/art acceptance, logical tile-occupancy review where source footprints have fractional dimensions, and remaining G01–G12 gameplay port work. This update does not certify all buildings or the full game.


## Residential grid alignment — 2026-12-08

All 14 current residential placements now use calibrated replacement artwork: seven cabins, three huts and four stone houses. Hut and stone families add eight logical views; three right-hand views use rigid whole-sprite UV reflection of a selected painting, without stretching pixels. Five unique paintings were selected for this group. Exact prompts and provenance are in Docs/ArtReview/residential/prompts.json.

The fixed orthographic view direction determines the building view, independently of camera position. Painted foundation axes follow the 2:1 terrain projection. Source width/depth are retained, including fractional tile sizes; this does not snap every foundation corner to an integer terrain intersection. Public/service/farm buildings remain pending visual replacement.

Unity batch verification completed with exit code 0: FIXED_BUILDING_PROJECTION_PASSED (102 source buildings, 34 live, 170 pan samples), RESIDENTIAL_REDRAWS_PASSED (14 residences, seven new live placements, eight new logical views, max new contact error 0.087027 world units). Reviewed all seven new live screenshots. HUT_WINDOW_REGIONS_PASSED: 32 GPU probes and four legacy false-glow controls; authored pane regions prevent golden straw from emitting at night.

Calibration audit: contour endpoint search now allows 12 pixels while retaining the 3-pixel fitted contour residual and 0.12-world contact acceptance. Cabin maximum measured error is now 0.092193 (supersedes the earlier 0.075441 endpoint estimate); all four cabin views still pass. The weapon-shop independent endpoint estimator was not included in this audit.

Evidence: unity-residential-redraws.log; Docs/residential-redraw-result.json; Docs/hut-window-region-result.json; Docs/Previews/Residential/unity-residence-0.png through -6.png. unity-hut-night.png is a 20:00 capture. The older-named unity-hut-day.png has noon scene lighting but the probe left the window clock at 20:00; do not use it as evidence of daytime window scheduling. GPU probes independently verify the 18:00–23:00 window schedule.

Whole-game native parity, remaining public artwork, interiors, quests, combat and final acceptance remain unfinished. This is a residential exterior group, not full-game completion.

## Tòa thị chính căn lưới — 2026-12-08

Đã cài bốn hướng ảnh mới của tòa thị chính, giữ mặt bằng 12×10, không ép méo ảnh. Unity kiểm tra bốn hướng đạt, sai số chân nền tối đa 0.107294 world; xem Docs/ArtReview/civic/README.md, prompts.json và civic-redraw-result.json. Chưa hoàn thành các công trình còn lại hay toàn game.

Tòa thị chính: kiểm tra GPU cửa sổ 408 mẫu đạt, bốn hướng/90 điểm kính, lịch 18–23h; Docs/civic-window-region-result.json và unity-civic-windows.log. Pipeline tạo lại sketch nhà ở nay giữ metadata mirrorX/mirrorOf; công cụ tác giả vùng kính từng nhóm giữ lại dữ liệu nhóm khác.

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


## Building-local grid review — 2026-12-08

F8 now subdivides each building footprint in its own local ground plane, then applies the original building matrix. Tile spacing stays constant; fractional edge cells are clipped to the footprint. The terrain grid remains in terrain coordinates. This is a diagnostic overlay change, not a rotation of the terrain or a repair of every painted foundation. The editor capture uses the same footprint routine.

Unity batch `FixedBuildingProjectionCheck.Run` passed (102 source buildings across 3 seeds, 34 live buildings, 170 camera pan checks; exit 0), recorded in `unity-grid-alignment.log`. The rendered review was inspected, but ground-level lines are occluded by the house in that capture, so it does not prove the F8 on-top GUI appearance. Full visual acceptance remains open.


### Visible footprint capture

`BuildingGridReview` now draws the selected house grid with an overlay shader (depth test Always), matching the F8 diagnostic visibility, and releases its temporary line materials after capture. `unity-grid-review.log` completed with `BUILDING_GRID_REVIEW_CAPTURED` and exit 0. Inspected `Docs/Previews/unity-building-footprint-review.png`: both front foundation edges of the weapon shop follow the yellow footprint axes; the small painted-foot tolerance remains as recorded in fixed-building-projection-result.json. This visual check covers that shop only, not every building or every F8 GUI layout.


### Whole-village footprint review

Captured all 34 live buildings (seed 20261125) with the actual footprint grid: `Docs/Previews/BuildingGrid`, manifest `Docs/building-grid-review.json`. All five contact sheets inspected. 16 instances use calibrated redraws and broadly follow the footprint axes. 18 retain original artwork and are not accepted as calibrated. The market has a clear forward anchor mismatch; several shop/clinic views are obscured by vegetation, and the watchtower foundation is obscured by a gate roof. These remain open art/placement defects; rotating the diagnostic grid does not resolve them. `unity-all-building-grid.log` reports 34 captures and terminal exit 0.

## Khớp phép biến thiên màu địa hình — 2026-12-10

Corrigido `TerrainColors.OffsetLightness` para seguir o espaço de cor usado por `THREE.Color.offsetHSL`: HSL é calculado em sRGB, e o resultado volta para linear antes do shader. Isso corrige uma fonte concreta de diferença nos tons da topografia. Não houve compilação/renderização nesta etapa; o Unity segue sem licença válida (código 198 no último log), então ainda não há aceite visual 1:1.

Đối chiếu mã nguồn bổ sung: `camera.ts`/`streaming.ts`/`cloud-shadows.ts` của web khớp công thức camera isometric, chunk radius và cloud shade Unity; mặt nước follow cũng dùng cùng dao động. Chỉ xác nhận ở mức công thức trong source, chưa phải đối chiếu ảnh chạy thực tế.


Rune phát sáng trên nền di tích nay dùng `_FixcelStoryTime` thay cho `_Time.y`, để pha nhấp nháy theo đồng hồ scene như web. Thay đổi shader chưa được compile/render xác nhận do lỗi entitlement Unity 198.

## Unity Personal / mở scene OriginForest — 2026-12-10

Ghi chú cũ ở phần TerrainColors/Rune phản ánh thời điểm trước khi Editor GUI refresh; cập nhật sau: Unity GUI đã biên dịch script, import shader và chạy scene thành công. Đây chỉ là xác nhận mở/chạy scene, không xác nhận build EXE hoặc độ tương đương hình ảnh 1:1.

Đã sửa lỗi biên dịch `NativeSky` do thiếu namespace cho `LightShadowResolution`, rồi refresh trong Unity Safe Mode. Unity vào Editor bình thường, import lại script/assets và chạy `OriginForest`; không còn lỗi C# hay shader trong Console sau khi compile. `Terrain.shader` cũng khai báo global `_FixcelStoryTime` mà `ChapterGround.cginc` dùng, sửa shader error đã có từ trước. Đã tạo thế giới mới seed `20261125` ở slot 1 trống để xem Game view; đây là save local Unity riêng.

Đã quan sát map chạy thực tế trong Game view nhưng tutorial phủ lên cảnh; chưa xác nhận đối chiếu ảnh 1:1 với bản web, gameplay đầy đủ hay build EXE. Sau khi dừng Play Mode, Console còn các warning line ending/Input Manager legacy và một import asset-version warning phát sinh lúc Unity đang chạy; không còn lỗi đỏ. Safe Mode batch/entitlement code 198 trước đó vẫn chưa cần xử lý để xem scene bằng Editor GUI, nhưng build pipeline chưa được xác nhận.

Ở lần kiểm tra tiếp theo đã Continue được slot 1 sau khi Unity Editor GUI chạy bình thường; tutorial được xác nhận tuần tự đến hết và lưu trạng thái, không cần tạo/ghi đè slot khác. Mở bảng Bản đồ xác nhận marker/khám phá hoạt động, nhưng đây là nhật ký vùng đã khám phá chứ không phải preview toàn map. Game view chạy có HUD; chưa có khung xem toàn bản đồ trong Editor để nghiệm thu bố cục Hồ Bạc, thác và mạng sông một lần, và chưa so ảnh chụp cùng camera với web. Giữ G12/map visual parity chưa đạt cho đến khi có bằng chứng so khung tương ứng.

## Xem toàn bản đồ trong Mode Test — 2026-12-10

Đã thêm nút **Toàn rừng · xem thử** vào bảng Bản đồ, chỉ hiện trong Mode Test 999. Khung xem lấy minX/minZ/width/height/tile từ `maps.json` của seed đang mở (hiện bao phủ 1440×1440); tâm khung và span được tính từ bounds thay vì hard-code. Raster lấy trực tiếp từ `NativeTerrainField` và `ChapterGround`; địa danh và linh mạch hiển thị mà không cần khám phá. Tắt chế độ này hoặc quay lại khung thường sẽ dùng lại luật sương mù/khám phá hiện tại. Không thay đổi Discovery hoặc ghi bản lưu. Trong preview tăng ngân sách raster theo frame để hiển thị nhanh hơn.

Đã cập nhật README: build EXE bằng menu Unity Editor; `Build-Windows.ps1` chạy `-batchmode -nographics` và phiên không có access token có thể thoát 198, nên không dùng script đó cho license Personal miễn phí. Unity GUI đã refresh và biên dịch bản đồ toàn cảnh; mở Mode Test 999, bật **Toàn rừng · xem thử** và xác nhận trực quan tiêu đề “Toàn bản đồ · chỉ xem, không lưu”, span 1440×1440, địa hình và marker địa danh hiển thị. Console lúc kiểm tra có 0 lỗi và 1 warning UAC1001 về trường `Terrain` bị bỏ qua khi serialize; không thấy lỗi runtime khi mở bản đồ. Đã thoát Play Mode sau khi xem, không sửa hay lưu slot thế giới. Đây mới xác nhận preview dựng được trong Unity, chưa so ảnh với web cùng seed/camera, chưa chứng minh chính xác tỷ lệ/bố cục 1:1; G12 và toàn bộ map parity vẫn mở.

Revision kế tiếp bỏ bounds hard-code: `ShowFullMapPreview` đọc `World.Info` (manifest `maps.json`) để tính tâm và span. Với seed 20261125, manifest ghi min(-720,-720), 720×720 pixel ở tile 2, suy ra bounds thế giới 1440×1440. Unity import/compile, vào Mode Test 999, mở preview thấy tiêu đề **Toàn bản đồ · chỉ xem, không lưu**, địa hình/marker và caption **Khung 1440 × 1440**; sau frame khởi tạo, cảnh chạy bình thường. Dừng Play Mode, không chọn/ghi slot lưu; Console lúc dừng không báo lỗi compile. Phạm vi này xác nhận bounds và khả năng dựng map preview, không thay thế đối chiếu ảnh chơi cùng seed/camera giữa web và Unity; tỷ lệ/bố cục 1:1 vẫn chưa được chấp thuận.

Kiểm tra UI tiếp theo: mở map trong Mode Test 999, cuộn tại canvas đổi span 1440 → 1152 và kéo canvas làm pan; dừng Play Mode sau đó. Không chạm bản lưu. Lần Unity refresh này có 0 lỗi compile và 12 warnings; chưa phân loại toàn bộ warnings. Xem thêm `Docs/EXPEDITION-MAP-PORT.md`; phím mũi tên và pin vẫn chưa được chấp nhận thủ công.


### Ghi chú license/build miễn phí và compile Editor — 2026-12-10
- `Build-Windows.ps1` dùng `-batchmode -nographics`; log cũ của phiên này ghi access token không sẵn có và Editor thoát 198. Script nay phân biệt mã 198 với lỗi build khác, giải thích đây là bước lấy license/entitlement và trỏ sang Unity Hub + menu build GUI; không tự kích hoạt gói trả phí hay bỏ qua licensing.
- Unity Editor 6000.6.11f1 hiện mở project `OriginForest`; sau thay đổi mã runtime, Console giao diện hiển thị 0 errors / 0 warnings. Đây chỉ xác nhận Editor không báo compile lỗi ở trạng thái hiện tại, chưa xác nhận tạo EXE.
- Unity Personal hiện được niêm yết miễn phí cho cá nhân/tổ chức nhỏ đủ điều kiện; ngưỡng Unity công bố là tổng tài chính dưới 200.000 USD trong 12 tháng gần nhất. Build desktop/web/mobile có trong Personal. Nếu đủ điều kiện, không cần mua Pro để tiếp tục build Windows; lỗi 198 cần xử lý ở trạng thái đăng nhập/kích hoạt license, không sửa bằng đổi mã gameplay.
- Bằng chứng hiện hành: trang [Unity Plans & Pricing](https://unity.com/products) và [Unity Personal](https://unity.com/products/unity-personal). Vẫn cần người dùng đăng nhập/kích hoạt trong Hub nếu Hub chưa có Personal active; không thể bỏ qua bước cấp quyền đó từ mã nguồn.
- Khi rà chuỗi runtime, phát hiện hai thông báo lỗi seed/scene trong `PixelWorld.Load` bị mojibake; đã sửa về tiếng Việt chuẩn. Unity GUI sau lần import này vẫn hiển thị 0 errors / 0 warnings. Sửa thông báo chỉ cải thiện khả năng chẩn đoán khi thiếu seed hoặc scene, không đổi logic render/map.

### An toàn build và dọn API — 2026-12-10
- Menu Build Windows EXE chỉ tạo scene mặc định khi `OriginForest.unity` chưa tồn tại; luôn thêm/bật scene đó trong Build Settings, giữ nguyên scene có sẵn và gọi `RuntimeShaderBuild.IncludeAll()` trước build.
- Thay các overload `FindObjectsByType(..., FindObjectsSortMode)` lỗi thời trong `OriginArtifactReview` và `StoneAudioCheck` bằng overload không sắp xếp, tránh cảnh báo API obsolete mà vẫn giữ lựa chọn object active/inactive tương ứng.
- Unity Editor 6000.6.11f1 đã refresh/import sau thay đổi; Console đang hiển thị 0 errors / 0 warnings. Chưa vào Play Mode, chưa build EXE. Việc này bảo vệ scene và dọn API Editor; không thay cho nghiệm thu map 1:1 với web.
- Scene gốc vẫn còn nguyên (`Assets/Scenes/OriginForest.unity`, 12.543 byte; timestamp 12/10/2026 12:49). Chưa chạy Build Pipeline; output EXE chưa được xác nhận.
- Rà soát đường gọi mở rộng phát hiện `PreviewBuild.Run()` và `ProjectSetup.Verify()` cũng gọi trực tiếp `CreateScene()`, có nguy cơ thay scene map. Đã thêm `EnsureScenePreserved()` và chuyển Build, PreviewBuild, Verify sang dùng chung: giữ scene hiện có, thêm/bật trong Build Settings, chỉ tạo scene mặc định nếu thiếu. Lệnh menu “Tạo và mở scene” vẫn là hành động tạo scene mới có chủ đích. Chưa chạy PreviewBuild/Verify để tránh ghi đè output/save và tránh lẫn với test suite; Unity cần import script mới.
- Sau lần Refresh trong Unity Editor, thanh Compiling Scripts biến mất; Console hiện 0 errors / 0 warnings. Đây là compile/import của Editor, không phải chạy Mode Test hay tạo EXE.
- Menu “Tạo và mở scene” nay hỏi xác nhận nếu `OriginForest.unity` đã tồn tại; Build/Preview/Verify không hiện hộp thoại ghi đè và vẫn dùng scene hiện tại. `WildlifeVisualReview` chuyển sang additive review scene, đặt làm active tạm, rồi đóng scene review trong `finally`; scene map trước đó được giữ active kể cả khi capture ném lỗi. Unity Editor đã nạp các thay đổi; Console hiện 0 errors / 0 warnings. Chưa chạy preview/build hay test suite.
- Sau khi thêm hộp xác nhận cho lệnh tạo lại, Assets → Refresh hoàn tất; Unity không còn trạng thái Compiling Scripts và Console hiển thị 0 errors / 0 warnings. Scene map gốc vẫn không bị mở lại/tạo lại trong lượt này; PreviewBuild, WildlifeVisualReview và Build Pipeline chưa được chạy.

### Entitlement 198 follow-up — 2026-12-10
- The current `%LOCALAPPDATA%\\Unity\\Unity.Licensing.Client.log` confirms the Editor connects to the licensing client and receives entitlement details, while `%LOCALAPPDATA%\\Unity\\Editor\\Editor.log` reports `Access token is unavailable; failed to update`. This points to missing/expired Unity Hub account token for this launch, not a project-code defect.
- This machine currently has Unity Editor 6000.6.11f1 registered under `D:\\Unity\\Editors\\6000.6.11f1`; no Unity Hub process, standard Hub executable, Hub Start Menu shortcut, or Hub uninstall entry was found. The user needs Unity Hub installed/launched, then sign in and activate Unity Personal if eligible. No paid subscription is required for eligible Personal users; desktop builds are included.
- Do not attempt license bypass or change game code for entitlement. After the user completes account sign-in/Personal activation, retry the Windows build from Unity Editor/Hub and verify the editor has an active Personal license.

### ExactScene inactive-effect accounting — 2026-12-10
- `ExactScene.UnsupportedEffects` now counts only custom-shader meshes that are visible in the source snapshot and lack a Unity shader mapping. Inactive custom-shader snapshot records are tracked separately as `InactiveCustomShaderSnapshots`, avoiding reporting non-rendered source records as currently missing effects.
- Current scene JSON audit across seeds 20261125, 42 and 701 found the same 133 custom-shader records per seed: 13 visible records (tower relic halo, moon-gate beam/halo, all already mapped by `SupportedEffect`) and 120 inactive records distributed L08=4, L21=54, L22=62. L08 indices 13–16 are accounted for by `mirror-visuals-<seed>.json` and rendered by `NativeMirrorView` as native ribbon/reflection effects; other inactive records remain source-state snapshots and were not forcibly enabled.
- The user-facing full map remains unaccepted at 1:1 visual parity. This counter clarifies shader auditing only; it does not certify unseen-time effects, native replacement correctness, or scene screenshots.

### Sửa cảnh báo serialize địa hình + trạng thái license Hub — 2026-12-10
- `PixelWorld.Terrain` chỉ được tạo lúc chạy từ `TerrainDefinition.Load()` và không cần lưu trong scene/save. Đã gắn `[NonSerialized]` để Unity không cố serialize `NativeTerrainField`.
- Console Unity đang giữ một dòng cảnh báo `UAC1001` cũ; chưa xóa/reimport để phân biệt cảnh báo tồn đọng với cảnh báo mới, nên chưa tuyên bố đã hết.
- Xác minh máy có Unity Hub 4.0.3 dạng MSIX (AppX) đã cài nhưng chưa chạy. Đã mở Hub; Hub hiện dừng ở trang “Unity Hub Software License Terms”, nút Agree chưa bấm. Cần người dùng xác nhận trước khi chấp nhận thỏa thuận pháp lý. Chưa đăng nhập, kích hoạt license hay chạy Build.
- Mục tiêu vẫn là dùng Unity Personal đủ điều kiện, không mua gói trả phí. Mã 198 chưa được gỡ cho đến khi đăng nhập và license Personal được kích hoạt trong Hub.
- Cập nhật sau khi đưa Unity Editor lên trước: Console hiện trống, bộ đếm 0 errors / 0 warnings; cảnh báo `UAC1001` không còn trong trạng thái đang hiển thị. Không xóa thủ công Console, không chạy Play Mode, test suite hoặc build. Đây là xác nhận trạng thái Editor hiện tại sau thay đổi `[NonSerialized]`, không phải nghiệm thu game hay EXE.

### Rà lại ảnh căn lưới chợ Bến Lau — 2026-12-10
- Bản thay thế mới có nét phẳng, không đồng bộ với sprite pixel nhiều lớp đang dùng ở web. Đã gỡ riêng mapping thay thế của chợ để runtime quay về sprite gốc `village_trade_market_r1.png` và mốc nền gốc; không scale texture để khớp footprint.
- Gắn trạng thái kiểm tra hình chợ về “chưa xác nhận”: preview `Docs/Previews/BuildingGrid/00-village_trade_market.png` vẫn là ảnh cũ ngày 08/12, cần chụp lại trong Unity để xác nhận vị trí/độ khớp sau khi Unity nạp thay đổi.
- Mục Editor `Fixcel 2.5D/Review/Market footprint in scene` vẫn có sẵn để tạo ảnh kiểm tra mới. Chưa chạy thao tác menu vì giao diện Unity không được điều khiển ổn định; không ghi đè preview cũ hay tuyên bố nghiệm thu hình.

## Unity startup recovery — 2026-12-10

Fixed `PixelWorld.Load` cell grouping: on a placement’s first cell, the new list is now assigned to both the dictionary and the local variable before `Add`. The null-reference cascade from that incomplete map load is gone in the current visible runtime session. Added a runtime-only, non-rendering menu camera so the start menu no longer carries Unity’s “No cameras rendering” overlay; it is disabled when the world camera is created and restored on return to menu. Unity 6000.6.11f1 compiled the changes, and the saved world rendered in the Game view. This verifies only the startup/load path, not overall web parity or full-port completion.

### Ánh trăng Hồ Bạc chiếu vật thể
Đã nối PointLight nguồn lên các shader Standard/Lambert dùng chung: màu `#e9f2ff`, cường độ `night × 3600`, tầm 170 và decay 2, đặt cao hơn mặt nước 30 đơn vị tại tâm hồ. Ngày 11/12 phát hiện và sửa dấu Z của tâm: tọa độ game `(224,-236)` phải đổi sang Unity qua `ToUnity` thay vì truyền nhầm `+236`. Unity 6.6.11f1 compile thành công. GPU render cô lập 49 renderer địa hình và đo 413.351 pixel sáng hơn khi bật fill ở 23:00; preview và JSON trong `Docs/LAKE-LIGHT-MIGRATION.md`. Test 999 không lưu có nút giờ 08:00/12:00/18:00/23:00. Chưa làm so ảnh pixel 1:1 toàn cảnh.

## Thảm hoa và cây phủ nền: runtime Unity đã nối, nghiệm thu còn chờ

Đã thêm exporter `Tools/export-flower-fields.mjs`, đưa cấu hình 37 trường từ `ReferenceWebSnapshot/src/openworld/flower-density.ts` vào `flower-fields.json`, và thêm `NativeFlowerField` vào luồng `PixelWorld` theo chunk 14×14 ô nguồn. Runtime dùng noise/hash C# xác định mật độ, loài, kích thước, sparkle seed và footprint terrain; gộp quad theo loài, dùng PNG/glow gốc cùng shader pixel có tint, lấp lánh và đêm. Các ràng buộc vùng Hồ Bạc, Cổng Nguyệt, đường làng/cầu, độ dốc, biome tuyết và vùng nước đã được nối.

Ngày 11/12/2026 đã làm mới Assets trong Unity 6.6.11f1. `Assembly-CSharp.dll` và PDB được cập nhật sau lần biên dịch; log không có `error CS` hay `Shader error`, shader `FlowerSprite` đã được import. Chưa chạy gameplay hoặc so sánh pixel/placement với web nên nhóm này vẫn chưa nghiệm thu.

Renderer chọn tối đa 9.000 mẫu gần nhân vật trên toàn vùng đang stream (theo ngân sách hiển thị của web), cập nhật khi nhân vật dịch chuyển hơn 10 đơn vị hoặc sau 2 giây. Đã port giới hạn 6.000 mẫu cho mỗi trường theo hash và thứ tự khóa của `limitFlowerSamples`; vùng chiếm chỗ động được gắn vào runtime, dùng bán kính nguồn quanh trạm đặt (3) và nhà sở hữu (7). Unity 6.6.11f1 ghi nhận `Tundra build success`, nạp lại Assembly-CSharp sau thay đổi. Chưa xác nhận bằng ảnh trong cảnh chơi mật độ/loài/vị trí so với web, và còn cần đối chiếu vận hành khi trạng thái đập/nguồn nước đổi; G03 vẫn chưa nghiệm thu.

## Cảnh báo pipeline và lỗi callback Unity — 11/12/2026

- Cảnh báo Built-In Render Pipeline deprecation trong Unity 6.6 là cảnh báo vòng đời pipeline, không phải lỗi lệch version giữa source và editor; Built-In vẫn được Unity cảnh báo là hỗ trợ đến 6.7. Chưa cần đổi renderer để xử lý cảnh báo này.
- Đã thêm null guards ở vòng Update/HUD và callback LateUpdate của cư dân/Thợ săn để tránh truy cập World bị hủy khi khởi tạo hoặc thoát world. Unity 6.6.11f1 đã recompile/reload assembly; Test 999 mở được cảnh và Console hiển thị 0 errors / 0 warnings. Chưa nghiệm thu thao tác dài hoặc bản build EXE.
- Trạng thái hoàn thiện port vẫn là chưa xong; xem bảng G01–G12 và các mục còn thiếu bên trên.

### Hoa phủ: normal map và ánh sáng chuẩn — 2026-12-11

- `NativeFlowerField` nạp normal map riêng ở linear color space, gắn normal/tangent vào quad theo hướng camera 2.5D và dùng `SourceStandardLighting` để nhận ánh sáng mặt trời, fill, nguồn đèn vùng ngoài trời, Hồ Bạc và phép thuật. Giữ sprite/glow gốc, gió, sparkle và mờ sương; normal map chỉ bổ sung phản ứng sáng theo bề mặt.
- `Content.Texture(path, linear)` phân biệt cache màu và cache dữ liệu tuyến tính nên việc đọc normal map không tái sử dụng nhầm texture màu.
- Bổ sung nhận diện hậu tố `-normal`, `_normal`, `.normal` trong `Content.Texture`: các normal map của cây nền và sprite fauna/load trực tiếp cũng được nạp ở linear color space, tránh giải mã sRGB làm sai hướng vector pháp tuyến. Texture màu vẫn giữ sRGB và cache tách biệt.
- `ExactScene.SampledTexture` nhận vai trò linear tường minh cho normal map và thêm color-space vào khóa bản sao sampler; vật liệu địa danh giữ riêng cách lấy mẫu màu/normal khi dùng wrap mode khác mặc định.
- Unity 6.6.11f1 đã reimport hai script và shader, `Tundra build success` và nạp lại assembly. Sau đó Mode Test 999 vào được Rừng Khởi Nguyên; HUD hiện `TEST 999 • không lưu`, cảnh render và Console không báo lỗi. Đã thêm guard cho `PixelGame.PresentMovement`/`PixelCharacter.PresentMovement` để không dereference khi hero hoặc world surface chưa khởi tạo.
- Lần chạy này là smoke check cho khởi tạo/render cảnh, không xác nhận save/load, và chưa xem cận cảnh thảm hoa để đánh giá hướng normal, độ sáng hay so sánh với bản web. Vì thế đây là nối kỹ thuật và kiểm compile/runtime cơ bản, không phải nghiệm thu mỹ thuật/hệ sinh thái. G03/G12 vẫn mở.

- Lỗi nền cũ còn phủ phía sau menu được xử lý ở `PixelGame`: dọn `PixelWorld`/nhân vật sót khi game state chưa được khởi tạo, gọi khôi phục mỗi lần Unity vào Play Mode, và nâng menu camera lên depth 100 để xóa các camera world chạy sau. Unity 6.6.11f1 đã nạp assembly; Game View được xác nhận hiển thị menu trên nền sạch. Chưa kiểm tra mọi tỉ lệ Game View hoặc Test 999 sau thay đổi.
- HUD/tutorial vẫn cần kiểm tra ở tỉ lệ khung hình chơi thực; chưa đánh dấu nhóm giao diện nhỏ là hoàn tất.

### Hoa phủ: tái tạo mẫu sau khi đổi đập Hải Ly — 2026-12-11

Source web gửi `damChoice`/`generation` vào khóa trạng thái tác vụ hoa và xóa mẫu cũ khi khóa đổi. Runtime Unity nay cũng theo dõi `State.damChoice`; lúc chọn giữ/khơi đập, nó giải phóng batch/mẫu hoa cũ, xóa tập 6.000 ứng viên đã chọn và lấy mẫu lại từ `NativeTerrainField` có `WaterModifier` mới. Đây là đồng bộ theo nguồn cho trạng thái mực nước động. Unity 6.6.11f1 ghi `Tundra build success (29.62 seconds)` và `Scripting: successfully reloaded assembly`; không thấy lỗi C# mới quanh compile này. Chưa chạy gameplay hoặc kiểm tra hình ảnh, không tính là nghiệm thu G03.

### Cache vùng công trình của hoa phủ — 2026-12-11

`NativeFlowerField.Stream` trước đây gọi `FlowerOccupied` lại cho mọi bông mỗi lần làm mới vùng nhìn (khi di chuyển hoặc hết chu kỳ 2 giây), dù công trình và nhà không đổi. Mỗi mẫu hoa nay giữ kết quả occupied đã tính; khóa trạng thái bao gồm lựa chọn đập, tọa độ/trạng thái các trạm chế tạo, trạm làng và từng nhà thuộc sở hữu. Khi khóa đổi, mẫu/chunk cũ bị xóa như trước và kiểm tra vùng trống được tính lại. Vị trí, seed, mật độ, khoảng cách nhìn và cap 9.000 bông không thay đổi. Chỉ rà tĩnh trong lượt này; chưa compile hoặc đo hiệu năng theo yêu cầu dồn kiểm tra về cuối. G03 và nghiệm thu cuối vẫn mở.

### Nối bộ dựng mặt nước đập Hải Ly vào game — 2026-12-11

Rà luồng khởi tạo cho thấy `NativeBeaverDam` đã có sẵn template di tích, cửa hang, mặt nước hạ thấp và shader cắt mặt nước chính theo vùng nguồn 6×8, nhưng `PixelGame.InitializeDam` trước đó chỉ cài `WaterModifier` mà không tạo/khởi tạo view. Vì vậy `damView.Present()` khi chọn đập có thể dereference null và mặt nước/di tích động không xuất hiện trong cảnh chơi. Đã nối component vào mỗi world sau khi nạp save, thêm guard cho teardown, và cập nhật trạng thái khi người chơi vào/ra tầm 120 đơn vị hoặc chuyển trong/ngoài cảnh. Giữ nguyên vùng/chiều cao/hiệu ứng nguồn; không đổi địa hình hay chọn pipeline mới. Chỉ rà tĩnh, chưa compile hoặc chạy tương tác; cần kiểm tra mở world có save cũ và cả hai lựa chọn trong đợt nghiệm thu cuối. G03/G08/G12 vẫn mở.

Sau đó mở Unity Editor 6.6.11f1 để nạp thay đổi: lần biên dịch đầu báo `NullReferenceException` từ component còn sống qua domain reload. Đã đánh dấu các reference runtime cần giữ bằng `[SerializeField]` và thêm guard cho world/camera/terrain/renderers chưa sẵn sàng. Editor refresh tiếp theo ghi `Tundra build success (22.88 seconds)`, domain reload hoàn tất, cửa sổ quay về menu và Console không còn mục lỗi sau lượt reload. Chưa tạo world mới hoặc chọn nhánh đập; hành vi keep/break và hình ảnh vẫn cần kiểm tra gameplay.

## Cập nhật ánh sáng ban đêm Unity — 11/12/2026

- Nâng ánh sáng nền ban đêm theo yêu cầu: `SourceLighting` tăng ambient hemi theo mức đêm và giữ sàn fill ở 0.76; sprite thường, hoa và nai có sàn sáng 0.76. `SourceStandardLighting` thêm fill khuếch tán màu albedo theo mức đêm; `FixcelDisplayRGB` nâng trung tối theo curve ban đêm. Do ACES hậu kỳ nén bớt phần nâng đó, `PixelPresentation` truyền hệ số đêm tới `PixelPost`, bù phơi sáng 1.0–1.32 trước ACES; ban ngày giữ nguyên. Game View Test 999 lúc 05:07 đã xem trực tiếp: nền cây/hoa/đất đọc rõ hơn, vòng Đèn Hiệu vẫn làm điểm nhấn. Chưa nghiệm thu mọi giờ/biome/địa danh.
- Thay đổi chỉ áp dụng project Unity; giữ nguyên công thức và tài nguyên bản web. Đã xem lại ảnh Game View lúc 05:07 sau lượt chỉnh sáng: cảnh Test 999 dễ đọc hơn; cân bằng màu cuối và các giờ/biome khác vẫn chưa nghiệm thu.
- Unity 6.6.11f1 hiện cảnh báo Built-In Render Pipeline bị deprecated nhưng còn hỗ trợ tới Unity 6.7 theo thông báo trong Editor. Đây là cảnh báo vòng đời pipeline, không phải lỗi không tương thích version hay nguyên nhân làm scene trống. Chuyển URP chỉ nên làm khi có kế hoạch chuyển shader và so hình, không phải để xóa cảnh báo.
# Unity 6.6 warning and current Editor check — 2026-12-11

- The warning “The Built-In Render Pipeline is deprecated” is emitted because this project uses Unity’s Built-In pipeline while opening in Unity 6.6.11f1. It is not evidence that the project was opened with the wrong version; the warning itself says Built-In remains supported through Unity 6.7. No pipeline migration was made solely to dismiss the warning.
- Fixed duplicate `_FixcelNight` declarations across shared/display shaders, which had prevented shader compilation and produced a magenta Game view. Shared includes now guard the global declaration. Editor refresh completed and the scene rendered again.
- Added teardown-safe guards to dynamic station/terrain/resident/tower presentation callbacks and reinitialized core data after Unity’s Play Mode domain reload. A fresh Play Mode entry showed the Start Menu, and clicking Test 999 opened the game scene without writing a save. Console showed 0 errors and 0 warnings after entering the scene.
- The test view is still not acceptance evidence for 1:1 web map parity, an EXE build, or full gameplay. No claim that the entire port is complete. The low-cost recommendation remains: stay on Built-In for the current target, and plan a controlled URP migration only if a required Unity version beyond 6.7 or a confirmed rendering feature requires it.

## Nối đuốc cầm tay và ngân sách đèn đường — 2026-12-12

- Đối chiếu `adventure-controller.ts`: khi đuốc còn cháy và nhân vật không bơi, đặt sprite cạnh nhân vật; tăng ngân sách đèn dành riêng từ một lên hai để giữ một slot cho lửa đuốc, chỉ còn hai slot đèn đường. Unity đã nối timer đuốc hiện có vào sprite 2.5D gốc `openworld-art/v10/world/torch.png`, ẩn khi bơi/ở trong nhà-hang-ký-ức, và cấp ánh sáng vào slot torch của `OutdoorPointLights`.
- `ExactScene.LateUpdate` cập nhật theo vị trí thực của người chơi thay cho tâm camera xấp xỉ; khi tắt đèn ngoài trời, các uniform được xóa để không giữ trạng thái cũ khi đi vào không gian riêng. Bộ chọn và mảng uniform được tái sử dụng để tránh cấp phát mới từng frame.
- Rà lại `SourceStandardLighting.cginc` cho thấy nguồn sáng ngoài trời, trạm, tháp/tàn tích, Đèn Hiệu, Hồ Bạc, phép và nội thất đều đã có nhánh trong shader Standard; phần Lambert/RootWeave cũng có nhánh riêng. Trước đó ghi chú nói Standard chưa nhận các đèn này là sai, đã đính chính tại đây.
- Bản Unity trước đó chỉ đưa đèn cố định của làng vào `OutdoorPointLights`. Đã nối thêm đèn cột/lọ đom đóm do người chơi đặt và các tháp canh có vệ binh trực (cả Bến Lau công cộng), theo thứ tự chọn tháp và giới hạn đèn nguồn; thêm quầng sáng nền cho các tháp được trực. 48 đèn cột cố định ở `village-services-*.json` trùng vị trí/ID với `village-lamps-*.json`, nên loại bản sao endpoint khỏi danh sách động để không chiếu sáng hai lần. Loại bỏ nhánh đèn cột/lọ đom đóm bị chiếu lặp trong `_FixcelStationPoint` để tránh cộng sáng hai lần. Đây là rà source và nối code; chưa compile hoặc xem trong Unity. G10/G12 vẫn mở.

## Trạng thái hội thoại nhiệm vụ Bến Lau — 2026-12-12

Hội thoại Bà Mơ, Đồng và Lão Chài nay đổi lời sau khi nhiệm vụ đã hoàn tất; bảng tiến độ hiện vật phẩm túi, và với Lão Chài phân biệt cá tự câu với phần thịt cá cần nộp. Nút giao tắt khi chưa đủ điều kiện nguồn và hoạt động lại khi đủ. Chỉ nối mã giao diện, chưa compile hoặc xác nhận trong Unity; G05/G12 vẫn mở.

Đồng bộ thương nhân nông sản theo lịch web: chỉ xuất hiện ngày đầu chu kỳ ba ngày, từ 08:00 tới 18:00; mesh tĩnh được ẩn lúc chợ đóng, tương tác bị chặn ngoài phiên, và mỗi chợ công cộng/người chơi đặt trong bán kính 160 bước có NPC sprite nguồn đứng theo mặt tiền. NPC thường và dịch vụ khác vẫn giữ quy tắc giờ hiện tại. Chưa compile/xem trong Unity; G05/G12 vẫn mở.


## Nối code encounter Sói Bạch Mao — chưa nghiệm thu — 2026-12-11

- Đã thêm controller 180 HP / 22 damage tại (260,300), điều kiện trăng tròn và phạm vi web, áp sát/collision theo địa hình, cảnh báo lao 8 bước, ba sói phụ dưới 75% HP, cận chiến/cung/Tia Lửa Lam/Rễ Trói, XP và side reward. Renderer lấy atlas, normal và glow asset v40; save giữ HP, defeated và adds. COMPLETION-PLAN.md cập nhật G09 để phân biệt đã nối code với đã nghiệm thu.
- Đã kiểm tra trực quan atlas 192×288: lưới thật là 4×6, UV view đã căn theo ba hướng và hai nhóm trạng thái; encounter được nối với việc ngăn hồi máu thụ động khi ở gần. Chưa biên dịch hay chạy Unity theo yêu cầu hạn chế test; animation trong cảnh, hành vi lao và reward/save cần xác nhận trong đợt test cuối. Không đánh dấu G09 hoặc toàn port hoàn thành.


### Đồng bộ cao độ sói phụ Bạch Mao — 2026-12-11

- Nguồn `ChapterEncounters.summon` đặt ba sói phụ ở cao độ boss (`y: b.y`). Unity trước đó lấy cao độ terrain riêng từng vị trí, có thể làm đội hình lệch tầng trên sườn dốc. Đã đổi `SpawnAlphaWolfAdds` sang dùng `boss.y` đúng nguồn. Chỉ kiểm tra tĩnh, chưa compile/chạy Unity.

### Phản hồi khi đánh trúng Sói Bạch Mao — 2026-12-11

- Bản web phát combat event có tên boss và lượng máu mất mỗi lần trúng. Unity trước đó chỉ cập nhật HP; nay cận chiến, mũi tên và Tia Lửa Lam cùng đi qua `HitAlphaWolf`, hiện đúng lượng sát thương đã trừ. Đòn kết liễu không ghi đè thông báo nhận thưởng. Chưa compile hoặc kiểm tra runtime.

### Đồng bộ điều kiện hồi máu trong giao tranh — 2026-12-11

- Bản web khóa hồi máu theo mob trong 12 ô, wildlife chase/windup trong 10 ô và mọi boss không idle trong 30 ô. Unity trước đó bỏ Vua Slime Mục/Thủ Hộ Rễ và dùng vùng hẹp hơn cho fauna. Đã nối đủ bốn boss chapter cùng ngưỡng nguồn, đồng thời bỏ hai điều kiện safe/độ cao không có trong nguồn. Chưa kiểm frame order/runtime; G07/G09 vẫn mở.

### Giữ sói phụ Bạch Mao qua lưu/tải — 2026-12-11

- Quần thể fauna lưu đủ sói phụ, nhưng bộ lọc restore chỉ nhận ID `animal:x:z`, loại `animal:chapter:wolf:0..2`. Nếu đang giữa encounter, cờ `adds=true` được giữ còn ba sói phụ mất khi tiếp tục. Đã nới bộ lọc đúng ba ID đặc biệt, cả với trạng thái hồi sinh; không mở rộng ID động vật thường. Đây là sửa tính liên tục lưu/tải trong Unity vì bộ restore web hiện cũng lọc nhầm các ID boss-add này. Chưa chạy kiểm tra lưu/tải; G09 còn mở.

### Dự phòng HP tối đa cho fauna trong save cũ — 2026-12-11

- Bản web so HP hiện tại với `maxHp ?? species.hp`; Unity trước đây dùng thẳng trường `maxHp`, nên save cũ thiếu trường này làm thú bị thương mất nhánh hung hăng/hoạt động. Đã thêm fallback catalog theo loài khi `maxHp` thiếu hoặc không hợp lệ. Chỉ rà tĩnh; chưa kiểm save cũ trong runtime.

## Kiểm kê renderer scene mặc định — 2026-12-11

- Đọc ExactScene/scene-20261125.json: 22.045 mesh gồm 18.368 Standard, 1.318 Lambert, 2.226 Basic và 133 ShaderMaterial. 10 shader mesh đang visible ở snapshot được phân bố 7 moonGateHalo tại L21 và 3 	owerRelicHalo tại L07; hai effect này đều có nhánh renderer riêng. 3 moonGateBeam tại L08 đang ẩn trong snapshot ban ngày nhưng giữ nhánh LandmarkLight để đổi theo thời gian. Không còn visible custom-shader mesh nào chưa có mapping effect ở seed này.
- Các nhóm bị ExactScene bỏ khỏi batch theo tên (moon-garden:*, silver-lake:*, cánh hoa/côn trùng, notes, quest books) có renderer riêng tương ứng: NativeMoonPlants, NativeSilverLake/NativeLakeInsects/NativeLakePetals, NativeVillageMusic và NativeQuestBooks. Đây là kiểm kê code/data cho seed mặc định, không phải so ảnh hoặc xác nhận tất cả state/runtime variants. G02 và map 1:1 vẫn mở vì chưa đối chiếu capture cùng seed/camera/giờ; còn normal/PBR/point-light, state/effect variants và các cảnh chưa có capture so sánh.

### Chặn chồng đòn khi Sói Bạch Mao đang vung — 2026-12-11

- Thêm `alphaWolfSwing > 0` vào các cổng bắt đầu cận chiến/fauna ở `PixelWildlifeHunting`, `PixelMossCombat`, `PixelLakeMirror`, `PixelRotEncounter`, `PixelRootGuardian`. Hai nhánh đánh fauna và nai dùng chung biến `acting`, để không khởi tạo đòn mới trong lúc đòn Sói đang ở pha commit.
- Đã đối chiếu `AdventureSession.acting` và `tryShoot()` phía web: cung không bị khóa bởi cận chiến hiện tại; không thêm khóa cung/phép tổng quát làm đổi luật nguồn.
- Chỉ chỉnh điều kiện gọi trong runtime; chưa chạy compile/gameplay vì đợt này đang gom việc trước lượt kiểm tra cuối. Cần xác nhận trực tiếp khóa cận chiến qua các mục tiêu và xác nhận hết đòn sau khi hết pha commit; G03/G09 và toàn port tiếp tục mở.

### Nối vùng an toàn cho đàn Hươu Bạc — 2026-12-11

- `NativeSilverStags.SafeAt` trước đây không được gán, khiến đàn nai luôn chạy theo nhánh không an toàn dù người chơi đứng trong vùng bảo vệ. Đã nối callback với `WorldSafetyAt`, sau khi các bộ điều khiển thế giới và an toàn đã khởi tạo.
- Logic nguồn `AdventureSession.protectedAt` cũng gồm vùng an toàn chương, khu dân cư/đèn gác, nhà, waystone, Đèn Hiệu, lãnh địa và Cầu Đá Cổ đã sửa. Unity callback dùng chung hàm an toàn đang áp dụng cho động vật khác, giữ được các trạng thái bảo vệ hiện có. Chưa compile hoặc xác nhận hành vi trực tiếp; G03 vẫn mở.

### Đối chiếu RNG và hồi sinh fauna — 2026-12-11

- So sánh `SourceDropRoll`/`ForestRandom` với `drop-tables.ts`/`createRng`: cùng FNV-1a trên `seed` và `nodeId:cycle`, cùng Mulberry32 và cùng cách cuộn chance/số lượng; không phát hiện lệch ở kết quả rơi vật phẩm.
- Đối chiếu lịch bắt cá và Hươu Bạc: Unity dùng cùng thời điểm hồi sinh `day + 2 + abs(floor(homeX) * 971) % 4` và lưu/khôi phục bộ đếm hồi sinh riêng. Vòng stream vẫn kiểm tra điều kiện ngày, vùng nhìn và chỗ trú trước khi xuất hiện lại.
- Đây là đối chiếu mã nguồn, chưa chạy kiểm tra trong Unity. G03 và lượt xác minh cuối vẫn còn mở.
- Sửa thêm lệch combat đã phát hiện: sau mỗi cú đánh fauna hợp lệ, cả động vật thường và Hươu Bạc nay giảm 1 độ bền của trang bị đang cầm, theo `AdventureSession` phía web. Đòn bị hủy/không trúng không giảm độ bền. Chưa chạy gameplay/compile; xác minh cuối vẫn còn mở.

### Chặn thu hoạch và chiến đấu chồng động tác — 2026-12-11

- `SourceNatureActions` nay công khai trạng thái bận cho mọi điểm thu hoạch đang chạy. Thu hoạch từ chối bắt đầu khi một đòn thường/boss còn trong pha đánh hoặc hồi ngắn; ngược lại, các entry point cận chiến fauna/Slime/boss, cung và Rễ Trói/Tia Lửa Lam từ chối trong lúc thu hoạch còn giữ động tác. Các kiểm tra chỉ chặn khởi động mới, không thay đổi thời lượng, sát thương hay chi phí hiện hành.
- Chỉ rà tĩnh, chưa compile hoặc chạy gameplay theo yêu cầu dồn test đến cuối. Cần nghiệm thu cả tương tác chuột và gọi API trong đợt cuối; G03/G09 chưa hoàn thành.


### Đồng bộ sen bạc theo giờ — 2026-12-11

- Đối chiếu `ReferenceWebSnapshot/src/openworld/flower-field.ts` và `chapter-resources.ts`: sen bạc trong thảm hoa đổi sang nụ ngoài khung 22:00–02:00. `NativeFlowerField` trước đó luôn dùng sprite nở.
- Unity truyền giờ thế giới vào bộ streaming hoa; khi vào/ra khung giờ, các chunk hoa được dựng lại với art `nature_moon_lotus_bud` hoặc `nature_moon_lotus`, giữ nguyên candidate, tọa độ và seed.
- Chưa chạy kiểm thử; cần compile và xem cảnh ở hai khung giờ trong đợt kiểm tra cuối. G03 vẫn mở.

### Dự phòng HP tối đa cho Hươu Bạc trong save cũ — 2026-12-11

- Đồng bộ cách tương thích với fauna thường: `SilverStagPopulation.Update` nay dùng HP tối đa từ định nghĩa loài nếu save cũ có `maxHp` thiếu, NaN, vô cực hoặc không dương; `Restore` chuẩn hóa giá trị đó trước khi đưa nai vào đàn đang hoạt động hoặc danh sách ngủ.
- Tránh trạng thái hồi máu/đứng nghỉ sai khi nạp lại nai từ bản lưu cũ. Chỉ rà tĩnh, chưa chạy kiểm tra save/load hoặc gameplay; G03/G09 và nghiệm thu cuối vẫn mở.

### Khôi phục tiến trình truyện từ save Unity đời cũ — 2026-12-11

- `InitializeStoryProgress` trước đây chỉ có một nhánh vá riêng cho `main:01_ember`; các save cũ chỉ còn `completedQuests` có thể mất những chương đã hoàn thành khi load vì chưa có `questProgress`.
- Đã thêm migration cho đủ 11 cờ main: khôi phục event tương ứng, ba shard nếu `main:06_shards` đã hoàn thành, và `sideDone` từ `chapterUnlocks`. Restore vẫn áp dụng dependency/điều kiện nguồn, không gọi reward callback nên không phát thưởng chương cũ lần hai.
- Chỉ kiểm tra tĩnh và schema hiện hành; chưa chạy load save legacy trong Unity. G11/G12 vẫn mở.

### Chuẩn hóa bản ghi Giếng Thì Thầm — 2026-12-11

- Đối chiếu `StoryQuests.restore` phía web: chỉ nhận chỉ số lời thì thầm 0–6 và ngày hợp lệ không âm. Unity trước đó đọc trực tiếp mảng trong nhật ký nên save null có thể làm màn Truyện lỗi; dữ liệu trùng/ngoài phạm vi cũng làm bộ đếm lệch.
- Đã chuẩn hóa mảng khi mở tiến trình truyện, loại chỉ số ngoài 0–6/trùng lặp, giới hạn `whisperDay` về miền số nguồn; phần hiển thị vẫn có guard cho save null. Không đổi luật nghe một lời mỗi đêm hay điều kiện mở lời thứ bảy.
- Chỉ rà tĩnh, chưa mở Giếng trong Unity hoặc kiểm tra save cũ. G08/G11/G12 còn mở.

### Giới hạn và lọc dữ liệu fauna/tài nguyên khi nạp save — 2026-12-11

- Đối chiếu giới hạn restore của web: fauna đang hoạt động tối đa 64, fauna ngủ và cooldown tối đa 10.000. `SourceFishPopulation` và `SilverStagPopulation` nay giới hạn số phần tử được duyệt ngay từ vòng lặp, tránh save có mảng phình bất thường vẫn tốn thời gian dù phần lớn bản ghi bị loại.
- `PixelGame.StartWorld` chỉ nạp tối đa 10.000 `ResourceState`, bỏ qua phần tử null, ID rỗng/quá dài, số lần khai thác/ngày âm, thời gian không hữu hạn/âm và tọa độ không hữu hạn/quá xa. ID hợp lệ vẫn dùng chính sách ghi đè trùng khóa như trước.
- `Saves.Load` kiểm kích thước trước khi đọc JSON (1 byte–64 MiB); file chính không hợp lệ hoặc quá lớn sẽ được bỏ qua để thử `.bak`.
- Chỉ rà mã nguồn; chưa kiểm tra save hỏng hoặc save cũ trong Unity theo yêu cầu để test dồn về cuối. Đây là lớp chống dữ liệu lỗi, chưa chứng minh tương thích toàn bộ save hay hoàn thành G11/G12.

### Động vật hoang dã tìm và ăn cây trồng — 2026-12-11

- Đối chiếu `wildlife.ts` và `adventure-session.ts`: thỏ/lợn rừng không hung hăng tìm luống cà rốt/lúa/mọng/đồng cỏ đã lớn từ 50%, trong bán kính 9; chúng đi vòng tránh vật cản, ăn khi đến trong 2,6 bước, tối đa một vụ/ngày cho cả luống và con vật. Cây theo mùa bị ăn mất; cây lâu năm được giữ và đánh dấu đã bén rễ. Đã chuyển điều kiện, tìm luống gần nhất, bước tiếp cận 5 hướng, thời gian dừng 3 giây, tăng chu kỳ và lưu `lastCropDay` của fauna.
- Ứng dụng cho cả luống cá nhân/làng và ruộng công Bến Lau. Danh sách ứng viên được cache tối đa một giây như nguồn; khôi phục farm và fauna vẫn giữ ngày gặm gần nhất. Khi luống phân cho làng bị ăn, thêm nhật ký `crop-grazing` theo ngày như source.
- Đã gỡ kiểm tra đường nhìn gặm cây vì đối chiếu lại `wildlife.ts` cho thấy source không gọi `baitReachable` cho luống; kiểm tra này trước đó bị áp nhầm từ hành vi dụ thú. Unity nay chọn/tiếp cận/gặm luống theo đúng nhánh web. Dụ thú bằng mồi và thú săn phá chuồng vẫn chưa chuyển; chúng phụ thuộc hệ chăn nuôi đang tạm gác theo yêu cầu.
- Danh sách 5 hướng né vật cản trong `Approach` nay được dùng chung thay vì cấp phát mảng mới mỗi lượt cập nhật AI khi thú tiếp cận luống; giữ nguyên thứ tự và góc thử, giảm cấp phát rác lặp theo frame.
- Cả quần thể fauna thường và Hươu Bạc dùng bộ đệm ID tái sử dụng khi chuyển cá thể ra khỏi vùng hoạt động; bỏ danh sách snapshot tạm được cấp phát mỗi lần `Stream`, vẫn tách pha duyệt và xóa dictionary, giữ thứ tự, điều kiện khoảng cách và giới hạn dormant như cũ.

### Đối chiếu động tác Hươu Bạc ăn cỏ — 2026-12-12

- `SilverStagPopulation.Update` đã có nhịp nghỉ/gặm theo source: khi đủ máu và người chơi an toàn hoặc cách xa hơn 8 bước, nai nghỉ 6 giây trong chu kỳ 14 giây; ban đêm nai ở gần điểm gốc cũng nghỉ như nguồn.
- `SilverStagVisual.Frame` dùng atlas `silver-stag-graze` khi state là `rest`, với cột `[0,1,2,1,2,3]` theo pha và hướng tương ứng. Cách chọn atlas/frame khớp `wildlife-view.ts`/`silver-lake-art.ts`; yêu cầu động tác ăn cỏ đã được nối ở mã nguồn.
- Đây là đối chiếu tĩnh, chưa xem cảnh Unity để chấp nhận độ tự nhiên của chuyển động, nhịp frame hoặc ánh sáng. G03 vẫn mở.
- Nhóm loài ngoài hang được lọc một lần khi tạo quần thể thay vì mỗi lần sinh ô; bốn offset đo độ sâu của Lươn Chúa cũng dùng mảng dùng chung. Danh sách/thứ tự loài và các điểm đo không đổi, chỉ bỏ cấp phát lặp ở đường stream/kiểm tra habitat.
- Chỉ rà source và nối code; chưa compile hoặc chạy mô phỏng theo yêu cầu dồn test về cuối. Cần kiểm va chạm/độ cao và tiến trình lưu/tải trong lượt cuối; G03/G07/G12 chưa hoàn tất.

### Bổ sung phím điều khiển bản đồ Unity — 2026-12-11

Đã bổ sung `Home` để đóng chế độ xem toàn bản đồ thử và căn tâm về người chơi, cùng `+`/`-` và phím cộng/trừ bàn phím số để phóng/thu quanh tâm. Mức zoom gọi lại `SourceMapRaster.Zoom`, giữ đúng hệ số 0,8/1,25 và giới hạn 64–1536 bước của bản web. Phím mũi tên tiếp tục pan 20% khung nhìn. Đây là phần điều khiển còn thiếu so với `expedition-map.ts`; chưa chạy GUI/test theo yêu cầu gom kiểm tra về cuối. G10/G12 vẫn mở.

### Vòng khám phá Trụ Dịch Chuyển trên bản đồ — 2026-12-11

Khi mở bản đồ, runtime so các Trụ đã kích hoạt với tập trụ đã hiện trong phiên; trụ mới được ghi nhận, chọn trụ gần người chơi nhất và vẽ vòng xanh lan bán kính 60 bước trong một giây với alpha giảm dần, cùng nhịp reveal của `expedition-map.ts`. Tập này reset khi nạp thế giới mới; không thay discovery mask hay save. Chỉ nối source/render path, chưa kiểm tra GUI timing/visibility; G10/G12 còn mở.

### Icon địa danh gợi ý dùng grayscale đúng source — 2026-12-11

Địa danh hiện qua gợi ý nhưng chưa được phát hiện trước đây chỉ bị phủ tint xám, khác `ctx.filter='grayscale(1)'` của web. Unity nay tạo và cache một bản atlas grayscale thực, giữ alpha và lấy mẫu nearest; địa danh đã phát hiện / toàn bản đồ Test 999 dùng atlas màu gốc. Texture cache được giải phóng cùng vòng đời bản đồ, ảnh nguồn không sửa. Chưa kiểm GUI trong Unity; xác nhận màu/alpha vẫn thuộc lượt nghiệm thu cuối.

### G08 — rà điều kiện Hiến Chương và Gọi Mầm — 2026-12-12

- Đối chiếu `SourceSettlement.Charter` với `ChapterGameplay.progressStory`: cùng yêu cầu lãnh địa cấp 1+, hai cư dân, Trụ Ấn, rune Mầm và ít nhất một rune khác. `UpdateCharterCondition` gọi đúng luật C# sau khi phân bổ cư dân theo giường.
- Đối chiếu `SourceGrow.Apply` với `StoryChapter.waterOrigin`: Gọi Mầm chỉ ghi nhận một lần mỗi ngày; cây non thức dậy sau ba ngày tưới khác nhau, đủ hai ngày kể từ khi gieo và đúng khung đêm. C# `SourceGrow`/`SourceOriginPlant` giữ cùng điều kiện.
- Đây là rà mã tĩnh, không phát hiện chênh lệch trong hai điều kiện trên; không sửa code hoặc chạy test. G08 vẫn chưa xong vì còn các nhánh/nhiệm vụ khác và nghiệm thu cuối.

### G08 — thông tin khám phá tại Cổng Nguyệt — 2026-12-12

- Bổ sung vào bảng tương tác C# phần lore Thiên Đảo và điều kiện sáu Hạt Nguyên ở Chương 7, hướng dẫn thu hái nguyệt thực vật theo thời gian/dụng cụ của source web, cùng điều kiện phần thưởng ba đêm trăng tròn.
- Luật ghi chòm sao/nhận Lông Vũ Vàng không đổi. Chưa kiểm tra UI bằng thao tác Unity; gameplay du hành Thiên Đảo thuộc chương sau và chưa được đánh dấu hoàn thành.

### G11 — khác biệt định dạng thế hệ địa hình web/Unity — 2026-12-12

- Source web lưu `worldGeneration` (1 hoặc 2); nếu là v1, game cung cấp thao tác nâng địa hình có sao lưu bản cũ, đưa người chơi về trại và hiệu chỉnh vật phẩm rơi theo địa hình v2. Các vị trí Đập Hải Ly và cửa hang cũng khác nhau giữa hai thế hệ.
- `WorldSave` Unity hiện chưa lưu `worldGeneration` và chưa có nhập save web/nâng địa hình v1. Scene Unity chỉ sinh địa hình v2; vì vậy không được tuyên bố tương thích đầy đủ với save web cũ. Cần port luồng sao lưu/migrate trước khi hỗ trợ import hoặc khôi phục save v1.

### G08 — đồng bộ lore Cổng Nguyệt — 2026-12-12

- Bảng tương tác Unity nay luôn hiển thị lời kể Thiên Đảo như source web, không ẩn thông tin ban ngày; phần thưởng ghi ba chòm sao cũng nêu Lông Vũ Vàng, Lụa Nguyệt và trang phục quý.
- Chỉ kiểm tra mã nguồn sau chỉnh sửa; chưa chạy Unity/compile hay nghiệm thu giao diện.

### G11 — khóa đường vào Test 999 — 2026-12-12

- Nút Test 999 chỉ biên dịch/hiện trong Unity Editor hoặc khi build chủ động đặt `FIXCEL_ADMIN_TEST`; build development thường không tự cấp quyền.
- `NewWorld(..., test:true)` và `StartWorld(..., test:true)` cũng từ chối yêu cầu nếu define không được cấp, nên ẩn nút không còn là lớp bảo vệ duy nhất. Chế độ vẫn không ghi save qua `Save()`.
- Đây là cổng build cho bản offline, không xác thực danh tính người dùng. Chưa compile hoặc thử một build có/không có define; G11 còn các phần tương thích save/build khác.
