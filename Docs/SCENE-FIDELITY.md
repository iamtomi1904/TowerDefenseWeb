# Quy tắc kích thước 1:1 với bản web

Yêu cầu người dùng: từng kích thước, tỷ lệ và vị trí phải tái hiện 1:1 với web; không tự cân lại cho đẹp.

- Một đơn vị C# gameplay bằng một đơn vị web. Một ô địa hình bằng 2 đơn vị.
- Geometry, world matrix, UV/frame, instance color và ground contacts của nhà/địa danh lấy từ đúng `StoryWorld.build` và `RealmWorld.sync`, không suy ra theo kích thước PNG hoặc gán chung theo loại.
- Không còn dùng các giá trị altar=10, nhà công cộng=12 hoặc mọi nhà thường=9 của bản chuyển tạm để dựng các nhóm này. Ví dụ altar gốc có width=8.3 và flame=4.1, đặt theo đúng hierarchy gốc.
- Web/Three và Unity khác handedness: lưu/gameplay vẫn dùng tọa độ web; render chỉ đổi dấu Z và winding. Không đổi bố cục hoặc mirror ảnh để che sai tọa độ.
- Bản scene hiện giữ trạng thái khởi đầu ở giờ 12 cho ba seed; chưa phải native C# builder cho mọi biến thể trạng thái. NPC được dựng đúng vị trí/tỷ lệ snapshot nhưng gameplay/lịch chưa chuyển đầy đủ.
- Đối chiếu cả 66.453 mesh instances từ ba scene, kể cả geometry của effect chưa render. Sai số cho phép chỉ do float GPU: 0.0005 đơn vị thế giới, không phải dung sai chỉnh tỷ lệ.
- Cây/quặng procedural đã dùng bộ sinh native và 51 template lấy từ `buildPropTemplate`. Thứ tự tải chunk không đổi ID/vị trí. Pivot, tỷ lệ, UV và độ rộng/tint riêng theo ID giữ luật gốc; kiểm tra riêng tại `forest-parity-result.json`.
- Particle/line/shader tùy biến, wind/normal lighting, các animation và hệ thống chưa chuyển phải tiếp tục xử lý. Chưa gọi toàn bộ game là bản replica 1:1.

`Tools/export-scene-geometry.mjs` chỉ chạy lúc chuyển/cập nhật tài nguyên; runtime đọc binary/JSON bằng C#.


## Terrain mesh correction (2026-12-07)

Replaced the approximate corner-height mesh in PixelWorld with NativeTerrainMesh, ported from terrain.ts buildChunkTerrainMesh. Chunks now use the original global 14-cell grid (28 world units), level-based terrace tops, separate natural ramps, four box steps for constructed stairs, exact neighbor edge sampling and cliff clipping, original cross-plaza selection, ground family/tint masks and source top UV orientation. Fixed terrain chunk indexing previously offset by map minimum. Three-to-Unity Z reflection remains only a rendering transform.

The mesh reference exporter calls the actual web builder and compares vertex multisets, including instanced stair boxes, against native C#. This validates geometry positions and multiplicities, not full pixel rendering, normals, material lighting or water parity. Whole-map visual replication remains incomplete: water, shore flora/ground cover, custom shader effects and dynamic state still require migration.

### Camera correction
The prior import used an invented camera offset (+65,+53,+65), not WorldCameraController. Corrected to the web yaw PI/4, pitch PI/6 and distance 60: offset (-36.742346,30,-36.742346), target height +1.2, default adventure orthographic half-height 11. Re-exported all three scene snapshots and forest vertex probes with this source camera orientation. Camera tracking lead/smoothing and pixel postprocessing are still not complete.


## Texture wrapping gốc

Exporter giữ wrapS/wrapT riêng cho diffuse, emissive và normal. ExactScene dùng sampler tương ứng (Repeat/Clamp/MirroredRepeat) thay vì ép toàn bộ về Clamp. Material cache có khóa sampler; bản sao texture được dùng cho ảnh lặp để không đổi sampler của các asset khác cùng dùng ảnh. UV matrix vẫn lấy từ web, không sửa tỷ lệ mesh.

Kiểm tra: `Fixcel25D.Editor.SceneSamplerCheck.Run` đối chiếu metadata và sampler runtime trên cả ba seed, kiểm tra texture dùng chung không bị đổi; xuất `scene-sampler-result.json` và ảnh tháp canh. Kiểm tra này không chứng minh PBR, ánh sáng hay mọi hiệu ứng đã khớp web.


## Atlas nền gốc và độ sáng rune

GroundPixels nay nạp bản PNG xuất trực tiếp từ `createIsoGrassTopTexture(true)` và `createIsoCliffTexture(true)`, thay bộ vẽ C# tương đương gần đúng. Point filter và Repeat của cliff được giữ; mỗi world sở hữu bản sao để dọn texture không xóa cache chung. Exporter giữ thêm RGBA nguồn để đối chiếu từng kênh ở Unity. Shader rune nền dùng `_FixcelLakeNight` (silverLakeNightStrength gốc) thay `_FixcelNight` dùng cho độ tối chung. Clock, lighting/PBR toàn cảnh vẫn cần chuyển đầy đủ.


## Shader ánh sáng Tháp Canh / Cổng Nguyệt

Exporter phân loại ba shader gốc: quầng di tích tháp, quầng đèn vườn nguyệt và ba tia trăng. ExactScene dựng chúng bằng LandmarkLight thay vì bỏ toàn bộ ShaderMaterial. Vị trí/UV/geometry giữ gốc; blend cộng và không ghi depth giống web. Tia trăng có mặt trong runtime cả khi snapshot trưa ẩn; alpha dùng night strength để tự hiện ban đêm. Tháp dùng landmarkNight, vườn dùng silverLakeNightStrength. Chưa bao gồm point-light vật lý, cánh hoa/côn trùng động riêng của vườn, toàn MythicFX hay state truyện.


## Cánh hoa vườn Cổng Nguyệt

MoonPetalMotion chuyển công thức moonGatePetalPose, dùng 21 cây lê/liễu từ moonGateGardenPlan gốc. NativeMoonPetals gộp 220 cánh vào một mesh động, giữ hình năm đỉnh, màu #f3e9ff, spin và fade gốc. Update chỉ khi cách tâm vườn dưới 150 đơn vị, cùng culling/clock nguồn. ExactScene bỏ snapshot moon-gate-falling-blossoms để tránh đúp. Chưa chuyển toàn vườn: thực vật vẫn snapshot, côn trùng/sparkles và depletion còn tiếp tục.


## Côn trùng Cổng Nguyệt

LakeInsectFlight nhận tâm/bán kính vùng thay hằng số Hồ Bạc. Vườn dùng (-200,-420), bán kính 38×31 và 24 chuồn chuồn + 30 bướm theo SilverLakeInsects gốc; 4 mesh gộp cho hình và halo. NativeMoonPetals quản lý cùng clock/culling 150 đơn vị của vườn. Nhịp cánh/night được ghi vào material từng đàn để hai vùng không đè uniform toàn cục của nhau. ExactScene bỏ hai snapshot côn trùng L21, giữ lớp khác chờ chuyển riêng.


## Thực vật native Cổng Nguyệt

MoonGardenPlants dùng bản thiết kế tĩnh từ moonGateGardenPlan, lọc cao độ/mặt nước bằng NativeTerrainField. Giữ vị trí, kích thước, flip và foot .94; mặt đất +.03 như nguồn. NativeMoonPlants gộp theo 9 loại, dùng shader Basic với glow (.25+night*3) và lunarDepleted giống web. Snapshot moon-garden:* được bỏ khi dựng ExactScene. PlantReady là callback để nối hệ tài nguyên về sau, chưa coi gameplay thu hoạch đầy đủ.


## Sparkle Cổng Nguyệt

MoonGardenPlants.SparklePoints giữ cách gắn điểm vào từng cây/thực vật nguồn: loại size>5 có 4 điểm, còn lại 1; seed i×2.399963 được lượng tử float32 như web. NativeSilverSparkles dùng mesh gộp, SilverSparkle shader 4 pixel, cùng bob và nhịp shine lũy thừa 14. Clock material riêng không bị uniform toàn cục của Hồ Bạc đè lên. Cùng vùng hoạt động và thời gian nhìn thấy của vườn. Không thay thế point-light/lighting vật lý còn thiếu.


## Chuỗi HDR / bloom / ACES

PixelPresentation trên camera chính giữ render ở độ phân giải gốc (không upscale hạt). Shader cảnh xuất linear khi camera render vào HDR; ngoài camera này vẫn giữ đầu ra cũ cho công cụ kiểm tra độc lập. PixelPost lọc glow nửa độ phân giải, 9 mẫu offset 2.5 pixel, ngưỡng 1.1, strength .24 như web; cuối cùng ACESFilmic với exposure 1.12 và sRGB. Có bộ lọc memory/grain theo PixelPost nguồn, chưa nối state dream/story. UI OnGUI vẫn vẽ sau post. Đây chưa phải thay thế lighting/PBR/normal/shadow/weather còn thiếu.


## Đồng hồ và bảng trời

WorldClock dùng 1.200 giây/ngày (50 giây/giờ), thế giới mới bắt đầu 08:00 như SurvivalState; các bản lưu cũ giữ ngày/giờ đang lưu. SkyPalette lấy sáu key gốc, nội suy linear RGB và giữ bước getHexString 8-bit trước khi cập nhật gradient. NativeSky dựng đúng SphereGeometry 260/24/16 từ source, cull mặt ngoài, không ghi depth; áp tint đêm và cập nhật background fog color. `_FixcelNight` chuyển liên tục theo damp .6 thay bật/tắt ở 19h/5h. Sun/hemi uniforms giữ giá trị nguồn nhưng chưa có lighting/PBR vật thể thực thi đầy đủ; chưa chuyển stars/moon, weather clouds hay fog shader.


## Sao và mặt trăng pixel

NativeCelestial sinh 400 điểm sao bằng RNG 291107 theo createStarField; mesh quad giữ kích thước màn hình 1.5 pixel, opacity nightBlend×.8. Ảnh trăng 16×16 xuất trực tiếp từ createPixelMoon, giữ plane 9×9, vị trí (-cos(yaw)×170,90,-sin(yaw)×170), lookAt gốc và ngưỡng nightBlend>.5. Không tăng tầm nhìn camera chơi; sao/trăng bị culling theo cùng camera/geometry nguồn. Chưa chuyển ambient motes, thời tiết, cloud và lighting trên cảnh.


## Trạng thái thời tiết / vệt mưa tuyết

WorldWeather chuyển xorshift32, thời gian 150–330 giây và tập lựa chọn gốc; vùng nhiệt độ <.3 sinh tuyết thay mưa. Kind/timer/RNG lưu cùng thế giới, không dùng random toàn cục Unity. RainMotion giữ 420 đoạn, RNG 4831, Float32 positions, reset điểm rơi và drift tuyết theo focus.x; NativeRain gộp một mesh Lines và damp rain .4/cloud .25 như web. Màu/opacity lấy gốc, không ghi depth. CloudBlend nối tint bầu trời và hệ số sun uniform; chưa có cloud shader, fog đặc thù hay PBR lighting. Chưa nối điều kiện vào nhà/hang vì hệ interior chưa hoàn thiện.


## Bóng mây và sương độ sâu

WeatherAtmosphere chuyển bóng mây theo world XZ với công thức applyCloudShadows, chỉ áp top/side terrain gốc, không áp vật thể riêng hay stone-top material. Fog dùng smoothstep(fogNear,fogFar,viewDepth), xử lý depth trực giao/reversed-Z của Unity trước khi trộn màu linear. Khoảng thường theo streaming radius; weather fog dùng 50–85 như web. ExactScene xuất và giữ cờ material.fog riêng; shader FX, sao và trăng không bị phủ fog. Một số renderer phụ như bóng silhouette vẫn cần đối chiếu tích hợp riêng. Chưa có PBR/normal/physical point-light hoàn chỉnh.


## Dữ liệu normal / vật liệu cho lighting

Geometry binary dùng stride 11 (position/UV/color/normal), vẫn đọc stride 8 cũ khi metadata tương ứng. ExactScene biến đổi normal bằng inverse-transpose trước phép đổi Z và gắn vào mesh gộp. Export giữ roughness, metalness, normalScale, normal UV matrix, side/layer/cast/receive shadow; material cache phân biệt các thuộc tính này. Terrain giữ normal theo mặt/ramp/bậc; cây billboard giữ normal gốc theo camera. Chưa bật shader PBR mới: đây là dữ liệu bắt buộc để chuyển chiếu sáng đúng nguồn, không chứng minh ánh sáng đã khớp.


## Nhánh chiếu sáng Lambert

ExactScene phân biệt MeshLambertMaterial, dùng normal và albedo/vertex tint gốc với BRDF Lambert 1/PI. Giữ hemisphere sky/ground, màu/intensity mặt trời theo SkyPalette, hướng cos/sin theo giờ và cloud attenuation .45. Lớp 1 dùng spriteFill màu #e3f0ff/intensity lerp(1.35,.30,night) thay nguồn mặt trời của lớp 0; hemisphere có ở cả hai. Bề mặt emissive không có map dùng emission hằng gốc, không tăng sáng giả theo đêm. Nguồn Lambert trong ba scene hiện không có normalMap; PBR/normal-map, point lights, shadow map, các shader stylization và state variants chưa chuyển đủ. Không coi toàn lighting đã tương đương.


## Nhà đổi mặt theo camera

Phát hiện snapshot RealmWorld được dựng với camera ở gốc tọa độ, trong khi buildingGroundGeometry chọn quadrant theo vị trí camera tương đối từng nhà. Vì vậy nhiều nhà trung tâm bị dựng mép khi camera thực đứng phía khác. Export nay giữ groundProfile, parent inverse/local position, bốn contact/map/normal frame và mẫu geometry từ hàm web. NativeGroundedBuilding dựng lại đúng plane theo camera mỗi khi quadrant đổi; không co/ép ảnh, không đổi footprint. ExactScene bỏ batch tĩnh của các nhà này, World.Follow cập nhật sau vị trí camera. Nội thất/window shader, hoạt động và interaction của nhà vẫn chưa hoàn tất.


## Ô atlas NPC đời thường

Các cụm vệt đen quanh quảng trường là nguyên tấm atlas 8×4 của NPC bị vẽ lên từng plane: exporter chưa giữ InstancedBufferAttribute actorCell trong shader VillageLifeView. Export nay giữ actor descriptor/cell/local geometry. NativeVillageActors thay snapshot bằng 6 batch/30 người, cắt đúng một ô, chuyển villageLifePose và vòng hát/múa/nghỉ/xem/nhảy lò cò theo nguồn. Walking frame có công thức nhưng đường đi/navigation/guard combat chưa nối; hiện vị trí vẫn là vị trí đầu nguồn. Không coi toàn hệ NPC hoàn thành.
