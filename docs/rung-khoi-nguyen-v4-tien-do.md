
> Đợt tổng hợp mới 02/12: build/check đạt, 358/358 kiểm tra rừng và bách khoa đạt. Đã bổ sung toàn bộ nguồn art còn được ghi thiếu trong bảng 156 mã (155 mã có nguồn, B10 hoãn theo spec). Chưa coi liên kết nguồn là nghiệm thu mỹ thuật; xem `spec-v40-completion-matrix.md` và `spec-art-156-audit.md`.
# Rừng Khởi Nguyên — lịch sử triển khai

> Cập nhật tổng hợp 02/12/2026: xem [ma trận hiện tại](spec-v40-completion-matrix.md) và [spec nghiệm thu cuối](spec-nghiem-thu-rung-khoi-nguyen.md). Các đoạn v39–v51 bên dưới là lịch sử; các nhận xét “chưa có” chỉ đúng tại thời điểm từng đợt.

Ngày: 29/11/2026. Nguồn: `Lore-va-Roadmap-The-World-v4.docx` và `Spec-Rung-Khoi-Nguyen-v4.docx` do người dùng cung cấp. Lore quyết định bối cảnh; spec quyết định tọa độ và số liệu. Nội dung trích để đối chiếu nằm trong `docs/reference-v4/`.

Đây là nền M0 và phần mở đầu Q1–Q3 của M1. **Chưa hoàn tất M1, M0 chưa nghiệm thu mỹ thuật và chưa hoàn tất toàn bộ Chương 1.**

## Đã đưa vào game

| Hạng mục | Kết quả |
| --- | --- |
| Dữ liệu địa danh | Một nguồn `handcrafted-sites.ts`, 21 mã chính, 26 điểm đặt gồm L12b, L13b và bốn cổng L16. ID lưu ổn định dạng `lm:l04`. |
| Nền địa hình | Thung lũng y=0/r26, vòng đá r16, Núi Vọng Phong nâng 8 bước với vùng chuyển tiếp, cửa Hang Tinh Thạch cùng mặt núi. Hồ có lòng nước sâu và đảo giữa. Cầu/thác không bị lấp dòng chảy. |
| An toàn bản lưu | Nền nhà, nhà sở hữu, trạm, luống, trụ kích hoạt và cửa hang đã lưu ưu tiên hơn nền địa danh. Giữ `worldGeneration` cũ, không tự reset hành trang, công trình hay thời gian. |
| Sinh cảnh | Làm thưa cây dần ở rìa khoảng trống; chặn cây/đá tự sinh trong khoảng trống. Biome, nhiệt độ và độ ẩm thống nhất với sinh cảnh tại núi, đầm lầy và cổng bắc. |
| Tránh chồng địa điểm | Trại/tàn tích, giếng/trụ, hang và thị trấn procedural mới tránh địa danh. Giữ thị trấn gốc, thị trấn có nền lưu, cửa hang đã đăng ký và trụ đã kích hoạt. |
| Đường | 12 cạnh đường theo spec, dùng A* kiểm tra mặt đất và bậc. Đường Hồ Gương Trăng kết thúc ở bờ đông, không lát qua hồ lên đảo. |
| Hang | Hang Rễ Cổ dùng cửa cũ (16,-8); thêm cửa tại (420,-380) cho Hang Tinh Thạch, dùng hệ sinh hang và lưu không gian hiện có. Nội dung câu đố hang mới chưa triển khai. |
| Khám phá | Tên địa danh hiện khi bước vào, lưu riêng từng địa điểm. Bản đồ M chỉ đánh dấu địa danh đã tới; nhật ký cho phép ghim vào vùng đã biết. |
| Q1 | G cạnh Đèn Hiệu → đọc bia và chạm Tàn Lửa. Sau hướng dẫn mở Cảm Mạch bậc 0, ấn Hỏa, Nguyên khí 50. Ban đêm có vệt Linh Mạch tới Hốc Mộc Linh, Vòng Đá, Cây Mẹ. |
| Q2 | G cạnh Già Lau ở Bến Lau; thoại ngắn; nhận +5 uy tín một lần. Không tiết lộ bí mật các chương sau. |
| Q3 | Ghi nhận nhà tự xây hoặc nhà sở hữu ở bất kỳ nơi nào, kể cả nhà từ bản lưu cũ; +20 đồng một lần. Sự kiện Mộc Linh gõ cửa ban đêm và mở công thức hàng rào còn chờ M1 tiếp theo. |
| Thứ tự | Tương tác sớm được nhớ. Chỉ chốt chuỗi Q1→Q2→Q3 sau hướng dẫn; không phát thưởng lặp khi tải lại. |
| Cư dân | Giữ ID và bố trí cũ: merchant→Bà Mơ, smith→Đồng, elder→Già Lau; thêm Lão Chài. Khải chờ nhiệm vụ giải cứu. Atlas riêng và giao dịch chuyên biệt còn chờ. |
| Nhật ký | K mở ba trang Hành trình / Địa danh / Ấn Văn; E hoặc Space qua thoại, Esc đóng. Modal dừng thời gian và chặn thao tác di chuyển/camera. |
| HUD hẹp | Nguyên khí màu lam; đưa các nút xây/vườn/lãnh địa/tương tác lên trên khối trạng thái để không che máu và Nguyên khí ở chiều rộng 528. |
| Tàn Lửa | Vật phẩm truyện được biểu diễn bằng trạng thái duy nhất trong nhật ký, giữ qua gục ngã/lưu tải; chưa có ngăn vật phẩm truyện trong túi I. |
| Nguyên khí/trăng | Nền mana 50, hồi 0,5/s và x2 gần Đèn Hiệu; nhật ký có chu kỳ trăng 8 ngày theo `floor(day/2)%4`. Chưa có phép để tiêu mana; chưa có tác động đầy đủ của Linh Mạch, Sương Mục và Cân Bằng Mạch. |
| Kiểm tra bản đồ | `/mapdev.html` có vòng/mã và bảng 26 tọa độ, cao độ, biome; không ghi bản lưu. |

## Hình ảnh mới

Ba ảnh tạo bằng **imagegen built-in**, nền alpha thật, dùng ảnh tham chiếu pixel do người dùng gửi. Nguồn gốc giữ nguyên ở `docs/art-v39/sources/`; bản game 256×256 dùng nearest-neighbor, không vẽ lại hoặc thay màu bằng script.

- `public/openworld-art/v39/beacon-altar.png`: bệ đá, chậu đồng patina, bốn trụ khắc ấn.
- `public/openworld-art/v39/beacon-flame.png`: lửa lam trắng, tách khỏi bệ, nhấp nhô nhẹ bằng renderer.
- `public/openworld-art/v39/rune-stele.png`: bia đá rêu, ấn Hỏa và chữ khắc.

Prompt đầy đủ: [art-v39/prompts.json](art-v39/prompts.json). Ảnh mẫu: [art-v39/reference-style.png](art-v39/reference-style.png). Tọa độ chân alpha và nguồn ảnh: [manifest.json](../public/openworld-art/v39/manifest.json). Tạo lại bản game từ ảnh nguồn: `node scripts/build-chapter-one-art.mjs`.

Đèn Hiệu dùng ba sprite này; dither tại vùng che nhân vật. Các địa danh còn lại chủ yếu là mô hình bố trí M0. **Chưa phải bộ 156 asset cuối của spec**: còn thiếu normal/glow tách lớp, atlas lửa 8 frame, icon túi, sprite địa danh, nhân vật riêng và boss. Không dùng tên thư mục v37 để ghi đè các asset v37 đã có.

## Sửa lỗi worker phát hiện khi kiểm tra

Vite trước đây sinh URL worker dạng `/assets/...`, trong khi server phục vụ chúng ở `/openworld/assets/...`. Trang mapdev báo lỗi tải kiểm tra đường; các worker có fallback có thể quay về xử lý trên luồng chính. Đã đặt `base: '/openworld/'` và thêm kiểm tra cả ba URL terrain/map/navigation trỏ tới bundle thật. Trình duyệt đã nhận kết quả BFS và hiển thị bản đồ M sau thay đổi.

## Kiểm chứng

- `npm run openworld:build`: đạt.
- `npm run openworld:check`: đạt; catalog cũ vẫn 353 mục. Chưa đưa 9 nguyên liệu truyện mới vào catalog ở đợt này.
- `node --test tests/*.test.mjs`: **247 bài đạt**, gồm 17 bài cho đợt v4. Đây là bộ kiểm tra trong `tests/`, không tuyên bố toàn bộ `npm test` của các chế độ khác đã sạch.
- `node scripts/check-chapter-one.mjs`: 26 tọa độ; 12 cạnh đường có tuyến; BFS r750 tới **25/26** điểm. Điểm còn lại là đảo giữa Hồ Gương Trăng, được thiết kế tiếp cận bằng bơi. Bản đồ toàn vùng trong trình duyệt r1500 tới **426/427** điểm gồm procedural và địa danh.
- Báo cáo máy: `docs/validation-v39/{build.txt,check.txt,tests.txt,chapter-one.json,browser.json}`.
- Đã thử trên phiên `preview=1`: đọc bia bằng E/Space, chạm Tàn Lửa trước khi xong hướng dẫn, mở đúng Q2 và thanh Nguyên khí sau hướng dẫn; gặp và kết thúc thoại Già Lau; K/Esc; bản đồ M; hình Đèn Hiệu và dither. Không ghi phiên QA vào hành trình thật. Đã xem giao diện hẹp và desktop 1280×720.
- Kiểm tra lưu tải bằng mẫu legacy có nhà, đồ, trang bị, giờ và khám phá. Các giá trị này giữ nguyên; hoàn tất/nhận thưởng truyện không bị lặp.
- Kiểm tra đường chỉ xét địa hình, không thay cho một lượt đi bộ với mọi collider, quái và nội thất. Chưa nghiệm thu chơi 30–60 phút bởi người ngoài; chưa đo điều kiện hồi quy hiệu năng ≤10% của M5.

## Tiếp theo, theo đúng thứ tự spec

1. Hoàn thiện M0: mỹ thuật và collider địa danh, mô hình Cầu Đá Cổ/Thác Tơ Bạc, decor theo khu, kiểm tra đi bộ thực tế, nhãn bản đồ đỡ chồng, render toàn bộ các điểm. Bản lưu địa hình v1 giữ cấu trúc cũ; đường mới hiện trên v2. Chưa ép người chơi cũ chuyển địa hình.
2. Hoàn tất M1: Q3 gõ cửa ban đêm; Q4 ba đợt tiếng chuông có cue hình; Q5 bảy menhir; nhật ký dấu vết; blueprint Bàn Khắc Ấn; nguyên liệu Lam Tinh và đá ấn; khoảng 30 asset đầu và atlas NPC riêng. Chốt cách cấp đá ấn mẫu ở Q4 vì công thức Ánh Lam/Gọi Mầm cần những rune học sau; không tự dạy Nhãn/Thủy sớm để vượt điều kiện.
3. M2: ba mảnh bản đồ theo nhánh tự do, năm rune còn lại, Trụ Ấn, cư dân và Cân Bằng Mạch; phép, nguồn nước và tăng trưởng đúng số liệu.
4. M3–M4: Sương Mục, Đền Chìm, thanh tẩy, hai boss, ký ức, Già Lau, Gậy Rễ, hạt giống ba ngày, Đèn Hiệu thứ hai và cổng đông.
5. M5: nhiệm vụ phụ, mỹ thuật đầy đủ, âm thanh, cân bằng, thử chơi và hiệu năng. Không tiết lộ danh tính Vô Diện trong giao diện Chương 1.


## Cập nhật v40 — 30/11/2026

Đợt v40 đã nối phần chơi được của Chương 1 vào cùng hệ thống sinh tồn, lưu tải và bản đồ:

- Bản đồ v2 giữ địa hình tự nhiên, nước sâu và bơi; thêm cầu cổ có mặt đi thật sau side:bridge, nhánh suối/đập hải ly với hai lựa chọn và cửa hang tương ứng.
- Hang Tinh Thạch có phòng 5×5, bốn gương, tia sáng, cửa rune và các cụm Lam Tinh lớn hồi bảy ngày. Hang Sói có hai sói canh Khải; cứu Khải nhận cung tốt và cư dân vệ binh khi làng có giường.
- Boss có telegraph và hành vi chính: sóng bùn Vua Slime, khiên lá Thủ Hộ Rễ, Lươn Chúa lặn/trồi theo bọt, Sói Bạch Mao; Bind/Bolt dùng đúng mục tiêu.
- Nhiệm vụ phụ đã nối: câu cá Lão Chài, Cổng Nguyệt ba đêm, bắt đom đóm bằng lọ, đập hải ly, rương nhật ký, sửa đồ tại Đồng, Áo lông Sói, Canh Sen, cung/cần câu tốt.
- 123 asset Chương 1 có nguồn native, alpha, world/icon, normal/glow; nhân vật NPC, quái bùn/rêu/Hồn Mục/cóc, cầu gãy, Cổng Nguyệt ngủ, rương và đom đóm có hình riêng. Bách khoa đã có 408 mục catalog, 11 nhiệm vụ chính, 14 nhiệm vụ phụ, công thức, quái/boss, địa danh và thư viện hình.
- Giấc Mơ Rễ có lớp màu sepia/lam riêng trên toàn màn hình, tự bật khi vào ký ức và tắt khi trở về. Ba VFX native mới cho Ánh Lam, Gọi Mầm và Khiên Lá đã được thêm vào thư viện asset v40 và nối vào renderer phép, có billboard theo camera, fade/scale theo thời gian và fallback hình học an toàn.
- Kiểm tra: `node --test tests/*.test.mjs` đạt **288/288**; TypeScript, build, catalog, đường và kết nối map đều đạt. Báo cáo nằm trong [validation-v40](validation-v40/).

Phần còn lại là polish M5 chứ chưa tuyên bố hoàn tất toàn bộ spec: âm thanh .ogg/nhạc riêng, bộ VFX G-series mở rộng, reward Hải Ly chi tiết, animation Đom Đóm đầy đủ, nhiều atlas terrain T/UI H, phase/animation boss nâng cao, tối ưu tải hình và một lượt playtest người mới 30–60 phút.


## Cập nhật v41 — 30/11/2026

- Hoàn tất nhóm VFX native còn thiếu trong spec: `fx_grow_burst.png` và `fx_leaf_shield.png` được tải theo sự kiện phép, hiển thị trên mặt đất theo camera, tự fade/scale và giải phóng tài nguyên khi hết vòng đời. Ánh Lam tiếp tục dùng atlas `fx_light_orb.png`.
- Không thay đổi logic gameplay: phép chỉ tạo hiệu ứng sau khi cast hợp lệ; renderer vẫn giữ telegraph line để hỗ trợ fallback nếu asset chưa tải.
- Build mới đã chạy sau thay đổi renderer. Chốt kiểm tra: **288/288** test pass, `openworld:check` pass, catalog 408 mục, 123 asset Chương 1.


## Cập nhật v42 — 30/11/2026

- Màn hình bắt đầu giữ nguyên bối cảnh Lore Rừng Khởi Nguyên và có ba ô lưu thế giới độc lập. Ô cũ `the-world-adventure-v1` được di chuyển một lần vào ô 1 để không mất hành trình hiện tại.
- `Chơi tiếp` chỉ hoạt động khi ô đang chọn có bản lưu. `Chơi mới` chỉ hoạt động ở ô trống và ghi snapshot khởi tạo ngay trước khi vào game; muốn tạo lại phải xóa ô đang có bản lưu.
- Chuyển ô lưu bằng cách chọn một trong ba thẻ; xóa ô có xác nhận và không ảnh hưởng hai ô còn lại. Lưu tự động, lưu thủ công, xung đột tab và nâng cấp địa hình đều dùng đúng ô đang chọn.
- Mode Test 999 chỉ hiện với query admin `debug=1&admin=1`; khi bật sẽ mở tài nguyên/bản vẽ trong bộ nhớ phiên, đánh dấu không lưu và mọi đường autosave/pagehide/quick-save đều bỏ qua.


## Cập nhật v43 — 30/11/2026

- Thác Tơ Bạc đã có lớp trình bày riêng trong `StoryWorld`: sprite đá nguồn nước native, ba dải nước rơi theo ô vuông và dao động pixel nhẹ. Dòng chảy vẫn do terrain/hydrology quản lý, không tạo cầu thang hay vật phẩm nước giả.
- Renderer boss thể hiện rõ pha 2/3 và trạng thái cuồng nộ bằng scale, màu cảnh báo và HUD; telegraph/animation đánh vẫn dùng atlas 24 frame native.
- Build Chương 1 đạt với catalog 408 mục và 123 asset. Nhóm kiểm tra địa danh, đường, hồ, sông, nước nông/sâu và asset Chương 1 đạt **35/35** bài tập trung; toàn bộ suite hiện đạt **288/288**.


## Cập nhật v44 — 30/11/2026

- Nội thất nhà cấp 2–3 đã dùng thêm asset riêng: kệ tường, trụ ấn, bàn rune và lọ đom đóm được đặt theo cấp nhà trong `InteriorWorld`; chúng là decor native, không dùng chung hình TNTN, không chiếm ô và không trừ vật liệu.
- Collider, lối cửa, kho đồ, trạm chế tạo và lưu tải nội thất giữ nguyên. Kiểm tra 32 bài về nhà/nội thất/chế tạo/câu cá/nước đạt.
- Chốt build sau đợt này: catalog 408 mục, 123 asset Chương 1, TypeScript và Vite đạt.


## Cập nhật v45 — 30/11/2026

- Ba trạm P2/P3 đã có trình bày riêng khi đặt trong nhà hoặc ngoài trời: Lò Thủy Tinh, Bàn Tạo Hình Thủy Tinh và Khung Thuộc Da. Mỗi trạm có hình khối, màu vật liệu, chi tiết thao tác và ánh sáng riêng; không rơi về mẫu lò/lửa chung.
- Các trạm vẫn dùng đúng điều kiện công thức, nhiên liệu, nước, độ bền, collider và lưu tải hiện có. Kiểm tra 27 bài nội thất, trạm, chế tạo, nước và lưu tải đạt.


## Cập nhật v46 — 30/11/2026

- Boss phase 2/3 và cuồng nộ có aura vòng native riêng: vòng đổi màu theo pha, nhấp nháy theo nhịp, xoay nhẹ và tự ẩn khi boss rời vùng/đã hạ. Aura dùng geometry/VFX riêng, không thay đổi hitbox hay sát thương.
- Kiểm tra 27 bài encounter/telegraph/boss/quest đạt; build và `openworld:check` đạt với catalog 408 mục và 123 asset.


## Cập nhật v47 — 30/11/2026

- Sửa lỗi các trạm P2/P3 dựng bằng hình khối riêng không nhận hiệu ứng đang chế tạo. Toàn bộ mesh con của Lò Thủy Tinh, Bàn Tạo Hình Thủy Tinh và Khung Thuộc Da giờ mang đúng `stationId`, nên thanh tiến độ, lửa/ánh sáng và trạng thái hàng đợi hoạt động như trạm có sprite.
- TypeScript, build và 26 bài kiểm tra nội thất/trạm/lưu tải đạt.


## Cập nhật v48 — 30/11/2026

- Sửa đồng bộ trạm ngoài trời: mesh con của các trạm P2/P3 giờ mang đúng `stationId`, nên hiệu ứng lửa/ánh sáng/thanh tiến độ và hàng đợi hoạt động giống trạm trong nhà.
- Build đạt; nhóm nhà, công trình, trạm, lưu tải và chế tạo đạt **31/31 bài kiểm tra**.


## Cập nhật v49 — 30/11/2026

- Sửa vòng đời aura boss: khi encounter bị xóa, geometry/material aura được dispose và gỡ khỏi scene, tránh tích lũy bộ nhớ qua nhiều lượt boss trong cùng thế giới.
- TypeScript, build và 27 bài kiểm tra encounter/quest/boss đạt.

### v50 — Boss phase animation và bản build hiện tại
- Boss phase 2–3 chuyển sang hàng atlas act với nhịp khung nhanh hơn, đồng bộ với aura và HUD phase đã có.
- Giữ nguyên atlas native hiện tại, chưa giả định có bộ sprite phase riêng ngoài các frame đã chuẩn bị.
- TypeScript, openworld:build, openworld:check và 27 kiểm tra encounter/quest/boss đều đạt.


### v51 — Cảnh báo đòn theo phase
- Vùng báo đòn của boss đổi màu theo phase 2, phase 3 và trạng thái cuồng nộ, giúp người chơi đọc nguy hiểm ngay trên nền ô vuông.
- Giữ màu riêng cho roar và surface, không thay đổi logic sát thương hay thời lượng telegraph.
- TypeScript, build, world check và 27 kiểm tra encounter/quest/boss đều đạt.



## Chốt đợt tổng hợp — 02/12/2026

Đã build bản cập nhật địa danh/hang/câu đố/boss, UI Ấn Văn và buff, manh mối F1–F10, âm thanh theo vùng, ong/tổ/mật/sáp, ếch và ba cửa hang riêng. Bộ Rừng Khởi Nguyên đạt 328/328; catalog 413 mục; không có công thức kẹt tiến trình. Xem ma trận hiện tại và spec nghiệm thu cuối ở đầu tài liệu. Các điều kiện chơi thử người mới, FPS so v36, thời lượng và duyệt mỹ thuật chưa được đánh dấu đạt.
