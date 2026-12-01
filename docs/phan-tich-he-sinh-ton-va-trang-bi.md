# Phân tích kỹ thuật sinh tồn, trang bị và thế giới — 25/11/2026

Phạm vi: chế độ chơi đơn Rừng Khởi Nguyên trên web The World. Đây là phần nghiên cứu
và nền triển khai cho chế độ mới, không sửa luật nghề/13 ô skill/kinh tế của MMORPG.
Thông số trong `src/openworld/survival.ts` là cấu hình thử của bản chơi này.

## 1. Đối chiếu các video đã cung cấp

Đã đọc lại các phụ đề và khung hình lưu ở `D:/New world/video-review`; bản phân tích
đủ năm video ở `nghien-cuu-5-video-isocore.md`. YouTube không trả được trang video
trong lần tra cứu web này, nên dùng bản video/phụ đề đã lưu, không khẳng định vừa
xem phát trực tiếp hoặc có source Unity gốc của tác giả.

| Video / mốc | Kỹ thuật quan sát được | Cách áp dụng |
|---|---|---|
| [Two and a half dimensions](https://www.youtube.com/watch?v=dEMbNXdD5oI), tài liệu/khung hình đã lưu | Sprite trong không gian 3D, góc camera 2.5D | Giữ chân và tọa độ tương tác trong 3D; layer trang bị dùng cùng card/pivot, không suy hit từ hình vẽ |
| [3D lighting for 2D](https://www.youtube.com/watch?v=UavoVWHrebM), phụ đề tiếng Anh đã lưu | Normal map cho sprite và tách ánh sáng bề mặt | Áo/vũ khí mới cũng có normal tuyến tính; không đưa albedo vào normal và không đổi filter sang làm mờ |
| [Creating the world](https://www.youtube.com/watch?v=wiMqixx-8EU), phụ đề tiếng Anh đã lưu | Sinh thế giới/tài nguyên bằng vùng và chunk | Giữ nền streaming hiện có; các hệ inventory/craft lưu phần thay đổi thay vì serialize toàn địa hình |
| [Combat](https://www.youtube.com/watch?v=DuxJWwLbtls&t=132s), 2:12–2:45 | Phản hồi hit, combo/knockback, camera shake, hit-stop | Một action chỉ commit một lần; chỉ mòn đồ ở lần trúng thật; presentation không quyết định HP |
| [Open world](https://www.youtube.com/watch?v=7TfQkBfuDuw&t=91s), 1:31–2:49 | Noise vùng tự nhiên và biến thể thưa/dày | Giữ seed + thay đổi tài nguyên; cơ chế chế tạo có nguồn và chỗ tiêu nguyên liệu |
| [Terrain](https://www.youtube.com/watch?v=ez68sFkO6Qo&t=468s), 7:48–10:52 | Sorting và che khuất sprite trên địa hình | Tọa độ logic 3D khác tọa độ vẽ; vũ khí/áo cũng cần thứ tự trước/sau thân; tương tác/xây theo cao độ thật |
| [Ecosystem](https://www.youtube.com/watch?v=WgYpjPIWCnY&t=438s), 7:18–8:44 | Food chuyển từ hồi HP sang phục hồi energy; hành động tiêu năng lượng | Tách HP, no, nước và thể lực. Đói/khát là bổ sung theo yêu cầu của chủ dự án, không phải cơ chế được giải thích đầy đủ trong đoạn này |
| Cùng video, 9:04–9:50 | Nhiệt độ theo biome, nước/mưa và tác dụng thuốc | Nhiệt độ là bước tiếp theo, không tự gộp vào thanh khát hoặc áp phạt chết ngay |
| Cùng video, 10:09–11:34 | Nội thất space riêng, lưu ID và thao tác vật phẩm | Nhà, trạm chế tạo, bếp có ID và trạng thái; nội thất cần namespace riêng trước khi mở rộng |
| [1000 days](https://www.youtube.com/watch?v=29I27vQM15o&t=730s), 12:10–14:14 | Bản đồ/khám phá và liên kết hệ thống | Tương lai nối tài nguyên, nơi trú ẩn, quái và mục tiêu khám phá; không chỉ thêm item rời |

Video không cho quy tắc vẽ áo/vũ khí theo từng pixel hoặc định dạng socket. Phần đó
được thích nghi từ tài liệu engine chính thức, không gán cho kỹ thuật riêng của tác giả.

## 2. Mặc đồ và cầm vũ khí đúng với sprite 2.5D

Các nguồn kỹ thuật đã đối chiếu:

- [Godot cutout animation](https://docs.godotengine.org/en/stable/tutorials/animation/cutout_animation.html): ghép phần hình, marker/pivot và độ sâu thay đổi khi tay đi trước/sau thân.
- [Unity đổi bộ phận nhân vật](https://docs.unity.cn/Packages/com.unity.2d.animation%404.0/manual/CharacterParts.html): nhóm từng bộ phận và thay biến thể, không vẽ lại toàn bộ nhân vật cho mỗi món đồ.
- [Three.js Object3D](https://threejs.org/docs/pages/Object3D.html): quan hệ cha/con và biến đổi local, phân biệt `add` với `attach` giữ world transform.
- [Three.js lighting](https://threejs.org/manual/pages/lights.html): directional light và target dùng cho hướng nắng, hemisphere light hỗ trợ môi trường.

Với game hiện dùng cel animation, chọn cách **body sheet tay không + lớp trang bị
cùng pixel grid + socket theo view/action/frame**. Không đổi sang skeleton rig lớn
chỉ để thay một chiếc rìu. Nếu sau này làm rất nhiều động tác, có thể nghiên cứu
cutout rig hoặc render từ rig 3D sang atlas, nhưng vẫn cần QA đường viền/pixel.

Luồng hình: body (tóc/da/áo cơ bản) → torso armor → tay trước → vũ khí tại grip.
Khung quay lưng có thể cần weapon phía sau body. Những động tác đưa tay qua thân
cần lớp tay trước riêng để che vũ khí/áo chính xác; một quad nguyên thân không thể
tạo mọi che khuất ở cấp pixel. Tạo nhiều vũ khí không nên nhân toàn bộ số body sheet.

Hợp đồng asset hiện tại: 64×64 mỗi frame, chân [32,54], 4 frame/action, ba view
front/side/back; left phản chiếu side. Mỗi frame có body albedo/normal, hand grip,
góc weapon và thứ tự trước/sau. Vũ khí có pivot grip riêng, cùng filter nearest,
alpha-test và color-space phù hợp. Normal map phản chiếu cần được kiểm lại ánh sáng.

Quy tắc hiển thị theo yêu cầu: đứng/đi/chạy = tay không; action + món đã trang bị còn
bền + chọn ô vũ khí = hiện weapon; dùng tay không/ăn/uống/bị hit = không hiện weapon.
Tháo đồ không xóa đồ; độ bền 0 không xóa instance, có thể sửa. Chỉ số từ đồ đang mặc,
không cộng từ mọi món trong túi. Áo giáp không biến mất khi ngừng tấn công.

## 3. Dữ liệu vật phẩm, chỉ số và ô dùng nhanh

Đã đọc hồ sơ local `04_VAT_PHAM_VA_CHE_TAC.md`, `64_HOTBAR_13_O_KY_NANG_VAT_PHAM.md`
và `181_MAP_10_THOI_GIAN_THOI_TIET_HE_SINH_THAI.md`. Giữ các nguyên tắc phân loại,
instance, tooltip, giao dịch hợp lệ và thời gian độc lập render; không áp slot hay
công thức MMO vào chế độ sinh tồn khi chưa có yêu cầu liên thông.

- Item definition: ID, tên, nhóm/slot, icon, chỉ số cơ bản, bền tối đa, công thức,
  trạm yêu cầu. Item instance: UID, definition ID, bền hiện tại. Mẫu không bị sửa
  khi một món hao bền. Nguyên liệu cộng dồn riêng với món trang bị.
- Equipment: tham chiếu UID ở weapon/body. Thao tác equip/unequip phải kiểm sở hữu,
  đúng slot và bền. Món hỏng không cộng công/giáp.
- Quick slots là tham chiếu/thao tác, không phải bản sao item. Bản đầu có 1 vũ khí,
  2 ăn, 3 nước, 4 đặt công trình, 5 tay không. Mở túi bằng I, đóng I/Esc.
- Chỉ số hiện có: HP tối đa 100, công theo weapon hoặc tay không 4; giáp phẳng từ
  body item; damage nhận `max(1, raw - defense)`. Chưa có crit, roll, rarity hay nâng cấp
  ngẫu nhiên. Tốc độ giảm khi no/nước thấp; không giảm HP tối đa để giả lập đói.
- Giao dịch chế tạo: kiểm đủ toàn bộ nguyên liệu/trạm → trừ một lần → tạo UID →
  trang bị/nhập túi → save snapshot. Chưa làm slot sức chứa hoặc kho rương.

## 4. Nhu cầu sinh tồn và hồi phục

No/nước/thể lực tách HP. Giảm theo simulation delta; chạy nhanh làm tiêu hao nhiều
hơn. Thiếu no/nước làm đi chậm, cạn mới gây mất máu từ từ. Khi mở menu/túi hoặc
đóng game thì không âm thầm trừ thêm nhu cầu. Đây là lựa chọn bản single-player.

Nấm thường +25 no/+35 HP; nấm chín +55 no/+45 HP. Nấu 2 nấm thành 1 phần chín
khi gần lửa trại. Bình giữ 3 phần, mỗi phần hồi 40 nước; F lấy nước sạch tại
đèn hiệu/nhà. Lấy nước hiện là tương tác điểm trại, chưa phải nước sông/lọc nước.
Nghỉ tại nhà hồi HP nhưng không tự sinh thức ăn. Hồi sinh giữ đồ, no/nước tối thiểu
50 và thể lực 100 để không rơi vào vòng chết ngay; không chép hình phạt mất túi đồ.

## 5. Chế tạo và xây dựng

Rìu thô/tốt chế cơ bản; kiếm và giáp vỏ cây cần bàn chế tạo. Công thức, công/giáp
và bền nằm trong `GEAR`. Lửa trại và bàn chế tạo xây bằng nguyên liệu, lưu ID/vị trí
cùng nhà. Chỉ đặt khi mặt bằng trống, phù hợp cao độ, không nước, không đè quái/cây
hay công trình cũ; preview hợp lệ màu xanh, sai màu đỏ; hủy không mất vật liệu.

Bản này là prefab nguyên khối. Xây nền/tường/mái từng mảnh, xoay/gắn socket công
trình, chống mái lơ lửng, tháo/hoàn vật liệu, nội thất, rương và độ bền công trình
chưa được coi là đã hoàn tất. Khi làm modular cần occupancy/support graph, ID mỗi
mảnh và transaction lúc commit. Công trình mới không được thay ID tài nguyên đã lưu.

## 6. Giờ, nắng, ngày đêm, trời và thời tiết

Một ngày game thử dài 20 phút thực, bắt đầu 08:00. Giờ/ngày suy từ elapsed của
simulation, không đếm bằng số frame và không dùng `Date.now` thay quy tắc giờ game.
Mặt trời chạy theo trục thế giới: quay camera không kéo nắng quay theo. Cao độ nắng
quyết định chuyển ngày/đêm, màu rạng đông/hoàng hôn, ánh sáng trời và độ tối nền.

Trời quang/nhiều mây/mưa có thời gian giữ ngẫu nhiên, RNG state và remaining được
lưu. Ánh sáng và mưa chuyển dần, không bốc lại mỗi frame hoặc mỗi lần reload. Mưa
không phải tên khác của ban đêm. Sky dome hiện có đổi tint theo chu kỳ và mây.
Chưa có mây thể tích, trăng sao riêng, mùa, tuyết hoặc cơ chế nhiệt độ/sét.

## 7. Lưu tiến trình và kiểm tra

Giữ key hành trình để người chơi không mất nhà/đồ, nâng envelope lên version 2.
Đọc bản v1 sẽ tạo nhu cầu mặc định và đổi cờ rìu tốt thành instance đã sở hữu.
Snapshot v2 lưu nhu cầu, UID/bền, slot, ô đang chọn, giờ, RNG/thời tiết, thức ăn chín,
nước và các trạm. Save vẫn riêng với trang thiết kế và MMO. Không tính tiến triển
offline cho thời tiết hay đói/khát trong bản đầu.

Các case cần giữ: tháo món → chỉ số mất ngay; bền 0 → hỏng nhưng không mất instance;
craft thất bại → nguyên liệu giữ nguyên; craft trùng → không trừ lần hai; no/nước
không vượt 100; ăn/uống không âm số lượng; mở túi pause; load v1 giữ công trình;
load v2 không bốc lại trời/giờ; quay camera không đổi hướng nắng; weapon không hiện
trên idle/run và không hiện với tay không; giáp theo view, không trượt khỏi thân.

Các mục đã triển khai ở đợt này cần được đối chiếu với kết quả build/test và QA
trong repo trước khi gọi là hoàn tất. Các giới hạn mỹ thuật: lớp tay trước và sheet
chạy tay không riêng vẫn cần phát triển; tạm dùng cadence đi nhanh cho chạy mới.

### Kết quả xác minh đợt này

- TypeScript và build thành công; 32 kiểm thử openworld đạt, gồm kiểm tra body/layer
  mới, equip/tháo/hỏng/sửa, công thức/trạm/giáp, chu kỳ trời cùng RNG theo nhiều
  bước thời gian, nhu cầu/ăn/nước/nấu và chuyển save v1 → v2.
- Browser trên `localhost:3011`: load hành trình cũ vẫn có nhà, 21 gỗ, 2 lõi và
  8 nấm; rìu tốt được chuyển sang instance bền 160. Mở túi có các nhóm trang bị,
  công thức, công trình, ăn uống; nội dung cuộn được trên khung hẹp.
- Tháo rìu đổi Công 20 → 4, mặc lại về 20. Uống nước trong túi thành công. HUD có
  ba thanh nhu cầu, năm ô và đồng hồ tiến triển khi chơi; console không báo lỗi.
- Body tay không được kiểm bằng hình nguồn và atlas chuẩn hóa. Khi đứng yên không
  có weapon được gắn. Các pha cầm theo socket và mặc giáp cần thêm art QA ở nhiều
  camera/động tác; không khẳng định mọi trường hợp tay trước/sau đã hoàn chỉnh.
