# Mục tiêu: hoàn thành Fixcel 2.5 Unity từ Rừng Khởi Nguyên

## Bản Windows preview — 12/12/2026

- Unity Editor 6000.6.11f1 đã mở scene `OriginForest`, khởi động runtime và hiện menu chọn thế giới trong Game view. Cảnh Scene trống trước Play là bootstrap runtime; không phải lỗi Render Pipeline.
- Đối chiếu ảnh cảnh báo với cấu hình project: đây là deprecation notice của Built-In trong Unity 6.6, không phải cảnh báo project mở sai version. `GraphicsSettings.asset` đang để `m_CustomRenderPipeline: None`; project còn dùng `PixelPresentation.OnRenderImage` và shader viết cho Built-In. Chưa đổi URP chỉ để ẩn cảnh báo vì phải migration và nghiệm thu lại hậu kỳ/shader; Built-In vẫn được Unity cảnh báo là hỗ trợ đến 6.7.
- Rà `NativeTerrainMesh` với `terrain.ts`: kết quả hình học hiện có là 20.412 đỉnh, sai số vị trí tối đa `6.143906E-08` world unit (`terrain-mesh-parity-result.json`); camera cố định Unity dùng cùng yaw 45°, pitch 30°, cự ly 60 và target +1,2 như web (`camera.ts`). Mặt nước chạy theo nhân vật 240×240, alpha .38 và công thức gợn sóng cũng cùng luồng nguồn (`main.ts`, `river-surface.ts`). Ảnh Unity `Docs/Previews/unity-origin.png` nhìn nền sáng nhạt, nhưng chưa có capture web cùng seed/giờ/camera để kết luận sai màu; G01/G10 vẫn chưa được nghiệm thu hình ảnh.
- Hai lệnh kiểm tra Editor còn gọi `UpdateOutdoorDiscovery()` không tham số sau khi API chuyển sang nhận `dt`; đã đổi sang `UpdateOutdoorDiscovery(0)` trong `CrystalCaveGameCheck.cs` và `ExpeditionMapCheck.cs`. Unity đã biên dịch lại, chạy menu runtime và build thành công qua `Fixcel 2.5D → Build Windows EXE`.
- Đầu ra hiện tại: `Build/Windows/RungKhoiNguyen.exe` (667.136 byte) cùng thư mục dữ liệu player; Console ghi `FIXCEL_BUILD_COMPLETE`.
- Đây là bản preview để người dùng mở kiểm tra, không phải nghiệm thu cuối: G01–G10 còn phạm vi chưa đối chiếu/hoàn thiện, G11 thiếu kiểm tra save cũ và một số luồng build, G12 chưa nghiệm thu toàn game.

## Sửa lỗi biên dịch WildlifeMotion — 12/12/2026

- Log Unity hiện có ghi lỗi C# CS0136 trong `SourceWildlifeMotion.Update`: biến `distance` khai báo trong vòng lặp tìm luống trùng tên với biến khoảng cách ở phạm vi ngoài. Đã đổi biến khoảng cách luống thành `cropDistance`, không đổi luật chọn luống hay tốc độ di chuyển.
- Log cũng ghi `NullReferenceException` khi `PixelGame.NewWorld` chạy sau lỗi biên dịch. Vì nó xảy ra trong phiên có assembly lỗi, chưa kết luận được nguyên nhân còn tồn tại sau khi Editor biên dịch lại; cần kiểm tra trạng thái mới ở lượt nghiệm thu cuối.
- Đã thêm gọi `EnsureCoreData()` ở đầu `StartWorld()` để bảo đảm catalog/rules/nature được khởi tạo trước cả luồng tạo mới lẫn tiếp tục save, kể cả khi Unity giữ scene qua Play Mode reload options. Chưa xác nhận đây là nguyên nhân duy nhất của NRE do log cũ không chỉ ra biểu thức cụ thể.
- Chưa chạy compile, test hoặc runtime theo yêu cầu hạn chế kiểm tra; việc sửa này chưa được xác nhận bởi Unity Editor.

Giữ nguyên phạm vi game web hiện hành, lore/spec Rừng Khởi Nguyên và các chỉnh sửa người dùng đã chốt. Runtime phải là C# Unity; giữ phong cách sprite 2,5D và góc nhìn cố định. Tạo source riêng, không thay thế hoặc sửa source web. Đủ dữ liệu sao chép không được tính là đủ gameplay.

## Các nhóm chuyển đổi và bằng chứng cần có

| Nhóm | Yêu cầu hoàn thành | Hiện trạng / bằng chứng |
|---|---|---|
| G01 — Sinh thế giới | Noise, height, biome, hydrology, Hồ Bạc/thác/suối nối, town/site sampling, nền làng, bậc/ramp, roads và habitat dùng thuật toán gốc | Bộ lấy mẫu C# đã có; đối chiếu bằng fixture lấy từ source web, kết quả ở terrain-parity-result.json. Cảnh chơi đã nối NativeTerrainField. 120.120 phép đối chiếu đạt; chưa chứng minh toàn bộ dựng mesh/render. Đã thêm `SourceWorldSitesField` cho trại/phế tích theo luật world-sites.ts; Unity hiện dựng sprite 2,5D theo kích thước/vị trí source, mở tương tác khám phá, nhận loot/trang nhật ký, lưu trạng thái đã tìm và khám phá dấu bản đồ; cây/cỏ tránh vùng site. Chưa chạy compile/runtime hoặc so parity bằng hình; nhóm sinh thế giới/cảnh vẫn chưa nghiệm thu. |
| G02 — Dựng cảnh | Địa danh nhiều phần, terrain shader/hoa văn, hiệu ứng, normal/glow, làng/sân/rào/đường, cửa và mặt bằng theo ô | Geometry/transform gốc của địa danh và Bến Lau đã chuyển, 66.453 mesh được kiểm tra kích thước. Đã sửa view nhà theo hướng camera trực giao cố định (102 definition, 34 nhà live/170 pan), và vẽ/căn một mặt tiệm vũ khí theo footprint 6×8, đủ bốn hướng cho 14 nhà ở, và bốn hướng tòa thị chính 12×10 (residential-redraw-result.json, civic-redraw-result.json). Còn ảnh một số công trình công cộng/nông trại, effect/shader đặc thù, state variants và renderer/ánh sáng. Ảnh thay thế phẳng của chợ đã gỡ để dùng lại sprite pixel gốc; cần xác nhận căn nền trong cảnh Unity. Không nghiệm thu toàn cảnh bằng kiểm tra kích thước. |
| G03 — Hệ sinh thái | WorldPropGenerator và habitat restrictions, cây đồng bộ, hoa/cỏ, thủy sinh, fauna, culling/chunk, điều kiện harvest/respawn | Bộ sinh forest, restrictions, spacing/footing/clearing, 51 template và bóng silhouette đã chuyển/đối chiếu. Ground cover/shore plants và chi tiết bờ/lá nổi đã chuyển, có fixture nguồn và runtime render. Đã xuất 37 cấu hình hoa/cây phủ từ FLOWER_FIELDS và nối renderer chunk C# vào PixelWorld; Unity 6.6.11f1 đã reimport/compile nhóm mới, chưa so placement, mật độ và ảnh render với web nên chưa tính hoàn tất. Hoa dùng normal map tuyến tính và ánh sáng chuẩn/điểm đèn runtime; cây nền và texture normal của các sprite tải bằng `Content.Texture` nay cũng được nhận diện linear theo hậu tố. Chưa đối chiếu ảnh, hướng normal và độ sáng với web. Harvest tự nhiên đã chuyển 65 profile, luật công cụ/yield/drop cycle và hồi sinh theo ngày/khoảng cách (nature-harvest-result.json); wildlife forage/hunt, AI, visuals và habitat/save acceptance còn cần nghiệm thu. Khóa chống chồng harvest/combat đã được nối nhưng chưa compile/runtime. G03 chưa hoàn tất.
| G04 — Nhân vật/di chuyển | Giữ hình Lam/Phong, outfit layers/weapon sockets, mọi hành động; collision/platform/stairs/jump/swim, hoạt động theo công cụ | Có atlas/compositor. Đã nối chuyển động gốc: tăng tốc, quay, sweep/slide/circle push, nhảy/rơi/land, lội/bơi và frame theo vận tốc. Mặt đi động ghép tower/dock, sàn cầu Bến Hồ Trăng, bước Gương Hồ, cầu xây/cầu đá, sàn tiếp cận Thác Tơ Bạc và 7 bậc L20 vào `NativeTerrainField.PlatformHeight` trước khi đặt nhân vật; tháp canh + dock có kiểm tra tuyến. Đã nối collider theo luật nguồn cho cây lê trắng/tàn tích Hồ Bạc, vườn Cổng Nguyệt, các site thủ công, lan can Cầu Đá Cổ sau khi sửa, và node khai thác còn hiện; collider bỏ qua vùng nhà sở hữu như bản web. Còn collider động khác. 3.840 state/pose, 3.721 mẫu mặt tháp, 336 guard và runtime/render đạt (hero-movement*-result.json). Đã đối chiếu tĩnh socket/grip: Unity chọn tay trái khi cầm cung, tay phải cho công cụ khác; tọa độ grip, mirror theo hướng, góc theo frame/hành động và công thức bù điểm cầm trùng với `hero-poses.ts`. Còn xác nhận trực quan mọi vũ khí/hướng, platform/puzzle khác, va chạm động tổng quát, combat và buff/survival đầy đủ; G04 chưa hoàn tất. |
| G05 — Bến Lau | Tòa thị chính ở trung tâm, tượng nữ thần giữ nguyên, công trình riêng kiến trúc/biển, NPC nhiệm vụ và đời thường, guards/performers, schedule/trade/repair/storage | Đã nối 30 ambient actor (tuần tra, đi dạo, trẻ chơi, hát/múa/khán giả) bằng `NativeVillageActors`, lịch/đường và pose nguồn; 10 cư dân công cộng có schedule động qua `NativeResidentView`; quest book/nhãn cũng đã có. 3.600 state ambient đối chiếu và 132 đích resident công đã đạt theo ghi chú dưới đây. Đã nối 5 đơn thưởng hằng ngày, 31 mặt hàng, thương mại, đơn rèn và sửa trang bị tại trạm (xem village-commerce-result.json, town-trade-result.json, smith-order-result.json, equipment-repair-result.json). Lịch ngày/đêm cho chủ tiệm, thợ rèn, trưởng làng, ngư dân, người đón tiếp và 30 ambient/10 cư dân công cộng đã nối; người trực quầy vẫn neo đúng source; thương nhân nông sản theo điều kiện phiên chợ đã nối cho cả chợ công cộng/lẫn chợ người chơi đặt. Còn các NPC có điều kiện khác, hội thoại/quest state đầy đủ, một số dịch vụ, lưu/khôi phục roster và nghiệm thu route/hình ảnh; G05 chưa hoàn tất. |
| G06 — Nhà/hang | Không gian riêng, vào/ra, đồ theo ô, lưu đồ/chủ sở hữu, hang theo seed/cửa/depth, kho/trạm | Đã chuyển kernel ô nội thất/đặt đồ/giới hạn giường/cửa/vách/vật cản, 53 loại và 6 profile; 52.218 so sánh nguồn đạt (interior-rules-result.json). Đã có renderer sáu mẫu phòng bằng sprite gốc, 7.668 mesh/1.134 collider, ảnh Unity đã xem (interior-render-result.json). Đã nối E/G cho 14 cửa nhà, movement trong phòng, lưu/tiếp tục vị trí và trở về ngoài trời (house-entry-result.json). Đã có snapshot riêng từng nhà, prefab đồ động và API sắp đồ cho test; kiểm tra cô lập nhà, render/collider, serialize/restore đạt (interior-state-result.json). Đã nối UI Sắp đồ cho mode test và kiểm tra command path (unity-interior-review.log). Đã nối mua nhà/quyền sở hữu và sắp đồ thường theo tầm với/bộ ảnh xoay gốc; 384 ca mua +120 preview nguồn và runtime đạt (house-ownership-result.json). Đã nối gửi/rút rương theo sở hữu, tầm với và sức chứa, 480 ca nguồn + runtime bảo toàn đồ đạt (chest-transfer-result.json). Đã có nguồn tiền/uy tín từ đơn thưởng Bến Lau; đã nối trạm chế tạo phòng với hàng đợi và lưu/tải theo định danh nhà (interior-craft-station-result.json); còn luật crafting nguồn đầy đủ, shell động cấp bốn, nhà công cộng/hang. Không mở rộng xây/chăn nuôi mới đang tạm gác. |
| G07 — Vật phẩm/sinh tồn | Catalog/recipes giữ nghĩa, ăn uống/buff, durability/tools, loot/drop/pickup, bags/hotbar/equip, fuel/water/queue/repair | Có phần nền; rương giữ gear, đạn xếp chồng và lưu/tải đã sửa/đối chiếu 480 ca. Đã chuyển repairAtStation theo nguồn, chi phí hao mòn và trạm gần trong/ngoài nhà; 1.044 ca nguồn và runtime nội thất/lưu độ bền đạt (equipment-repair-result.json). Đã nối tiếp nhiên liệu gần trạm nhiệt và tiêu hao theo nguồn, 240 ca load +42 ca consume và hàng đợi/lưu đạt (station-fuel-result.json). Đã nối thành phẩm dư vào loot theo vị trí trạm/không gian nhà, nguồn 6 ca completion và runtime nhặt đồ trong phòng đạt (craft-overflow-result.json). Đã chuyển tốc độ lửa trại khi mưa/cối xay gió và ngân sách thời gian theo trạm (48 ca nguồn đạt, craft-rates-result.json), chọn phương án nguyên liệu đủ. Đã thêm yêu cầu trạm phụ cho 4 công thức nguồn và đồng bộ 328 tên nguyên liệu (craft-requirements-result.json). Đã nối bể nước và thanh toán nước chế tạo (96 ca nguồn + runtime hứng mưa/lưu đạt, station-water-result.json). Đã chuyển kernel điều kiện học công thức (9.825 so sánh nguồn + gate thường/lưu/test đạt, recipe-gates-result.json); rà lại `PixelStoryProgress.SyncStoryUnlocks` xác nhận luồng thưởng nhiệm vụ→công thức/rune/phép đã có trong runtime qua `AdvanceStoryProgress`/`CompleteStorySide`, còn chưa compile/runtime kiểm các nhánh thưởng trong lượt này. Luật sinh tồn native đã nối đói/khát, thể lực/chạy/bơi, nhiệt độ và môi trường, kiệt sức, sát thương áp lực và hồi phục; đã nối khóa hồi máu theo threat mob/wildlife/4 boss chapter bằng ngưỡng nguồn; còn adapter hazard/ward/cave, đường động, tương đương số thực theo phiên dài và nghiệm thu thủ công. Xem SURVIVAL-NEEDS-PORT.md; G07 chưa hoàn tất. |
| G08 — Truyện/phép/puzzle | 11 main + 14 side và nhánh hiện hành; 8 rune/spells/ley balance; toàn bộ puzzle/state/locks/reward | Đã chuyển kernel phụ thuộc/sự kiện/khôi phục nhiệm vụ (11 main/14 side), 512 trạng thái nguồn đạt. Đã nối ba main đầu: bia/lửa riêng, hướng dẫn, Già Lau, mua nhà; phần thưởng một lần và lưu đạt (story-progress-result.json). Đã nối metadata mở rune/recipe/spell; Đã nối side giao dược liệu/quặng tại Bà Mơ/Đồng, dịch vụ sửa đồ trả tiền (696 ca nguồn đạt), và giao cá có kiểm số tự câu/lưu; Đã nối fishing.ts, cá sinh tự nhiên/di chuyển/drop/respawn, cần/phao/dây và target/mồi/hao cần; 720 thao tác nguồn, 6 ca sinh/36 snapshot, và câu thật 5 chép+1 trê → Lão Chài/cần tốt đạt (fishing-gameplay-result.json; thời gian ngày được mô phỏng trong check). Còn nghiệm thu thao tác/ánh sáng và resume toàn scene. Đã nối main04 Tiếng Chuông: tiếng gõ cửa đêm, ba ma trơi theo thứ tự, nghe/đáp ba giai điệu, phần thưởng/mở khóa và nạp lại toàn thế giới (538 thao tác nguồn đạt, spirit-bells-result.json). Hình dẫn đường còn bị tán cây che và UI/âm thanh chưa nghiệm thu bằng thao tác tay. Đã nối Vòng Ấn/main05 và phần tháp của main06, kernel tám phép cùng sáu lệnh Ánh Lam/Khiên Lá/Cầu Rễ/Mắt Mạch/Rễ Trói/Tia Lửa Lam; đã nối Hồ Gương, Lươn Chúa/Mảnh Ấn 2 và tuyến Mạch Lam; xem các bằng chứng bổ sung bên dưới. Còn phần khác của main06–11, các side còn lại, puzzle/phép/boss/dream/ley/plant và nghiệm thu UI. |
| G09 — Combat/boss | Mob/animal AI, projectiles, telegraph/shield/phase, loot/spawn/cooldown, boss progression | Đã chuyển combat của Slime rêu phục kích Vòng Ấn: AI/telegraph, melee/combo/push, giáp/độ bền/khiên/bất tử ngắn, lưu/tải và chapter kill. Đã đối chiếu 1.560 bước nguồn và native integration (moss-combat-result.json). Đã nối Lươn Chúa và hai phép chiến đấu với đạn/va chạm nguồn. Cung gỗ/cung thợ săn đã có chọn mục tiêu, tầm 15, tốn 4 stamina + 1 đá arrow, cooldown 0,65s, hao mòn cung, projectile/mesh bay và hit wildlife/boss/mob (SourceBowAction, PixelBowAction, NativeArrowView). Còn kiểm tra trực tiếp cung/đạn, mob thông thường và các biến thể, AI/drop wildlife đầy đủ, boss khác, feedback/hình ảnh; G09 chưa hoàn tất. Đối chiếu source `ChapterEncounters` phát hiện thiếu encounter Sói Bạch Mao tại (260,300); controller/render, trăng tròn, đòn lao, ba sói phụ, hạ boss và side reward nay đã được nối trong code C# (chi tiết ở mục audit phía cuối). Đã căn UV theo atlas thực 4×6 và đưa boss vào suppress passive healing khi đang đe dọa. Chưa compile hoặc kiểm tra trực tiếp trong Unity; không tính đây là nghiệm thu encounter hay G09. |
| G10 — Presentation | UI/tên NPC/sách quest/map fog/journal/tutorial, âm thanh vùng, weather/day/night, hồ và hiệu ứng sáng ban đêm | Đã có UI/shader nền, reveal tiền cảnh theo nguồn, stone audio có toggle và cast/break VFX cho Ánh Lam/Khiên Lá. Quan sát trực tiếp Test 999 lúc 23:01 sau Unity reload cho thấy đường, nền và tán cây đọc rõ hơn, Đèn Hiệu vẫn nổi; đổi hemi/fill/moon diffuse, post exposure 1.32→1.75 và sprite night tint 0.76→0.90. Hồ Bạc có cường độ source 3.600 và hệ số hiệu chuẩn radiance Unity 0.22 để hạn chế bạc trắng; chưa chụp lại cùng seed/camera ở 23:00 nên chưa nghiệm thu. Mới xem một cảnh/giờ; bloom mạnh, biome/địa danh khác chưa nghiệm thu. Còn âm thanh vùng đầy đủ, UI/feedback và nghiệm thu toàn cảnh; chưa tương đương toàn source web. |
| G11 — Save/build | Ba ô, thay ô có chủ đích, mới reset hết/continue giữ trạng thái, admin test không lưu, compatibility, desktop build | Ba ô nền đã có; menu cache trạng thái một lần mỗi lượt và file lỗi không bị nhầm thành ô trống. Nút Test 999 hiện chỉ trong Editor hoặc build có define tường minh `FIXCEL_ADMIN_TEST`; build development thường không còn tự lộ nút test. Runtime chặn cả `NewWorld` lẫn `StartWorld` nếu gọi test mode từ build không được cấp quyền. Đây là cổng build cho game offline, không phải xác thực tài khoản admin. `Saves.Load` hỗ trợ schema Unity v2 và nâng v1 trong bộ nhớ, chuẩn hóa các mảng đời cũ, fallback `.bak`; lần lưu kế tiếp ghi v2/giữ backup. Migration `completedQuests` vẫn phục hồi tiến trình main nếu save chưa có `questProgress`. Chưa chạy compile/runtime với file lưu thật. Fauna/resource restore giới hạn mảng; resource lỗi bị bỏ qua; kích thước JSON giới hạn 64 MiB. Thiếu import/chuyển save web, `worldGeneration` và build/nghiệm thu cuối. |
| G12 — Nghiệm thu cuối | So sánh nhóm luật với source gốc; chơi đủ chương, lưu/tải các nhánh, scene visual, performance và EXE | Chưa đạt. Không đánh dấu toàn goal hoàn thành trước khi nhóm cần thiết đủ và được chứng minh. |

### G05 — Hội thoại nhiệm vụ Bến Lau — 2026-12-12

Đã làm hội thoại Bà Mơ, Đồng và Lão Chài phản ánh trạng thái quest đã lưu: câu thoại sau khi nhận thưởng đổi theo nhân vật; tiến độ giao thảo dược/quặng hiển thị số vật phẩm túi đang có; Lão Chài hiển thị riêng lượt cá tự câu và phần thịt cá cần giao. Nút giao bị khóa đến khi đủ nguyên liệu và điều kiện cá tự câu của nguồn, đồng thời phần thưởng/sửa trang bị vẫn chạy qua API hiện hành. Chỉ nối UI C#; chưa compile, bấm tương tác hay kiểm tra bản dịch trong cảnh Unity. G05/G12 còn mở.

### G05 — Lịch thương nhân nông sản và tương tác NPC theo giờ — 2026-12-12

Đối chiếu `realm-world.ts` và `SourceFarmMarket.Visit`: thương nhân nông sản chỉ xuất hiện vào phiên mỗi ba ngày, 08:00–18:00. Unity ẩn mesh tĩnh ngoài phiên, dựng lại từ sprite nguồn trong phiên cho từng chợ công cộng/người chơi đặt trong bán kính 160 bước, không cho chọn/bấm NPC khi chợ đóng, và đặt người bán theo mặt tiền/vị trí chợ. Bộ lọc NPC chung tiếp tục dùng giờ mở cửa hiện hữu cho cư dân và dịch vụ. Đây là nối source; chưa compile hoặc chạy cảnh.

Các thay đổi chỉ được đánh dấu hoàn thành theo bằng chứng ở đúng phạm vi. So sánh số học bộ sinh không chứng minh mỹ thuật, AI hay toàn game.

### Bổ sung G03 — tương tác Hươu Bạc (2026-12-12)

- Code hiện tại đã cho phép chọn Hươu Bạc làm mục tiêu cận chiến và cung. `SilverStagPopulation.Hit` trừ HP, rút loot xác định theo seed/ngày, xóa cá thể và đặt lịch hồi sinh; adapter tạo loot trên mặt đất, cộng XP và lưu world state qua snapshot `silverStags`/`groundItems`.
- Luồng nằm trong `SilverStagPopulation.cs`, `SourceWildlifeSwing.cs`, `PixelWildlifeHunting.cs` và `PixelBowAction.cs`. Đây là rà soát mã hiện có, không phải tính năng mới được nghiệm thu. Chưa chạy Unity/test theo yêu cầu dồn kiểm tra vào spec cuối.

### Bổ sung G08 — nhiệm vụ Đom Đóm Thắp Đường (2026-12-12)

- Rà source cho thấy luật nhiệm vụ cũng đã được nối: 12 điểm gốc; chỉ hiện/cho bắt từ 19:00–05:00 khi trời quang; mỗi điểm bắt một lần mỗi đêm; cần lọ thủy tinh; vật phẩm rơi xuống đất; đủ 10 con hoàn tất `side:fireflies` và mở công thức đèn lọ.
- Dữ liệu tiến độ/điểm đã bắt nằm trong `WorldSave`; mã ở `PixelFireflies.cs` và `NativeFireflies.cs`. HUD nay có lời nhắc E/G khi đứng cạnh đom đóm còn bắt được, báo thiếu lọ thủy tinh và tiến độ /10.
- Chưa kiểm tra thao tác, nạp lại save hoặc hiệu ứng ban đêm trong lượt nghiệm thu cuối.

### Bổ sung G03 — fauna ăn cây trồng (2026-12-11)

Đã nối thỏ/lợn rừng tìm luống cây phù hợp rồi ăn cây khi đến gần, gồm luống cá nhân/làng và ruộng công; chi tiết/lưu trạng thái trong `Docs/PORT-STATUS.md`. Chưa compile/runtime, nên G03/G07/G12 vẫn mở.

## Tài liệu nguồn

- ReferenceWebSnapshot/spec/spec.txt và lore.txt giữ toàn văn spec/lore đã trích.
- Source web đang làm việc: ../TowerDefenseWeb/src/openworld và các catalog/art tương ứng; phải đọc lại khi chuyển từng nhóm.
- Docs/PORT-STATUS.md ghi những chỗ còn chưa tương đương.
- Kiểm tra cuối dồn theo nhóm; tránh lặp toàn bộ test cho các chỉnh sửa cục bộ.


## Residential grid alignment — 2026-12-08

All 14 current residential placements now use calibrated replacement artwork: seven cabins, three huts and four stone houses. Hut and stone families add eight logical views; three right-hand views use rigid whole-sprite UV reflection of a selected painting, without stretching pixels. Five unique paintings were selected for this group. Exact prompts and provenance are in Docs/ArtReview/residential/prompts.json.

The fixed orthographic view direction determines the building view, independently of camera position. Painted foundation axes follow the 2:1 terrain projection. Source width/depth are retained, including fractional tile sizes; this does not snap every foundation corner to an integer terrain intersection. Public/service/farm buildings remain pending visual replacement.

Unity batch verification completed with exit code 0: FIXED_BUILDING_PROJECTION_PASSED (102 source buildings, 34 live, 170 pan samples), RESIDENTIAL_REDRAWS_PASSED (14 residences, seven new live placements, eight new logical views, max new contact error 0.087027 world units). Reviewed all seven new live screenshots. HUT_WINDOW_REGIONS_PASSED: 32 GPU probes and four legacy false-glow controls; authored pane regions prevent golden straw from emitting at night.

Calibration audit: contour endpoint search now allows 12 pixels while retaining the 3-pixel fitted contour residual and 0.12-world contact acceptance. Cabin maximum measured error is now 0.092193 (supersedes the earlier 0.075441 endpoint estimate); all four cabin views still pass. The weapon-shop independent endpoint estimator was not included in this audit.

Evidence: unity-residential-redraws.log; Docs/residential-redraw-result.json; Docs/hut-window-region-result.json; Docs/Previews/Residential/unity-residence-0.png through -6.png. unity-hut-night.png is a 20:00 capture. The older-named unity-hut-day.png has noon scene lighting but the probe left the window clock at 20:00; do not use it as evidence of daytime window scheduling. GPU probes independently verify the 18:00–23:00 window schedule.

Whole-game native parity, remaining public artwork, interiors, quests, combat and final acceptance remain unfinished. This is a residential exterior group, not full-game completion.


## Rotated grid overlay follow-up

F8 terrain segments now clip against each authored, rotated house footprint before drawing; the local yellow grid uses the original house transform. Editor captures use the same clipping method. The targeted Unity capture completed with exit code 0 (`unity-grid-review-clipped.log`, `Docs/Previews/unity-building-footprint-review.png`), and the weapon-shop capture was visually inspected. This is diagnostic-grid presentation only: it does not rotate the world terrain, modify building colliders, fix uncalibrated painted foundations, or certify all houses. Market redraw remains pending acceptance.

Targeted grid clipping invariant check passed 20 transformed footprints (four sizes, five rotations including an oblique rotation), crossing fractions, duplicate overlap and outside preservation: `unity-grid-clipping-check.log` exited 0, `Docs/grid-clipping-result.json`. Market draft04 failed actual foundation measurement and was not integrated; artwork alignment remains open.


## Spirit bells connected

`unity-spirit-bells.log` exited 0: 24 source traces/538 operations, first-three-quest prerequisite regression, night knock, ordered nocturnal guide visits, playback input gating, wrong notes, main04 rewards/unlocks, reward idempotence and full native world JSON reload. Runtime prerequisites, clock and movement are scripted; user save slots are untouched. Original wisp/glow/normal and five-mote orbit/trail are connected. `Docs/Previews/unity-spirit-guide.png` was viewed: guide is substantially obscured by the original tree canopy, so visual guidance remains unaccepted. See `Docs/SPIRIT-BELLS-PORT.md`. Full game goal remains incomplete.


## Tower armillary/cache/signal connected

Source ring logic, summit gates, nocturnal ghost dialogue, chest/shard ground pickup, diary-page record, signal discovery bits and full-world persistence are connected. Source export identifies 17 dynamic L07 parts across seeds 20261125/42/701; cache/beam/motes/impact now follow solved/opened state instead of being always present. `unity-tower-puzzle.log` exit 0: 610 ring operations, 100 summit boundaries, four discovery byte-layout cases, native commands and reload before/after quest pickup. `Docs/tower-puzzle-result.json`, `Docs/TOWER-PUZZLE-PORT.md`. Inspected nighttime capture still shows an overly dark tower and rear cache/path occlusion. Ghost actor, other diary pages/treasure, full exploration UI and remaining shards remain unported. This advances part of main06 and G10, not completion of those groups or the overall game.


## Native exploration map connected

Replaced the all-sites text-only map with a native north-up terrain/fog canvas, drag/anchored zoom, known/hinted-site navigation, source icons, seen-only ley segments, village footprints, moon/compass/scale, pins and saved POIs. Source outdoor reveal/XP/site discovery is connected. Incremental region sampling avoids synchronous whole-region GUI work. `unity-expedition-map.log` exit 0: 24,576 exact source RGBA pixels, 60 zoom cases, 41 pin/POI operations, runtime fog guard/discovery/world reload and uploaded cache orientation. `Docs/EXPEDITION-MAP-PORT.md`, `Docs/expedition-map-result.json`. This continuation adds the source L10 hunter diary/`hunterTrail` save state, items, removal of collected source keepsake meshes, L14 hint, map shortcut to the wolf-cave lead and post-survey Vọng Phong sights. Source village-district fallback data/rendering is now connected (24 source districts, source exploration gate and building replacement mapping) and normal outdoor discovery now performs the source 0.75-second POI pass plus town reveal. These latest C# edits have not been compiled or visually accepted. Exact DOM styling/hint filtering, reveal animation and other quest-specific presentation remain incomplete. G10/full goal remains open.


## Food/medicine/bottle group connected

Inventory/quick-slot/H use now follows source food and consumable rules, including full-stat refusal, non-stacking buffs, carried bottle water, rank-based mana, source-timed food buff recovery, poisoning and default beacon recovery. Native saves retain buff timers, body temperature, poison/torch, carried water and applied mana rank. `unity-consumables.log` exit 0: 348 use cases, 36 refills, 920 actual chapter buff ticks, native meal/hotbar/bottle/buff reload/death recovery command flow. `Docs/CONSUMABLES-PORT.md`, `Docs/consumables-result.json`. This does not complete survival: hunger/thirst/stamina/environment/passive HP/exhaustion remain temporary; torch lighting, raw-water action, full magic and selected bed/waystone respawn are pending. Manual UI and long-session floating-point parity remain unaccepted.


## Source needs/temperature/recovery connected

Removed the temporary hunger/thirst pressure and duplicate movement stamina update. Native source needs now drive run/swim/idle stamina, exhaustion hysteresis, climate/armor/shelter/fire temperature, pressure death, needs/gear/village-road speed and passive recovery. Exhaustion persists. `unity-survival-needs.log` exit 0: 1,800 source needs steps, 192 actual source session recovery cases, native exhaustion/speed/save/starvation/recovery flow. `Docs/SURVIVAL-NEEDS-PORT.md`, `Docs/survival-needs-result.json`. Combat/hazard/ward/cave adapters, dynamic roads, long-session float equivalence and manual acceptance remain open; full survival/combat/game are not certified.


## Rot fog and raw-water group connected

Added source L13 exposure/poison/energy-to-HP pressure and warning, ordered with pre-effects stamina → needs → fog → death/recovery. Existing Kháng Mục buff protects and exposure persists. Inventory raw-water action uses source reach/height/thirst checks and poison effects; safe bottle water remains distinct. `unity-environment-hazards.log` exit 0: 180 source fog steps, 180 source raw-water cases, native swamp/protection/exposure+buff reload/real-water/cure flow. `Docs/ENVIRONMENT-HAZARDS-PORT.md`, `Docs/environment-hazards-result.json`. Full light-spell protection, flood/mud/bees/combat/caves/VFX and manual acceptance remain incomplete.

## Magic kernel and native Ánh Lam

SourceMagicState now provides all eight spell-state rules and bounded saves. Actual Ánh Lam commands consume seals, paired stones or rank-2 staff durability, use source moon power, and persist cooldown/buff state. Its buff protects L13 fog pressure and mana regeneration. Food and spell buffs share one timer loop. Q and the Ấn Văn panel invoke the command; the original orb and separate source point light are connected. First `unity-magic.log` run exited 0 with 1,152 actual-source operations, 30 restores and native payment/promotion/cooldown/save/fog assertions; the follow-up run also exited 0, checked live cooldown ticking, and captured the visual. The inspected capture shows the original orb beside the fully initialized hero; the previous unpainted first-frame hero canvas was fixed. See `Docs/MAGIC-PORT.md`. Other spell world effects, black-root burning, shield damage integration, full VFX/ground lighting and manual acceptance remain incomplete. This is not completion of G08 or the overall port.


## Vòng Ấn command and progression (partial)

Native left-click menhir strikes now use source order, reach, main:04 prerequisite, 3-stamina cost, swing delay and three-second wrong-note reset. E/G observation/reset and the outside-radius-40 reset are connected. Completing the sequence advances main:05, Môn and L07/L08/L12b hints; partial/solved state and wrong-hit ambush records survive world reload. `unity-stone-circle.log` exited 0: 576 source puzzle operations, 36 hit cases, 40 restore cases, six ambush-record waves plus native prerequisite/wrong-hit/save/full progression. See `Docs/STONE-CIRCLE-PORT.md`. Slime ambush records do not yet have native rendering/combat, and dynamic circle visuals/audio remain unported; L06 and G08 are not complete.


## Vòng Ấn visual state connected

Replaced 45 frozen L06 source parts per seed with native stateful presentation. Geometry hashes and initial matrices match all three source exports. `unity-circle-visuals.log` exited 0: 1,440 source part states, visibility/emission/tint/opacity checks, visible world-matrix max error 0.00001525879, seven original vertex-color rune meshes retained, native dawn/midnight captures and shard visibility. Hidden matrices are intentionally not asserted by the stateless pose helper because source objects retain historical transforms while hidden; the renderer likewise skips hidden geometry writes. Reviewed captures show the circle with midnight mist and glowing rune states, with front foliage still obscuring part of the site. No ambush combat or stone audio in this group; L06/G08/full port remain incomplete. See `Docs/CIRCLE-VISUALS-PORT.md`.


## Vòng Ấn moss ambush combat connected

Source moss AI and creature melee now drive the circle ambush records in native play: pursuit/leash, height/collision/water checks, aimed warning/recovery, damage/armor wear/shield/invulnerability, third-hit combo/push, threat suppression of passive healing, and chapter kill/no ordinary loot-XP behavior. Original moss atlas/normal, shadow, bar and warning ring are rendered. Save reload retains mob health/state and clears transient swings. `unity-moss-combat.log` exited 0: 1,560 actual source session combat steps over 26 isolated traces plus native armor/shield/combo/push/reload/kill checks on real generated terrain. Inspected `Docs/Previews/unity-moss-windup.png` shows the live actor and aimed ring; foreground/ledge occlusion and full manual visual acceptance remain open. Dynamic shader keep-list entries were added, but no EXE build is claimed. Ordinary spawn, other creature variants, ranged/wildlife/boss combat, complete wards and combat audio/feedback remain pending. See `Docs/MOSS-COMBAT-PORT.md`; G09 and the whole port are not complete.


## Source foreground reveal and L06 stone audio

Restored source callback modes and per-card anchors for 12,659 scene entries across the three seeds. Static batches, moving village actors and dynamic cards now carry their real focus origins; Basic StoryWorld cards use hero-only focus. `unity-sprite-focus.log` exited 0: 98,304 source-derived GPU mask pixels, 774 live static anchor batches, all four L06 arches flagged correctly and 6,584 changed pixels in a real before/after capture. Inspected captures show the hero revealed through the original foreground arch. No art, placement or footprint warp. `Docs/SOURCE-FOCUS-PORT.md`.

Added source-derived disabled-by-default stone audio, daytime observation hum and successful sequence notes, with a local sound toggle and World-owned clip disposal. Native camera now includes an AudioListener; old listeners are disabled before deferred world destruction. First listener-aware `unity-stone-audio.log` run exited 0: 10 source automations, eight cached tones and native note/hum/gate/mute/world-replacement checks. The final listener-release lifecycle follow-up also exited 0 in the same log. Device listening, full ambience mix and manual all-site acceptance remain open. See `Docs/STONE-AUDIO-PORT.md`. These improvements do not complete L06 dream/table progression, G08/G10 or the full native port.


## Khiên Lá native spell command connected

The Ấn Văn panel now casts shield with seals, rune pairs or rank-2 held/equipped Root Staff through the shared source defensive cast path. Source mana/cooldown/moon strength, absorption overflow, shared buff timers and save restore are retained. Original 3.1-unit eight-frame shield at +0.85 Y uses a generalized SpellCard column count (light remains six columns). `unity-shield-spell.log` exited 0: native seal/pair payment, rejection cooldown, partial absorption/depletion/overflow, expiry and full-world reload. `Docs/SHIELD-SPELL-PORT.md`. Break burst, rune-cast effects and manual visual acceptance remain open; this is not full spell, G08 or game completion.


## Defensive spell cast and break presentation

Connected the source canvas cast circles and paired glyphs for native Ánh Lam / Khiên Lá, including additive blend, frame opacity, light convergence and disposal. Original four-frame 3.3-unit / 0.35-second shield-break now replaces a depleted/expired shield; presentation follows combat in the same Update. unity-spell-visual.log exited 0: 96 actual ChapterMagicView states, 1,128 world corners, maximum error 0.000001922192; source opacity/frame/lifetime plus native payment/rejection/expiry/reload checks passed. Three native captures were inspected. @napi-rs/canvas font raster equivalence to browser and full manual play remain unproven. See SPELL-VISUALS-PORT.md. This supersedes the earlier pending break/glyph note only, not the remaining spell/game scope.


## Requested ground magic circle visibility

The ground sigil retains the source circle geometry, origin, runic PNGs and animation timing. Dedicated CastSigil adds a dark pixel outline and brighter additive core for legibility on pale ground. This is an intentional presentation adjustment requested by the user. Successful Ấn Văn casts return to the world so paused UI cannot freeze the opening circle; rejected commands retain the panel and create no new effect. Latest targeted evidence: unity-cast-sigil.log and SPELL-VISUALS-PORT.md, including bright-ground GPU contrast and day/night captures. Other spell commands/world effects and the full port remain incomplete.


## Native Cầu Rễ traversal spell

Connected source root_bridge cast/payment/aim, actual platform height, 12 original root geometry transforms, timer and bounded save restore before hero placement. Q now reuses the last implemented spell with pointer aim for bridge and rank-2 held staff selection; light/shield/root-bridge seals can be used from hotbar. RootBridgeCheck source comparisons and native deep-channel traversal/save/load/expiry evidence are in ROOT-BRIDGE-PORT.md and root-bridge-result.json. A rendered capture was inspected; the thin original root-chain art is retained and full manual visual acceptance is still pending. Other spells and full G08/native parity remain unfinished.


## User-directed root bridge artwork and free placement

Replaced the thin primitive root chain with a painted woven root mesh at the walkable width. Built-in ImageGen asset/provenance are retained; UV density is fixed as length changes, texture/mip resources are shared, and preview/actual each use one renderer. The user then requested 360-degree rotation and variable length: current placement follows mouse targeting, requires two dry banks/gap/clear path, previews validity, pays only on confirmation, and cancels without a conductor charge. New bridges interpolate bank heights and store followsBanks; legacy bridge saves keep their flat rule. This intentionally supersedes the earlier always-12 cast/render notes. Evidence and current limits: ROOT-BRIDGE-PORT.md, bridge-placement-result.json and unity-bridge-placement-final.log. Legacy source snapshots/anchors remain compatibility checks, not a claim that the redrawn art or new cast policy is pixel-identical to web. All G08/G12 and whole-port requirements remain active and incomplete.

## Hồ Gương / Mắt Mạch / Lươn Chúa — native command group

Connected L08 ordered ghost-stone puzzle, altar Look, night/Sight permission, 60-second platform visibility, source dynamic mesh metadata for three seeds, source reflection/ribbon presentation, native sight bursts and source eel combat/rewards. Completion yields an actual shard-2 quest drop, not an immediate puzzle reward. Save state is restored before hero placement. Targeted source-kernel and native-command evidence: LAKE-MIRROR-PORT.md, lake-mirror-result.json and unity-lake-mirror.log. Manual traversal/fight acceptance, broad Sight ley visibility, other bosses/puzzles and all full-port requirements remain unfinished; no G08/G12 completion claim.

## Native Mạch Lam and daytime Sight reveal

Ported the original three-layer route (dashes, ground runes and traveling point glows) for the three exported seeds. Visibility follows actual ember quest completion, Sight, the source 19:00–06:00 window and source awakening-night keys. This supersedes the earlier pending "world-wide Sight ley visibility" note for this specific route. It does not complete all Sight-dependent content, guardian awakening progression, other spells, G08/G12 or the full Unity game. Evidence and rasterization limits: LEYLINE-PORT.md, leyline-result.json and unity-leyline.log.

## Native bind and bolt commands

Connected source offensive-spell targeting to native moss ambushes and the eel, original root-bind/bolt/impact art, ordinary/boss bind timers, substepped projectile flight and obstacle/ground/target collisions. The six-spell test kit, normal book/hotbar/Q commands and conductor paths are wired. Transient binds/projectiles reset on reload; HP/deaths/cooldowns retain normal save semantics. Current evidence/limits: OFFENSIVE-SPELLS-PORT.md, offensive-spells-result.json and unity-offensive-spells.log. Remaining creature/wildlife/cave/bow combat, Gọi Mầm/Cửa Lam and chapter progress are still open; full G08/G09/G12 and the overall goal remain incomplete.

## Cave generator / Crystal Cave puzzle and renderer foundation

Ported source cave seed/tier/network/entry/shelf generation including legacy layouts, authored crystal chamber, four-mirror ray/purification kernel, vault geometry rules and original three-seed cave scene assets. NativeCrystalCaveView renders and animates the original mirror/door/beam in a separate Unity review. Evidence: CAVE-CRYSTAL-PORT.md, cave-crystal-kernel-result.json, crystal-cave-visual-result.json and the two Unity logs. This foundation is not connected to native game entrance/exit, mining/fauna, shard rewards or per-cave resume yet. The renderer review uses temporary noon lighting rather than source cave point lights. No cave/main06/G06/G08/full-game completion claim.


## Crystal Cave connected to the main native game

Production cave entry/exit, local navigation and vault blockers, G mirror interactions/Light purification, protected shard-3/figurine loot, cave-space save/resume/return and default cave lighting are connected. Native game checks exercise closed/open gate walking, a cave update frame, command/reward guards and full-world reload; no player saves are written. See CAVE-CRYSTAL-PORT.md, crystal-cave-game-result.json and unity-crystal-cave-game.log. This supersedes the foundation-stage entry/save/reward-pending note for Crystal Cave only. Cave fauna/ore mining, other caves, broad visuals and manual/full-chapter acceptance remain open; no full G06/G08/G12 or goal completion claim.

## Native cave ore distribution

SourceCaveSpawns now ports cave-spawns.ts for modern and legacy layouts: ordered breadth-first depth, seed-specific rolls, depth thresholds, weighted ore selection, rare deposits, tutorial restrictions, small-cave metal limits and richness/reward multipliers. Tools/export-cave-ores.mjs runs the original TypeScript. unity-cave-ores.log exited 0: 60 cases and 2,969 ordered ore nodes match (IDs, types, positions and normalized depth). See cave-ores-result.json. This is the resource-generation backend; click/tool mining, depletion presentation, resource drops and per-cave harvested state are not connected by this change. Cave fauna and full-port requirements remain open.

## Bổ sung hiện trạng: hang, tám phép và trụ dịch chuyển

- Hang Pha Lê: đã nối quặng thường (dụng cụ/hao bền/đồ rơi/depletion/đào dở/lưu), ba mỏ Lam Tinh đặc trưng (thể lực/hồi 7 ngày/hình cạn), sinh vật hang (spawn, AI, cận chiến, Bind/Bolt, báo nguy hiểm, đồ rơi, lưu). Đối chiếu spawn 16 sinh vật/3 seed, AI 1.440 update nguồn; các log cave-mining-game, crystal-deposit-game, cave-fauna-ai, cave-combat-game ghi bằng chứng. Chưa nghiệm thu chơi tay/toàn cảnh; chưa có các loại hang khác ngoài hai hang đã nối.
- Hang Rễ Cổ: vào/ra/resume riêng với Hang Pha Lê, ba nấm giữ G 2 giây, Tàn Lửa, bích họa/Ấn Rễ và Nhựa Lam mỗi ngày đã nối. RootMuralGameCheck và RootCaveEntryCheck đạt; ảnh unity-root-mural-playable.png đã xem và sửa mặt sau tranh/che nhân vật. Vẫn cần đối chiếu đầy đủ shader ánh sáng/phấn vẽ, lối đi thực tế và ghi nhận lore UI.
- Gọi Mầm: có lệnh/giao diện/quick spell, kiểm tra mục tiêu trước phí, ledger theo ngày và save, grow-burst nguồn. GrowGameCheck đạt. Nguồn ô trồng/cơ chế nông trại chưa chuyển đầy đủ; không coi fixture plot là farm chơi được.
- Hạt Khởi Nguyên: điều kiện gieo, ba ngày Gọi Mầm, thức tỉnh vào đêm, sự kiện second_light, save và ba hình cây đã nối; OriginPlantGameCheck đạt trong bố trí fixture với điều kiện main10/Trụ Ấn cấp sẵn. Toàn chuỗi main07–11 chưa chơi được; hiệu ứng cây có 8 motes theo nguồn, chưa nghiệm thu ánh sáng.
- Cửa Lam: chọn beacon/trụ đã kích hoạt gần nhất theo vị trí ngoài trời khi ở nhà/hang, phí/hồi 300 giây, xuất không gian, effect và save đã nối; GateGameCheck đạt. Bộ tám phép có đường lệnh nhưng điều kiện/đối tượng tương tác đầy đủ vẫn phụ thuộc những hệ thế giới chưa chuyển.
- Trụ/giếng: SourceSiteSampler đối chiếu 294 ca, SourceLandmarkField 27 vùng/3 seed; có hình nguồn, trạng thái, animation/ring, clearance5, collider .85/1.4; E/G kích hoạt/uống35 nước, khám phá40/reveal140, giữ T3 giây chuyển trụ/cooldown180/respawn/save. LandmarkGameCheck đạt trên địa danh sinh thật. Ảnh unity-waystone-active.png đã xem; chưa nghiệm thu vòng sáng/ánh sáng ban đêm và giao diện chơi tay. Bộ Excluded của thực vật đã mở rộng khoảng trống landmark theo main.ts nguồn; fixture forest cũ không được dùng làm chứng nhận cho thay đổi này.

Các kết quả trên bổ sung G03/G04/G06/G08/G09/G10/G11; không đánh dấu nhóm hoặc toàn goal hoàn tất. Main07–11, nhiều side/puzzle/boss/dream, nông trại đầy đủ, nhà công cộng/âm thanh/UI, tất cả seed/EXE và nghiệm thu cuối vẫn còn việc.

### Cột Thanh Tẩy — phục kích Slime bùn
Đã nối mỗi lần dâng Nhựa Lam hợp lệ với hai Slime bùn theo source: HP45, damage16, speed0.85, không quang hợp như Slime rêu; dùng atlas/normal monster_bog_slime gốc. Giữ giới hạn phục kích và lưu/tải qua CircleSave. unity-purify-ambush-final.log thoát0, kiểm tra ba lần dâng sinh6 Slime bùn, duplicate không sinh thêm, tải lại giữ6. Chưa nghiệm thu hình ảnh/chơi tay; Vua Slime Mục và chuỗi main08 vẫn chưa hoàn tất.

Bổ sung kiểm tra sát thương Slime bùn: windup trúng gây16 máu, unity-purify-bog-combat.log đạt và thoát0. Sửa thông báo melee/bolt và tên đối tượng hiển thị theo Slime bùn/rêu. Chặn melee và tick phục kích ngoài trời khi đang trong hang, tránh quái ngoài trời tác động nhân vật trong hang. Đã đọc chapter-encounters.ts: boss rot400HP, phase2 vùng nhựa bán kính6–13, phase3 quái hồi25HP; phần này chưa chuyển, không coi phục kích thường là boss hoàn chỉnh.

### Vua Slime Mục — bộ điều khiển C#
SourceRotEncounter.cs chuyển luật rot từ chapter-encounters.ts: 400HP, ngưỡng phase240/100, gọi3+3 Slime, lõi dưới100HP nhận phép gấp đôi, feed hồi25HP, vùng nhựa6–13, slam/sóng/glob, bind/reset/save. RotEncounterCheck đạt spawn/phases/core/feed/save/death, unity-rot-kernel.log thoát0. Đây mới là bộ điều khiển độc lập: CHƯA nối PixelGame, render, damage người chơi, triệu hồi thực, phần thưởng/main08. Chưa có đối chiếu trace toàn bộ attack với web; không coi boss đã chơi được.

Rot integration: PixelRotEncounter khởi tạo/restore, TickMagic cập nhật eligibility/thanh tẩy, callback damage/armor/invulnerability, summon3+3 vào danh sách chiến đấu, reward callbacks và WorldSave.rotEncounter. NativeRotView dùng atlas/normal boss gốc size5, cảnh báo vòng tạm dùng tail texture; chưa đúng đủ mark glob/wave và chưa nghiệm thu hình. unity-rot-view.log biên dịch/RuntimeSmoke/PurifyGame đạt thoát0. Còn thiếu: nối melee/bolt/bind vào boss, feed trước AI, flood với movement/damage, kiểm thử trận boss thực và main08. Không coi boss hoàn tất.

Rot combat integration tiếp: ApplyRotSpell nối bind1s và bolt18 (core dưới100 gấp đôi) vào boss; SourceMossCombat.Feed ưu tiên sau bound và trước AI thường cho slime phase3 về hồi25HP. RotGameCheck chạy phiên game sau thanh tẩy, spawn400, bind1, bolt còn382, gọi render, lưu/tải382: unity-rot-game.log đạt thoát0. Test gọi effect command qua reflection, chưa chứng minh input/cost/UI hoặc nghiệm thu hình. Còn melee, flood, mark đúng source, death reward/main08 end-to-end.

Rot combat group: cận chiến chuột/BeginRotAttack tầm4, delay0.18, stamina4, cooldown0.4, giữ vũ khí khi commit, không wear theo source; reset transient khi đổi thế giới. Flood phase2+ bán kính6–13 trừ stamina3/s và chậm0.6 trong0.3s. RotGameCheck mở rộng melee delay/commit, flood stamina, death quest drops, chống thưởng lặp, lưu/tải defeated+loot; unity-rot-combat-complete.log đạt thoát0. Chưa kiểm bằng input chuột/chơi tay, flood chưa có renderer riêng, warning wave/glob vẫn tạm vòng tail; main08 chưa nối đầy đủ.

NativeRotFlood: mesh vành6–13,64 đoạn×5 vòng bám terrain+.045, màu source#38203f opacity.58+.07sin4t, không nhân atlas. RotGameCheck kiểm view hiện phase2 và tắt khi boss chết, cùng combat/reward/save; unity-rot-flood-state.log là bằng chứng. Chưa chụp/nghiệm thu hình; warning glob/wave vẫn cần chuyển đúng source.

NativeRotView cảnh báo mới: slam pattern48px theo công thức source, glob Sphere.25(8×6) bay lerp từ boss với đỉnh sinπp×4, wave dùng strip gốc8frame và bù đường kính64/[20,21,21,22,23,20,21,21], màu/opacity theo phase. RotGameCheck bơm3 telegraph và xác nhận1sphere/2card, rồi chạy combat/save/rewards. unity-rot-warning-geometry.log; chưa chụp hình/đối chiếu pixel hay nghiệm thu trận chơi tay. main08 và HUD boss còn cần hoàn thiện.

HUD Rot: tên, máu400, phase/flood/enraged/windup, ẩn trong nhà/hang/chết/xa45/panel. Nhặt mặt nạ mới Mark(rot), Reconcile main08 theo deps, lõi vào claim loot:rot_core_purified, tương thích legacy khi không còn lõi rơi. RotGameCheck bổ sung không có rot trước mask, fixture hoàn tất tutorial+main04 rồi pickup mask→main08, core pickup, lưu/tải main08. unity-rot-mask-quest.log đạt thoát0. Không chứng minh toàn bộ đường chơi tự nhiên đến main04/main08; HUD chưa nghiệm thu ảnh, tiến trình sau main08 vẫn còn thiếu.

Rot phase fidelity: NativeRotView đổi atlas+normal riêng phase2/3, act animation phase2+, tốc độ6fps và scale1/.91/.82, tint enraged/phase theo source. RotVisualCheck chụp3phase với World.Refresh; unity-rot-visual-full.log thoát0. Đã mở ảnhphase3: terrain/đền/flood hiện, nhưng silhouette đen phía trước đền che/đè boss và vị trí hero sát mép đền chưa đẹp; cần truy nguyên vật thể che và ảnhphase1/2, chưa nghiệm thu hình. Không tìm thấy map boss_slime trực tiếp trong scene-reference nên chưa kết luận là duplicate boss.

Sửa foam đền: ExactScene đánh dấu fx_rot_pool, ExactTransparent/ExactStandard clip sau purify và chạy UV4fps trước purify. Ảnhphase3 sau unity-rot-foam-transparent.log xác nhận mảng foam đen phía trước biến mất. Boss vẫn bị sprite đền che phần lớn, còn vết bubble/sàn nhựa cũ; cần chuyển shrine_clean và templeResinBubble/templePool theo trạng thái thay vì kết luận đã sửa toàn bộ. Ảnh Docs/Previews/unity-rot-phase-3.png đã mở kiểm tra.

Đền sau thanh tẩy: ExactStandard chọn texture+normal lm_sunken_shrine_clean theo globalpurify; ảnh unity-temple-clean.log xác nhận hoa văn sàn đổi lam. Thêm dither cục bộ trên sprite đền quanh boss đang sống/gần để bậc ảnh không che toàn bộ boss; đây là cải tiến khả năng nhìn có chủ đích, không tuyên bố 1-1 shader web. unity-temple-boss-focus.log thoát0, đã mởphase3 thấy boss qua vùng dither. Vẫn còn bubble cũ ở chân đền, thiếu chuyển pool về nước trong sau chết, chưa đánh giá ảnhphase1/2 và trận chơi tay.

NativeTempleWater thay pool static L13b: ellipse12seg5.2×3.7 tại(-458,471.2), drain0.85s sau purify, ẩn trong trận, trở lại#488d98 alpha.58 sau boss chết. Metadata nhận diện3bubble đúng tọa độ source, ExactTransparent hiện frame6 bằng phase.time*.64+i*.618, ẩn saupurify. RotGameCheck kiểm pool đã rút ởphase2 và nước trong hiện khi chết, unity-temple-water-state.log. Chưa chụp lại trạng thái trước/sau, chưa port veins shader pool đầy đủ; cần kiểm UVbubble trước thanh tẩy và hình nước sau chết.

### Ký ức Lam Ấn — bộ điều khiển
SourceMemoryDream chuyển enter gates(council≤5/circle/3shards/fullmoon/completed),120s,3relic strict4,return/timeout,walkable source và snapshot/restore. MemoryDreamCheck kiểm day/shards/night rollover/duplicate/3relic/timeout/save/floor; unity-memory-dream.log. Chưa nối runtime scene, chuyển không gian, sprite, ánh sáng, HUD hoặc main09 nên chưa chơi được giấc mơ.

Memory scene: export-memory-scene.mjs chạy ChapterMemory nguồn, xuất138tile+3relic gốc(geometry/UV/normal/matrix/material) và lời ký ức nguyên bản; NativeMemoryScene tải ExactScene riêng +heightwalkable0/20. MemorySceneCheck đạt141meshes/3art/floor, unity-memory-scene.log thoát0. Chưa nối chuyển không gian/đèn điểm nguồn12/70/decay1/khung ký ức/HUD, chưa chụp hình hoặc gameplay main09.

Memory runtime: PixelMemoryDream vào bằng nút tại Bàn Hội Đồng, hide/restore renderer ngoài trời, sàn riêng0/20, G/E3relic,120s timeout/return, Mark(dream) và main09 theo deps. WorldSave.memoryDream giữ local/visited/time+điểm về; StartWorld resume, ReturnMenu cleanup; OutsideUnavailable chặn nghiệp vụ ngoài trời. MemoryGameCheck dùng fixture prerequisite có thật, entry→relic→save→reload→3relic→main09→return đạt unity-memory-game.log thoát0. Chưa kiểm input/phím/đi bộ liên tục, ánh sáng vẫn kế thừa ngoài trời(chưa nguồn pointlight), chưa khung ký ức và chụp ảnh, còn cần kiểm menu/timeout/resume corner cases.

Memory presentation: điểm sáng nguồn#ffdb99 intensity12 range70 decay1 tại(0,8,-5), dùng globalpoint riêng cho sprite; tắt outdoorpoint/villagefocus và clear point khi rời. Xuất nguyên bản memoryFrame64 từ ChapterMemory vào memory-frame.png, GUI vẽ9slice. MemoryGameCheck kiểm điểm sáng1→0 qua entry/return cùng resume/quest; unity-memory-light.log đạt thoát0. Đã mở unity-memory-entry.png: nền và nhân vật rõ, camera thấy một phần nhánh đi, di tích ở mép; ảnh Camera.Render không gồm OnGUI nên chưa nghiệm thu khung/HUD. Còn gameplay đi bộ/timeout/menu và chỉnh camera/khung nếu cần.

Memory controls: Escape/menu riêng tiếp tục/lưu/về bắt đầu; Panel tạm dừng timer và movement; HUD giấc mơ tách HUD ngoài trời, có lời ký ức. MemoryGameCheck dùng StepMovement liên tục theo nhánh tới3relic(không teleport), assert không leo ra floor, pause giữtimer, resume/save và timeout trả bàn không Mark(dream). Lần đầu timeout fixture bị mutate do dùng chung WorldSave, đã clone JSON fixture; unity-memory-walk-menu-final.log là kết quả sau sửa. Chưa kiểm input và OnGUI bằng tay; chưa coi toàn bộ main09 nghiệm thu xong.

### Ba Đèn Rễ
SourceRootLamps/PixelRootLamps: sau main09+Ánh Lam, cạnh đèn strict4 trong3s, reset tích lũy khi rời/mấtbuff,3đèn solved roots, lưu lit/solved, rờiCâyMẹ>40 reset nếu chưa solved; HUD countdown. RootLampsCheck kiểm light/range/3s/3đèn/save/reset, unity-root-lamps.log. Chưa view đèn3mức/ánh lửa, chưa Thủ Hộ Rễ hay shieldrender/gameplay; kết quả này chỉ là trạng thái điều kiện gỡ khiên, không phải boss hoàn chỉnh.

Đèn Rễ view: export-root-lamps lấy2mesh body/flame gốc; NativeRootLamps thay bản static tại3điểm, opacity3mức theo charge, emission(.65+.55step)*(1+.07sin(floor6t)), vị trí/size1.9 giữsource. Bộ đệm màu/emission tái dùng. RootLampGameCheck fixture main09 +CastLight thật→nạp3đèn→rendercommand→save/reload solved, unity-root-lamp-game.log. Chưa chụp hình và chưa boss Thủ Hộ; test fixture Completed main09 không chứng minh tự nhiên cả chuỗi truyện.

RootLampGameCheck lần đầu thiếu spellkit do gọi ngoài TestMode; đã sửa fixture nạpkit trong999 rồi trở lại normal và cấp1seal_light. Kết quả chính xác theo unity-root-lamp-game-final.log; log trước không phải bằng chứng đạt.

### Thủ Hộ Rễ — bộ điều khiển
SourceRootGuardian chuyển600HP/damage28, shield trước3đèn,phase2<300,bind chỉphase2 khôngkhiên,sweep8×1.3/5rooteruption/roar5,telegraph0.9 và recover1.2,roar tháokhiên+đẩy2,return3.2s,save. RootGuardianCheck kiểmshield/phase/bind/attack/save/death/return; unity-root-guardian-kernel.log. Chưa nối PixelGame/render/hitinput/awakening/lore reward, chưa trace đủ mọi đòn nguồn, chưa phải boss chơi được.

Guardian integration: PixelRootGuardian initialize/tick/save, damagearmor/roar removeshield/relocate/rooteruption,180XP+awakeningnight callback; NativeRootGuardianView atlasbase/phase2,warning48pxsweep/roots/roar, khiên wire sphere3.5(12×8). ApplyGuardianSpell bind/bolt nối trước ordinarytargets. GuardianGameCheck fixturemain09 spawn600/shieldchặndamage→3lampssolved→bolt582→warningview→save582 đạt theo unity-guardian-game.log. Chưa melee/HUD/main10dialogue/returnanimation, rootswarningcrack và tears/aura chưa xong, chưa ảnh/traceđòn nguồn. Không coi trận boss hoàn chỉnh.

Guardian combat group: BeginGuardianAttack/pointer cậnchiến4,delay.18,stamina4,cooldown.4,weaponcommit khôngwear; HUD600HP/khiên3đèn/phase/windup. NativeRootGuardianView return3.2s fold/merge vềL15 theo smoothsteps nguồn,phase scale. GuardianGameCheck thêm melee delayed,savehp sau melee,kill+present32ticks return đạt unity-guardian-melee-return.log thoát0. Lần compile đầu trùng biếnUVx đã đổi returnX. Chưa ảnh/HUDtay/input, còn main10dialogue/seed, tears/aura, khiêntrace và rootscrack.

Mother reward group: ClaimMotherReward giữ sourceguard outside/alive/L15strict10/guardianđãhạ/main09, Markheart→main10→seedstoryimplicit+root_staff+magictier2, thông báo overflow/duplicate. TryOpenStoryInteraction mở thoại gốc GiàLau; NativeMotherElder atlas9rows+normal+glow ở(4,-556), xuất hiện sau guardian chết. GuardianGameCheck thêm fixture prerequisite,claim→main10/tier2/1staff,duplicate và reload giữ1staff+defeated; unity-mother-reward-game.log. Chưa visual elder/thoạitay/overflowtúiđầy; tears/aura guardian và nguồnshaderCâyMẹ còn cần đối chiếu. Không coi toàngame/spec đã hoàn tất.

Guardian visual: thêm aura ring20 đoạn size*.62–.7,opacity.28+.08sin7t/pulse;6giọtnhựa lam additive theo vị trí/chu kỳ source phase2,ẩn mặt sau. GuardianVisualCheck chụp shield/phase2/elder. Ảnh đầu cho thấy Cây Mẹ che boss; thêm dither có chủ đích riêng quanh guardian/elder trên materialCâyMẹ(không đổi ảnh), unity-guardian-focus.log thoát0. Đã mởphase2 thấyboss qua vùngdither, chưa chứng minh đẹp/1-1 và giọt cần thấy ở góc trước/bên; còn cảnh báo rootscrack và kiểm hình HUDtay.

Guardian warning: roots bắt đầu màu#ea6558,progress≥.72 đổi#ffb478+crack48px theo công thức source, đặt y=terrain+.1 thay bossground. GuardianWarningCheck xác nhận latepattern thêmink,tint vàground, unity-guardian-warning-final.log. Sửa lỗi compile biến progress trùng tên thành warningProgress. Chưa ảnh giai đoạn đòn nổ hoặc input chơi tay; không suy ra fullcombatparity từ kiểm này.

### Hiến Chương / lập lãnh địa
SourceSettlement chuyển establish nguồn(name32/ownsHouse/pay40wood30stone10plank6cord), recruit50coin/beds/duplicate/cap40, điều kiệncharter level1/2residents/rune_pillar/Mầm+1rune. PixelSettlement nối founding vào bảngNhàđãsởhữu, Save và AdvanceStoryProgress nhận charter nếu đủstate. SettlementCheck kiểm guards/pay/recruit/charter/save, unity-settlement.log. Chưa UI tuyển cư dân/bedcount nguồn/NPCdi cư/workdaily/warehouse; vì vậy main07 chưa có đường tự nhiên hoàn chỉnh, không coi xong lãnh địa.

Recruit/housing runtime: NPCcommerce/elder/fallback panel có nút mời50đồng, kiểm gần+giờmở; SettlementBeds đếm bed trong interiorlive/save/template của nhà đã sở hữu; SourceSettlementHousing giữphânnhàhợplệ rồi tựlấp giường trống theo source. SettlementGameCheck fixture sở hữu nhà+vật liệu, gọi founding thật/pay, tuyển2NPCendpoint/thuphí/phânnhà,fixturepillar vàprereq→main07,save/reload. Kết quả theo unity-settlement-game-final.log; lần đầu compile fixture dùng PlacedStation.id không tồn tại đã sửa. Chưa cưdânchuyểnlịch/đilàm/nhàdânxâymới/nguồnpublicworker, chưa UI/chơitay.

Resident management: bảngNhàđãsởhữu có danh sáchsứckhỏe/thểlực/nghề/chọnnhà; SourceSettlement.Assign giữ guardleykeeperriêng; assignHousing giữ capacity/duplicate/source message. AdvanceStoryProgress reconcile tốiđa3vòng để runeMầm từmain04 cập nhậtcharter ngay khôngcần gọi2lần. SettlementGameCheck bỏ lầnreconcilethứ2,thửgánwoodcutter/từchốileykeeper và reloadrole; unity-resident-management.log. Chưa dailystock/treasury/meals/clinic, còn lịch vàvisualNPCsau tuyển.

Settlement stock/treasury: ResourceIds từground-loot resourcecatalog,stockcount≤1e8save/restore,transfermoney theo nguồn; TransferSettlementStock amount1–10000/outsidealive/warehouse≤8,cùngbậc<1.5,tốp10gửi/rútmincarried/stored/bagroom. UI kho tại NPCwarehouse và tiền ở bảngNhà. SettlementGameCheck kiểmdeposit10/withdraw5,remotechặn,treasury100,save5wood/100coin; unity-settlement-stock-game.log. Chưa nhật ký7ngày/foodage/gearstorage/dailymeals/sảnxuất/ngânkhốtheongày; không coi kho đầy đủ spec.

Warehouse group: SourceStockLedger nhập/xuất cap1e8/ngày/giữ7ngày và save/restore; SetStock ghi delta khi gửi/rút. GearStorage50 giữuid/id/durability, validatecatalog khi restore, loạiUIDđãởbag, chặnđangequipped/duplicatetype/túiđầy/remote. UI gửi/rúttrangbị vànhậtký. SettlementGameCheck thêmflow10in5out,7dayretention,đangequipchặn,deposit/reload13.5durability+UID vàwithdrawkhôngnhânđôi; unity-stock-ledger-gear-game.log. Chưa foodage/meal/dailyproduction và UItesttay; nativeledgerenvelope làflowlist tươngđương thay objectkeys nguồn.

Kho gear test lần đầu dùng saiidstone_axe gâyNullReference; fixture đã đổi rough_axe từcatalogthật. Kết quả kiểmgear/ledger chính xác xem unity-stock-ledger-gear-final.log, không dùng logfailedtrước làm bằng chứng đạt.

FoodStorage group: xuất21shelf-life từsource; SourceFoodStorage lôFIFO/agegiây/ngày1200,expire/ledger,512lotsrestore oldestfirst/stockcap; SourceSettlement.SetStock quaFood.Set,Snapshot foodAge; TickSurvivalNeeds cập nhật kho,UI số ngày còn; factor.25 nhàownedtier4/.5warehouseplayer/1default. FoodStorageCheck FIFO/newlots/mineral/save/factor đạt. FoodStorageGameCheck deposit4milk→age1day→save/reload→expire4→ledger4in4out theo unity-food-storage-game.log. Chưa trace differential đầyđủ/đồngbộtimeboundaryhour/sleep và dream/caveeconomy; chưa bữaăn cưdân hoặc hoạtđộng sảnxuất.

TownMeals:14foods/9cooked,serve≥18h once/day ceil(residents/2),roundrobin/variety,hall/cooked happiness,workAllowedtomorrow vàefficiency1.2 khi≥70. PixelSettlementFood phục vụ trước spoilage bằngSetStock đểFIFO/ledger cùngđúng,UI mealstatus; snapshotmealstate. TownMealsCheck+TownMealsGameCheck kiểm4residents2phần/2món/happiness65/hall,khôngtrừlặp,save/reload vàthiếuănchặnworkeligibility3; unity-town-meals-game.log. Chưa nối sảnxuấtngày nên workAllowed mới là điều kiện, không tuyên bố NPCđilàm hoặc sảnxuất đãhoànthành; cònhourboundary/sleep/dailyordering.

Settlement daily/clinic: SourceSettlementDays chuyển advanceDaysource(tốiđa7ngày,managedMealsgate,wood/miner/artisan/guard/leykeeper,farmernotice,3đồng/người) và advanceClinic1lần/giờ6–18(hồi15sta/2HPkhôngpoison,cóclinicdùngantidote/bandage thật). NativeTick đặt clinic→meals→spoilage→daily,workbench từoutdoor/ownedinterior,ledger/foodage cùngSetStock; saveLastDay/ClinicHour/log8. TownMealsGame vẫnđạt unity-settlement-days.log. SettlementDaysCheck roles/tax/duplicate/hunger/clinic/recovery/save theo unity-settlement-days-check.log. Chưa nguồntrace/crossmidnight/sleep đầyđủ, farmer/processor/builder/rancherworkmodule và NPCschedule chưahoànthành.

TownIndustry group:17recipe/cost/alternatives/output/fuel/heat xuất trực tiếp nguồn. SourceTownIndustry giờ8–17/startoncehour/40worker/grain3batches/day/windmillalternative/heatfuel/efficiency1–1.2/jobpause/save; nativeprocessor health>25sta≥10,mealworkallowed,owned/outdoorstations,SetStockledger/FIFO;UIenable17jobs. Export85sourceops kiểmstock/job/fuel/state17recipes; Native start→save→reload→delivery. Lầnnativefixtureworkbench thiếuuid/item bịRestoreloại, đã dùngitemthật. Kết quả đúng unity-town-industry-parity-final.log. Chưa nguồnwatercarrier/infrastructure/processorvisual/nhàxưởngplacement đầyđủ hoặc crosshour/sleep integration.

Well supply group: SourceWellSupply physical12/well/day≥6h,sharedindustrybudget/legacywaterday,canal8capacity nối≤6well vàchuỗi2samelevel≤.25,ưu tiêncanal rồicarrierstock; PlacedStation giữinitialized/day/remaining/canalwater/irrigationday;nativecarriersfarmer/rancher/processor khỏe+meal+realm. WellSupplyCheck kiểm2wells/canal,khôngcarrier giữnước,carrier giao16,Native12→reloadkhôngnhân→ngày2thiếuăn giữ12→đủăn giao24. unity-well-supply-game.log. Lỗi var nhiều khai báo ởcompileđầu đãtách. Chưa applyFarmInfrastructure tướiđất/chephủ,kiểmđườngbậc/nhàxưởng/NPCvisual đầyđủ; thứtựUIDOrdinal chưatraceUnicode localeCompare.

## Native settlement upgrade
Ported source realm upgrade guards and costs through level 5: planted Origin Seed before level 2, resident thresholds, treasury and atomic inventory payment. Owned-house settlement panel now exposes actual upgrade command, synchronizes realm level and persists progress. Unity batch compile exited 0 (unity-settlement-upgrade-compile.log). Gameplay payment/save checks remain pending; this does not complete G01–G12 or the native port.

## Trụ Ấn offerings and upgrade checks
Native outdoor rune_pillar interaction now exposes the source offering and Origin Seed actions. Offerings consume one lam_crystal_shard, restore 2 Ley Balance, cap at three per day, and persist counters. Runtime command checks passed daily limit, payment, reload/new day; settlement upgrade checks passed seed/resident gates and exact level-2 costs (unity-ley-offering.log, exit 0). Existing RuntimeSmoke warnings remain; manual UI acceptance and natural infrastructure construction chain remain unfinished. Full port stays incomplete.

## Daily ley balance runtime
Connected the source daily balance rule to native Magic tick: farmer count minus woodcutters/miners, with one extra penalty when settlement black_sap exceeds 10. Counts match source regardless of work/health/meal status; dream mode skips this update. Runtime check passed multi-day catchup, no repeated daily charge, save/reload and black-sap threshold (unity-ley-days-game.log, exit 0). Full simulation timing and native port remain incomplete.

## Carried station placement guard
Replaced direct inventory-button mutation with PlaceCarriedStation: validates carried station, living outdoor player, dry destination, height difference, static blockers and existing station spacing before consuming one item. Success reconciles story and saves. Indoor furniture stays on existing Sắp đồ flow. Unity compile exited 0 (unity-station-placement-compile.log). This guards the existing adjacent-placement UI; full source footprints/preview, placed-station rendering and native end-to-end construction remain unfinished, so this is not source placement parity.

## Placed rune pillar visual
Added outdoor placed rune_pillar rendering using original exported furniture geometry/material maps, translated to saved station coordinates and streamed near player. It follows station presence and hides in interior/cave/dream. Source geometry stride 11 retained. Native check now requires created MeshRenderer geometry before offering/save checks; unity-placed-pillar-final.log exited 0. Rendered visual/manual acceptance, collision footprints, source exterior scale audit and remaining station types are still pending; full port incomplete.

## Pillar source scale and collision
Compared exterior adventure-controller painted-station path and art-style furnitureExtent: rune_pillar uses default extent 3, matching exported interior template's 3-unit card. Added source radius .6 outdoor pillar collider to native player movement, excluding unavailable/room stations. Collider presence plus existing geometry/offering checks passed (unity-pillar-collider.log exit 0). This is not yet a manual movement/visual acceptance check or full construction collision parity.

## Carried station playable placement
Aligned ordinary adjacent placement with source dry clearance .2, 3-unit structure spacing, radius-1 static blocking, 9-point terrain flatness .25, protected origin radius5 and 256 outdoor station limit; moved target from +2 to +4 to respect source player clearance. Beds/chests route to interior furnishing. Native real terrain search placed a carried rune pillar, verified exactly one item payment, overlap rejection without loss and save/reload retention (unity-station-placement-game.log exit 0). Full footprint/owned-land/build-project/creature checks and pointer placement remain unfinished; no claim of complete source placement parity.

## Pointer station placement
Inventory station placement now enters mouse aiming with green/red ground outline; left click confirms a revalidated target, right click/Esc cancels. Placement validation is shared by preview and command, range 2.8–9; payment happens only after success. Station/root bridge aiming cancels the other; new world/menu panels clear station preview. Native check covers aim entry/cancel/no payment, close target rejection, valid real terrain placement/overlap/save (unity-station-aim-final.log). Pointer rendering/manual input, exact per-building footprint, rotation and remaining station artwork still pending; native port remains incomplete.

## Source building footprint data
Exported 212 source footprint definitions (53 furniture kinds × 4 rotations), including body dimensions. Native station aiming outline now uses actual kind dimensions; placement rejects overlapping station footprints and samples the entire footprint for dry/flat terrain using source sample subdivision. Existing nine-point local check remains as an extra adjacent-placement restriction pending complete source policy. Placement/aim/payment/save runtime check passed (unity-station-footprints.log exit 0). Rotation input, owned-house/land footprints and construction project checks remain incomplete; exported quarter-turn data alone does not mean native rotation is playable.

## Station quarter-turn placement
R now rotates station aiming through four source quarter-turns without triggering pickup. Preview dimensions and overlap use selected rotation; placed stations persist rotation, and rune pillar view selects matching original furniture template. Existing saves default to rotation zero. Native aim/placement check now rotates, places at rotation 1, verifies stored orientation and reload retention (unity-station-rotation.log exit 0). Other station artwork and full rotated collision bodies/manual visuals remain unfinished; this is quarter-turn construction rotation, separate from continuous 360-degree Root Bridge placement.

## Outdoor station artwork group
Exported exterior painted-station source path for 19 non-architectural kinds × 4 rotations (76 templates), retaining source extent, ground offset, camera-facing transform, map/normal/material geometry. Placed-station renderer now selects these original exterior templates by kind/orientation rather than only interior rune pillar. Includes campfire, weaving/drying racks, clay stove, pottery bench/kiln, grinding stone, soaking vat, stone bench, seed press, barrel/anvil, rune bench/pillar, boundary stake and firefly jar; bed/chest/wall shelf templates retained for compatibility but outdoor bed/chest placement is blocked. All 76 geometry/material templates loaded successfully (unity-outdoor-stations.log exit 0). Architectural/custom station kinds are explicitly skipped in export data; their projection, custom geometry, lights/effects and full manual artwork acceptance remain unfinished. This does not finish whole port.

## Architectural placed-station group
Extended exterior export using source architecture metadata, attachGroundedBuilding/updateGroundedBuilding at fixed source camera. Now 43 kinds ×4 rotations (172 templates); renderer uses baked source grounded geometry and source maps, including warehouse, hall, clinic, shops, church/barracks/guild, windmill and watchtower. Exported source architectureBodyColliders per orientation; native movement now includes supported placed building bodies and ordinary source station circles. All 172 templates load; warehouse collider presence passed and rendered placed warehouse capture was opened/inspected (unity-outdoor-buildings-capture.log exit0, Previews/unity-placed-warehouse.png). First capture attempt failed only due double-prefixed output filename, then corrected. Night windows/custom effects, special 10 skipped kinds, entering newly built buildings and manual collision/scale acceptance remain incomplete; full native port unfinished.

## Placed building windows
Exterior export retains source buildingWindows material flag; ExactScene material cache distinguishes that flag and enables existing native window shader/region masks for placed buildings. Shared source schedule remains on at18/off at23. Runtime check verifies hour boundaries and actual placed warehouse material flag; source templates still172 loaded. Night screenshot was corrected to update sky lighting and opened/inspected with bright window panes against dark facade (unity-placed-windows-night.log exit0, Previews/unity-placed-warehouse-night.png). Full custom effects, interiors for newly built architecture and manual whole-game acceptance remain pending.

## Custom crafting station geometry
Ported original exterior block geometry/material colors for glass_furnace, glass_bench and tanning_rack, with four saved orientation entries matching source (source custom blocks themselves do not rotate). Added ordinary .6 source colliders; export retains furnace light definition but runtime light contribution is still pending. Main outdoor export now chains custom export so regeneration retains the group. Total184 templates/46kinds. Native template/material loading and existing placed warehouse checks passed (unity-custom-stations.log). Special remaining7 kinds and custom lights/manual artwork acceptance remain unfinished.

## Placed station source lights
Added separate outdoor station point-light buffer (up to8 nearest) to standard and Lambert source shading, preserving source color/intensity/distance/decay and leaving interior/village light buffers independent. Glass furnace's exported 4.5 intensity,8 range light now participates; unavailable/removed/indoor stations contribute nothing and non-outdoor spaces clear the buffer via LateUpdate. Runtime checks passed furnace count/range/removal and relevant shader error checks (unity-station-lights.log exit0). Actual furnace illumination screenshot, spatial transition input and crowded >8 light parity remain pending; this cap is an explicit performance limitation, not proof of unlimited source parity.

## Placed lamp visual and ground pools
Added source lamp_post exterior art/glow (47 kinds,188 templates). Placed lamp/firefly jar point lights follow source pool alpha threshold, warm color,24 range and12*alpha intensity. Added batched original16-unit ground light-pool quads with source .78 alpha scaling, rebuilt on lamp position signature and hidden outside outdoor world. Native template/day-night light checks passed (unity-placed-light-pools.log exit0). Lamp/furnace capture fixtures were moved out from warehouse occlusion; furnace remains primitive as source. Manual lighting fidelity and overall native port still incomplete. The twelve group rows above are historical summaries supplemented by appendices; none is a full final acceptance certificate.

## Fence and gate group
Exported original single-cell painted fences and hinged gate leaves, four orientations and open/closed gate states; pipeline now200 templates/49kinds. Saved gateOpen field, E/G toggles nearby gate (native direct interaction), view rebuilds by state and source colliders change from two posts+center to posts only. Fence/gate adjacent placement allows source1.8 spacing. Runtime checks passed open/close, rotated body positions, four source mesh parts and save retention (unity-placed-gate-state.log exit0). Earlier geometry assertions mistakenly inspected batched renderer count then world ExactScene; corrected to identify the gate's own source scene. Fence enclosure/husbandry links, gate animation/manual passage and remaining special types still incomplete.

## Built stone roads
Added source stone_path base geometry and native seeded paver generation: same imul/hash, skipped stones, three linear palette colors, jitter, scale and rotation per actual worldseed/location. Source export chain now204 templates/50kinds; stone paths have no movement collider. Built-road coverage uses source ±1 square and <.4 height and joins native grounded/non-swimming1.2 road factor. Twelve source fixture cases/37 stone matrices+colors matched; native road coverage/no collider/render checked (unity-path-paver-parity.log exit0). Source drag/path snapping, road overlap exceptions and full visual/manual traversal still unfinished; full port remains incomplete.

## Irrigation channel visuals
Exported original irrigation-view geometry for16 adjacency masks ×dry/wet states. Native renderer derives source neighbors at2units, <.25 height and <.1 coordinate tolerances, rebuilding when mask/wetness changes; orientation intentionally follows terrain axes as source. Water uses source opacity .68+sin(time*1.5)*.05 in standard transparent shading; saved canalWater from existing well supply determines wet state. Source .6 movement circle retained. Main export now236 templates/51 kinds. Native check passed adjacency/height threshold, wet source geometry, shader checks and8-unit saved water (unity-canal-view.log exit0). Crop irrigation/frost protection farming integration, manual visual review, canal placement snapping and remaining two built bridge types are unfinished.

## Built wood/stone bridges
Exported original timber/masonry deck geometry for both source tile bridge kinds and four rotations, completing static template coverage of53 furniture kinds (244 state/orientation entries). Added source bridge deck height, five-point depth/block checks, BFS connection to real bank support,2.03-wide walking surface, native platform restore and road speed inclusion. Placement branches over water and rejects overlapping buildings/floating clusters; preview shows deck elevation. Kernel bank/chain/floating cases and native standing/save/reload passed (unity-built-bridges-final.log exit0). First reload fixture mistakenly retained Test999, corrected to normal mode. Real two-bank traversal, source parity fixtures, grid/drag placement, and requested continuous360/variable length for permanent bridges remain unfinished; only Root Bridge already has continuous rotation/length. Full port remains incomplete.

## Grid line placement
Pointer station placement now snaps to source two-unit cell centers (floor/2*2+1). Added source dominant-axis line kernel capped12, fence auto-facing and mouse drag/release placement for fence/stone_path/canal/built bridges. Per-cell validation stops at first blocked/missing item; successful partial/whole line saves once. Native three-cell road line placement/payment/save and negative-grid/axis/cap checks passed (unity-station-lines.log exit0). Full line preview, pointer manual acceptance and full source build project rules remain pending. User subsequently requested a playable preview, so packaging is in progress without claiming full port completion.

## User playable Windows preview
Built Development Windows64 preview in Build/Preview with launcher and Vietnamese HUONG-DAN.txt. Added explicit inclusion of all runtime custom shaders plus Unlit/Color and Sprites/Default in all project scene builds: first EXE startup exposed stripped Unlit/Color at NativeFishView and was fixed before delivery. New executable smoke actually loaded native world/hero and rendered a frame in no-save Test999, emitted FIXCEL_PLAYER_SMOKE_READY and exited; no exceptions found in preview-player-smoke-fixed.log. Rebuild log unity-preview-build-fixed.log exited0. Opened normal interactive preview for user. This is a playable progress snapshot, not G12 completion or full web parity; no final-save migration/performance/full-chapter acceptance claim.


### 2026-12-09 — Adventure map palette correction

Current openworld TypeScript modules match ReferenceWebSnapshot byte-for-byte. Native terrain-config had exported the unmodified video-grove grass/cliff palette instead of main.ts buildWorld adventure overrides. Updated grassLow #78c94e, grassHigh #64b544, cliffRock #805b47 and guarded export-terrain-reference.mjs against source override drift. Palette comparison: Docs/map-adventure-palette-result.json. Unity unity-map-palette.log exited successfully: 3,432 terrain points / 120,120 comparisons, runtime smoke and render captured. This verifies this correction only; overall map visual parity is NOT accepted. Build/Preview executable has not been rebuilt with this correction.


### 2026-12-09 — Moving camera and terrain material parity

Replaced instant outdoor camera following with camera.ts velocity lead, target smoothing and eye smoothing. Teleports and explicit review calls still snap; moving gameplay and paused-menu settling pass frame delta. Real source WorldCameraController produced 540 frames / 2,160 projected world points at three aspect ratios; C# matched (max eye error 0.00001526 world units, viewport error 0.0000006881); 180 frames also traversed live PixelWorld.Follow. Evidence: camera-follow-result.json and unity-camera-follow.log, exit 0.

Terrain shader previously multiplied base color by a fixed night factor and ignored the source MeshStandardMaterial light response. It now uses the existing ported physical lighting core, source roughness/metalness for grass/cliffs/stone, original DFG table, source cliffDepth mottling/moss and warm emissive-map response. Exported the previously missing createStoneTopTexture for plaza and stairs. Original source canvases are generated, not repainted. Reviewed origin/village/falls renders under Docs/Previews/MapParity; unity-map-material.log passed runtime smoke, shader compilation and all three captures, exit 0. Whole-map fidelity remains unaccepted; camera impact shake and visual comparison against a live connected web browser remain outstanding. White overlapping shapes beneath the origin altar are visible in the capture and require source comparison before changing them.


### 2026-12-09 — Origin initial-render effect artifacts fixed

Renderer isolation found two effects at the world origin before their first gameplay presentation: Guardian phase aura (default white CombatMark, enabled at creation) and Temple pool (default white material and no initial temple placement). Guardian aura now starts hidden; TempleWater initializes through Present(0), with encounter/purification state already restored. This retains the phase aura and temple pool behavior rather than removing their visuals. Direct renderer isolation is used because ExactScene and NativeForestView share PixelWorld.gameObject; the earlier whole-GameObject hide images were invalid isolation evidence.

Final runtime/render log unity-origin-effects-fixed.log exited 0. Viewed Docs/Previews/OriginArtifact/baseline.png: no white overlapping floor under the beacon. In the affected rectangle, white artifact pixels fell from 8,105 to zero (origin-aura-fix-result.json). Whole-map visual parity remains incomplete.

Preview rebuilt 2026-12-09 13:21:01 with both effect initialization fixes (unity-preview-origin-effects-fixed.log, successful exit). Standalone startup probe rendered a game frame and exited: FIXCEL_PLAYER_SMOKE_READY in preview-player-origin-effects-fixed.log; test slot does not persist. This supersedes the 13:00 preview for these fixes.


### 2026-12-09 — Terrain surface orientation and foreground visibility

Compared actual source buildChunkTerrainMesh attributes across two seeds, origin/falls/stair chunks (5,948 vertices). Position-associated normals, color and cliffDepth already matched; stair BoxGeometry UV axes differed on 576 vertices. Native stair UVs now preserve Three BoxGeometry face axes and the source +90-degree Y instance rotation for X-direction stairs, without changing vertices, footprint or traversal. The same source comparison now reports zero normal/color/UV/depth errors (terrain-surface-result.json, unity-terrain-surfaces-fixed.log). Fixture generation is Tools/export-terrain-surface-reference.mjs.

Ported terrain-materials.ts terrainFocus for grass/cliff materials: source camera-space focus center 1.15 units above feet, radii 1.05/1.4 with minimum 8/12 pixels, foreground depth threshold .7 relative to feet (source focus depth -.1 and clip -.6), source 2/3 pixel stipple. Stair surfaces stay opaque as in the source. Actual terrain shader render review used an occluded marker; visible marker pixels changed 0 -> 2,720 (terrain-focus-result.json). Both PNGs in Docs/Previews/TerrainFocus were inspected. unity-terrain-focus.log exited successfully and rechecked all 5,948 surface vertices. This synthetic render verifies foreground visibility only; it is not acceptance of full world map visual parity.

Preview rebuilt 2026-12-09 13:28:49 with stair UV and terrain focus changes (unity-preview-terrain-surface-focus.log, successful exit). Standalone probe reached FIXCEL_PLAYER_SMOKE_READY and terminated in preview-player-terrain-surface-focus.log; no test world save.


### 2026-12-09 — River and floating lily material parity

River shader now uses the ported source MeshStandardMaterial lighting with roughness .2, metalness .1 and original DFG table, retaining world-aligned wave/glint/ripple equations, diversion and opacity .38. Floating lilies previously used ExactOpaque without source normals/lighting; now use ExactStandard with source normal map, normal scale .25 (main.ts simple sprite style), roughness 1, metalness 0, double sided sprite-light layer response. Leaf mesh now carries geometric normals and separate normal UVs. Source exporter records these material properties and normals directly from buildWaterGarden.

unity-river-lily-lighting.log exited 0: 40 source chunks, 282 shore segments, 83 floating leaves, 2,024 geometry vertices plus leaf normal comparisons passed. Live river animation changed 75,676 pixels between time samples; day/night changed 921,552 pixels. Both moving/day and night renders were viewed. See water-parity-result.json and river-lighting-render-result.json. These checks cover the river/lily change, not overall map visual acceptance. GroundCover.shader still uses simplified lighting rather than source MeshStandardMaterial and should be addressed next.

Preview rebuilt 2026-12-09 14:42:13 with river/lily material fixes; unity-preview-river-lily.log reports successful build and exit. Standalone preview-player-river-lily.log reached FIXCEL_PLAYER_SMOKE_READY and process terminated. Test mode does not write world saves.


### 2026-12-09 — Ground cover physical lighting and wind

GroundCover shader now uses source MeshStandardMaterial physical lighting (roughness 1, metalness 0, double sided), original #34451a emission at .14, source DFG table and mesh normals. Removed fixed night brightness multiplier. Ground cover now uses shared forest display time and weather wind multiplier, preserving original sway/player-pressure equations; previous sway ignored wind. NativeGroundCover computes geometric normals after handedness conversion. Added direct source normal data to understory fixture/exporter. unity-groundcover-normals.log exited 0: 32 chunks, 57 shore plants, 901 cover patches and 33,909 vertices/colors/normals/bend/height match source (normal tolerance .001); runtime/render passed. This does not certify all scenery or visual map parity.


### 2026-12-09 — Beacon ward atlas animation

The source story-world.ts advances fx_beacon_safezone atlas offset at floor(time*6)%8 / 8. Native ExactScene had captured frame zero only. ExactTransparent now applies this offset only for the original ward texture, with the story presentation clock advanced by ExactScene.UpdateActors and published by UpdateEffects. Geometry, atlas bytes, opacity and terrain draping are unchanged. BeaconWardReview isolated the actual live ward renderer and captured all 8 frames; changed pixel comparisons total 7,098. Frame 0 and 4 were viewed. unity-beacon-ward-animation.log exited 0, runtime smoke and shader compilation passed; result in beacon-ward-animation-result.json. This covers ward animation only; beacon flame guidance/pulse and full map visual acceptance remain separate.


### 2026-12-09 — Basic material source night response

Removed the unsolicited fixed .52 night multiplier from ExactOpaque and ExactTransparent base color. Source MeshBasicMaterial is unlit; environment lighting must not darken its base color (fog and authored runtime opacity remain separate). Physical Standard/Lambert shaders and custom additive effects are unchanged. BeaconWardReview now re-renders frame zero with night factor 1 and compares against day with identical camera/fog: all 393,216 pixels match. Atlas animation still changes 7,098 pixels across source frames. unity-unlit-source-night.log exited 0; runtime and shader checks passed. This proves unlit ward response, not all effects or full map acceptance.


### 2026-12-09 — Additional original landmark atlases

ExactTransparent now supports source atlas timing driven by the existing scene presentation clock. Bound original six-frame fx_moon_rays at 3 fps, fx_whisper_motes at 4 fps and fx_silver_foam at 12 fps, matching story-world.ts texture offsets. Original captured UV repeat, geometry, opacity and textures remain unchanged. These were static first-frame textures in the native renderer. Live CreateDynamicMaterial bindings checked against the captured L06/L18/L11 source meshes; unity-landmark-atlas.log exited 0, shader/runtime passed and ward atlas/day-night regression passed. landmark-atlas-result.json records the scoped material checks; full visibility/lifecycle/motion of these effects remains unaccepted.


### 2026-12-09 — Source landmark atlas blending

Captured actual Three material blending from freshly constructed StoryWorld sites for all three exported seeds. The two fx_moon_rays layers (L06/L14) use AdditiveBlending; fx_silver_foam, fx_whisper_motes and fx_beacon_safezone use NormalBlending. Added source blending field to scene export and material cache key; ExactTransparent selects destination One for additive and OneMinusSrcAlpha for normal. Migrated exactly 5 matched atlas entries per seed through Tools/export-landmark-atlas-blending.mjs, rejecting missing/conflicting source data. Other legacy unannotated materials retain normal blending; this is not a claim that every source material blend has been migrated. Live atlas bindings, compilation, runtime and ward day/night/animation checks passed in unity-atlas-source-blending.log (exit 0).


### 2026-12-09 — Wider source transparent material blending

Extended source blending migration beyond the three atlas textures: freshly constructed StoryWorld/RealmWorld materials are matched by exact geometry hash, material type and original map path, with conflicting/unmatched cases retained unchanged. Across seeds 20261125/42/701, matched 589/586/583 transparent entries, including 123 additive entries per seed. Full unresolved lists and scope are retained in source-blending-migration.json; generated canvas layers, runtime replacements and unidentifiable material combinations are not claimed migrated. ExactStandardTransparent and ExactLambertTransparent now use the source destination blend property in addition to ExactTransparent. SourceBlendingCheck constructs live materials for annotated entries across all three seeds; source-blending-result.json records checked totals. unity-source-blending.log exited 0 with runtime render/shader smoke passed. Whole-map appearance/lifecycle and unresolved layers remain incomplete.

Correction to source blending verification: the first SourceBlendingCheck filtered effect != null, which JsonUtility also populates for empty effect metadata; it checked zero entries and is invalid evidence. Changed filtering to nonempty effect.kind and added mandatory coverage thresholds. Re-run unity-source-blending-verified.log exited 0 and checked 1,752 materials including 369 additive entries across all three seeds. source-blending-result.json now contains these real totals and supersedes the empty result. Runtime source files were unchanged by this verifier correction; Build/Preview was already rebuilt from the actual material/shader changes (unity-preview-source-blending.log).


### 2026-12-09 — Generated texture blend metadata completed for captured noncustom layers

Extended source material matching to generated CanvasTexture and RGBA DataTexture PNGs using the same encoder/hash as the scene exporter. This resolves contact shadows and generated glow layers without guessing their blend from color/name. Source migration now matches 959/967/962 transparent noncustom entries for seeds 20261125/42/701 with zero unresolved entries in the inspected groups; 147 source additive entries per seed. Shader-specific/runtime replacement layers remain outside this claim. Live C# material checks passed 2,882 entries (441 additive), runtime/render passed, and unity-source-blending-complete-metadata.log exited 0. Added migration to the end of Sync-Web-Assets.ps1 to retain source blending after asset exports. Whole map visual parity remains incomplete; this is completion of this metadata subset only.


### 2026-12-09 — Moon ray full-moon lifecycle

Source story-world.ts sets userData.moonRay visible only when fullMoonNight(day,hour). Captured L06/L14 fx_moon_rays meshes were visible in the export and native rendering did not update this gate. Added a texture-specific moon-ray material flag and story full-moon uniform, populated by ExactScene.UpdateEffects(hour,dt,day). Main gameplay, initial load and teleport now pass State.day; shader discards the ray outside full-moon nights. Original atlas timing and additive blend remain. MoonRayReview renders the actual source ray geometry/material at six day/hour cases (daytime, ordinary night, full night, dawn rollover); all visibility checks passed. Viewed day-7/hour-12 (empty) and day-7/hour-22 (ray) PNGs under Docs/Previews/MoonRay. unity-moon-ray-visibility.log exited 0 with runtime/shader checks passed; moon-ray-visibility-result.json records scoped evidence. This does not prove other lunar effects or full map parity.

### 2026-12-09 — Outdoor presentation restored consistently

Added RestoreOutdoorPresentation used by teleport, house exit and crystal/root cave exit. These paths now refresh terrain/camera, weather wind, sky, current day/hour lunar effects, forest lighting, silver-lake and moon-garden visuals, stags and loot without advancing simulation time. House/cave exits previously called UpdateEffects(hour) with default day 1; cave exit also lost cloud/weather parameters and neither exit refreshed the lake/garden state immediately. OutdoorReturnCheck entered and exited an actual house and crystal cave in no-save test mode, checking full-moon state, cleared interior light globals and rain wind 1.8, then an ordinary-night teleport. unity-outdoor-return.log exited 0 with FIXCEL_OUTDOOR_RETURN_PASSED; scoped results are in outdoor-return-result.json. This is not whole-map or full game acceptance.

Build limitation after the permission-profile change: unity-preview-outdoor-return.log terminated with Package Manager IPC access failure (exit 1). Retried the same official Unity build outside the restricted sandbox with approval; unity-preview-outdoor-return-retry.log reports no valid Unity Editor license / zero matching entitlements and exit 198. No EXE rebuild is claimed for RestoreOutdoorPresentation; the existing preview remains the previous successful build. The source integration check unity-outdoor-return.log predates this environment failure and passed actual house/cave exits. License activation must be restored before further Unity verification or packaging; no licensing/settings changes were made.

### 2026-12-09 — Reuse village focus buffers

Replaced per-frame village focus List allocation, LINQ OrderBy/ToList and Vector4[12] allocation with retained point/uniform buffers and stable nearest-12 insertion selection. Camera-derived focus origin, collection order, count limit, tie ordering and view-space conversion are retained. Squared distance preserves nearest ordering without square roots. This change is source-only pending Unity compilation and runtime profiling because the Editor license currently fails (exit 198). No EXE update or measured performance improvement is claimed.

### 2026-12-09 — Editor access recovered; pending changes verified

The official Editor started successfully again on recheck; unity-pending-compile-recheck.log exited 0 and repeated the actual house/cave/teleport outdoor-return checks. This supersedes the earlier temporary license blocker for this run.

VillageFocusBufferCheck compares actual retained nearest points and view uniforms to the previous LINQ selection at four locations. Initial squared-distance selection differed at close/equal distances; corrected it to use the original WebMath.Hypot with original float subtraction semantics, retaining only the allocation optimization. unity-village-focus-buffer-fixed.log exited 0 with 48 NPC points matched and the same uniform array reused. The prior squared-distance equivalence claim is withdrawn; no measured frame-time improvement is claimed. Runtime/render compilation passed.

### 2026-12-09 · Outdoor return paths
Dream timeout return and beacon respawn now use shared outdoor presentation restoration. Unity OutdoorReturnCheck exercised both paths alongside house/cave exits; passed, batch exit 0 (unity-return-paths.log). This verifies state restoration, not overall map visual parity.

### 2026-12-09 · Beacon flame presentation
Ported original flame card as a dynamic mesh, retaining source texture/material. Original source parent/child transforms exported for three seeds, guarded against stale scene indices; export included in Sync-Web-Assets. Native billboard correction, quest-direction lean and 6-radian pulse follow story-world.ts. 60 original Three matrices compared with native matrices (max error 1.192093E-07), live camera reflection and moving mesh checked. unity-beacon-flame-facing.log exited 0; viewed Docs/Previews/Beacon/flame-animation.png. Presentation uses existing RealmArtTime; persisted survival.elapsed phase and carried ember/light behavior remain separate incomplete work. No full-map parity claim.

### 2026-12-09 · Persist original world elapsed time
WorldClock now keeps canonical elapsed seconds (1200 seconds/day, start 08:00), captures double elapsed alongside legacy day/hour, and restores valid matching elapsed without float-hour rounding. Legacy saves migrate from day/hour; inconsistent elapsed never overrides explicit legacy time. Outdoor and cave clock updates capture the same state. ExactScene accepts survival elapsed for beacon pulse while keeping other presentation atlases on RealmArtTime as authored. Initial outside presentation is repeated after story restoration so the correct quest target and saved pulse apply on first frame. WorldClockSaveCheck passed 35 advancing/JSON roundtrip cases, rollover, legacy/stale migration, and actual StartWorld beacon phase; max elapsed error 1.81898940354586E-12, unity-world-clock-save.log exit 0. This supersedes the previous beacon elapsed limitation; other carried ember/light effects remain incomplete.

### 2026-12-09 · Carried beacon ember
Added the missing original beacon_ember 2.5D card after main:01_ember completion. Exported actual beaconEmberModel geometry, normal/glow/material and source offsets; native view follows the source camera basis (+.28 right, +.16 camera-back, +.82 height), with billboard correction. No invented carried point light: the original authored glow map is retained. Hidden outdoors-ineligible scenes, restored immediately after teleport/house/cave/dream return. PresentMagic updates it with player movement; Sync-Web-Assets includes its exporter. Six source camera/position fixtures matched (max error 2.980232E-08), actual quest gate/teleport/house-return checks passed. unity-carried-ember-render.log exited 0; viewed Docs/Previews/Beacon/carried-ember.png. The source rotation.z assignment is overwritten by its final landmark billboard pass; native matches that final facing. This is carried ember parity, not full chapter or map completion.

### 2026-12-09 · Original beacon point light
Captured the actual beacon PointLight local position, linear color, intensity 6, distance 14, decay 2 and layer-0 restriction from StoryWorld. NativeBeaconFlame computes its current world position through the same animated parent matrix. Export fixture checks all 60 source light positions alongside flame matrices (unity-beacon-light.log exit 0). Added its own shader uniform so it does not overwrite village/station/spell light pools. Standard and Lambert world surfaces receive source attenuation; sprite fill pass excludes the layer-0 light. Entering interior/cave/dream immediately disables the outdoor beacon light; streaming destruction clears it. NativeBeaconLightReview rendered the actual night scene with light on/off: 70,910 pixels gain brightness, aggregate RGB gain 1,010,032 (unity-beacon-light-render.log exit 0). Viewed Docs/Previews/Beacon/light-night.png. No authored intensity/range boost or extra bloom added. Other landmark point lights and whole-map parity remain incomplete.

### 2026-12-09 · Tower relic emission and point lights
Extended tower export metadata for all three original towerRelic cards and associated PointLights across three seeds. Export guards the original source formulas (.15 + landmarkNight*2.3 emission, landmarkNight*45 intensity), captures linear colors/world positions/range 18/decay 2, and verifies both world/sprite light layers. Native tower view now drives original relic materials and three shader point lights by hour, retains source silhouettes/materials, and clears exterior lights in unavailable/interior scenes or beyond its existing streaming radius. Initial interior gate test found that World.InteriorActive alone could be overwritten; fixed both gates and repeated successfully (unity-tower-relic-light-fixed.log exit 0). Actual night scene on/off renders differ by 233,677 illuminated pixels; viewed Docs/Previews/Tower/relic-light-night.png and disabled comparison. Original relic material has no emissiveMap, so original runtime emission applies across its cutout, rather than an invented rune-only map. Tower presentation time now pauses with game.Panel; outdoor restoration refreshes tower view immediately. Export is included in Sync-Web-Assets. Full tower gameplay and whole-map visual acceptance are separate from this lighting group.

### 2026-12-09 · Shared original landmark glow policy
Exported actual landmarkGlowIntensity day/night endpoints and original emission color for matching site/geometry/map/material type across all three seeds. Collects source meshes after all groups are built, preserving shared-material mutations; Basic/unlit snapshots are excluded. 154 annotated mesh instances per seed across 34 source maps; native state-owned circle/mirror/tower/runtime meshes retain their own presentation. Exact Standard and Lambert opaque/transparent shaders now compute authored glow with the source landmark-night factor instead of captured static intensity; per-material policy is included in cache key. Cổng Nguyệt uses original runtime #c7e6ff emission color; generic final sync policy takes precedence over its earlier overwritten intensity, as in source. Beacon flame also now follows source final landmark glow sync. Earlier verification caught missing Lambert binding and Basic snapshot matches; those failed runs are not acceptance evidence. unity-landmark-glow-final-types.log exited 0: 429 live material bindings enabled, 33 state-owned exclusions, 5,668 brighter pixels on isolated original moon-gate glow at night. Viewed Docs/Previews/LandmarkGlow/moon-gate-night-level.png. Sync-Web-Assets retains this export. Newly confirmed remaining gap: source L21 rebuilds additional portal/island/constellation/feather content at full-moon nights; current daytime scene snapshot does not include that full variant. Base gate glow is fixed; full-moon gate presentation remains incomplete.

### 2026-12-09 · Full-moon Moon Gate group
Added original full-moon L21 variant from freshly built StoryWorld for all three seeds: original gate card, masked celestial/island portal, both-sided three constellation cards, full-moon ray and six falling feather cards. Preserved source geometry, material textures/normal/glow, masks, blending and dimensions; added MoonGatePortal shader translating the original opening-mask/island/waterfall fragment logic. Night-only variant is gated by FullMoon, exterior state and distance; daytime retains gate only. Feather orbit/scale and atlas timing follow source; gate glow follows final original landmark sync. Added observeMoon interaction with source distance/time checks, night-key deduplication, saved constellationDays, three distinct-night progression and existing side:moongate golden_feather reward. Source export included in Sync-Web-Assets. MoonGateCheck actual scene verifies ordinary/day/full night visibility, interaction reachability, dawn duplicate rejection, three-night completion, JSON roundtrip, indoor/distance gates and moving rendered frames (6,445 changed pixels). unity-moon-gate.log exited 0. Viewed Docs/Previews/MoonGate/full-moon-island.png. Scope: this group, not whole-map or whole-chapter completion; pixel-exact portal color output versus browser still needs broader visual comparison.

### 2026-12-09 · Border gate seal shader
Ported borderGateModel onBeforeCompile seal mask, source four directional linear tints, quantized 4Hz phase and source fragment tint/discard logic into native Standard shaders. ExactScene identifies only original lm_border_gate cards at L16N/S/W/E, includes direction in material cache key. SyncStoryUnlocks publishes main:11_second_light completion, removing only the east seal pixels. BorderSealCheck verified all four bindings and actual story completion gate; rendered east sealed/pulsing/open comparisons (17,068 changed pixels for opening and pulse), unity-border-seal-render.log exit 0. Viewed east-open.png. This covers visual seal state; cross-chapter travel remains separate. EXE packaging pending at this entry.

### 2026-12-09 · Mother tree story variants
Exported original sleeping/awakened StoryWorld mother-tree cards for all three seeds at original size 34, source transforms, normal/glow maps and source landmark glow levels. NativeMotherTree replaces only the original static central card and selects awakened art after main:10_heart; surrounding roots/decor remain intact. Presentation participates in normal updates and outdoor restoration with distance/interior gates. Export included in Sync-Web-Assets. MotherTreeCheck actual no-save runtime passed sleeping-to-awake quest gate, interior return and distant hiding (unity-mother-tree-variant.log). Visual screenshot acceptance and updated EXE packaging remain pending for this group; previous EXE includes border seals, not this change.

Mother-tree visual follow-up: MotherTreeReview rendered sleeping and awakened cards in the actual scene with identical camera/daylight; 2,441 pixels changed. Viewed Docs/Previews/MotherTree/awake.png. unity-mother-tree-render.log exited 0. This verifies visible variant change and source art, not complete mother-area effects or full-map acceptance.

### 2026-12-09 · Mother drift and awakening motes
Exported metadata for 28 original motherDrift cards and 24 motherAwakeningMotes per seed, matching geometry/map without duplicating original static cards. NativeMotherParticles updates world-position/scale/opacity using source drift and quantized rising formulas and native source terrain ground heights. Final source billboard pass overrides rotateZ, so native retains fixed source facing. Drift appears within 45 units; rising cards follow recorded forest-awakening night state, and both hide in interior/unavailable/distant scenes. Uses shared story presentation time and retained mesh buffers. Actual no-save runtime check passed 28 drift / 52 awakening counts, moving positions, interior and distance gates; unity-mother-particles.log exit 0. Pixel comparison against browser, screenshot visual acceptance and new EXE packaging remain pending for this group; previous EXE includes mother-tree variants.

Mother-particle render follow-up: actual awakened night scene captured at presentation times 1 and 2 seconds with identical camera. 1,245 changed pixels; unity-mother-particles-render.log exited 0. Viewed Docs/Previews/MotherTree/particles-2.png. This is rendered motion evidence, not pixel-exact browser parity.

### 2026-12-09 · World load and dream transition restoration
StartWorld now performs shared RestoreOutdoorPresentation after all sessions/views restore, rather than updating only ExactScene effects. TeleportTo and beacon respawn leave an active memory dream through SourceMemoryDream.Leave(false), ensuring saved active state is cleared and the exterior movement/render/light context restored; ordinary ReturnMenu still preserves resumable dream state. Extended actual OutdoorReturnCheck enters a dream, teleports directly to L21 and asserts dream inactive, outdoor context restored and full-moon portal visible immediately, then repeats respawn and ordinary-night checks. unity-outdoor-load-transition.log exited 0. Changes source-verified; EXE update pending for this group. Full save coverage remains incomplete.

### 2026-12-09 · Old bridge repair/platform group
Ported chapter-crossings oldBridgeHeight/nearOldBridgeEnd constants, broken central gap, six-sample slope envelope and 3-unit bank approaches. Connected platform after existing temporary/built bridge providers, retaining source priority. Added reachable story interaction at either bridge end, cost 20 stone/10 plank, existing side:bridge reputation/root_bridge unlock and repeat-payment protection. Exported original broken/repaired bridge cards at original size 20 for three seeds; native view replaces only central bridge card and updates with quest state. Dedicated OldBridge Standard shader reprojects depth to original deck plane so sprite depth agrees with walkable surface. Original two guardians remain intact. OldBridgeCheck passed 1,260 direct source height/reach fixtures plus actual repair payment/rewards/visual variant/platform integration (unity-old-bridge.log exit 0). Full crossing traversal, rendered depth ordering, screenshot review and EXE update remain pending for this group; no visual acceptance claim yet.

Old bridge traversal/render follow-up: OldBridgeTraversalReview drove actual StepMovement for 180 frames from z=-8 through z=-30 along x=142 after repair, asserting no swimming or centerline drift. Captured original repaired/broken scene renders and viewed Docs/Previews/OldBridge/repaired-crossing.png. unity-old-bridge-traversal.log exited 0. Render shows bridge across river with hero on deck; this does not replace browser pixel/depth-probe comparison or all seeds/path directions. EXE update initiated in unity-preview-old-bridge.log.

### 2026-12-09 · Old bridge saved spawn / world isolation
Fixed platform initialization before story restore: StartWorld clears previous StoryProgress and old-bridge platform reads the new save's side quest state until SourceQuestProgress is restored. This prevents loading a hero saved over the repaired center gap onto broken-ground height and prevents previous world's completion influencing new world's initial placement. Actual OldBridgeLoadCheck loads a repaired save at center deck, verifies immediate height/non-swimming/art, then opens a fresh world at the same coordinates and verifies broken-state isolation. unity-old-bridge-load.log exited 0. Source verified; EXE update pending for this correction.

### 2026-12-09 · Silver Falls pocket and activated landing
Ported chapter-waterworks onFallsLanding/inFallsPocket/silverFallsFloor bounds and reverse window 18:00 <= hour <18:30. Added platform integration using current/saved waystone activation, with fresh-world Waystones reference cleared before initial placement. Added reachable pocket interaction: one-time 2 lam_crystal/1 lam_sap ground loot, silver-falls waystone activation and 140 reveal, persistent fallsChest flag. FallsAccessCheck passed reverse-time boundary checks, actual pocket placement, one-time loot/activation, saved flag and persistent daytime landing (unity-falls-access.log exit 0). Scene chest visual state, full approach traversal and EXE update remain pending for this group. Previous bridge saved-spawn correction was packaged successfully in unity-preview-old-bridge-load.log exit 0.

### 2026-12-09 · Falls pocket stateful visuals
Matched 36 original L11 mesh references per seed: 28 floor slabs, chest, inactive waystone card and six reversed-flow motes. NativeFallsAccess replaces captured static layers and applies source visibility rules: reverse window exposes all slabs/chest until opened/inactive pillar; activated landing subset remains outside reverse window; motes follow original local lip/base/height formula relative to exported world origin. Opening chest immediately refreshes visuals and active landmark view. FallsAccessCheck verifies visible counts, chest hiding on open and daytime landing subset along with original reward/time/platform checks (unity-falls-access-visuals.log exit 0). Corrected mote world origin after that run to retain exported terrain elevation; this final positional correction, screenshot review and EXE packaging remain pending. No visual parity claim yet.

### 2026-12-09 · Falls access render audit
Repeated FallsAccessCheck after correcting mote origin; logic passed and Unity rendered pocket-before/opened/day landing frames (unity-falls-access-render.log exit 0). Viewed Docs/Previews/FallsAccess/pocket-closed.png: chosen fixed-angle view is substantially occluded by high terrain/trees; chest/pocket cannot be visually accepted from this evidence. This is a real remaining presentation concern, not a completed visual group. Need inspect normal gameplay camera height and source focus/terrain occlusion at the pocket, then correct proven native differences. EXE packaging for falls group remains pending; no whole-group acceptance claimed.

### 2026-12-09 · Falls safe closing transition
Camera audit repeated using actual PixelWorld.Follow(hero), not manual center: hero (348,-.10,-236), actual camera preserved. Viewed repeated pocket screenshot; occlusion remains and is not accepted. Source terrain focus threshold/radii match current native implementation, so no unproven broad terrain cutout was added. Independently ported chapter-gameplay closing-water behavior: outside a reverse window, a hero still in falls pocket relocates to (348,-232), then refreshes outdoor presentation and source notice. Actual FallsAccessCheck extended to assert this boundary transition; unity-falls-safe-exit.log exited 0 with prior floor/chest/landing checks. Gameplay and current visual-state source changes ready for preview packaging; pocket visibility remains a documented unresolved visual concern.

### 2026-12-09 · Meadow insight gameplay
Added current source meadow-runes eligibility: center (116,84), radius <=2.5, 21:00 <= hour <21.1 (five simulation seconds), alive and exterior. One-time meadowInsight saved in WorldSave, source notice and +10% RootMural learning-rate parameter now connected. Native summit rune learning remains unported and must use same rate when added. MeadowInsightCheck passed timing/reach/ineligible/once/JSON save checks and actual world trigger (unity-meadow-insight.log exit 0). Meadow insect-sign presentation and EXE update for this addition remain pending. Falls diagnostics: original source chest and pillar matrices/ground/water agree with native pocket height (-.1), so coordinate displacement has not been established; fixed-camera occlusion remains unresolved and no geometry workaround applied.

### 2026-12-09 · Meadow insect rune presentation
Exported original 16 additive cards and eight authored rune patterns for three seeds. Native swarm retains source night gate, camera-facing group, scatter movement, five-second formation window and daily pattern. Original captured cards are marked runtime-owned to avoid duplicates. MeadowSwarmReview passed the gameplay/save and visibility checks, rendered scatter/formation frames; viewed Docs/Previews/Meadow/swarm-21.png (unity-meadow-swarm-render.log exit 0). Formation is visible above the hero. This verifies this local group, not full-map visual parity. Preview packaging follows.

Meadow gameplay and insect rune presentation packaged into Build/Preview: unity-preview-meadow.log completed successfully, actual Unity process exited with return code 0. Whole-game acceptance remains incomplete.

### 2026-12-09 · Vong Phong wind rune listening
Added source summit listening: L12 radius five, three-dimensional stationary anchor tolerance .12, five seconds with Meadow insight rate 1.1, reset when acting/ineligible, once-only phong rune saved through existing magic snapshot. SummitListeningCheck passed timing, vertical movement, insight multiplier and actual summit grant/duplicate guard (unity-summit-listening.log exit 0). Added explicit early-update reset during unavailable/dead states so cave/dream early returns cannot retain an old anchor; final compilation and EXE packaging pending. No full summit/map completion claim.


### 2026-12-09 · Summit observation map hints
Ported source summit survey eligibility (exterior, alive, radius <=5 from L12, ground difference <=.65). Story interaction at the original telescope adds hints for exactly L15, L13b and L21 without marking them explored; saved summitSurveyed state controls repeat label. SummitSurveyCheck verified actual reach/interaction, three hints, duplicate prevention, JSON state and out-of-range rejection. unity-summit-survey-build.log contains FIXCEL_SUMMIT_SURVEY_PASSED and successful PreviewBuild, terminal Unity return code 0. Updated Build/Preview. This is local gameplay/map-hint parity, not full-map or whole-game acceptance.


### 2026-12-09 · Whisper Well story interaction
Ported original seven WELL_VOICES, L18 exterior/alive radius <5 eligibility and 20:00-to-before-04:00 listening. Saved whispers and whisperDay retain one voice per source night key; seventh voice requires main:09_dream. Existing side:whisper completion grants Nhan/Sight and syncs native magic. Story panel displays heard lines and listening interaction. WhisperWellCheck exercised actual well interaction, six-night sequence, repeat prevention across midnight, seventh gate/reward, JSON state and 04:00 boundary. unity-whisper-well-build.log has FIXCEL_WHISPER_WELL_PASSED, successful preview packaging and terminal Unity return code 0. Original well scene art unchanged. No audio playback parity or whole-map completion claimed.


### 2026-12-09 · Meadow firefly capture
Ported all 12 source points, clear-weather night gate (19:00 to before 05:00), per-point night-key cooldown, required but unconsumed glass bottle, ground-loot firefly, progress cap ten and side:fireflies lamp-jar recipe reward. Persisted count and caught point/night entries. Exported original painted firefly .55 card and added native camera-facing presentation at terrain height +1+sin(time*2+x)*.25, visibility radius 100, source glow/normal maps. Sync-Web-Assets exports its template. FireflyCheck passed actual ten catches, reward, bottle retention, midnight/next-night/weather/dawn gates and JSON roundtrip; unity-firefly-build.log passed with PreviewBuild and terminal exit 0. Added subsequent LateUpdate interior hiding guard; final recompilation/visual review for that guard remains pending, so packaged EXE currently precedes that final source edit.

Firefly follow-up: final exterior hiding guard compiled and packaged. FireflyReview repeated gameplay checks, asserted all 12 original views visible on a clear night, rendered Docs/Previews/Meadow/fireflies.png and image was inspected. unity-firefly-render-build.log records render completion, successful PreviewBuild and terminal return code 0. Local night image is visible; full browser pixel parity and general biome/night acceptance remain unproven.

### 2026-12-09 · Point clues and Moon relic descriptions
Exported original F1/F4 definitions and 28 moon-beast/wall/lamp garden positions with original descriptive text. Added exterior/alive proximity interactions, ground tolerance 2.4 for recording point clues, unique saved inspectedClues and existing realm claim IDs, persistent journal display. Added source painted F1/F4 cards at ground height, camera facing, visibility radius 85 and interior hiding; original scene snapshots contained zero matches for those maps, so no duplicate layer was replaced. Sync-Web-Assets includes exporter. First check failed compilation due to test double-to-float teleport arguments; corrected. ExplorationClueCheck then exercised both clue interactions/recording/repeat guards, all 28 relic interactions, JSON state and remote rejection; unity-exploration-clues-fixed.log contains pass, successful PreviewBuild and terminal return code 0. EXE updated. Point-card screenshots and full visual parity remain unverified; this entry does not claim whole-map completion.


### 2026-12-09 · Petrified garden memories and point-clue render review
Exported five original stable MEMORY_POINTS and GARDEN_MEMORIES texts. Added original radius-four watering eligibility, 1 lam_sap cost per unheard memory, duplicate-charge prevention, saved petrified indices, journal display and side:petrified completion through existing 5 ancient_wood reward. Interaction opens within source prompt radius three. GardenMemoryCheck exercised all five live-world memories, exact payment total, no repeat charge, side completion and JSON state. Rendered and viewed F1/F4 point clue images; source cards are present at original coordinates, partly obscured by hero standing directly at anchor in review. unity-garden-memory-build.log has pass/render marker, successful PreviewBuild and terminal return code 0. EXE updated. Petrified-person awakening shader/pulse, gaze and garden-wide effects still need native state integration; gameplay progress does not claim that visual group complete.


### 2026-12-09 · Petrified garden awakening effects
Exported 19 original L19 effect layers per seed (nine person overlays, nine orbiting silver leaves, central memory mote), matched source snapshot indices by geometry/map/material/world position and replaced those captured layers only. Original base persons and scenery remain intact. Native effects apply saved watered-person visibility, stepped bottom-up gardenWake reveal, source quantized pulse, stronger completed-five intensity, source leaf position/scale and central mote bob/scale. Added scoped GardenWake cutoff property default one to Basic transparent shader; original additive blend/tint/alpha retained. Exterior hiding and restoration integrated; Sync-Web-Assets exports all three seeds. GardenEffectsReview validated sleeping/one-memory/five-memory/distant visibility and rendered before/after. Viewed Docs/Previews/Garden/awakened.png: five bright figures, four dormant figures and central light are visible. unity-garden-effects-build.log has render marker, successful PreviewBuild and terminal return code 0; EXE updated. Person base gaze movement and garden-wide MythicFx still remain separate incomplete source behavior; no full garden/map parity claim.


### 2026-12-09 · Petrified person gaze parity
Extended garden export to original nine person bases (28 replaced layers total), retaining original rotation/Euler/pivot plus snapshot landmark-glow policy. Native person and attached overlay rotate together about original pivot using source Euler XYZ semantics; normals rotate with geometry. Gaze uses source radius <12, dx*.045 clamped +/- .18 and exponential damping 1.1, returns to neutral away. Exported 27 independent Three rotation fixtures; native reflected basis comparison passed <=1e-6 and damping direction checks passed. GardenEffectsReview rerendered sleeping/awake, awake image viewed with aligned bodies/overlays. unity-garden-facing-build.log contains facing/render passes, successful PreviewBuild and terminal return code 0. EXE updated. Garden-wide MythicFx motes/orbits/floor runes remain incomplete; whole-map parity still unproven.


### 2026-12-09 · Garden-wide original MythicFx batches
Exported original MythicFx.rebuild attributes for isolated L19 at near/far LOD for three seeds: near 90 mote/orbit points +11 floor glyph/ring instances; far 36+6. Added native GPU quad expansion for source point-size clamp, screen-pixel snapping, original kind 0/4 motion, floor-kind 2 orbit/glyph sampling, 64-cell ring mask, quantized pulse, source day/night visibility and dormant .4 colour multiplier. Uses original rune-particles.png and additive blending, no depth writes/fog. Four retained batch objects select near or far, two active draw batches; no measured frame-time claim. GardenEffectsReview asserts 101/42/0 element visibility by range, rerenders state changes, retains gaze checks. Viewed awake image with visible source-style rings/motes. unity-garden-mythic-build.log has facing/render passes, successful PreviewBuild and terminal exit 0; EXE updated. Export isolates L19; global cross-landmark 600-element budget arbitration and other sites MythicFx are not yet ported, and browser pixel parity remains unverified.


### 2026-12-09 · Shared landmark point/rune/smoke batches
Replaced isolated garden-only runtime instance with shared NativeLandmarkMythic for 26 source sites. Exported original independent near/far site records and L04 dawn variants for three seeds; native rebuild sorts by distance with source-stable tie order, preserves kind-add order and global budget 600, gates repaired bridge, applies mother/purified/garden state and actual armillary angles. Rebuild follows source two-second or eight-unit/state trigger. Three retained GPU batches cover original mote/sparkle/orbit/star/falling/wind/smoke motion, original glyph/ring atlas, pixel size/snapping, pulse, normal/additive blend. Original smoke fallback positions exported; edits to residence chimneys are not yet tracked dynamically. Exported independent full-source fixtures at all 26 sites; native compares every packed centre/seed/style/colour and counts with <=1e-5 tolerance. LandmarkMythicCheck passed all 26 locations, GardenEffectsReview rerendered and image viewed. unity-landmark-mythic-build.log contains pass, successful PreviewBuild and terminal return code 0; EXE updated. Beams and L20 chain geometry/shaders remain unported in this shared group; whole-map/browser pixel parity is still not achieved.


### 2026-12-09 · Mythic beams and floating-stone chains
Exported four original beam definitions/terrain elevations and 18 original L20 visualBob props with chain anchors for three seeds, matched prop snapshot indices. NativeMythicStructures adds source vertical beam quad widths/heights/lifts, camera yaw facing, stepped edge/breath shader and L12b sweep. Gates night strength >.2 and distance <120; L08 requires full moon; L21 non-full-moon night strength .65. Adds original closed LineSegments chain, cumulative path length pulse and phase-based .8 vertical motion. Original decorative floating props now apply source +3 base and .5 bob period/phase instead of captured static altitude; metadata replaces only those 18 cards, retaining source materials/glow. Integrated with shared effect presentation/restoration/exterior hiding and Sync-Web-Assets. MythicStructuresReview checked day/night/full-moon/distance gates, original counts, rendered all four beams plus chain; viewed all five images in Docs/Previews/Mythic. unity-mythic-structures-build.log has render pass, successful PreviewBuild and terminal return code 0; EXE updated. These are original decorative floating props, not completion of L20 walkable puzzle/platform behavior. Browser pixel parity, live edited chimney anchoring and whole-game scope remain unverified/incomplete.

Visual limitation from the structures review: L12b beam is partly hidden by the existing entrance rock silhouette in the fixed camera view. The image confirms a visible swept segment, not unobstructed full-beam acceptance. No source rock geometry was moved to hide this concern.

### 2026-12-09 · L20 seven-step floating puzzle
Added original seven FLOATING_POINTS, active five-second/three-second cycle, locked indices 2/4/6 lowered by ten-second resonance, source 1+i*.16 deck rises, ordered landing progress and once-only side:floating reward (Phong rune + three lam_crystal via existing reward path). Added platform provider before initial hero placement, persisted step/resonance/solved state and restored old side completion. Original seven platform cards plus resonance card exported; platform sprite depth projected to its current deck, inactive platforms retain source idle bob. Source pointer target/range and contextual resonance interaction connected; falling off after progress returns to first point without direct damage, leaving the area resets unsolved progress. Timer advances in cave but pauses in dream as source. Source cycle fixtures (63 cases), locked/timer/save kernel checks, actual world deck/landing/reward checks passed in unity-floating-puzzle-build.log; rendered puzzle-steps.png viewed. Follow-up FloatingTraversalReview drove StepMovement with original clock advancement/jumps across all seven steps and recorded FIXCEL_FLOATING_TRAVERSAL_COMPLETE; fixed progress notice being overwritten by Save. unity-floating-traversal-build.log has successful PreviewBuild and terminal return code 0; latest EXE updated. This verifies one seed/route/controller sequence, not every phase or all seeds. Native floating-grove step, fall/reset, and landing conditions execute per gameplay frame, matching the web branch; the source's .2-second `distanceCheck` applies to later gate distance polling, not this reset. Full map/game goal remains incomplete.


### 2026-12-09 · Beaver dam choice and water diversion
Added original generation-two keep/break choice, irreversible per world and saved as damChoice; range seven/alive/exterior interaction. Terrain WaterModifier lowers exactly the source inclusive 6x8 half-extent region by .7 at (176,18) or (176,38), installed before initial movement. Original painted dam size five and small cave-mouth marker exported. Native presentation hides dam after break, exposes selected mouth, clips main river using existing diversion uniform and renders separate lowered animated Water material with scoped local-surface bypass. Exterior hiding/restoration integrated and exporter added to sync. BeaverDamCheck compared 120 direct source boundary fixtures, actual choice reach, visual flags, world water, repeat-choice protection and JSON save. unity-beaver-dam-build.log contains pass, successful PreviewBuild and terminal return code 0; EXE updated. This does not complete Beaver Cave: entry/runtime cave scene, mining resource and saved cave session remain unported. Visual screenshot acceptance for diversion is pending; whole game remains incomplete.

### 2026-12-11 · Beaver dam scene hookup correction
Source review found the previously documented `NativeBeaverDam` renderer and water diversion existed but `PixelGame.InitializeDam` never instantiated it; choosing a dam branch could therefore call `Present()` on null, while the lowered local water surface and cave door were absent. Connected the renderer during world initialization, added safe teardown guards and updates when entering/leaving its 120-unit presentation radius or entering an interior. Static code review only; no compile/runtime claim. Dam visual acceptance remains pending and G03/G08/G12 remain open.

The first live Editor reload exposed a retained-component `NullReferenceException`. Serialized the runtime owner/object references and guarded presentation until the world, terrain, camera, and three renderers are ready. Unity 6000.6.11f1 then reported `Tundra build success (22.88 seconds)`; the reload returned to the start menu and the Console had no visible entries. Keep/break interaction and local water appearance are not yet runtime-accepted.


### 2026-12-09 · Original Beaver Cave scene preparation
Exported original CaveWorld + ChapterCave scenes for both generation-two dam doors (176,18)/(176,38), all three supported seeds. Preserves original tutorial-tier 24-cell layout, ore geometry references, deep points, original large Lam crystal resource (tier-two pick, five hits, five crystals, seven-day regrowth), and fauna snapshot. Added NativeBeaverCaveView loader with authoritative layout/entry agreement guard and streaming, exporter in sync. BeaverCaveSceneCheck instantiates all six scenes, checks original resource definition, resource walkability and renderer streaming. unity-beaver-cave-scenes.log passed scenes=6 and terminal return code 0. This is source scene/loader progress only: not yet hooked to player cave entry/session/mining; no new EXE build was made for this loader-only change, and screenshots remain pending. Do not treat Beaver Cave as playable or complete.


### 2026-12-09 · Beaver cave session integration in progress
Added Beaver adapter on NativeCrystalCaveView with original layout/floor/ore views, dedicated WorldSave.beaverCave, dam-door-based cave space and seed, entry at chosen mouth, cave-state restore/capture branches and isolation from root/crystal mirrors/rewards. Reuses current cave movement/lighting/mining fauna loop. Corrected file-encoding edit interruption and duplicate save-field compile errors; final unity-beaver-session-final.log compiled and passed six scene-loader checks, terminal exit 0. Actual player entry/exit/save-resume has NOT yet been exercised; special Lam crystal harvesting, cave fauna scaling parity, cave hint text and complete session acceptance remain pending. No EXE packaging in this turn. Do not claim playable completion from loader checks.


### 2026-12-09 · Beaver Cave playable session and crystal harvest
Connected original special crystal to SourceCrystalDeposits custom node constructor, existing tool-tier/power/resource drop/regrowth state and cave mining pointer/G interaction. Runtime-owned special crystal card hides after harvest and restores availability by day; native cave ordinary ores retain saved states. Beaver cave fauna uses ordinary/tutorial multipliers instead of crystal-vault multipliers. Actual BeaverSessionCheck enters chosen door, reaches and harvests special node with iron pick, captures JSON cave state, loads via actual StartWorld, verifies depleted state retained, then exits to original outside return. unity-beaver-session-gameplay.log records FIXCEL_BEAVER_SESSION_PASSED entry harvest resume exit, successful PreviewBuild and terminal return code 0; EXE updated. Correction to earlier prose: hits=5 is required power, not five separate strikes; source tier-two pick supplies power five in one strike. Current test covers keep/default seed only; break/other-seed player sessions, visual render acceptance, correct Beaver-specific generic cave HUD/exit notices and full source fauna parity remain follow-ups. Not full-game completion.


### 2026-12-09 · Beaver Cave sessions across supported seeds
Replaced wrong crystal-cave entry/HUD/exit wording with Beaver-specific instructions and chosen-door prompt. BeaverCaveReview exercises actual StartWorld/EnterBeaverCave/CaptureCrystalCave JSON/StartWorld resume/LeaveCrystalCave across keep+break for seeds 20261125,42,701, asserting cave space and outside return for all six sessions. Rendered and viewed original keep/break crystal areas for default seed; source cave geometry and crystal visible, hero stands directly at resource anchor in these reviews. unity-beaver-cave-review.log records FIXCEL_BEAVER_CAVE_SESSIONS_PASSED count=6, successful PreviewBuild and terminal return code 0. Latest EXE includes HUD fixes. This verifies entry/session restoration/return for six cases, not every cave traversal/combat phase or browser pixel parity. Remaining full-game scope stays active.


### 2026-12-09 · Beaver quest completion and deposit tool wear
Source harvest audit found missing side:beaver_dam completion: original chapter-gameplay finishes it only after a successful beaver-cave resource harvest. Added completion to successful Beaver special deposit harvest; choice alone remains insufficient. Existing special-deposit harvesting now wears held gear by one durability per accepted tool strike, matching survival.wearWeapon(0), while retaining separate three-stamina cost. Extended actual BeaverSessionCheck to assert both quest completion and exact durability delta along with harvest/resume/exit. Initial test compile used int for double durability, corrected; unity-beaver-reward-fixed.log passed session and PreviewBuild. Full chapter/game remains incomplete.


### 2026-12-09 · Wolf Cave original scene preparation
Exported original CaveWorld/ChapterCave at (270,300) for three supported seeds, including seeded layout, ordinary ores and matched ore slots, wounded Khai card and original configureWolfDen two-animal snapshot. NativeWolfCaveView loads source geometry, validates generated layout/entry, supports original ore state views and rescued-hunter visibility. Export wired into Sync-Web-Assets. WolfCaveSceneCheck instantiated all three scenes, checked two wolves and hunter on walkable cave cells, scene streaming and rescued visibility path; unity-wolf-cave-scenes.log passed seeds=3 with terminal return code 0. This is loader preparation only: player entry/save session, native configured wolf combat, rescue interaction and reward remain unconnected. No EXE update for this source-only scene addition. Full port goal remains incomplete.


### 2026-12-09 · Wolf Cave session and Khai rescue
Added dedicated wolf cave save, space/door seed selection, original non-tutorial layout, native scene adapter/ore views, entry and session capture/restore isolation from root/crystal/beaver. Original configured two wolf snapshot feeds cave fauna; added source wolf chase radius 16, speed 2.8, windup .65, hit range 1.9/damage 12, recover one second. Rescue near original wounded hunter requires no remaining animals, completes side:hunter_lost through existing good-bow reward and hides cave hunter. Initial compile local-name collision fixed. Actual runtime test exposed missing animal_wolf definition in cave drop tables; extended authoritative fauna exporter with source wolf definition and regenerated. WolfSessionCheck verifies entry, rescue denied while wolves remain, model damage defeat, reward, JSON cave/story/inventory resume and exit. unity-wolf-session-fixed.log passed and PreviewBuild succeeded, terminal return code 0; latest EXE updated. This did not exercise full live input combat, all seeds, exterior cave marker, wolf-specific HUD, Khai resident invitation or original wolf sprite atlas fidelity; these remain incomplete and no full subgroup/game completion is claimed.


### 2026-12-09 · Wolf exterior marker, HUD and attack-loop review
Corrected native cave wolf texture/normal source to v11/animal_wolf(.png/-normal.png), matching sprite-assets source rather than nonexistent v35 wolf atlas. Added original seed-specific createCaveMouth exterior card at (270,300), hiding/restoring across interiors and source sync exporter. Added Wolf-specific entry/HUD instructions. WolfCombatReview used BeginCaveAttack and TickCaveCombat (18 accepted strikes) to defeat both wolves and unlock rescue; it places hero at target each iteration, so this proves attack timing/damage integration but not free-navigation combat acceptance. Captured guard-wolf.png and inspected: hero is at same anchor, wolf not clearly distinguishable; wolf visual fidelity remains unaccepted despite corrected source path. unity-wolf-combat-build.log records combat pass, successful PreviewBuild and terminal return code 0; EXE updated. Khai resident invitation, separate visible wolf framing, all-seed combat and source parity still remain.


### 2026-12-09 · Rescued Khai settlement admission
Ported source progressStory condition: side:hunter_lost completed, realm/settlement level >=1, spare town bed, no existing npc:hunter_khai. Adds named Khai as guard without paid recruitment and allocates an available home through existing housing logic. Triggered by story reconciliation and settlement capture so later availability can admit him; resident uses standard settlement snapshot persistence. HunterResidentCheck covered unfounded/no-rescue/no-bed rejection, once-only admission, guard/id, snapshot roundtrip and fresh-world integration rejection. unity-hunter-resident-build.log passed gates/once/save, successful PreviewBuild and terminal exit 0; EXE updated. Did not prove rendered settlement NPC appearance or full housing-to-admission playthrough; distinct wolf screenshot still pending.


### 2026-12-09 · Distinct wolf visual evidence
WolfVisualReview loads actual wolf cave, disables hero render at wolf anchor for isolation, verifies native wolf object and source texture, captures Docs/Previews/Wolf/wolf-isolated.png. Viewed image: wolf silhouette and source v11 atlas are now clearly visible, so earlier missing-sprite ambiguity was hero overlap. Focus dither remains active near hidden hero anchor and affects the lower body in this diagnostic, so this image is not full visual-parity acceptance. unity-wolf-visual-review.log ended with capture marker and terminal return code 0. No runtime source or EXE change in this review; current preview remains latest hunter-resident build. Khai settlement/world rendering still requires implementation; resident record alone is not rendered NPC completion.


### Cave danger parity — 2026-12-09
- Added source-exported `cave-difficulty.json` for root, both beaver entrances, wolf and crystal caves; runtime uses source hp/damage/loot instead of shared hardcoded multipliers.
- Root cave damage is 0; beaver hp/loot are 1.3; wolf damage/loot are 1.4/1.7 while authored wolves retain 35 hp. Crystal remains 1.7/1.4/1.7.
- `CaveDifficultyCheck` checks damage and unchanged authored wolf hp for all five door records. Wolf session entry, rescue gate, reward, JSON resume and exit passed; packaged preview rebuilt. Evidence: `unity-cave-difficulty-fixed.log`, terminal 0. This does not prove full cave combat or map parity.
- Rescued Khải still needs an outdoor world view; resident record admission alone is not completion of NPC integration.

### Rescued Khải world view — 2026-12-09
- Exported original village `khai` frames (32) and rescued placement for all 3 supported seeds directly from RealmWorld. Native view animates 8 idle frames and exposes the original name near the NPC.
- Registers a dynamic village conversation endpoint after rescue; hides the outdoor NPC inside buildings/caves. Resident position resolves to assigned home +4/+4, falling back to an owned home.
- `HunterWorldCheck` passed rescue visibility, source texture and indoor hiding; EXE rebuilt, `unity-hunter-world-fixed.log` terminal 0. Render: `Docs/Previews/Hunter/rescued-khai.png`.
- This is partial NPC integration: full source schedules/pathfinding and resident-home visual acceptance are still outstanding. The captured scene shows possible canopy occlusion; full map/NPC parity is not claimed.

### Khải schedule and navigation — 2026-12-09
- Ported original `npcSchedule` priority rules: care/recovery, guard night patrol (4 points, 25 seconds each), rest, dinner, home, lunch and work. Compared 4,608 source-generated cases covering roles, boundaries, patrol times and care states.
- Added scheduled navigation state with source route keys, pending/retry handling, 1.8 movement speed, road factor 1.2 and asymmetric terrain step limits. Obstacle detour check passed without crossing blocked geometry.
- Khải uses source-exported initial home/work anchors, assigned residence doorway/work anchor, route heading, walk frames and left/right presentation. Village interaction endpoint follows his position; resting NPC hides after reaching home.
- Packaged EXE: `unity-npc-schedule-build.log`, schedule/reference and hunter visibility checks passed, build marker and terminal 0.
- Remaining: actual full-village day/night route acceptance, medical destination selection, worker-role-specific work locations, guard defense and schedules for other named residents. Pure schedule cases do not prove those integrations.

### Resident clinic destination — 2026-12-09
- Khải schedule now selects nearest outdoor owned herbal clinic when health/stamina is below full or poisoned, using the original architecture depth (10) and rotated entrance. Dining hall destination is selected nearest home for applicable roles/times; guard night patrol retains source priority.
- Below-work-threshold residents recover at home when clinic priority does not apply. Existing settlement hourly treatment/stock consumption is retained; no new proximity requirement invented.
- Original care threshold exporter supplies 50 boundary cases and four rotated entrances. `NpcCareCheck` additionally exercises live PixelGame clinic selection and fallback recovery; passed and EXE packaged. Evidence: `unity-npc-care-fixed.log`, terminal 0.
- Remaining: guard defense, schedules for other named residents, and actual full-route medical/dining visual review. No full NPC parity claim.

### Khải guard defense — 2026-12-09
- Ported nighttime defense gates, source target priority (active chapter creature before wolf/fox), 3.2 reach, vertical/midpoint collision tests, 8 damage, 1.2-second cooldown and resident health/stamina/poison costs. World restart resets transient cooldown; shade activation uses original two-day moon phases and night boundary.
- Connected Khải movement tick to current native StoneCircle creatures and population model. Predator deaths use population removal/respawn handling and discard drops, as the source guard caller does. Zero-delta frames cannot initiate attacks.
- `VillageGuardCheck`: 252 cases generated from actual AdventureSession.guardDefend, cooldown gate and live native strike passed. First packaged build `unity-village-guard-build.log` terminal 0; final delta guard rebuild recorded separately.
- Remaining: full outdoor land-fauna spawning/behavior (current population renderer primarily spawns fish), general creature kill/respawn integration, combat effect event parity, other guards and full village playthrough. This does not establish complete village combat.

### Outdoor wildlife expansion — 2026-12-09
- Removed fish-only regular-cell spawn filter, restored land animal ground height, source predator hp scaling, land save validation, standard flee/chase/windup/recovery/rest and marsh-frog behavior (farm context still outstanding).
- Exported original 25-species atlas/normal paths and visual extents; renderer now uses source standard shading, correct action rows and frog atlas layout. All asset files exist; visual acceptance remains pending.
- Native population matched six regular-cell source cases and 132 no-farm movement/damage cases, plus existing fish regression (6 cases/36 snapshots, drops/save). Evidence: `unity-wildlife-final.log`, `unity-wildlife-d3d11.log` before visual-stage failure.
- Initial outdoor expansion EXE was packaged successfully (`unity-wildlife-population-build.log`, terminal 0). Later visual review failed in D3D12 with device-removed error 887a0005; D3D11 batch was cancelled after no render output and a headless startup attempt was cancelled. Owned terminated PID 25576 remained listed as HasExited=True. No visual acceptance claimed.
- Reworked asset gallery to avoid full-world initialization. Headless runs explicitly mark visual pending.
- Source now includes all 10 authored water habitat entries (7 at L08, 3 at L09), including ducks, otters, crab/shrimp and beaver; restores authored shallow-water limit 1.7 for crab/shrimp. Export completed. This final habitat change has NOT yet been compiled or packaged in EXE due graphics/startup issue.
- Remaining: fixed summit animals, native habitat integration/visual checks, hunting and species-specific drops, farm lures/raids/grazing, damage difficulty anchors and full outdoor creature spawning. Full world/map acceptance remains incomplete.

### Summit wildlife and native hunting — 2026-12-09
- Added source summit fox/wolf anchors, camera/distance/terrain gates and nighttime-only fixed wolf, using exported TOWER_SUMMIT coordinates. Fixed residents retain authored base hp.
- Added native wildlife Hit/drop/respawn result and chapter predator loot scaling. Melee action uses source 3.6 begin range / <4 impact range, 4 stamina, .16 land/.45 underwater delay, intact wood/stone spear requirement for underwater animals, selected-weapon identity cancellation, loot position and XP. Source separate silver-stag controller is unchanged.
- Wired hunting pointer/update and prevents simultaneous wildlife/moss/boss swings. Still missing ranged hunting and farm interactions.
- Full runtime compiled successfully with Unity's Roslyn compiler and existing Unity references, adding newly created runtime files explicitly. Artifacts in Temp/SourceCompile (not a player build).
- Standalone C# execution against the compiled runtime passed 88 hit/drop cases generated by original Wildlife.hit, plus swing timing and weapon-change cancellation. Evidence: wildlife-hunting-result.json and Tools/WildlifeHeadlessCheck.cs. This runs managed logic only; does not prove Unity player integration or rendering.
- Final source habitat/summit/hunting changes have NOT been packaged in EXE. GPU/Unity startup issue remains; full scene and asset gallery still require visual acceptance.

### Bow action and outdoor projectile targeting — 2026-12-09
- Added source bow selection gates for wood/hunter bow, <=15 target distance, 2 selection radius, stamina threshold 4, one stone arrow payment, .65 cooldown and one durability wear. Preserved source behavior: this function checks stamina but does not deduct it; projectile-cap rejection still follows source cost/cooldown behavior.
- Uses shared SourceProjectiles for arrow/bolt capacity, velocity, lifetime and swept collision. Outdoor target list now includes current creatures, wildlife, separate Silver Stags and available eel/rot/root bosses; ranged wildlife kills deliver original drops and XP. Existing general creature kill/respawn/drop parity is still incomplete.
- Exported exact original arrow shaft/tip geometry and basic materials; NativeArrowView applies trajectory orientation. Arrow impacts no longer emit bolt-only impact effects.
- Compiled all runtime source with Unity Roslyn outside the graphics-dependent Editor: no compile errors. Standalone native C# logic matched 72 cases from actual AdventureSession.tryShoot plus prior 88 hunting cases. Result: bow-action-result.json.
- Not a Unity player build or visual acceptance. Pointer integration, projectile presentation and target effects still need in-player verification; updated source is not yet packaged in EXE due unresolved graphics/startup condition.

### Outdoor creature population and packaged wildlife batch — 2026-12-09
- Added deterministic regular creature cells, source ring-density quotas, moonless-night/village-balance multipliers, four summit residents, and 14 fixed swamp identities (7 bog, 3 toad, 4 moonless shades). Visibility gates do not select a different swamp home.
- Added separate population save, killed ids, defeat count and respawn days. Melee/ranged kills grant source drops/XP/cooldowns; guard kills use source three-day cooldown without player rewards. Shared combat pool reconciles protected-area removals.
- Extended current combat with active-phase filtering, variant damage/speed, shade light avoidance/poison, toad pull and bog-hit slow. Added exact generic blue-slime texture/normal export and the source chapter actor assets; shade visibility follows current fog/light model.
- Managed C# checks matched 24 spawn cases from actual Wildlife.streamSlimes across three seeds/regions/moon states, including positions/variant/hp; snapshot retained population/killed/cooldowns. Existing 72 bow and 88 hunting cases passed again. Full runtime compiled with Unity references and then Unity batch successfully compiled/packaged it.
- EXE now includes the previously pending authored water habitats, summit wildlife, hunting, bow/arrow and creature population changes. Evidence: unity-outdoor-population-build.log, FIXCEL_PREVIEW_BUILD_COMPLETE bytes=508757668, terminal 0. Build was -nographics; this is NOT visual/player acceptance.
- Remaining includes full-player integration/visual checks, danger anchors near owned settlements, bog mud trail deposition, farm wildlife interactions, complete NPC schedules, and broader map/story/UI/save acceptance. Full goal remains incomplete.

### Bog mud trails — 2026-12-09
- Ported ChapterMudTrails: 1.2 horizontal/.4 vertical deposit separation, 96-patch FIFO cap, six-second lifetime, .9 horizontal/.65 vertical footing, finite/capped restore. Bog movement deposits before movement as source; touching outside refreshes three seconds of existing .6 movement slow.
- Mud lifetime and slow timer now advance with normal/cave simulation clocks and pause with UI/dream; indoor/cave positions do not apply outdoor footing. Restores both patches and remaining slow in WorldSave.
- Exported original 16px procedural texture, source plane/material and uses one native mesh/material batch. Renderer hides for both gameplay unavailable state and world interior presentation state.
- 80 source-generated boundary/lifetime cases passed, plus FIFO/save checks in managed runtime. Unity MudWorldCheck passed batch presentation, slow refresh, full WorldSave JSON reload and indoor hiding. First native check caught missing interior-presentation gate; fixed and rerun passed.
- EXE packaged successfully: unity-mud-world-fixed.log, FIXCEL_PREVIEW_BUILD_COMPLETE bytes=508765166, terminal 0. Check ran without GPU; rendered appearance/player traversal still needs visual acceptance.
- Added Tools/Test-WorldLogic.ps1 to recreate managed compile/check artifacts under Build/Checks (Unity deletes Temp during build). Prior wildlife/bow/creature logic checks remain in the harness.

### Danger anchors and world safety — 2026-12-09
- Added source anchor distance rule min(origin distance, anchor distance +60), retaining authored chapter danger floors. Native anchors include owned registered homes, activated waystones and awake origin plant. Predator hp/loot, wildlife damage, creature density/hp and ordinary creature damage now use their appropriate anchored ring; XP remains unanchored as source.
- Restored per-tier house protection radius, settlement guard bonus, waystone radius, awake origin radius, repaired bridge safety, civic lamp/firefly-jar night wards and staffed watchtower priority. Mother clearing safety now depends on current guardian presence/hp. Wildlife and mob protection share this logic.
- Exported original house scales and initial public working-guard count (14 for each supported seed). Public resident health/role dynamics are not yet fully ported; current public ward staffing uses these source initial counts, so full civic-defense equivalence is still pending.
- 28 ring/anchor and 60 ward boundary/time/staffing cases from source passed managed C# execution. Prior mud/creature/bow/hunting logic checks passed in the same harness.
- Unity DangerSafetyCheck passed waystone protection boundary, native predator hp/loot anchoring, awake/sleeping plant safety and bought-home anchor inclusion. EXE built: unity-danger-safety-build.log, bytes=508771375, terminal 0. No GPU visual/player-playthrough acceptance claimed.

### Silver stag melee — 2026-12-10
- Fixed missing melee dispatch for the separate SilverStagPopulation. Selection uses source 2.3 radius, <=3.6 player distance, <1.2 vertical separation, 4 stamina and .16 impact delay. Selected weapon identity and <4 impact distance are rechecked before hit.
- Pointer selection now includes silver stags; impact reuses the same stag hit/drop/XP path as bow impacts. Existing regular wildlife and fishing-spear rules remain in the shared swing model.
- 16 cases generated by actual AdventureSession.beginWildlifeAction passed managed C# boundary/stamina comparison plus timing checks. Prior danger/mud/creature/bow/hunting checks passed again.
- Native Unity check passed selection, stamina, no early hit and kill resolution. EXE packaged: unity-stag-melee-build.log, bytes=508773948, terminal 0. No GPU visual or full gameplay acceptance claimed.

### Isolated wildlife visual review — 2026-12-10
- DirectX 11 isolated gallery successfully rendered all 22 non-cave species; no full-world load needed. Atlas and normal files matched declared cell dimensions.
- First capture was too dark because the review camera requested linear output without the normal presentation post-process; corrected the diagnostic to direct gamma output, solid background and front-facing poses. This was an editor review capture issue, not a runtime sprite repaint.
- Inspected Docs/Previews/Wildlife/species-gallery.png: front silhouettes and relative sizes are visible with no obvious clipping/corrupt atlas in this sampled frame. Evidence: unity-wildlife-front-review.log, FIXCEL_WILDLIFE_VISUAL_CAPTURED species=22, terminal 0.
- Scope is one isolated front frame per exterior species. Does not prove every animation frame, world occlusion, biome lighting, full map parity or gameplay acceptance. No runtime change or new EXE needed for this review-only correction.


### Nhặt tổ cút và lông cú — 2026-12-10
- Đã nối R, gợi ý HUD, vật phẩm rơi đúng vị trí tổ; không gây sát thương con vật.
- Giới hạn mỗi ngày được lưu trong snapshot động vật.
- 24 trường hợp đối chiếu trực tiếp bản web đạt; Unity kiểm tra tương tác và tải lại ngày đã nhặt đạt.
- Preview đã build, Unity thoát mã 0: `unity-wildlife-forage-build.log`. Chi tiết: `wildlife-forage-result.json`.
- Chưa đại diện nghiệm thu toàn bộ chương hoặc toàn bộ lưu thế giới.


### Thu thập địa hình — 2026-12-10
- R nhặt lá mục dưới tán, trầm tích/vỏ ven bờ; ưu tiên vật phẩm rơi rồi tổ cút/lông cú trước.
- Cầm xẻng có nút lấy đất trồng, trừ 4 thể lực và 1 độ bền; đúng điều kiện đất và giới hạn khoảnh/ngày.
- Lưu trạng thái thu thập vào WorldSave, tách khi đổi thế giới.
- 96 trường hợp nguồn web đối chiếu đạt. Unity xác nhận thu thập và WorldSave qua ngày; preview build thoát 0.
- Chưa hoàn tất hệ thống trồng trọt hoặc nghiệm thu toàn chương. Xem `terrain-foraging-result.json`.


### Trồng trọt cá nhân — 2026-12-10
- Chuyển 12 định nghĩa cây và quy tắc tăng trưởng, ẩm, mưa, nhiệt, bóng râm, phân, cây lâu năm.
- V làm vườn: xới ô 2x2, gieo, tưới, bón; R thu hoạch cây chín sau ưu tiên vật phẩm/tổ động vật.
- Dùng chung GrowPlot với Gọi Mầm và WorldSave; 49 mẫu hình trích từ FarmView web.
- 144 trường hợp nguồn web đối chiếu đạt; Unity tải 49 mẫu, thu hoạch và lưu luống đạt; preview build 509017825 bytes, thoát 0.
- Chưa hoàn tất G06: cần đối chiếu nền công trình/ruộng công, nông dân tự làm, tưới tự động/mái chống rét, vật nuôi ăn cây và nghiệm thu hình ảnh thực địa. Chi tiết `farming-result.json`.


### Hạ tầng luống trồng — 2026-12-10
- Nối giếng/kho với kênh tưới 8 ô lân cận, cấp bù buổi sáng một lần/ngày; mái che bảo vệ cây rét.
- Hạt giống/phân dùng từ túi và ô nhanh; tăng trưởng vẫn chạy trong hang, mưa chỉ đúng weather rain như nguồn.
- Mở rộng thành 648 biến thể hình gốc cho ẩm/khô/rét/luống nâng/cây đã bén rễ; tải theo nhu cầu.
- 56 ca đối chiếu nguồn đạt, kiểm tra native tải biến thể/tưới/mái/lưu đạt. Build 512829436 bytes, Unity thoát 0.
- Thay thế các mục pending về nối kênh/mái và shortcut trong farming-result.json; vẫn cần nghiệm thu hình ảnh thực địa và kiểm tra nền công trình, giấc ngủ, nông dân tự làm/vật nuôi.


### Công việc nông dân — 2026-12-10
- Giao/nhận luống, đánh dấu ruộng quanh kho trung tâm và nhà sở hữu; mẫu dấu chờ xới lấy từ web.
- Nông dân làm theo giờ 8–17, chia luống, thu hoạch vào kho/gieo lại, xới, tưới, bón. Lưu farmWorkHour để tải lại không làm lặp.
- 84 ca nguồn web khớp; Unity xác nhận mẫu chờ xới, thu hoạch/kho/gieo lại và snapshot theo giờ. Preview build 512845641 bytes, thoát 0.
- Chưa nối NPC đi ra luống/hoạt cảnh, ruộng công Bến Lau hoặc vật nuôi. Không coi toàn G06 hoàn tất. Xem `farm-work-result.json`.


### NPC được tuyển di chuyển theo công việc — 2026-12-10
- Dùng 224 khung gốc cho 7 kiểu NPC; 84 ánh xạ hình đứng theo 3 seed. Khi được tuyển, bỏ hình tĩnh và chuyển sang cư dân di chuyển.
- Nối đích luống/trạm/tháp, nhà/cửa, bữa tối, trạm thuốc; tương tác, tên và sách nhiệm vụ theo vị trí mới. Khải dùng cùng đích công việc theo vai trò.
- 108 đích từ nguồn web khớp; native kiểm tra ánh xạ, sprite, thay/khôi phục, tuyến độc lập đạt. Build cuối 513179264 bytes, thoát 0.
- Chưa nghiệm thu đường đi thực địa; Mộc Linh, dân công cộng chưa tuyển, công trường/chuồng cần nối tiếp. Chi tiết `resident-work-result.json`.


### Ô đất và hệ số tài nguyên — 2026-12-10
- Chặn luống chồng nền công trình và nền/sân nhà, tính rotation và margin nguồn .1/.5. 398 ô ruộng công mỗi seed được bảo vệ.
- Dùng chung kiểm tra cho luống cá nhân và dấu giao nông dân; công trường chưa có vẫn là phần cần nối.
- Pha lê đã hái không tăng tốc cây; cooldown tài nguyên Chương 1 theo ngày/đêm đúng nguồn, đọc được ready của bản lưu cũ.
- 96 ca overlap và 84 ca thời gian khớp; kiểm tra native ruộng công/hệ số/tải cooldown đạt; build 513545368 bytes, thoát 0.
- Chưa thay thế audit toàn bộ khai thác hoặc mô phỏng ruộng công. Xem `farm-land-result.json`.


### Khai thác Chương 1 và ong — 2026-12-10
- Dùng lực/cấp rìu-cuốc nguồn, hit hợp lệ tốn 3 thể lực, hao 1 độ bền theo nguồn và chờ .35s.
- Nối điều kiện ánh trăng/bề mặt/tầm với/bình chứa, vật phẩm rơi, hiệu ứng pha lê và sự kiện sen.
- Tổ ong rơi mật+sáp; ong đuổi 5 giây, đốt và lưu trạng thái. Ảnh ong 4 frame từ web, gộp một batch tối đa 24.
- 770 ca hit nguồn và 16 chuỗi ong khớp; native kiểm tra tổ, cuốc đã trang bị, loot, độ bền/thể lực, cooldown/save đạt. Build 513557280 bytes, thoát 0.
- Chưa nghiệm thu toàn bộ khai thác thiên nhiên sinh thủ tục và chọn mục tiêu theo con trỏ; xem `chapter-harvest-result.json`.


### Chọn tài nguyên và đi tới điểm bấm — 2026-12-10
- Thay ước lượng 4 mặt phẳng bằng terrain-picking gốc, duyệt ô theo tia và xử lý bậc/vách/nước. Phép và đặt trạm dùng cùng điểm đúng.
- Tài nguyên Chương 1, rừng sinh thủ tục và node thường chọn theo điểm bấm; bấm đất không tự khai thác vật gần người.
- Bấm xa tạo đường đi, tới gần tài nguyên/luống rồi thao tác; WASD hủy. Có giới hạn tìm đường và nhảy bậc thấp theo nguồn.
- 240 ca picking + 56 chọn node + 72 chọn prop khớp; native xác nhận node được bấm khác node gần người, tia Unity, yêu cầu tiếp cận/hủy; build 513570570 bytes, thoát 0.
- Chưa nghiệm thu toàn đường đi thực địa, click trong hang hoặc dispatch chiến đấu khi đến nơi. Xem `pointer-travel-result.json`.

### Khai thác tài nguyên thiên nhiên — 2026-12-10
- Chuyển 65 hồ sơ tài nguyên và 3835 tổ hợp dụng cụ từ nguồn web; dùng lực dụng cụ, thể lực, độ bền, đồ rơi, XP và cân bằng nguồn.
- Đòn sinh thủ tục tác động sau .22s; node phiên chơi tác động .2s và khóa .36s. Bấm lặp cùng mục tiêu không nhân đôi đòn.
- Giữ tọa độ double và cách làm tròn JavaScript cho khóa đồ rơi; lưu chu kỳ khai thác, ngày mọc lại và chỉ mọc khi người chơi cách trên 30.
- 160 ca nguồn cùng 20 ca làm tròn khớp; native kiểm tra thời điểm, rìu trang bị, đồ rơi, hao mòn, lưu và khoảng cách mọc lại đạt. Build 514013951 bytes, Unity thoát 0.
- Hoàn thành phần logic tài nguyên sinh thủ tục còn ghi pending trong pointer-travel-result.json. Chưa nghiệm thu hình ảnh thực địa, rung/nháy lúc chuẩn bị đòn hoặc khóa hành động với toàn bộ chiến đấu. Xem nature-harvest-result.json.

### Bấm để đi và khai thác trong hang — 2026-12-10
- Dùng terrain-picking của nền hang, bỏ cách chiếu riêng từng mặt phẳng vật thể để nhận bấm.
- Bấm đất/quặng xa tạo đường đi; đến gần thử lại nguồn pha lê, động vật và quặng theo thứ tự nguồn. WASD hủy đường đi.
- Bộ tìm đường có vật cản khoang pha lê giống bộ di chuyển; khóa đường dùng cách làm tròn JavaScript.
- Native xác nhận yêu cầu tiếp cận quặng xa, hủy bằng WASD, arrival chọn đúng quặng và ray nền hang; build 514014631 bytes, Unity thoát 0.
- Chưa nghiệm thu mọi tuyến hang hoặc toàn bộ pointer động vật/vật phẩm; dispatch chiến đấu ngoài trời còn tiếp tục. Xem cave-pointer-result.json.

### Tiếp cận mục tiêu chiến đấu — 2026-12-10
- Bấm boss ngoài tầm 4 tạo đường đi, không trừ thể lực sớm; đến gần thử ra đòn, bỏ boss đang lặn.
- Khi đến điểm bấm, thử cung/boss, tài nguyên Chương 1, cung thường, động vật và quái trước tài nguyên thường, theo thứ tự nguồn.
- Nhận bấm cung/cận chiến qua điểm terrain-picking chung, bỏ mặt phẳng đặt ở độ cao người chơi. Điểm đi ưu tiên node tài nguyên trước quái khi cùng gần điểm bấm.
- Native xác nhận tiếp cận boss/không trừ sớm/boss lặn/đòn khi tới/quái thường; build 514014711 bytes, Unity thoát 0. Kiểm tra logic nguồn đang có tiếp tục đạt.
- Chưa nghiệm thu mọi tuyến thực địa và mọi trường hợp mục tiêu chồng nhau. Không coi toàn chiến đấu/chương hoàn tất. Xem combat-pointer-result.json.

### Bấm NPC và vật phẩm — 2026-12-10
- Chọn NPC theo điểm bấm; bảng giao thương/cư dân giữ đúng người được chọn thay vì đổi sang người gần nhân vật hơn.
- NPC xa yêu cầu tiếp cận với đích z+1, tầm 4 theo nguồn; giữ giờ 6–21 và dịch vụ thuốc/kho/thưởng ban đêm.
- Bấm vật phẩm nhặt theo ID chính xác, xa thì đi tới. Arrival ưu tiên NPC, luống, vật phẩm rồi chiến đấu/tài nguyên.
- Native xác nhận chọn B thay A gần hơn, offset NPC xa, giờ phục vụ, nhặt đá giữ gỗ gần hơn và tiếp cận đồ xa; build 514016803 bytes, Unity thoát 0.
- Chưa hoàn tất toàn bộ định tuyến hội thoại riêng từng NPC hoặc nghiệm thu đường đi NPC di chuyển. Xem interaction-pointer-result.json.

### Hội thoại nhiệm vụ Bến Lau — 2026-12-10
- Bà Mơ, Đồng và Lão Chài mở màn trò chuyện riêng trước bảng giao thương/cư dân, có lời thoại và chân dung 136px từ nguồn web.
- Dùng cùng lệnh giao nguyên liệu/cá, sửa đồ và thưởng hiện có; nút Trao đổi và định cư giữ đúng NPC đang chọn.
- Native kiểm tra cả ba màn/ảnh, chặn thiếu nguyên liệu, giao đúng nhiệm vụ thảo dược và không lặp thưởng đạt; build 514018690 bytes, Unity thoát 0.
- Chưa nghiệm thu giao diện trực quan hoặc chơi xuyên toàn bộ chương; thứ tự tương tác địa danh còn cần đối chiếu. Xem village-dialogue-result.json.

### Chuẩn bị mô phỏng ruộng công — 2026-12-10
- Trích nguyên snapshot VillageAgriculture của ba seed, mỗi seed 398 luống/22 cư dân/24 loại trạm; có stock và roster khởi tạo riêng từ constructor nguồn.
- Chuyển kernel đăng ký luống công (512 tối đa, sở hữu town:origin, giống/ẩm/tăng trưởng, tái đăng ký chỉ cập nhật y). 16 ca nguồn đối chiếu đạt.
- CHƯA nối runtime: hình ruộng công vẫn tĩnh. Cần thay mesh tĩnh, nối đủ thứ tự bữa ăn/nước/nông dân/sản xuất/chăn nuôi và lưu trạng thái trước khi tính nhóm này hoàn thành. Không build preview cho phần chuẩn bị chưa tích hợp này.
- Chi tiết public-agriculture-result.json; không thay đổi nhận định G05/G06 chưa hoàn tất.

### Kernel chăm ruộng công Bến Lau — 2026-12-10
- Có SourcePublicFarmWork tách kho/cư dân/luống khỏi lãnh địa người chơi. Thứ tự: chữa trị theo giờ, cấp nước sáng, bữa ăn, tuổi thực phẩm, nông dân và cây tăng trưởng.
- Tái dùng quy tắc nông dân nguồn; snapshot riêng giữ kho, người, luống, bữa ăn, tuổi đồ và mốc giờ.
- 24 bước chạy VillageAgriculture nguồn (mưa/khô, có/không nguồn nước, thiếu sức khỏe và thuốc, qua giờ/ngày) khớp; 16 ca đăng ký ruộng tiếp tục đạt.
- CHƯA nối runtime/cảnh chơi: cần ghép chăn nuôi và chế biến sau cập nhật luống, thay mesh ruộng tĩnh và nối WorldSave. Không tính G05/G06 hoàn tất. Không build preview khi chưa tích hợp.
- Chi tiết public-farm-work-result.json.

### Chăn nuôi và chuỗi kinh tế công cộng — 2026-12-10
- SourceRanchProduction dùng 8 loài/công suất chuồng nguồn; dự trữ đúng loại thức ăn 3 ngày, nước, đói/khát/thân thiện, sản phẩm và phụ phẩm, chặn sản xuất và catchup tối đa 7 ngày.
- SourcePublicEconomy ghép kernel ruộng với chăm/thu sản phẩm chuồng và SourceTownIndustry theo thứ tự nguồn, dùng kho chung và snapshot độc lập.
- 48 bước chăn nuôi nguồn và 16 bước tổng hợp VillageAgriculture nguồn khớp kho/trạng thái; mỗi bước tổng hợp khởi tạo lại từ snapshot.
- CHƯA nối runtime: cần thay ruộng tĩnh, hình vật nuôi, đường đi nông dân và WorldSave; weathering công trình công cũng chưa chuyển. Không coi cả chăn nuôi người chơi đã xong (lệnh bắt/thuần/di chuyển/nhân giống còn thiếu).
- Chi tiết public-economy-result.json; chưa build preview cho kernel chưa tích hợp.

### Ruộng công và kinh tế Bến Lau nối runtime — 2026-12-10
- Thay đúng 1527 mesh ruộng tĩnh mỗi seed bằng NativeFarmView dùng 398 GrowPlot công cộng; exporter khớp duy nhất geometry/map/matrix cho cả ba seed.
- Khởi tạo SourcePublicEconomy trong cảnh; TickFarming gọi chuỗi công cộng cả khi đang trong nhà/hang. Kho và luống công độc lập ruộng/lãnh địa người chơi.
- WorldSave có publicEconomy giữ luống, kho, người, bữa ăn, tuổi đồ, chăn nuôi, việc chế biến và mốc giờ.
- Native xác nhận 398 luống/22 cư dân, 1527 mesh thay, renderer hiện luống, nông dân thu hoạch, tách ruộng cá nhân, JSON WorldSave và không lặp việc theo giờ khi phục hồi. Build 514864019 bytes, Unity thoát 0.
- Thay thế trạng thái CHƯA nối runtime của các mục kernel phía trên. Vẫn thiếu hình vật nuôi động thay lớp gốc, tuyến nông dân công ra ruộng, hao mòn công trình, phục hồi save hỏng đầy đủ và nghiệm thu hình ảnh/thực địa. G05/G06 và cả game chưa hoàn tất.

### Hình vật nuôi công cộng — 2026-12-10
- NativeRanchView dùng sprite atlas/normal và kích thước loài gốc, vị trí/hướng/nhịp theo chuồng và thời gian nguồn. Vật nuôi non dùng tỷ lệ .6 đến đủ 2 ngày.
- Tách khỏi quần thể động vật hoang dã để không vô tình thành mục tiêu săn. Ảnh chuyển khung và quay theo camera cố định; ẩn khi ở nhà/hang.
- 192 mẫu visualAnimals nguồn khớp; native xác nhận sprite đủ vật nuôi, di chuyển, tỷ lệ non, atlas/normal và lưu tuổi. Build 514870436 bytes, Unity thoát 0.
- Chưa nghiệm thu ảnh thực địa hoặc che khuất bởi hình chuồng; tuyến nông dân công và chăn nuôi người chơi còn thiếu. Xem ranch-visual-result.json.

### Cư dân công cộng có lịch di chuyển — 2026-12-10
- NativeResidentView nhận thêm 10 NPC public có sprite riêng: 5 nông dân, 1 thợ chế biến, 2 chăn nuôi, 2 vệ binh; thay hình tĩnh và cập nhật tên/điểm tương tác theo vị trí động.
- Đích nông dân chia theo luống/số người đủ sức, chăn nuôi tới mép chuồng, chế biến tới cửa trạm, vệ binh tới tháp/công trình nguồn. Lịch dùng nhà/nhà ăn/trạm thuốc công cộng.
- Sửa lỗi mất home khi sao chép cư dân công cộng; snapshot giữ home. Vệ binh công được dùng lệnh phòng thủ chung.
- 132 đích nguồn trên 3 seed và 2 trạng thái sức khỏe khớp; native xác nhận 10 actor, đích lịch ban ngày, home trong snapshot và vị trí động. Build 514874852 bytes, Unity thoát 0.
- Chưa nghiệm thu toàn tuyến thực địa qua cổng/ruộng hoặc hình ảnh. Chuyển cư dân public sang lãnh địa khi tuyển còn cần đồng bộ roster; ambient guard/named NPC/khách chợ còn tiếp tục. Xem public-resident-result.json.

### Tuyển cư dân công cộng chuyển hẳn sang lãnh địa — 2026-12-10
- Recruit giữ nghề, sức khỏe, thể lực và poisoned của người công cộng; chỉ khi thành công mới xóa khỏi roster Bến Lau. Điều kiện tiền/giường/thành lập và lặp tuyển giữ nguồn.
- InitializePublicEconomy loại roster công trùng ID đã có bên người chơi, hỗ trợ bản lưu trước khi có luồng chuyển roster.
- 64 ca nguồn khớp text/tiền/roster/trạng thái; native chuyển processor thật trong cảnh giữ 10 actor, lưu JSON chỉ còn người trong roster người chơi. Build 514875568 bytes, Unity thoát 0.
- Chưa kiểm tra UI với nhà/giường thực địa, migration save cũ bằng native hoặc tuyến tới nhà mới. Xem public-recruit-result.json.

### Tiếp tế kho công cộng — 2026-12-10
- NPC thủ kho có bảng kho công cộng, số luống/vật nuôi/cư dân và chọn vật tư tiếp tế 5; kho lãnh địa vẫn riêng như nguồn.
- Lệnh nguồn kiểm tra vật tư, số lượng 1–20, đứng ngoài trời cách kho <8 và chênh cao <1.5, tồn kho tối đa, túi đủ đồ; thêm vào kho công cộng và WorldSave.
- 264 ca source khớp text/túi/kho; native xác nhận tiếp tế từ túi, không đổi kho riêng, biên khoảng cách 8 và JSON lưu. Build 514879939 bytes, Unity thoát 0.
- Chưa có nhật ký nhập/xuất kho công cộng, dịch vụ trạm xá công và nghiệm thu UI thực địa. Xem public-donation-result.json.

### Nhật ký kho và dịch vụ trạm xá — 2026-12-10
- Nối SourceStockLedger vào kho công: phát sinh do ruộng, nước, bữa ăn, thuốc, thực phẩm hỏng, chuồng, chế biến và tiếp tế; giữ đúng ngày catchup và 7 ngày gần nhất. Snapshot giữ ledger; thủ kho hiển thị nhập/xuất.
- Nối UseClinic và nút tại dịch vụ thuốc: kiểm tra khoảng cách/cùng bậc đất/ngoài trời, ưu tiên giải độc, sau đó hồi 25 máu và 30 thể lực. Trạm công dùng kho công; trạm riêng dùng kho lãnh địa.
- 16 bước kinh tế đối chiếu cả ledger khớp; 96 ca trạm xá nguồn khớp. Native xác nhận giải độc/hồi phục/kho riêng không đổi/ledger thuốc/JSON lưu/giữ 7 ngày. Build 514885760 bytes, Unity thoát 0.
- Bản build đã hoàn tất trước gián đoạn hệ thống duyệt công cụ; đọc lại log xác nhận, không chạy lại build. Chưa nghiệm thu UI trực quan, hành trình trạm xá tự xây hoặc toàn bộ chợ. Xem public-ledger-clinic-result.json.

### Chợ thu mua nông sản — 2026-12-10
- SourceFarmMarket có 28 mặt hàng/giá nguồn, phiên ngày 1/4/7… từ 08 tới trước 18h, hạn mức 30 mỗi loại/ngày và chừa hai bữa tối cho cư dân.
- Bán hàng kho lãnh địa gần chợ, cộng ngân khố, ghi ledger kho và giao dịch (32 dòng); counter/ledger lưu SettlementSave và phục hồi.
- 168 giao dịch + 48 mốc lịch nguồn khớp; native xác nhận kho/ngân khố/counter, kho công không đổi, chợ đóng từ chối, JSON save/restore và ledger xuất kho. Build 514895717 bytes, Unity thoát 0.
- Chưa chuyển bản vẽ chợ, mua vật nuôi hoặc lịch hình khách chợ đầy đủ; chưa nghiệm thu UI trực quan. Xem farm-market-result.json.

### Học và mua bản vẽ — 2026-12-10
- SourceBlueprints chuyển 8 công thức làm bản vẽ theo trạm/chi phí nguồn, thứ tự cấp nhà và bản thiết kế Mộc Linh chỉ trao bằng nhiệm vụ.
- Chợ bán cabin/stone_house/manor_house theo uy tín, ngân khố, kiến thức cấp trước và lịch phiên; ghi giao dịch âm tiền. UI chế tạo và chợ dùng chung danh sách đã học trong WorldSave.
- 128 ca làm +72 ca mua nguồn khớp; native làm hut tại bàn công cộng/trừ vật tư, mua cabin 200 ngân khố, bấm lại không trừ và lưu kiến thức/giao dịch đạt. Build 514902520 bytes, Unity thoát 0.
- Đây là kiến thức bản vẽ; nâng nhà thực tế/công trường vẫn chưa hoàn tất, chưa nghiệm thu UI trực quan. Xem blueprint-result.json.

### Kernel công trường theo nguồn — 2026-12-10
- Chuyển ConstructionProjects thành SourceConstruction với 57 định nghĩa/cost/phase từ source (gồm nâng nhà cấp 2–4); góp vật tư theo giai đoạn và 3 giây công mỗi giai đoạn.
- Hủy trả floor một nửa từng vật liệu đã chi; vận chuyển buổi 6–8h theo thợ xây, ưu tiên pinned rồi ID, bonus hiệu suất và catchup/mốc giờ nguồn; có snapshot/restore theo cost nguồn.
- 387 bước thi công/góp/hoàn và 84 bước haul trên 12 chuỗi khớp source; kiểm tra cả snapshot sau haul.
- CHƯA nối runtime/cảnh: đặt móng theo footprint, hình từng giai đoạn, UI góp/xây, đích thợ xây và tạo công trình/nâng nhà sau hoàn thành còn phải làm. Chưa build preview cho kernel chưa tích hợp.
- Chi tiết construction-kernel-result.json; không coi nhóm xây dựng hoặc toàn game hoàn tất.

### Renderer giai đoạn công trường và WorldSave — 2026-12-10
- Trích ConstructionView nguồn thành 768 biến thể/4956 mesh: loại/giai đoạn/hướng và opacity lúc chưa góp; NativeConstructionView dùng geometry, atlas/normal và bố cục nguồn.
- Thanh tiến độ cập nhật theo tỷ lệ vật tư .7 + công .3, giữ đầu trái thanh trong hệ trục hình gốc. Lưu model construction vào WorldSave, phục hồi và bỏ view khi hủy.
- Native xác nhận 3 giai đoạn, geometry hữu hạn, công/vật tư/giai đoạn qua JSON và cleanup khi hủy. Build 521696146 bytes, Unity thoát 0.
- CHƯA có thao tác đặt móng/preview cho người chơi, UI góp/xây, đích thợ và hoàn thành nhà/công trình. Đây là renderer và state, chưa phải chức năng xây dựng chơi được trọn vẹn. Chưa nghiệm thu ảnh trực quan.
- Chi tiết construction-visual-result.json.

### Quy tắc đặt móng và sửa kích thước nền nhà — 2026-12-10
- SourceConstructionPlacement chuyển canBuild ngoài trời: khoảng cách tới thân, ô sân, lưới lấy mẫu toàn nền, nước/vật cản, công trình/ruộng/nodes/quái và cầu có điểm tựa.
- Phát hiện building-footprints.json thiếu house và house_upgrade_2/3/4; đã bổ sung 16 biến thể hướng từ nguồn, không dùng fallback 3x3 cho nhà nữa.
- Nối ConstructionWorld với cảnh thật và CanPlaceConstruction; công trường giữ ô trong FarmObstacles theo margin .1 nguồn.
- 3240 ca nguồn khớp. Native xác nhận kích thước/thân/sân/hướng, 398 ruộng công, từ chối điểm nhà hiện hữu, công trường live và chặn ruộng chồng nền. Build 521708449 bytes, Unity thoát 0.
- Còn thao tác đặt/preview, UI góp/xây/hủy, tạo công trình/nhà sau hoàn thành; chưa nghiệm thu đặt móng thực địa bằng giao diện. Xem construction-placement-result.json.

### Quản lý công trường: góp vật liệu, ưu tiên và dỡ móng — 2026-12-10
- Đã nối tab Công trường với thao tác góp từ túi hoặc kho trung tâm riêng. Kiểm tra ngoài trời/còn sống, khoảng cách tới footprint và độ cao theo nguồn; kho cần vùng nhà sở hữu trong 60 bước ở cả công trường và người chơi.
- Ghim/bỏ ghim ưu tiên; dỡ móng hoàn floor 50% từng vật liệu đã chi vào kho lãnh địa. Trạng thái được lưu WorldSave và renderer cập nhật sau góp/hủy.
- Native command check đạt: góp 12 vật liệu, không thu lặp, trừ kho đúng, ghim/lưu và hoàn wood/stone/fiber đúng. unity-construction-management-final-build.log có marker thành công và Application will exit with return code 0; build preview 521714370 bytes.
- Còn đặt móng/preview cho người chơi, thao tác thi công và tạo công trình/nhà/nâng cấp, lịch thợ và nối haul vào runtime. Chưa nghiệm thu giao diện trực quan; không coi xây dựng hoặc toàn port đã xong. Chi tiết construction-management-result.json.

### Thi công và hoàn thành hạ tầng ngoài trời — 2026-12-10
- Tab Công trường có nút giữ để thi công, nhịp .1 giây, dừng khi nhả chuột/đổi tab/đổi giai đoạn. Điều kiện vật tư/tầm với/độ cao và giới hạn 256 công trình theo nguồn; kiểm lại footprint khi gần xong mỗi giai đoạn.
- Hoàn tất tạo structure-project-ID trong Craft.Stations, xóa công trường và dựng hình bằng NativePlacedPillars gốc. Sửa restore để công trình xây từ móng không biến mất sau tải, vẫn từ chối kind không có trong catalog.
- Available xử lý cầu bằng kiểm tra điểm tựa/nhịp nối nguồn thay vì buộc nền khô. Native xác nhận cầu có bờ tựa trên nước được chấp nhận và cầu không điểm tựa bị từ chối.
- Managed logic suite đạt; native kiểm góp/thi công toàn giai đoạn stone_path, giới hạn dt, tạo công trình, gọi renderer, JSON reload, loại kind sai và không hoàn lặp. unity-construction-work-final-build.log marker thành công, build 521718218 bytes, Unity thoát 0.
- Nhà/nâng cấp nhà vẫn giữ móng và vật tư, chưa cho hoàn tất do vòng đời ngoại thất/quyền sở hữu/nội thất chưa nối. Còn đặt móng/preview, thợ xây/haul, animation, nghiệm thu nút giữ trực tiếp và toàn 57 loại. Không coi xây dựng hoặc toàn port hoàn tất. Chi tiết construction-work-result.json.

### Chọn kế hoạch và đặt móng trong cảnh chơi — 2026-12-10
- Tab Công trường có danh sách kế hoạch; chọn vị trí ngoài trời bằng con trỏ, R xoay, chuột trái xác nhận, chuột phải/Esc hủy. Viền footprint xanh/đỏ dùng quy tắc CanPlaceConstruction nguồn; hiện chưa có ghost hình toàn công trình.
- Export thêm station chuẩn bị và publicBuilding từ BUILDINGS/CATALOG_FURNITURE/PUBLIC_BUILDINGS. Command kiểm recipe/rune, bản vẽ hut/fence/lamp/forge, yêu cầu lãnh địa và trạm chuẩn bị theo nguồn. Gói đồ trạm đã có đi qua đường đặt vật phẩm hiện hữu; chưa nghiệm thu toàn bộ parity packed route.
- Đặt móng không thu vật liệu trước. Dữ liệu hướng và dự án lưu qua SourceConstruction/WorldSave. Nâng cấp nhà không xuất hiện như kế hoạch nhà mới.
- Managed suite đạt; native đặt campfire trên địa hình nguồn thật, giữ hướng, không thu vật tư trước, chặn đặt chồng, bắt đầu/xoay/hủy aiming và snapshot restore đạt. unity-construction-foundation-build.log marker thành công, preview 521725155 bytes, Unity thoát 0.
- Còn hoàn tất nhà/nâng nhà, thợ xây/haul, ghost hình, nghiệm thu thao tác con trỏ và mọi điều kiện riêng từng kế hoạch. Không coi toàn bộ xây dựng hoặc toàn port hoàn tất. Xem construction-foundation-result.json.

### Thợ xây vận chuyển theo lịch nguồn — 2026-12-10
- TickFarming nối Construction.Haul theo ngày/giờ nguồn: 6–8h, số thợ builder đủ sức khỏe/thể lực, quyền làm việc từ bữa ăn, hiệu suất hạnh phúc, kho trung tâm riêng trong vùng nhà sở hữu. Ghim/giới hạn vật tư/bonus/catchup dùng kernel đã đối chiếu nguồn.
- Trừ kho qua SourceSettlement.SetStock để giữ food storage và ledger; không chạm kho công cộng Bến Lau. HaulHour/HaulBonus và vật tư đã giao nằm trong construction snapshot.
- ResidentWork của builder có điểm công trường còn thiếu vật tư, ưu tiên pinned/ID và điểm đứng theo footprint/hướng +1.2 nguồn. Dùng lịch di chuyển hiện hữu; chưa nghiệm thu toàn tuyến/animation mang đồ.
- Managed suite đạt. Native xác nhận giao 4 gỗ vào móng ghim, không chuyển lặp cùng giờ, không làm khi health=25 hoặc thiếu bữa ăn, đủ bữa giao 4 đá, kho công không đổi, đích xoay đúng và lưu giờ 31/vật tư. Bài kiểm tra đầu sai giả định số dòng restore (có dòng 0); đã sửa sang assert số lượng thực. unity-construction-hauling-final-build.log marker thành công, build 521727183 bytes, Unity thoát 0.
- Còn hoàn tất nhà/nâng nhà, nghiệm thu đường đi/animation và các phần game khác. Không coi toàn port hoàn tất. Xem construction-hauling-result.json.

### Hoàn thành nhà xây mới và cửa/nội thất/lưu thế giới — 2026-12-10
- export-dynamic-houses.mjs dùng RealmWorld.house nguồn: 4 cấp × 4 hướng, 32 mesh nhà/bậc cửa và body collider/door offsets. Dùng camera cố định gốc và updateGroundedBuilding; không tự ép ảnh nhà.
- Hoàn thành dự án house tạo home:1, các nhà tiếp theo cấp owned:N, đăng ký HouseDoors và quyền sở hữu không thu tiền mua; render bằng geometry/atlas nguồn. Vùng va chạm được nối vào player/NPC/pointer context hiện hữu.
- WorldSave.dynamicHomes khôi phục trước quyền sở hữu và interior state; chuẩn hóa hướng/profile/door offset và giới hạn tọa độ/ID/cấp. Nhà vào/ra và sắp nội thất dùng hệ phòng riêng hiện hữu.
- Managed suite đạt; native xây đủ ba giai đoạn, ownership/cleanup, hướng/profile, có collision, vào và ra nhà, quyền sắp đồ và full world JSON reload vào lại đạt. unity-dynamic-home-build.log marker thành công, preview 521886220 bytes, Unity thoát 0.
- Còn kế hoạch/hoàn tất nâng nhà, thay ngoại thất nhà mua cũ khi nâng, vòng đời cellar cấp 4, nhiều nhà và nghiệm thu hình/cửa/đường đi thủ công. Không coi toàn nhóm nhà hoặc toàn port hoàn tất. Xem dynamic-home-result.json.

### Nâng nhà xây mới từ cấp 1 đến cấp 4 — 2026-12-10
- Bảng Nhà có lập kế hoạch nâng cấp: kiểm sở hữu/tầm với/bản vẽ cấp tiếp, chặn trùng kế hoạch/cấp tối đa, kiểm footprint mở rộng với miễn vật cản bên trong footprint cũ theo nguồn.
- WorkConstruction nhận nhà đích, kiểm cấp hiện tại, hoàn tất cập nhật tier/profile/door offset và dựng lại ngoại thất nguồn. HouseStates giữ nguyên objects/ID/storage, đổi profile để phòng rộng hơn khôi phục đúng đồ hiện hữu.
- Native đạt chuỗi nâng 2→3→4, góp/thi công đủ giai đoạn, chặn thiếu blueprint/trùng/max-tier, vào phòng đúng cấp, cùng chest ID và 7 wood qua mỗi lần nâng và full world JSON reload. Managed suite đạt. Bài kiểm tra đầu chọn nền trước khi tải forest nên thiếu diện tích; đã sửa fixture chọn nền live hợp lệ cho từng footprint, không nới điều kiện game.
- unity-house-upgrade-final-build.log có marker thành công, build 521889988 bytes, Unity thoát 0. Xem house-upgrade-result.json.
- Chỉ nhà xây mới đang được nâng; nhà mua sẵn trong làng trả thông báo giữ nguyên do còn phải thay ngoại thất tĩnh. Còn stair/cellar cấp 4, nghiệm thu hình/UI/đường đi và nhiều nhà. Không coi toàn nhóm nhà hoặc toàn port hoàn tất.

### Cầu thang tầng hầm cấp 4 và khôi phục chuyển phòng — 2026-12-10
- UseCellarStairs dùng điểm nguồn: cầu thang nhà tại width/2-4, depth/2-4; cầu thang hầm tại 0, depth/2-2.2; tầm với 3. G tương tác qua ToggleInterior, không cho đi thẳng vào hầm từ bản đồ ngoài trời.
- Hầm có ID cellar:<parent>, profile cellar và houseStates/craft room riêng. CellarVisit giữ parent và tọa độ quay lên, interiorVisit giữ vị trí trong hầm và điểm trở ra ngoài nhà. Restore tạo cửa nội bộ trước khi nạp snapshot phòng và kiểm parent/cấp/sở hữu/điểm hữu hạn.
- Quyền dùng rương và sắp đồ theo nhà phía trên; bỏ chặn toàn bộ MoveFurniture ở tier>=4 để dùng quy tắc ô nguồn cho nhà/hầm cấp 4.
- Managed suite đạt trước sửa bỏ guard; native build cuối biên dịch toàn bộ và xác nhận khoảng cách cầu thang, xuống/lên, quyền kho, di chuyển đồ theo ô, vị trí và 9 wood qua full-world JSON reload, quay lại đúng cầu thang, reentry và thoát ra ngoài. unity-cellar-final-build.log có marker thành công, preview 521893960 bytes, Unity thoát 0.
- Còn nâng nhà mua trong làng, nghiệm thu trực quan cầu thang/đường đi/sắp đồ, chính sách bảo quản thực phẩm trong hầm và các ca nhiều hầm/bản lưu hỏng. Không coi toàn nhóm nhà hoặc toàn port hoàn tất. Xem cellar-result.json.

### Thay ngoại thất nhà mua đã nâng — phần renderer/lưu đã nối, nâng trên lô thật chưa xong — 2026-12-10
- Export mapping chính xác 42 nhà (14/seed): sprite nhà, bậc cửa, collider và cao độ nguồn. Thay đúng mesh/collision cũ, không xóa sân/rào/công trình khác. Restore nhà làng cần quyền sở hữu hợp lệ, giữ ID/lô tọa độ nguồn và profile mới.
- CompleteHouseUpgrade có đường nâng nhà mua, tạo snapshot phòng cũ nếu chưa mở, rồi giữ objects/ID/storage khi chuyển profile. Chưa nghiệm thu command này chạy thành công trên lô tự nhiên.
- Kiểm tra nâng trên lô thật FAILED: mọi nhà được xét trả thiếu nền trống. unity-village-house-upgrade-build.log và diagnostic.log. Còn phải phân loại overlap/vật cản và đối chiếu source owned-layout fitting; KHÔNG coi nâng nhà làng hoàn tất.
- Kiểm tra RIÊNG trạng thái nhà đã nâng được dựng có kiểm soát: mapping, bỏ mesh/collider cũ, quyền sở hữu, cửa/phòng mới và hai lần full-world JSON reload đạt. Lỗi khởi tạo chỉ thay ở frame tiếp đã sửa bằng PresentConstruction ngay InitializeConstruction.
- unity-village-house-replacement-final-build.log có marker thành công ghi rõ controlled state/natural lot chưa xác minh, build 522109028 bytes, Unity thoát 0. Đây không phải bằng chứng luồng mua→nâng tự nhiên hoàn tất. Xem village-house-replacement-result.json.

### Nguyên nhân từ chối nâng nhà làng đã đối chiếu nguồn — 2026-12-10
- Tools/export-village-upgrade-reference.mjs chạy trực tiếp AdventureSession/RealmWorld nguồn trên 3 seed: mua, sync lại làng, học blueprint của nhà, vào nhà và gọi startHouseUpgrade. 42 lời gọi đều trả thiếu nền trống. Đây là kiểm tra tuần tự có trạng thái, dùng collider tĩnh RealmWorld; không bao gồm collider forest tự nhiên.
- Probe phân loại nguyên nhân: footprint nới rộng chạm ruộng công và/hoặc collider tĩnh; ví dụ hai nhà phía Bắc có 8 ô ruộng công chồng nền sau sync. Không tự nới luật hay xóa ruộng công để ép nâng được.
- Bảng Nhà thêm lời giải thích cụ thể cho ruộng công/luống riêng/công trình/tài nguyên/địa hình. Command giữ thông báo nguồn gốc.
- Native đối chiếu 14 lô seed hiện tại: đúng thông báo source, có hint ruộng công, không tạo móng và không thu vật liệu. unity-village-upgrade-parity-build.log thành công, build 522111023 bytes, Unity thoát 0. Chi tiết village-upgrade-parity-result.json và village-upgrade-source-probe.json.
- Làm rõ ghi chú trước: không có bằng chứng đây là sai lệch gate Unity; bản web hiện hành cũng chặn các lô được xét. Chưa có thành công nâng tự nhiên trong làng, chưa chứng minh toàn bộ resync bố cục khi đổi chủ và chưa nghiệm thu thủ công. Toàn mục tiêu port vẫn đang mở.


### Căn lại footprint chợ trung tâm Bến Lau — 2026-12-10
- Vẽ lại ảnh chợ 16×20 theo phối cảnh lưới cố định, ba gian nối liền, mái xanh, quầy hàng và cửa vòm. Không sửa ảnh nguồn, không kéo giãn ảnh; tài nguyên mới ở `building-redraws/village_trade_market_r1.png`.
- Phép đo contour chân móng: dốc +0.5000/−0.5000, sai số tiếp điểm chiếu lần lượt 0.00625/0.00500 đơn vị world, dư contour 0.504 px; manifest `building-redraws.json` ánh xạ riêng source market. `Docs/building-grid-review.json` cập nhật trạng thái đã căn.
- Ảnh chụp kiểm tra trong Unity chưa tạo được: Editor báo thiếu entitlement `com.unity.editor.headless`, thoát mã 198; `unity-market-redraw-review.log`. Do đó chưa xác nhận tỷ lệ/che khuất trong cảnh thật và chưa đóng gói EXE sau thay đổi. Chợ này chưa đủ điều kiện nghiệm thu cuối.


### Giữ cờ bóng đổ trong mesh batch địa danh — 2026-12-10
- ExactScene trước đây gộp mesh theo material/vùng nhưng không đưa `castShadow` và `receiveShadow` vào khóa batch hoặc cấu hình `MeshRenderer`, làm mất metadata bóng của source trong cảnh Unity.
- Batch nay được chia theo hai cờ nguồn và gán `shadowCastingMode`/`receiveShadows` theo từng nhóm, không đổi geometry, UV, transform, tint hay material.
- Đã thêm ForwardBase shadow receiving cho Terrain, GroundCover và các shader ExactStandard/ExactLambert; ánh sáng bóng chỉ điều biến thành phần directional sun, giữ fill/point light. Các renderer động và nhà billboard cũng giữ cờ cast/receive của nguồn. NativeSky gán directional light đó làm `RenderSettings.sun`, đặt hướng theo vector mặt trời nguồn và khôi phục sun/quality settings khi scene bị gỡ.
- Chưa biên dịch hoặc xem trong Unity: license hiện báo lỗi 198 trong `unity-market-redraw-review.log`. Vì vậy các macro/shader và chất lượng bóng vẫn cần xác nhận khi license khả dụng; chưa gọi đây là parity đã nghiệm thu.

### Đối chiếu màu địa hình với HSL của Three.js — 2026-12-10
- `terrain.ts` dùng `THREE.Color.offsetHSL` để tạo biến thiên địa hình. Three.js tính HSL trên RGB sRGB rồi lưu kết quả linear; `TerrainColors.OffsetLightness` trước đây tính HSL trực tiếp trên kênh linear, khiến sắc độ và độ tương phản địa hình lệch.
- Đã sửa đường xử lý Unity: đổi linear→sRGB (`Color.gamma`), áp dụng cùng độ lệch lightness/clamp, rồi đổi sRGB→linear (`Color.linear`). Sửa đổi tác động lên màu đỉnh địa hình, không đổi hình học, sampler, seed hoặc texture.
- Lượt này chưa biên dịch hoặc render trong Unity; lần kiểm tra license gần nhất lỗi mã 198 nên vẫn cần xác nhận độ khớp hình ảnh trong cảnh.

### Đối chiếu camera, streaming và bóng mây — 2026-12-10
- Đọc đối chiếu `camera.ts`, `streaming.ts`, `cloud-shadows.ts`, `chunks.ts` với `SourceCameraFollow`, `MapStreaming`, `WeatherAtmosphere.cginc` và `PixelWorld`: pitch 30°, yaw 45°, camera offset 60, zoom khởi tạo 15 (đã sửa nhầm 11 trong ghi chú cũ), bán kính chunk, thời gian/coverage/mẫu cloud shade cùng mặt phẳng nước follow đều khớp công thức nguồn trong code.
- Đây là đối chiếu mã nguồn, không chứng minh ảnh render giống nhau; shader Unity gần đây và tone mapping chưa biên dịch/xem cảnh do lỗi entitlement Unity 198. Không đánh dấu bản đồ 1:1 hoàn tất.



### Đồng bộ pha rune nền di tích với đồng hồ thế giới — 2026-12-10
- `story-world.ts` cấp `ruinGroundTime` từ đồng hồ scene `this.time`; shader Unity trước đó dùng `_Time.y` (đồng hồ ứng dụng), khiến nhịp rune trên nền đá có pha khác sau khi mở/chuyển thế giới.
- `ChapterGround.cginc` nay dùng `_FixcelStoryTime`, đồng hồ `ExactScene.RealmArtTime` đã reset cùng scene và dùng cho hiệu ứng địa danh. Căn pha animation theo vòng đời world; không đổi mesh hay quy luật mặt nền.
- Chưa compile/render vì lỗi entitlement Unity mã 198; cần xác nhận shader trong cảnh khi license khả dụng.
# Trạng thái Editor Unity 6.6.11f1 — 2026-12-11

- Cảnh báo Built-In Render Pipeline xuất hiện do Unity 6.6 đánh dấu pipeline này đã deprecated; nội dung cảnh báo xác nhận vẫn hỗ trợ đến Unity 6.7. Không phải bằng chứng project mở sai version. Giữ Built-In hiện tại để tránh một đợt chuyển shader/material không cần thiết; chỉ lập kế hoạch URP nếu mục tiêu version mới hơn hoặc tính năng bắt buộc yêu cầu.
- Sửa khai báo lặp `_FixcelNight` làm shader compile lỗi/magenta; thêm guard an toàn cho callback dựng ánh sáng/trình bày trong lúc Unity tháo world khi reload. Sau đó khởi động Play Mode mới và vào Test 999; cảnh chơi mở, Console tại thời điểm quan sát 0 lỗi / 0 warning, không ghi save.
- Sửa `PixelGame` khôi phục `Catalog`, `Rules` và danh sách nature sau domain reload để lần New World/Test 999 không dùng dependency null. Còn cần quan sát thêm sau các luồng chuyển phòng/thoát hang và không xem đây là nghiệm thu toàn gameplay.
- Đây chỉ là xác nhận Editor/Play Mode khởi động và render được; chưa chứng minh map 1:1 với web, build EXE hoặc hoàn thành G01–G12. Cảnh báo Built-In riêng lẻ không chặn việc tiếp tục phát triển.

## Cập nhật phạm vi G07 — 2026-12-11

Rà mã lại so với `Docs/SURVIVAL-NEEDS-PORT.md`: một số phần trước đây ghi “chưa chuyển” thực tế đã có adapter runtime (Ánh Lam bảo vệ khỏi Sương Mục, ong rừng, lũ/bùn của Vua Slime Mục, vệt bùn, hazard hình ảnh trong hang và hệ số đường/cầu). Chuyển trạng thái các phần này thành **đã nối trong code, chưa nghiệm thu nguồn/GUI**; chưa tính chúng hoàn tất. Vẫn thiếu đối chiếu số học toàn phiên, hazard combat đầy đủ cho các encounter, các ward/respawn còn lại và kiểm tra theo yêu cầu G12.

## G09 audit — Sói Bạch Mao còn thiếu

Đối chiếu `ReferenceWebSnapshot/src/openworld/chapter-encounters.ts`: boss có 180 HP, damage 22, xuất hiện trong đêm trăng tròn khi người chơi ở trong 45 bước tại (260,300); áp sát, telegraph đường lao theo địa hình tối đa 8 bước, gọi ba sói phụ dưới 75% HP, reset sau 30 bước hoặc hết điều kiện, chết hoàn tất `side:alpha_wolf`. Trong lượt này đã thêm `SourceAlphaWolfEncounter`, billboard dùng atlas/normal/glow v40, đường cảnh báo, cận chiến/cung/Tia Lửa Lam/Rễ Trói, lưu HP/trạng thái và nối side reward `alpha_wolf_pelt`/recipe áo Sói Trắng. Đây mới là kết nối mã nguồn. Chưa compile hoặc kiểm tra trực tiếp Unity; cần xác nhận full-moon spawn, animation atlas, charge hit/collision, lưu/tải và phần thưởng trước khi nghiệm thu. G09 vẫn mở; đây không thay cho các boss, mob, AI và feedback còn thiếu.

### Kiểm tra đường gọi và điều kiện encounter — 2026-12-12

- Đọc lại `PixelGame.Update`: `TickAlphaWolf(dt)` nằm trong vòng cập nhật thế giới đang chơi; `Save()` chụp `AlphaWolfEncounter.Snapshot()` và `FishView.Population.Snapshot()` để lưu HP/cờ boss cùng sói phụ.
- Đối chiếu `LunarRules.FullMoon` với `magic.ts`: dùng cùng `nightKey`, pha trăng 3 và cửa sổ 19:00–05:00. Đối chiếu controller với `ChapterEncounters`: xuất hiện <45, reset >30 hoặc ngoài cửa sổ trăng, đuổi tốc độ 3,2, telegraph lao tối đa 8 với bán kính 1,5/sát thương 22, gọi ba sói phụ khi HP <75%, và cùng luồng hạ boss/side reward.
- Đây là rà mã hiện hành, không phải compile hay runtime. Unity Editor 6.6 đang mở nhưng không có bằng chứng trong lượt này rằng bản mã mới đã được biên dịch/đánh boss/lưu tải trực tiếp; G09 và G12 tiếp tục mở.

## G10 follow-up — Đuốc cầm tay — 2026-12-12

Đã nối sprite đuốc đang có timer `torchRemaining`, trạng thái bơi và slot đèn torch vào renderer đèn ngoài trời theo `adventure-controller.ts`; đèn ngoài trời bị xóa khi vào nội thất/hang/ký ức. Bộ cập nhật dùng vị trí người chơi thay tâm camera và tái sử dụng danh sách/mảng shader để tránh cấp phát frame lặp. Rà `SourceStandardLighting.cginc` xác nhận đèn ngoài trời, trạm, tháp/tàn tích, Đèn Hiệu, Hồ Bạc, phép và nội thất đã có nhánh Standard, cùng nhánh Lambert/RootWeave. Đã nối thêm đèn cột/lọ đom đóm người chơi đặt và tháp có vệ binh trực (kể cả Bến Lau công cộng) vào lựa chọn nguồn sáng; quầng nền theo giờ cũng hiện ở tháp được trực. Bản sao 48 đèn endpoint của làng được loại vì trùng ID/vị trí với dữ liệu đèn tĩnh; ánh sáng điểm cột/lọ không còn bị cộng lần hai qua `_FixcelStationPoint`. Chưa compile hoặc xác nhận trong cảnh; G10/G12 vẫn mở.

## Wildlife crop grazing follow-up — 2026-12-11

Đối chiếu lại `wildlife.ts` cho thấy `baitReachable` dùng để dụ vật nuôi, còn nhánh thỏ/lợn rừng ăn luống không kiểm tra đường nhìn. Đã gỡ kiểm tra vật cản bị áp nhầm trước khi gặm để C# theo luật nguồn. Các tối ưu bộ đệm hướng/ID, cache loài ngoài hang và offset độ sâu lươn giữ nguyên. Dụ thú và thú săn phá chuồng chưa chuyển vì hệ chăn nuôi đang tạm gác theo yêu cầu. Chưa chạy test/Unity; dồn nghiệm thu về cuối.


## Trại và phế tích sinh theo seed trong Unity

Đã nối lấy mẫu trại/phế tích modern (sector 160, salt/chance/dead-zone/source attempts), điều kiện phẳng, độ cao, lân cận làng và canopy cho trại; dùng nguồn artwork web làm billboard 2,5D theo camera cố định. E/G tìm rương theo vị trí, mở loot một lần, thêm trang nhật ký tối đa bốn từ phế tích, tạo vật phẩm rơi và lưu lootedSites; dấu bản đồ mở khi tới gần. Dọn cây trong bán kính 7 theo hàm clearAt của web; tái sử dụng danh sách loại/offset khi kiểm footing, và giải phóng mesh site khi rời vùng để tránh tích lũy tài nguyên. Chưa chạy Unity compile/runtime hoặc đối chiếu hình và seed; không xem là nghiệm thu hình ảnh/parity hoàn tất.

Sửa tint trạng thái site: shader `ExactStandard` không đọc `_Color`; các mesh card giữ vertex color trắng lúc sinh và đổi màu khi đã loot, đưa tint qua luồng `i.color` mà shader nhân vào màu khuếch tán. Phạm vi tint toàn cụm khớp `world-sites-view.ts` của web. Chưa kiểm tra render trong Unity theo yêu cầu dồn test về cuối.

Rà soát thứ tự khởi tạo đã xác nhận `InitializeWaystones()` được gọi trong `InitializeMagic()` của `StartWorld`, sau `InitializeTowerPuzzle()` (nơi tạo `Discovery`). Một lời gọi trực tiếp dư vừa được gỡ để tránh tạo hai bộ landmark/site view; luồng hiện tại không đổi. Chưa compile/runtime; giữ kiểm tra cho giai đoạn cuối.

## Kiểm kê hiệu ứng shader trong ExactScene — 12/12/2026

- Đọc trực tiếp ba scene JSON xuất từ web (`20261125`, `42`, `701`): mỗi scene có 10 mesh `customShader` đang visible, cùng cơ cấu 7 `moonGateHalo` + 3 `towerRelicHalo`. `ExactScene.SupportedEffect` ánh xạ hai loại này sang `LandmarkLight`; các hiệu ứng `fallsWater`/`fallsPool` đi bằng renderer thác riêng.
- Kiểm kê tĩnh này xác nhận không còn mesh custom-shader visible nào thuộc ba snapshot bị bỏ qua vì thiếu loại effect. Nó không xác nhận shader render giống web, không bao gồm state/effect tạo động sau snapshot, và không đóng G02; cần so hình ở Unity trong lượt nghiệm thu.

## Đối chiếu collider NPC chuyển động — 12/12/2026

Đã kiểm tra `TowerDefenseWeb/src/openworld/adventure-controller.ts`: `getColliders()` chỉ trả các node cây/quặng/đá, cấu trúc, địa danh và collider của `RealmWorld`; NPC chuyển động của làng được xử lý riêng để tương tác/hiển thị và không được thêm vào collider người chơi. `NativeResidentView` cập nhật `MovedNpcPositions` cho render/nhãn mà không đưa các vị trí đó vào `PixelGameMovement`. Đây là hành vi đúng theo web; không thêm va chạm giữa người chơi và cư dân nếu không đổi luật nguồn. Không tính mục này là phần gameplay mới hoặc bằng chứng đóng G04/G05.

## G05/G08 follow-up — Mời Mộc Linh định cư — 2026-12-12

Đối chiếu `chapter-interface.ts`, `chapter-gameplay.ts`, `realm-state.ts`: sau `main:04_spirits`, người chơi đứng ngoài trời trong bán kính 7 của Hốc Mộc Linh có thể mời `npc:moc_linh_keeper` với phí 50 đồng; settlement tự kiểm cấp lãnh địa, số giường, giới hạn 40 người và chống mời trùng, rồi gán vai trò `ley_keeper`. Nút mời và lợi ích Người Chăm Mạch đã được nối theo source. `NativeResidentView` tạo actor ở nhà được phân công, chạy lịch/đường như resident và đăng ký endpoint/nhãn tương tác. Đợt này bổ sung pose `act` bên cạnh `walk` theo `realm-world.ts`: export hiện có 84 placement, 248 pose, trong đó 24 pose Mộc Linh (3 hướng × 2 trạng thái × 4 frame) và 3 atlas texture trong `ExactScene/generated`. Runtime chọn pose hoạt động khi đứng làm việc, pose đi khi di chuyển/nghỉ, cường độ glow theo thời gian dùng mức ngày .25 và đêm 1 như source. Đây mới là hoàn thiện dữ liệu và đường gọi; chưa xác nhận Unity compile, ảnh runtime, lịch thực địa, route, bóng và save/restore. G05/G08/G12 vẫn mở.

## Camera impact feedback — 12/12/2026

Đã chuyển công thức `ImpactFeedback` từ `camera.ts`/`impact-feedback.ts` vào `SourceCameraFollow`: thời lượng 0,16 giây, cường độ giới hạn 0,12, suy giảm bình phương và dao động sin/cos theo source. `PixelWorld.Follow` áp offset trong không gian camera sau khi cập nhật góc nhìn; hướng dựng nhà tính từ vị trí camera không rung để tránh đổi mặt khi có va chạm. `NativeActionImpact.Impact` gọi rung 0,10 cho boulder/ruin pillar và 0,065 cho các đòn thu hoạch/đập khác. Các callback sát thương người chơi hiện có (fauna, ong, slime rêu, lươn, Vệ Thần Rễ, Sói Bạch Mao, Rot) gọi mức hurt .11; uống nước thô chỉ rung/đánh động tác hurt khi HP thực sự giảm; đòn đánh trúng fauna/slime/boss, gồm melee động vật ngoài rừng và hang, bolt hang, melee boss và projectile, gọi rung nhẹ .075 theo nhánh hit/kill của source. Thu hoạch chapter và mỏ pha lê trong hang cũng gọi mức .065 khi hit, song song với NativeActionImpact. Combo shake riêng và đối chiếu GUI/runtime vẫn chưa xong; chưa compile hoặc chạy test theo yêu cầu dồn xác nhận về cuối.

## Hươu Bạc — nhịp ăn cỏ đã nối, cần nghiệm thu hình — 2026-12-12

Đối chiếu `SilverStagPopulation.Update` với `wildlife.ts`: đủ máu + an toàn/xa người chơi thì dùng chu kỳ nghỉ 14 giây, trong đó state nghỉ kéo dài 6 giây; ban đêm cũng nghỉ gần home. `SilverStagVisual.Frame` đổi sang atlas gặm theo state `rest` và cột `[0,1,2,1,2,3]`, cùng hướng/pha như `silverStagGrazingFrame` của web. Đây là bằng chứng tĩnh cho yêu cầu nai ăn cỏ, chưa xác nhận ảnh/nhịp trong Game View; G03/G12 còn mở.
