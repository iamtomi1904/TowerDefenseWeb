# Bến Lau — đối chiếu GAM-7, 04/12/2026

Nguồn đã được người dùng xác nhận: `Thiet-ke-cau-truc-lang-Ben-Lau.docx` (bản gốc giữ nguyên, bản sao trong thư mục docs). Bố cục này thay thế các ghi chú trước về thị chính ở tâm và đài ở z=16.

Chỉ dẫn bổ sung của người dùng: **không thay đổi tượng nữ thần mặt trăng**. Giữ nguyên `village_moon_fountain.png`, normal/glow và các mask nước/ánh kim đang dùng. Bản thử tượng mesh mới đã gỡ bỏ; yêu cầu này ưu tiên hơn mục thay tượng trong tài liệu. Đài vẫn ở tọa độ (0,0) của bố cục mới.

## Đã triển khai trong source

- `village-layout.ts`: lưới 2 đơn vị, tọa độ/footprint/cửa của 14 công trình; 14 lô dân cư đúng thứ tự bảng 4.6. Giữ cơ chế bảo toàn nhà sở hữu và phòng đang ở.
- Đài ở (0,0), thị chính (0,-25), chợ (48,46) cửa Tây; NPC dịch vụ lấy tọa độ cửa công trình.
- 903 ô đường/quảng trường, đại lộ rộng 4 ô, vành R2 rộng 2 ô, hai làn tránh thị chính, sân chợ. Bỏ đường chéo tự phát và cổng tre cũ. Đường ngoại ô đi bên ngoài tường.
- 510 lề đường không collider. Quảng trường/sân chợ dùng gạch lệch 32px nearest, các đường còn lại giữ đá lát.
- 176 đoạn tường, 12 tháp, bốn cửa rộng 8 đơn vị có collider chừa lối; tám cánh gỗ mở ép bên tháp và tám đèn cyan. Tường/mái kính dùng ba InstancedMesh, vật liệu pixel có mật độ theo tọa độ thế giới.
- Sân thị chính có 30 đoạn lan can đá, sáu trụ, cổng thông 4 ô; bỏ hàng rào gỗ quanh các cửa hàng công cộng.
- Kế hoạch cây 83 cây phong và 206 ô hoa; cây lấy hình khối theo art phong có sẵn, một mesh instanced; hoa ba batch. Khi bản lưu có nhà sở hữu vướng vị trí mới, cây được bỏ tại vùng nhà đó.
- 44 đèn dùng hai batch hình học và hệ chiếu sáng ngoài trời hiện có, 16 biển chỉ hướng, 8 bồn hoa có hoa. Chuyển ba giếng ra góc Tây–Bắc, vườn Tây–Nam và sân chợ.
- Camera town-wide về tâm z=0, zoom 62. Cơ chế bản đồ tiếp tục lấy tọa độ công trình thật và giữ vùng chưa khám phá.
- Đã thêm tám tượng nhỏ (bốn nai, hai Người Gieo Hạt lấy từ mẫu địa danh, trẻ cầm đèn, ông lão), ba ghế dựng khối và ba giếng mái ngói. Tượng/ghế gộp một mesh, ánh đèn của tượng trẻ thêm một mesh nhỏ.
- Trang trí dùng cùng dữ liệu trong `village-layout.ts`. Đã tách bảng tin/bia khỏi vị trí tượng thị chính, chỉnh vườn Tây–Nam và dành ô cho giếng/bồn hoa/ghế/đèn trước khi đặt cây, hoa. Số cây theo vùng: 8 quảng trường, 2 thị chính, 20 đại lộ, 45 dải xanh, 5 vườn, 3 góc Tây–Bắc.
- Lan can dùng con tiện xoay tròn thay các hộp vuông; lề đường cao 0,7 đơn vị theo mức 0,35 ô trong file.
- Sửa lỗi nền đá/cỏ lộ dưới đài và tượng: mặt lát quảng trường/sân chợ được phủ kín độc lập với lưới đi bộ; collider vẫn chặn người đi xuyên vật thể.
- Vẽ lại phong thành tán rộng phân nhánh, sắc đồng/vàng dịu; nguồn và prompt imagegen ở `docs/art-map-upgrade/ben-lau-maple-v2-prompt.json`. Mesh relief cố định giữ các khoảng hở giữa cụm lá, không bọc tán thành khối tròn.
- Trang xem trước có điều khiển WASD/mũi tên, Shift chạy, Space nhảy; dùng cùng va chạm và bơi của nhân vật game. Nút lưới đậm thêm lớp lưới địa hình bám độ cao, tắt trả lại cách hiển thị bình thường. Không ghi bản lưu thế giới.
- Theo phản hồi góc nhà lệch lưới: đã kiểm tra ảnh bốn hướng của 21 họ nhà/công trình, lưu điểm chân trái/góc trước/phải trong `building-ground-contacts.json`. Thay billboard xoay theo camera bằng mesh hai mặt đứng chạm footprint thật; ảnh chính diện dùng một mặt, không ép gấp giả. Áp dụng chung cho làng, nhà người chơi, công trình đã xây và bộ xem nhà. Các điểm được hiệu chỉnh thị giác, chưa coi là nghiệm thu pixel-exact trong runtime.
- Vẽ lại riêng atlas thị chính bằng imagegen, giữ kiến trúc/màu nhưng sửa góc tường và mái thành dimetric; nguồn cũ giữ ở `village_council-before-isogrid.png`, prompt ở `council-grid-projection-prompt.json`. Tượng nữ thần không đổi.
- Đối chiếu hướng cửa trên 17 họ ảnh cũ cho thấy Đông/Tây bị đảo trong atlas; ánh xạ lại thứ tự nguồn thành `[0,3,2,1]`. Thị chính mới giữ `[0,1,2,3]`. Chợ/chòi/kho chưa đủ bằng chứng để đổi thứ tự, giữ nguyên và ghi rõ ngoại lệ trong dữ liệu. Mesh chọn ảnh mặt trước/sau theo phía camera, không xoay mặt phẳng ảnh ra khỏi lưới.
- Collider công trình chữ nhật đã căn chân dùng thân nhà thật theo width/depth, tránh đi xuyên góc tường sau khi đổi phép chiếu. Giữ hành lang trước cửa và xác minh đường vào 14 công trình/bốn cổng sau thay đổi.
- Khử đoạn rào trùng trên ranh lô, tính collider cây trước khi nối đường, hai biến thể cây theo seed ô không tăng footprint. Trụ cổng thị chính ra ngoài khoảng mở để chừa đủ 8 đơn vị.
- Lưới xem trước không vẽ ngoài sàn nội thất hoặc lên độ cao sentinel của hang; bỏ collider công trình làng đang ẩn ở cảnh khác. Chi phí CPU dựng lại lưới theo phép đo của bộ rà soát giảm khoảng 58→14 ms; đây không phải số FPS nghiệm thu.

## Chưa hoàn tất

- Đã tái hiện lỗi di trú có thật, không chỉ thiếu kiểm tra: nhà cũ được bảo vệ tại `(0,-25)` khiến thị chính bị đẩy tới `(18,-33)`, thân nhà đè 14 ô đường; trường hợp nhà cũ `(47,-16)` đẩy một nhà dân đè 12 ô đường. Báo cáo tái hiện dùng footprint thật: `docs/validation-final/village-legacy-placement.json`. Thế giới mới không bị hai trường hợp này. Đang chờ lựa chọn giữa khu công cộng phụ ngoài tường và sắp xếp lại phần chưa sở hữu trong làng; cả hai giữ nguyên nhà đã mua. Chưa thay chính sách hoặc đánh dấu di trú đạt.

- Đối chiếu toàn bộ yêu cầu còn lại, đặc biệt bản lưu cũ và hình runtime. Chưa coi P0–P6 đã được nghiệm thu chỉ dựa trên số lượng.
- Chưa nghiệm thu hình, độ đọc chi tiết và FPS thực tế. Lần thử CUA mới nhất vẫn lỗi kernel; không có ảnh scene mới hoặc số FPS để xác nhận ≥55.
- Chưa chia commit theo giai đoạn: worktree đã chứa nhiều thay đổi trước đợt GAM-7 trên cùng các file, không gom chúng vào commit của đợt này.

## Kiểm tra

- Đồng bộ nốt nhà chính trong `adventure-controller`: thay vùng chặn tròn cũ bằng footprint chữ nhật đúng cấp nhà/hướng xoay, dùng `homestead.tier` của nhà chính. Cửa tương tác và bậc vào nhà dùng cùng `houseDoorOffset` với nhà làng, nằm ngoài mặt tường thay khoảng 2,5×scale cũ. Giữ tọa độ, tier, hướng và nội thất trong bản lưu. 12 kiểm tra xây/nâng nhà/bốn hướng/va chạm đạt, TypeScript/build đạt.

- Đối chiếu từng bảng lô xác nhận tọa độ hiện tại khớp bảng 4.3/4.6. Sửa hai mặt sân còn lấy bán kính hoạt động cũ: sân đồn quân nay đúng 14×12 đơn vị (168 paver), sân nhà hàng đúng 12×10 (120 paver), thay các mảng 17×17/15×15 tràn khỏi lô. Paver đặt tại tâm ô con, không phủ sang đại lộ hay vòng tường. 14 kiểm tra nền lát/bố cục đạt, TypeScript/build đạt.

- Đối chiếu mục 5 xác nhận đại lộ/R2 giữ đá lát nhạt là đúng file; gạch chỉ áp dụng quảng trường và sân chợ. Đối chiếu mục 6/7 phát hiện ba loài hoa cũ không đúng bảng màu. Đã vẽ mới bằng imagegen ba sprite trang trí hồng/tím/cam (hồng, crocus, cúc vạn thọ), lưu prompt/nguồn tại `docs/art-map-upgrade/village-flower-prompts.json`, bake 128px và normal tương ứng, đăng ký preload và thay trong flora làng. Giữ 206 ô ×5 cây, ba batch; không đổi cây thuốc/tài nguyên ngoài rừng. 10 kiểm tra bố cục, TypeScript/build đạt; chưa có hình runtime/FPS do CUA vẫn lỗi Windows 32.

- Kiểm cao độ cổng Đông trên năm seed phát hiện seed 997 có bước lên 1,7 đơn vị, vượt ngưỡng NPC 1,02. Đã thay đoạn hòa cao độ của đại lộ rộng 8 đơn vị bằng độ dốc tuyến tính lượng tử hóa, đủ chiều dài theo cao độ làng để mỗi bước không vượt một bậc 0,85. Giữ tâm Đèn Hiệu/radius 24 và các lô nhà phẳng; nền lưu của người chơi vẫn có ưu tiên cuối cùng. 22 kiểm tra nền/bố cục/cổng đạt, TypeScript/build đạt.

- Rà toàn bộ lô phát hiện vùng hòa cao độ quanh Đèn Hiệu làm sụt nền một số sân nhà phía Đông. Đã ưu tiên mặt phẳng của các hình chữ nhật công trình/lô nhà được tác giả định vị; vùng cách tâm Đèn Hiệu ≤24 vẫn không bị san. Kiểm 1.184 ô ở ba điểm mỗi ô trên ba seed xác nhận nền bằng phẳng; không bỏ qua lô ở phía Đông như phép kiểm tròn cũ.
- Bảo vệ cao độ bản lưu: bỏ nhà chính, nhà đã sở hữu và phòng đang ở khỏi danh sách tự sửa `y` khi dựng làng. Nền đã lưu được áp dụng lại sau khi san cao độ làng, tránh chôn nhà thấp vào nền mới. Thử nền nhà cũ ở cao độ 0,85 trên hai seed có làng cao hơn vẫn giữ nguyên. Tổng nhóm bố cục/nền/bảo toàn dịch vụ có 22 kiểm tra đạt; TypeScript/build đạt.

- Gộp ba giếng mái ngói giống nhau thành một `InstancedMesh`, giữ nguyên hình học, ba tọa độ và đăng ký dịch vụ/va chạm. Phần giếng giảm từ ba mesh draw xuống một trong mỗi pass; đây là thay đổi cấu trúc render, không phải số FPS đo được. 10 kiểm tra bố cục/giếng đạt, TypeScript/build đạt.

- Sửa hướng thẻ hoa trong làng: góc `-45°` trước đây quay cạnh mỏng về camera `+X/+Z`, khiến 3/5 cụm mỗi ô khó thấy. Tất cả hoa nay quay `+45°` theo camera dimetric cố định; vẫn ba batch theo loài, giữ số ô và số cụm. Quaternion tính một lần mỗi batch. 9 kiểm tra bố cục đạt, TypeScript/build đạt; chưa có ảnh runtime xác nhận trực quan.

- Đã cập nhật các điểm kiểm tra xây chợ/thợ xây theo footprint mới trong tài liệu (20×16 thay kích thước cũ). Giữ đầy đủ kiểm va chạm, bốn góc nền, khoảng đứng ngoài nhà và giao vật liệu ở mép; không đổi luật gameplay để làm test xanh. Cả 12 kiểm tra footprint/housing đạt.
- Chạy lại các cổng tổng thể: `npm run mmo:check` đạt. `npm run openworld:check` qua TypeScript, đồ thị tài nguyên/công thức và kiểm tra thế giới đầu tiên; dừng ở L10 Trại Thợ Săn vì nền tạo mép mới 3,4 đơn vị, vượt giới hạn hai bậc. Không coi lệnh này đạt và chưa sửa địa danh ngoài phạm vi bố trí làng.

- Rà điểm dịch vụ sau thay hình: quầy phân ủ còn tọa độ cũ `(-60,-26)` trong renderer, trong khi người bán ở `(-66,0)` ngoài cổng Tây. Đã chuyển quầy theo chính dữ liệu người bán; hai quầy ngoại ô dùng chung `VILLAGE_SERVICE_STALLS`, không còn tọa độ rời. Kiểm tra đất khô và chừa khoảng tương tác trên ba seed đạt; 9 kiểm tra bản đồ/làng, TypeScript/build đạt.
- Lần chạy toàn bộ `npm test` gần nhất trước khi thay atlas có 1.157 kiểm tra: 1.059 đạt, 98 lỗi. Đây vẫn là cổng tổng thể chưa đạt; kết quả nhóm nhà không thay thế kết quả này. Log: `.tmp/gam7-current-full-tests.log`.

- Theo yêu cầu “tất cả nhà vẽ lại, không ép ảnh”: đã dùng built-in image_gen vẽ lại 23 họ nhà/công trình, 4 hướng mỗi họ (92 ảnh runtime). Nguồn mới tại `docs/art-map-upgrade/sources/native-redraw/`, prompt toàn bộ tại `native-building-redraw-prompts.json`, nguồn cũ giữ trong `sources/before-native-redraw/`. Bao gồm 5 họ nhà ở, 6 công trình công cộng, 4 cửa tiệm, chợ, kho, chòi, cối xay, xưởng rèn và 3 nhà chăn nuôi. Đã thay nguồn đăng ký, bake RGBA/normal, đồng bộ hướng atlas mới; không chỉ tạo ảnh xem thử.
- Hai lần sửa bằng imagegen: loại bỏ quầy hàng bị vẽ nhầm trên nhà dân và tách nền trắng trạm chữa bệnh. Bộ rà soát ảnh có 11 kiểm tra đạt: mọi hướng riêng biệt, alpha nhị phân, lề trong suốt, normal cùng alpha, ảnh không bị gấp/kéo méo. TypeScript và build đạt; ảnh toàn cảnh/FPS runtime vẫn chưa được nghiệm thu.

- Sửa phản hồi nhà bị méo: bỏ ép toàn bộ ảnh lên hai mặt đứng (làm mái/cửa sổ bị gấp), giữ ảnh trên một mặt phẳng dimetric nguyên tỷ lệ, neo góc chân vào nền. Bốn hướng vẫn lấy atlas tương ứng. Kiểm tra 168 trường hợp ảnh/phía camera xác nhận hai trục vuông góc, không kéo giãn hoặc gấp ảnh; 5 kiểm tra liên quan và TypeScript/build đạt. Cách này giữ hình vẽ; không còn tuyên bố cả ba điểm chân của mọi ảnh cũ khớp chính xác một hình chữ nhật vật lý.

- Bổ sung va chạm hình chữ nhật cho nhà dân/nhà đã sở hữu theo chính width/depth của mesh đã căn nền, thay collider tròn nhỏ ở tâm. Không còn bỏ hở góc nhà lớn trong phép kiểm hình học. Cửa vẫn ở ngoài mặt tiền; 19 kiểm tra nhà, cổng, bố cục và giữ bản lưu đạt, TypeScript/build đạt. Chưa có nghiệm thu di chuyển trực tiếp trong runtime.

- Rà tiếp cửa nhà: bỏ khoảng lệch theo tỷ lệ ảnh cũ, đặt điểm tương tác ngoài mặt tiền theo chiều sâu nền thực tế cho nhà từng cấp và nhà dân xây mới. Nhóm nhà/cổng/bố cục có 14 kiểm tra đạt; TypeScript đạt. Không thay tọa độ bản lưu hay nội thất.

- TypeScript openworld và `npm run mmo:check` đạt.
- Nhóm liên quan hiện có 47 kiểm tra đạt: bố cục, đường, bản đồ, nền gạch, cổng, xem trước, art bốn hướng, collider góc tường và neo chân nhà. Kiểm tra neo bao phủ 84 ảnh ở hai phía camera, giữ tọa độ/scale nhà và không áp dụng lên tượng nữ thần. Đây là kiểm hình học, không thay thế nghiệm thu ảnh toàn làng trong trình duyệt.
- `npm run openworld:check` qua TypeScript và kiểm tra thế giới đầu tiên, dừng ở công thức chưa tiếp cận: `boiled_egg`, `warm_milk`, `carrot_soup`, `deer_cheese`; không coi toàn bộ lệnh là đạt.
- Đã đối chiếu nguyên nhân của bốn lỗi trên: trình kiểm hiện chỉ xét tài nguyên tự nhiên, vật rơi, cây trồng và chế tạo; chưa mô hình hóa nguồn mua hạt từ `VILLAGE_SHOPS/SHOP_OFFERS` hoặc sản phẩm `RANCH_SPECIES`. Catalog không có vật rơi `carrot_seed`, nhưng tiệm hạt có bán; trứng/sữa là sản phẩm chăn nuôi có điều kiện chuồng, thức ăn, nước và thuần hóa. Bước sửa đúng là bổ sung các cạnh giao thương/chăn nuôi có điều kiện vào đồ thị kiểm; không đưa bốn công thức vào danh sách bỏ qua hoặc cấp miễn phí nguyên liệu. Chưa sửa/khẳng định lệnh đã đạt.
- Lần chạy toàn bộ `npm test` trước khi cập nhật các assertion bố cục cũ: 1.034/1.137 đạt, 103 lỗi. Có lỗi ngoài bố cục làng (kỹ năng, cây trồng, lịch NPC) và assertion bố cục cũ. Chưa khẳng định mọi lỗi còn lại có sẵn trước đợt này, vì không có baseline sạch.
