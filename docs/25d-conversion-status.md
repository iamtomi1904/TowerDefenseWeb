# Rừng Khởi Nguyên — chuyển sang 2,5D

## Quy tắc hiện hành

- Hình vật thể và địa danh là pixel art nhìn nghiêng, camera cố định; vẫn cho phép zoom.
- Tọa độ, mặt đất, vách cao, nước và va chạm tiếp tục dùng thế giới 3D bên dưới.
- Unity đang tạm dừng; bản chơi chính là `public/adventure.html`.
- Giữ pixel nhỏ theo `art-style-standard.md`, không dùng khối low-poly thay cho hình đã thiết kế.

## Bằng chứng đã có

- Video và phụ đề: `D:/New world/video-review/29I27vQM15o.mp4`, `29I27vQM15o.en-orig.txt`; phần 00:18–00:22 mô tả hình 2D isometric trên thế giới 3D. Đã đối chiếu các khung hình trích, chưa xem lại toàn bộ video liên tục.
- `landmark-25d.ts` cung cấp sprite thay cho mô hình địa danh, giữ tọa độ chân và normal/glow map.
- `openworld-fixed-camera.test.mjs` kiểm tra kéo chuột, lệnh xoay, zoom và camera đi theo mặt đất cao.
- `openworld-terrain-picking.test.mjs` kiểm tra ray chọn mặt đất/vách/dốc/nước theo độ cao.
- `openworld-landmark25d-state.test.mjs` kiểm tra atlas trạng thái, tài nguyên cạn, và điểm gắn ký hiệu trên menhir; điểm gắn thiếu trước đó làm dừng dựng cảnh, đã sửa.
- Đã xem trực tiếp L01 ban ngày/23:30, L06 ban ngày, L09 hỏng/đã sửa, L15 ngủ và L17. L01/L06/L15/L17 đã tải đầy đủ, không có lỗi console trong lần xem gần nhất.
- Ban đêm đã tăng ánh sáng nền và ánh sáng hắt sprite. Glow map và hạt thần thoại sáng hơn; không tăng số hạt.

## Đợt chỉnh thiên nhiên theo phản hồi hình ảnh

- Đã vẽ và bake cùng họ nét vẽ cho 13 loại cây sống cơ bản: sồi, thông, bạch dương, tre, cọ, nhựa mủ, liễu, phong, táo, du, dẻ, tuyết tùng, cây dây leo. Giữ cây táo, quả đỏ trầm và bớt nổi bật. Nguồn và prompt nằm trong `art-map-upgrade/sources` và các tệp `tree-family-25d*`.
- Thay cụm hoa có nền lá đặc bằng sáu bông tách rõ cánh/nhụy, nhiều khoảng alpha để thấy cỏ. Sửa normal map hoa về dữ liệu tuyến tính. Hạt lấp lánh L05 giảm từ 360 xuống 140, kích thước .36 xuống .12; giới hạn instance hoa 12000 xuống 9000. Mẫu seed 42 tạo 2751 cụm thay vì mức giới hạn cũ 6000; chưa dùng số này để khẳng định tăng FPS.
- Cây Mẹ dùng dáng cổ thụ bất đối xứng mới, cành vươn ngang, cửa rễ ở giữa và chất gỗ cùng họ với rễ trồi. Cả ngủ/thức tỉnh dùng nguồn `mother-natural-shape-v6.png`, phân biệt cường độ glow. Chỉ mạch lam phát sáng; sửa mask của rễ để gỗ không sáng trắng vào đêm. Đã xem L15 ngày/23:30, không lỗi console.
- L16N mở rộng khí hậu taiga; đất chọn lớp tuyết sáng và hệ thực vật lạnh. Khí hậu Cây Mẹ được định nghĩa riêng; vùng authored mạnh nhất thắng để tuyết không phủ hết khu cổ thụ. Đã xem L16N và kiểm tra L15=temperate, L16N=taiga ở tâm vùng.
- L08 có thủy sinh Nguyệt Châu (
ature_moon_kelp`) mọc theo độ sâu thành các đám thưa; mẫu địa hình hiện hành có khoảng 215 điểm thay vì phủ kín hồ. Mask chồi ngọc riêng, thân lá giữ tối; đã xem ở 23:30 không lỗi console. Mặt nước có thêm gợn tròn pixel thưa bằng shader, trang xem cảnh dùng chung hiệu ứng nước với game.
- TypeScript/Vite đạt; 10 kiểm tra liên quan camera, atlas trạng thái và worker hoa đạt trong đợt này. Đây là bằng chứng kỹ thuật có phạm vi, không thay cho duyệt thẩm mỹ toàn bộ thế giới.

## Chưa đủ bằng chứng hoàn tất

- Cầu cổ: đã sửa chiều sâu sprite theo mặt cầu nằm ngang. Đã xem nhân vật tại giữa cầu/hai lối tiếp cận và chạy hai lượt tới bờ bằng `ExplorerCharacter.update` trong trang xem cảnh, dùng cùng hàm cao độ nền/cầu với game, không dịch chuyển cưỡng bức trong khi đi. Không bị kẹt hai đầu, không bị ảnh cầu che mất ở giữa, không có lỗi console. Lượt xem này dùng danh sách collider trống; chưa phải xác nhận toàn bộ va chạm vật thể trong một bản lưu game thật.
- Chưa xem đủ mọi địa danh ở cả trạng thái nhiệm vụ và ngày/đêm.
- Một số thực vật nhỏ, tài nguyên khoáng sản và biến thể đặc biệt vẫn còn ảnh cũ; việc đồng bộ 13 cây sống không có nghĩa mọi tài nguyên đã được vẽ lại.
- Các kết cấu còn là mesh phải được phân biệt giữa địa hình/va chạm hợp lệ và hình vật thể cần thay bằng pixel.
- Build và kiểm tra kỹ thuật thành công không chứng minh toàn bộ hình ảnh đã đạt yêu cầu.

Không đánh dấu toàn bộ chuyển đổi hoàn thành trước khi các mục trên được kiểm tra hoặc xử lý.

## Giếng Thì Thầm — bỏ hình khối trùng
- Bỏ cây du và bốn cột khối bổ sung vì ảnh giếng đã chứa cây và kiến trúc. Bỏ mặt nước Circle 3D chồng lên sprite.
- Ánh sao và gợn nước gắn trực tiếp vào mặt phẳng sprite ở miệng giếng, giữ hướng cùng hình giếng khi camera cập nhật.
- Đã xem L18 ngày/23:30, không lỗi console; TypeScript và Vite đạt. Chưa thay thế bằng chứng kiểm tra các địa danh còn lại.

## Mặt đá lơ lửng và rêu thác

- Các mặt đá có thể bước lên dùng chiều sâu mặt phẳng ngang, cập nhật uniform theo độ cao thực mỗi khung hình; giữ cùng giá trị khi shader biên dịch lại. Hình đá vẫn là sprite pixel, cơ chế nâng/hạ và độ cao chơi giữ nguyên.
- Bỏ các khối cầu rêu gắn trên đá cạnh thác; dùng ảnh rêu tại nền đá để đồng bộ nét vẽ 2,5D.
- TypeScript/Vite đạt; 5 kiểm tra atlas, trạng thái và chiều sâu mặt đá đạt. Chưa xác nhận trực tiếp nhân vật bước lên đủ mọi bậc đá trong bản lưu thật.

## Cổng biên — phong ấn trong ảnh

- Bỏ màn chữ nhật 3D chồng trên cổng. Shader chỉ chọn vùng tím bên trong ảnh để chuyển động và mang sắc riêng từng hướng; không nhuộm toàn bộ kiến trúc.
- Cổng Đông mở theo main:11_second_light sẽ bỏ vùng phong ấn khỏi ảnh, nhìn xuyên ra cảnh sau cổng. Trang xem cảnh bật mốc này khi chọn trạng thái đã sửa.
- Đã xem trực tiếp Cổng Đông mở: lòng cổng thông suốt, khung đá/rễ giữ nguyên, không lỗi console. TypeScript và Vite đạt. Chưa duyệt lại đủ ba cổng còn lại và Cổng Nguyệt.

## Đồng hồ xem cảnh và Cổng Nguyệt

- Sửa giờ xem cảnh bù đúng mốc 08:00 của Survival; trước đó giờ thanh trượt và giờ logic nhiệm vụ lệch 8 tiếng, làm Cổng Nguyệt dựng trạng thái ngủ giữa đêm trăng tròn.
- Khi bỏ chọn đã sửa, trang xem cảnh cũng gỡ main:11_second_light để Cổng Đông đóng lại đúng trạng thái.
- Đã xem Cổng Nguyệt lúc 23:30, ngày trăng tròn: ảnh cổng thức tỉnh, nền trời và chòm sao xuất hiện trong lòng cổng; không lỗi console. TypeScript/Vite đạt.

## Nhựa mục Đền Chìm

- Thay ba bán cầu bong bóng 3D bằng atlas hoạt ảnh pixel dùng chung với đầm lầy, chọn khung riêng qua UV mỗi bong bóng. Giữ vật liệu dùng chung để tránh tạo thêm texture cho từng hạt.
- Bong bóng và bọt biến mất theo trạng thái thanh tẩy. Đã xem trực tiếp trước/sau thanh tẩy, không lỗi console; TypeScript/Vite đạt.
- Còn thiếu: nước đen nằm sẵn trong ảnh Đền Chìm chưa đổi sang nước sạch; ảnh đền hiện vẫn có pixel lớn khi đặt ở quy mô địa danh. Cần xử lý hình/trạng thái này trước khi kết luận địa danh hoàn tất.

## Đền Chìm — ảnh chi tiết và nước sạch

- Hai nguồn imagegen mới: sunken-shrine-fine-25d.png và sunken-shrine-clean-25d.png trong docs/art-map-upgrade/sources. Prompt đầy đủ: docs/art-map-upgrade/sunken-shrine-fine-25d-prompts.json. Bake world 768×768, icon 320; normal cùng alpha, mask cyan riêng cho bản sạch.
- Game và bách khoa ưu tiên ảnh mới. Khi purify thay đổi, nhóm đền được dựng lại đúng ảnh; nước nhựa tím trong ảnh đổi thành nước lam trong, không chỉ ẩn bong bóng ngoài.
- Đã xem L13b trước/sau thanh tẩy: đổi ảnh đúng, chân/kiến trúc giữ ổn định, không lỗi console. TypeScript/Vite đạt.
- Trang xem cảnh nay bật đúng năm cây được tưới tại L19 khi chọn thức tỉnh. Đã xem lớp hồi tỉnh hoạt động, không lỗi console. Điều này xác nhận hiển thị trạng thái, chưa thay cho chơi nhiệm vụ tưới trong bản lưu thật.

## Cột thanh tẩy — ba trạng thái đọc được

- Bị trói có rễ đen pixel, ký hiệu tối và không có lửa; giải phóng bỏ rễ nhưng chưa có lửa; đã thắp giữ lửa lam và ký hiệu sáng. Dùng vùng màu của ảnh gốc để ẩn lửa chưa thắp, không chỉ giảm emission.
- Khi đổi trạng thái, giải phóng cả geometry/vật liệu của rễ con để không rò tài nguyên. Atlas dùng chung không bị hủy.
- Trang xem cảnh đặt đúng ba cột burned/lit theo trạng thái đã sửa. Đã xem trực tiếp bị trói và đã thắp: rễ bỏ đúng, lửa lam xuất hiện, không lỗi console. Trạng thái giải phóng riêng có kiểm tra cấu trúc nhưng chưa xem trực tiếp.
- TypeScript/Vite và 5 kiểm tra trạng thái địa danh đạt.

## Rà vật thể khối còn lại

- Vòng Đá: hạt giống trên tượng dùng origin_seed; ba mảnh ấn dùng seal_shard_1/2/3 đúng ảnh bách khoa, thay cầu/trục ống và octahedron trơn. Giữ cờ nhiệm vụ, vị trí ổ đặt và emission theo cơ chế cũ. Các ảnh nguồn và metadata tồn tại; TypeScript/Vite đạt. Chưa xem trực tiếp trạng thái đặt đủ ba mảnh.
- Kiểm kê còn lại: bậc tháp/đế thiên cầu, máng nước chuồng, bậc cửa và hàng rào là hình học dựng trực tiếp; cần phân loại/thay vật thể, giữ phần cấu trúc đi lại phù hợp. props.ts còn nhánh mô hình dự phòng cũ nhưng mọi PropKind hiện hành đã có nhánh sprite; chưa dùng việc còn mã dự phòng để kết luận nó xuất hiện trong game.

## Hàng rào làng 2,5D

- Hàng rào sân/chuồng dùng ảnh furn_fence thay cho hộp gỗ trơn. Từng đoạn là mặt ảnh đứng theo hướng hàng rào trong thế giới; không xoay tất cả về camera, nên giữ đúng đường bao sân và cửa mở.
- Tất cả đoạn sân làng vẫn gộp một InstancedMesh; chia đoạn tối đa 2.6u, chân theo cao độ đất. Normal map nearest, metadata 192px. Texture riêng được giải phóng khi dựng lại làng.
- Đã xem L03: hai hướng rào và lối mở hiển thị, không lỗi console. TypeScript/Vite đạt. Đây chưa thay các hàng rào người chơi tự xây trong base-dressing-view.ts.

## Hàng rào tự xây và mép nối

- buildFence không còn hộp 3D: dùng mặt ảnh pixel theo mask bắc/đông/nam/tây; cọc đứng độc lập dùng hai mặt ảnh cắt riêng. Cơ chế fenceMask và ô công trình giữ nguyên.
- Làng và tự xây dùng chung painted-fence.ts: nguồn/normal nearest 192px, cắt UV sát alpha (x21..173, y96..182) để không có khoảng hở do lề ảnh. Chiều cao cố định 1.4u, không kéo cao theo chiều dài đoạn.
- Texture chia sẻ qua cache thay cho tải lại theo từng ô rào. Vật liệu và geometry vẫn được dọn theo nhóm công trình.
- Hai kiểm tra đạt: đủ 16 mask nối và UV/điểm chân; TypeScript/Vite đạt. Chưa xem trực tiếp thao tác xây/phá rào trong bản lưu thật.

## Máng nước chuồng trại

- Vẽ mới village_water_trough: máng gỗ thấp mở lòng, có vân gỗ/đai sắt/nước lam; nguồn docs/art-map-upgrade/sources/village-water-trough-25d.png và prompt docs/art-map-upgrade/village-water-trough-25d-prompt.txt (imagegen built-in).
- Bake native/world384×160, icon320; đăng ký bộ tải sprite chung và bách khoa. Hai loại chuồng dùng sprite4.2u thay nhóm hộp 3D và mặt nước riêng.
- TypeScript/Vite đạt; cảnh L03 tải không lỗi console. Vị trí chuồng ngoài khung trung tâm nên chưa có bằng chứng cận cảnh máng trong làng; ảnh nguồn đã kiểm.

## Cây theo đất thật và mực nước tại chỗ

- Sinh cảnh lấy groundHeightAt và waterLevelAt tại từng điểm, thay mặt đi lại/preset.waterLevel. Hồ cao và nước phía trên thác được nhận đúng là nước nông/sâu.
- Cây/đồ trang trí quanh địa danh lấy đất thật, không lấy mặt cầu. Hoa/thủy sinh có rễ dùng nền đáy; sen vẫn nổi ở mặt nước tại chỗ. Worker và nhánh dựng trực tiếp dùng chung quy tắc.
- TypeScript/Vite và 6 kiểm tra về nước nâng cao, cầu, hoa/worker đạt. Chưa dùng bằng chứng này để khẳng định mọi vật thể trang trí cố định hoặc tài nguyên trong bản lưu cũ đều đã được di dời; không xóa bản lưu.

## Đèn rễ — ánh sáng không kéo lệch thân

- Thân đèn dùng ảnh tắt, không emissive. Lớp con chỉ dùng glow map cánh/lửa lam, không dùng toàn bộ ảnh sáng làm emission; bù đúng chênh lệch điểm chân giữa hai frame.
- Nạp đèn thay đổi opacity/cường độ, không phóng to cả sprite thân. Giữ nhịp sáng nhẹ; lớp ánh sáng không bị vòng cập nhật glow chung ghi đè. Đèn trang trí vẫn bật theo thiết lập riêng.
- Trang xem cảnh bật rootLit khi chọn thức tỉnh. TypeScript/Vite và 6 kiểm tra trạng thái đạt; chưa xem trực tiếp quá trình nạp đủ ba giây ở bản lưu thật.
- Rà manifest hiện tại: 39 mục lm_/nature_ trong v40 và 34 mục trong origin-life có world và normal đầy đủ; glow được khai báo đều tồn tại. Kiểm tra đường dẫn này không thay cho duyệt thẩm mỹ từng tài nguyên.

## Tinh thạch lam — bộ ba cỡ nét nhỏ

- Vẽ lại riêng s/m/l bằng imagegen, nguồn lam-crystal-small/medium/large-fine-25d.png trong docs/art-map-upgrade/sources. Prompt đầy đủ: docs/art-map-upgrade/lam-crystal-family-25d-prompts.json. Native/world lần lượt384/512/768px; icon320.
- Giữ cỡ/điểm chân theo metadata alpha, normal cùng hình, glow chỉ tinh thể. Chỉnh mask riêng crystal để bao cả mặt tinh thể tối, tránh mảng sáng trắng rời rạc; emission .16 ban ngày/.48 ban đêm, chân đá không sáng.
- Game/bách khoa ưu tiên cả bộ mới. Thêm tên dễ đọc cho tinh thạch và một số ảnh mới trước đó trong bách khoa.
- Đã xem L12b ngày/23:30: cụm lớn đọc được mặt cắt/vết nứt, chân đá tối, không lỗi console. TypeScript/Vite và6 kiểm tra trạng thái đạt. Miệng hang và khối đá địa danh phụ vẫn là ảnh cũ, không nằm trong đợt vẽ bộ tinh thạch này.

## Hồ Bạc và lưu vực Thác Tơ Bạc

- Thêm Hồ Bạc lớn ở thượng nguồn; nền cao chia bậc, suối dài nối hồ tới mép thác. Mực nước và đáy theo từng bậc, có các đoạn nước đổ xuống giữa bậc.
- Nối hai nhánh hạ lưu với sông tự nhiên lân cận; cây và thủy sinh xét đất/mực nước thật. Chưa khẳng định toàn bộ mạng sông thế giới liên thông với mọi seed.
- Mặt Hồ Bạc tĩnh: shader không chạy vệt nước, lấp lánh hay nhịp chuyển động bên trong hồ. Chuyển động giữ ở suối ra hồ, các bậc thác, màn thác và sóng/bọt hồ chân thác.
- Thêm xem toàn Rừng Khởi Nguyên bằng địa hình tổng quan và biểu tượng địa danh có thể chọn; đây là mức chi tiết tổng quan, không dựng toàn bộ cây cùng lúc.
- Kiểm tra lưu vực, nhánh nối và Hồ Bạc đạt trên ba seed; TypeScript/Vite đạt. Lần kiểm tra trình duyệt cuối không thực hiện được do Local browser access is unavailable; thay đổi mặt hồ tĩnh chưa được xác nhận trực quan trong phiên này.

## Đá địa danh và cửa hang tinh thể

- Vẽ mới granite/boulder bản hero nét nhỏ và cửa hang tinh thể. Nguồn và prompt trong docs/art-map-upgrade; cập nhật normal, glow riêng tinh thể và bách khoa.
- Sửa lựa chọn ảnh boulder bị dùng nhầm granite; cụm lớn dùng bản hero. Build đạt; kiểm tra ảnh nguồn và cảnh tinh thể ban ngày đã thực hiện.
