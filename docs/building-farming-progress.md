# Xây dựng, trồng trọt, chăn nuôi và Bến Lau

Nguồn mới nhất: Phan-tich-va-Thiet-ke-He-thong-Xay-nha-Trong-trot-Chan-nuoi-Thi-tran.docx (04/12), trích trong docs/reference-building/system-analysis.txt. Bản village-design.txt được đối chiếu cùng các yêu cầu mới trực tiếp của người dùng: Bến Lau phẳng, quảng trường giữa, tiệm vòng trong, nhà/sân vòng ngoài.

Bản thiết kế mở rộng v2 đã trích ở docs/reference-building/design-v2.txt; có chuồng, thuần hóa, cây lâu năm, hạ tầng công cộng. Các cơ chế chính đã được nối vào mô hình chung; bảng hiện tại dưới đây phân biệt phần đã có bằng chứng và phần cần nghiệm thu.

Nguồn yêu cầu: đặc tả xây dựng/trồng trọt trong docs/reference-building/spec.txt; đối chiếu thêm tài liệu thiết kế hệ thống trong docs trước khi triển khai các nhóm tiếp theo.

## Đã nối vào source
- Luống sân nhà theo cấp 8/16/32, giữ luống lưu cũ, từ chối trước khi tiêu thể lực/độ bền.
- Giao/nhận lại luống trong bán kính 60 bước quanh nhà thuộc sở hữu; làng cấp 1/2 nhận 16/32 luống. Không nhận lại cây đã chín.
- Chặn gieo/thu/bón/tưới cá nhân trên ruộng giao làng.
- Tăng trưởng theo thời gian đủ ẩm/nửa ẩm, dừng khi khô; bản mới nhất 04/12 chỉ dừng lớn khi khô, không tự héo chết. Bản lưu héo thử nghiệm cũ được khôi phục thành cây còn sống.
- Phân ủ lưu trạng thái đã bón; lưu/khôi phục chủ ruộng và vòng đời; cây héo hiển thị màu nâu.
- Sổ ruộng ở sổ làng hiển thị luống gần, độ ẩm, tăng trưởng, chủ, phân, thời gian đủ ẩm và nút giao/nhận.

## Nhật ký các đợt đầu (xem bảng hiện tại bên dưới)
- Đã nối lịch nông dân 08:00–17:00: một việc/người/giờ, thu vào kho, tưới nước sạch, bón phân một lần/vụ và gieo lại bằng hạt trong kho. Không chăm luống nhà. Lưu giờ đã làm; ngừng sản lượng giả khi mỗi nông dân có ít nhất 4 luống.
- Đã có giếng làng cung cấp tối đa 12 nước sạch/ngày khi có cư dân lấy; thợ chế biến xay bột/làm bánh/phơi nấm/ủ phân từ kho, có hàng đợi lưu và chọn công thức. Còn cây lâu năm và hạ tầng tưới theo thiết kế.
- Đã chia cập nhật ngủ theo giờ, chống héo khi có mưa hoặc nông dân tưới trước 19:00; báo thiếu nước tối đa một lần/ngày; không còn phát sinh cây héo do hạn. Kho lương tiêu nhiều loại thực phẩm theo đủ tổng khẩu phần; còn chế biến.
- Ruộng công cộng Bến Lau dùng chung mô hình lưu và chăm sóc.
- Đã có móng không trừ trước, góp vật liệu từng phần, nhà 3 giai đoạn đúng giá cấp 1; giữ 3 giây/giai đoạn; ghim; cư dân mang 4 đơn vị một loại vật liệu/lượt lúc 06–08; dỡ hoàn 50% đã góp. Lưu/khôi phục móng. Bấm móng mở sổ xây. Đồ đóng gói và nội thất giữ cơ chế đặt trực tiếp.
- Còn hình công trình đang xây theo giai đoạn (hiện khung xem trước), xoay hướng ngoài giao diện, nâng nhà theo giai đoạn và kiểm tra thích nghi các ca tiến trình cũ vốn giả định xây tức thì.
- Đã có mô hình 8 loài theo v2, 3 loại chuồng, máng 3 ngày, thuần bằng 3 lần cho ăn, no/khát/thân thiện, sản phẩm không giết, con non lớn 2 ngày và giới hạn chuồng. Người chăn nuôi dùng kho nạp máng/thu sản phẩm/dọn phân. Giao diện chăm sóc ở sổ làng; vật nuôi hiện sprite động dùng chung với thú hoang, con non nhỏ hơn. Mua giống kiểm tra chuồng và tạo vật nuôi có lưu.
- Còn dẫn dụ theo AI/bẫy, rủi ro đêm/cổng/hàng rào có tác dụng thật, chuyển đàn mua cũ sang hệ mới, công thức thực phẩm chăn nuôi đầy đủ.
- Chuồng gia cầm, chuồng lớn và máng Bến Lau đã dùng chung định nghĩa hình/kích thước FARM_BUILDINGS với người chơi. Đã đưa hội đồng, chợ, kho, trạm xá, nhà ăn, giếng, cối xay, xưởng vào BUILDING_ARCHITECTURE dùng chung hình/kích thước với người chơi, giữ vị trí Bến Lau và nhà đã mua. Còn ruộng và đàn công cộng chuyển sang cùng dữ liệu vận hành.

Kiểm tra đợt này: 9 ca vòng đời/lịch nông dân đạt; TypeScript đạt. Chưa xác nhận toàn bộ hệ thống hoàn thành.

Đợt xây móng: 4 ca công trình + 15 ca vật dụng/hoàn thiện đạt, TypeScript đạt. Chưa thay kiến trúc Bến Lau bằng catalog công trình chung.

Đợt chăn nuôi: 15 ca chăn nuôi/xây dựng/nông dân đạt. Catalog thêm 5 công trình và 4 sản phẩm, công thức ủ phân chuồng. Chuồng thú nhỏ đã có hình riêng; thùng ủ dùng hình thùng gỗ. Icon sữa/trứng/lông/phân hiện dùng icon nhóm tương ứng, cần vẽ riêng trước khi nghiệm thu hình ảnh. Chưa tuyên bố hoàn thành spec.

## Nghiệm thu tích hợp hiện tại — 04/12/2026

- Lệnh kiểm tra tích hợp: Node strip-types chạy 48 tệp kiểm tra thuộc các nhóm construction/house/manor/interior/footprint/fence/bridge/farming/farmer/well/husbandry/ranch/grazing/village/town/clinic/structure/food-storage/stock-ledger/artisan/work-inspection.
- Kết quả hiện hành: **212 đạt, 0 lỗi, 0 bỏ qua**. Log đầy đủ: [building-system-verification.log](building-system-verification.log). Đây là kiểm tra mô hình, lưu/tải và liên kết; không thay thế duyệt hình ảnh hoặc điều khiển trong trình duyệt.
- TypeScript và bản dựng Vite đã đạt sau thay đổi điểm đến theo cửa xoay.
- Đã xem ảnh icon cầu cuối: nền trong suốt, cầu gỗ có ván/chốt, cầu đá có mạch ghép/rêu. Nguồn và prompt: [player-bridge-icons-prompts.json](art-map-upgrade/player-bridge-icons-prompts.json).

### Những phần còn chưa được chứng minh hoàn tất

1. Thao tác thực trên bản chơi: góp vật liệu, giữ xây, nâng nhà tại chỗ, vào/ra tầng hầm; kiểm dữ liệu trước/sau bằng giao diện.
2. Chăn nuôi thực: dẫn dụ qua cổng, bắt/thả lồng, chăm sóc, chuyển chuồng và quấy phá ban đêm.
3. Đi bộ qua cầu mới và quan sát việc nối từng ô cầu.
4. Kiểm hình cuối: hồ Artemis/ánh kim/nước động, cảnh Bến Lau rộng sau sửa đường và rào, khu chuồng thú nhỏ; không dùng kết quả cảnh cũ làm chứng minh cho bản mới.
5. Kiểm chuỗi cư dân thực sự di chuyển tới cửa công trình sau khi xoay; kiểm bảng bảo trì mới.

Trình duyệt hiện báo “Local browser access is unavailable for this chat”. Không tuyên bố nghiệm thu các mục trên. Tuổi thực phẩm trong túi/rương cá nhân và trồng nấm trong hang là phần mở rộng chưa triển khai, tách khỏi FR bản 04/12 vốn quy định kho chung và cây nấm trồng bóng râm.

## Trạng thái hiện tại theo yêu cầu 04/12 (chưa nghiệm thu toàn bộ)

| Mã | Hiện trạng và bằng chứng | Chưa chứng minh hoàn tất |
|---|---|---|
| FR-01 | Đặt móng B, xoay R, góp kho/túi từng phần, ba giai đoạn, nâng 2/3/4 tại chỗ giữ ID/nội thất; ảnh bốn mặt; lô đất gồm nhà+sân; kiểm construction/house/manor | Nghiệm thu thao tác kéo đường/rào và nâng nhà trong cảnh chơi cuối |
| FR-02 | Nhà chính/hồi sinh riêng; nhà dân phòng 20×16, bốn giường thật, phân nhà lưu; kiểm town-housing/house-respawn | Duyệt trực quan nội thất nhà dân và chuyển tầng hầm |
| FR-03 | Xới/phân/gieo/ẩm/bốn giai đoạn/thu, cây lâu năm hai ngày; phân hữu cơ giảm 35% thời gian +1 sản phẩm đúng bản 04/12; kênh tám ô, mái che, không chết vì khô; kiểm farming/farmer/farm-elevation | Duyệt thao tác và hình ruộng/hạ tầng trong cảnh chơi. Trồng trong hang chưa có, thuộc đề xuất mở rộng, không có trong FR-03 bản 04/12 |
| FR-04 | Lam Tinh +20% trong 12 bước, Gọi Mầm một giai đoạn; kiểm farming-v2 | Duyệt hiệu ứng phép trên luống thực |
| FR-05/06 | Tám loài, ba chuồng, lồng/nhử, thuần, thức ăn có loại, máng ba ngày, nhân giống; rào có hướng/cổng/đèn; kiểm husbandry/ranch. Bến Lau ba loại chuồng, đàn lưu một lần | Duyệt dẫn dụ, đóng/mở cổng và quấy phá đêm trong cảnh thực; kiểm hình khu thỏ/sóc mới |
| FR-07 | Catalog kiến trúc chung, ảnh bốn mặt; chợ theo lịch/giới hạn; nhà ăn, giếng, kho bảo quản, xưởng, trạm xá chữa người chơi và cư dân bằng thuốc kho; đường +20%, chòi/đèn. Quảng trường hồ Artemis, cửa hàng trong/nhà ngoài; cảnh town trước khu thỏ mới: 37/37 cửa nối đường, console không lỗi | Duyệt cảnh rộng/ngày đêm, nước hồ cận cảnh, công trình và hiệu ứng cuối; tuổi thực phẩm trong túi/rương riêng chưa có (kho chung có bảo quản) |
| FR-08 | Năm nghề, phân nhà, bữa ăn, nghỉ khi thiếu sức, công việc qua kho thật, HUD/bảy tab/sổ thu chi; kiểm town-cycle/town-operations/clinic | Duyệt toàn chuỗi thao tác giao diện và di chuyển cư dân trong bản chơi |

Rà soát ngày 04/12: 123 kiểm tra nhóm construction/ranch/husbandry/house/manor/farming/farmer/farm-elevation/village-agriculture/village-renewal/village-house-art/town đạt trước sửa phân; 14 kiểm tra nông nghiệp/chuỗi thị trấn đạt sau sửa phân. Không dùng kiểm tra mô hình thay cho nghiệm thu hình ảnh hoặc thao tác cuối. Các mục nhật ký phía sau là lịch sử và có thông tin đã bị thay thế.

Đợt công trình công cộng: 23 ca mục tiêu đạt, TypeScript và Vite đạt. Không coi bộ kiểm tra này là chứng minh toàn bộ spec; vẫn cần thích nghi các ca tiến trình cũ vốn giả định xây tức thì. Hình dùng lại chưa thay thế việc vẽ riêng cho những loại công trình mới.

Đợt nông nghiệp v2: thêm Phong/Cây mủ; Táo/Quả mọng/Phong/Cây mủ giữ thân sau thu, chu kỳ hồi 2400 giây. Thời gian cây ngắn ngày 1–2 ngày theo v2, Hoa Lam Tinh giữ lore 600 giây. Phân ủ giảm 25%, phân giàu đạm giảm 35% và +1 sản phẩm, một lần/vụ và bón được trước gieo. Có đất trồng lấy bằng xẻng, nâng luống giữ ẩm gấp đôi, mái che chống đóng băng và kênh tưới tám ô tiêu nước thật; bể lưu, nạp/rút được. Kênh nối theo lưới và kéo hàng. Render cây chuyển sang card 2.5D, mầm vẽ trên lưới 96px dùng chung, thân lá/chín dùng ảnh loài. Cây trưởng thành không biến lại thành mầm sau thu. Icon đất/phân và mái che vẫn dùng tài nguyên cùng nhóm; chưa xem là vẽ riêng xong.

Đợt xây dựng và hình riêng: chuồng thú nhỏ và khung thi công được tạo bằng built-in image_gen, nguồn/prompt ở docs/art-map-upgrade; ảnh game 256px và normal ở public/openworld-art/farm-buildings. Đã kiểm ảnh bake và dùng matte nhị phân cho viền pixel. Khung thi công thay wireframe: nền móng, khung mở, lớp mái đang lợp. Khung đặt hiển thị đúng kích thước và hướng cửa; R không nhặt đồ khi đang đặt. Hướng lưu trong móng, công trình và nhà; cửa nhà chính/nhà phụ theo hướng đã chọn. Nâng nhà cấp 2/3 dùng đúng ba đợt vật liệu và giữ nội thất/rương. Sửa việc nhà phụ kế thừa nhầm mã của móng. Menu đặt móng không còn đòi đủ nguyên liệu trước. Chưa có ảnh đủ bốn mặt của toàn bộ loại nhà/công trình: hình facade vẫn dùng góc cố định, hướng cửa/khung là trạng thái thật. Chưa nghiệm thu toàn bộ yêu cầu xoay hình.


Đợt dẫn dụ và an ninh chuồng: nối nút nhử thú/chọn thức ăn từ ô nhanh, nhận thú đã dẫn vào chuồng, bắt/thả lồng và cho uống trong sổ nông trại. Cổng dùng lá hàng rào pixel có bản lề, đổi hình và va chạm khi mở; liên kết cổng thật với chuồng. Vòng hàng rào được kiểm tra kín bằng flood fill; đèn, đuốc và vùng bảo hộ chặn đột kích. Đột kích làm giảm thân thiện và ngừng sản phẩm sáng sau, không giết thú. Chuyển đàn giống cũ chỉ khi có chỗ; phần chờ còn nguyên. Lồng có thú tính vào số ô túi, lưu danh tính và chống trùng nguồn, thả trả lồng rỗng. Sửa streaming dùng khoảng cách hiện tại của thú thay vì nơi sinh để thú dẫn về trại không biến mất. Ảnh lồng riêng 256px đã kiểm bản bake; nguồn/prompt tại docs/art-map-upgrade/sources/animal-cage.png và docs/art-map-upgrade/animal-cage-prompt.json (built-in image_gen). TypeScript/Vite đạt; các ca mô hình chăn nuôi/an ninh đạt, chưa có duyệt tương tác trình duyệt và chưa nghiệm thu toàn bộ FR05/06. Còn đồ ăn từ sản phẩm, icon riêng và kiểm tình huống AI dẫn dụ/đột kích đầy đủ.


Đợt nhà ở và phân việc: mỗi giường hợp lệ đón một cư dân, nhà dân có bốn giường chuyên dụng (không còn nhân đôi giường để tính sức chứa). Cư dân lưu mã nhà, tự phân vào giường trống, chuyển nhà thủ công trong sổ làng; dỡ nhà/tháo giường phân lại, giữ cư dân dư chỗ ở để không mất bản lưu. Bản lưu cũ được bổ sung phân nhà khi cập nhật. Tuyển NPC thường/Mộc Linh và Khải theo sức chứa mới. NPC đi về nhà được phân; điểm làm việc lấy ruộng giao làng, chuồng, móng, xưởng thật thay vì chỉ vị trí cố định cạnh nhà chính. Vệ binh tuần tra buổi đêm; cư dân có cửa hàng được tuyển không còn bị giữ đứng yên ở vị trí bán hàng cũ. 18 ca nhà ở/lãnh địa/xưởng đạt. Chưa có nội thất riêng cho nhà dân, chưa nghiệm thu toàn bộ đồ họa hay FR02/08.


Đợt nhà ăn và sinh hoạt: TownMeals lưu bữa tối 18:00, ăn lần lượt nhiều món thực có trong kho, không dùng nấm sống/đầu vào thô làm món ăn. Nhà ăn, đồ chín và đa dạng tăng hạnh phúc; sổ làng ghi số phần/món/nơi phục vụ. Cư dân thường đi đến nhà ăn lúc 18–20h, vệ binh giữ ca đêm. Thiếu bữa tối tạm ngừng sản xuất ngày sau; có bữa mới làm lại. Luồng session không còn trừ thức ăn lần thứ hai ở đầu ngày. Hạnh phúc >=70 tăng 20% thao tác nông dân (thêm một lượt/5 giờ) và năng lực chăm chuồng của người chăn nuôi, vẫn tiêu nước/mồi/vật liệu thật. Ngủ dùng cùng bước giờ, cursor bữa ăn lưu chống tính lại. Bản lưu trước TownMeals giữ quyền bữa ăn đã trả theo cơ chế cũ đến bữa tối kế. 18 ca mục tiêu mô hình bữa ăn/nhà ở/xưởng/nông dân đạt; TypeScript đạt. Chưa thay thế kiểm tra AI trực tiếp; nội thất nhà dân, giao thương kho, canh gác và đồ họa công trình còn tiếp tục.


Đợt chợ giao thương: chợ xây từ catalog chung và chợ công cộng Bến Lau đều mở bảng bán hàng khi đứng gần. 20 nông sản/sản phẩm nuôi/dệt được thu mua trực tiếp từ kho, không lấy nhầm túi cá nhân; xu vào ngân khố. Giá hiện là thông số cân bằng ban đầu (1 đơn vị = giá hiển thị), hạn mức 30/loại/ngày. Bán món ăn phải giữ hai bữa tối cho số cư dân thật; không tính nấm sống vào dự phòng. Kiểm đủ hàng, số lượng nguyên, hạn mức và trần ngân khố trước khi trừ. Sổ giao thương 32 dòng và hạn mức 7 ngày gần nhất được lưu. Bản vẽ nhà gỗ/nhà đá bán bằng xu kho, uy tín >=20 và phải học cấp trước; mua/học một lần, không bán Ấn Văn theo cốt truyện. 4 ca giao dịch qua session (kho, quota, reserve, vị trí, bản vẽ, reload) đạt; TypeScript đạt. Chưa có lịch thương nhân ghé định kỳ và chưa vẽ chợ/công trình bốn mặt.


Đợt hạ tầng/an ninh: bổ sung Chòi canh làng (6×6 bước, hình riêng, cao hơn nhà nhỏ) vào catalog xây dựng; một vệ binh trực được một chòi, vùng 24 bước chỉ hoạt động 18–06h. Vùng đèn 12 bước hoạt động ban đêm; cùng hàm bảo vệ sinh quái, di chuyển quái và mục tiêu phá chuồng. Chòi có người trực được cấp vệt/đèn sáng trong pool đèn hiện có, không thêm vô hạn point-light. Bến Lau có chòi công cộng cạnh lối bắc, bỏ qua nếu đụng nhà người chơi đã mua; giữ bố cục nhà cũ. Đường lát xây mới và đường làng được đăng ký spatial grid, +20% tốc độ đi/chạy cho người chơi và NPC khi cùng cao độ; không tăng bơi/bay/trong nhà. Streaming dọn grid theo làng. Sổ làng báo chòi có người trực/tổng chòi. 13 ca mô hình hạ tầng/xưởng/chuồng đạt; TypeScript đạt. Ảnh chòi tạo bằng built-in image_gen theo style-reference; nguồn docs/art-map-upgrade/sources/village-watchtower.png, prompt docs/art-map-upgrade/village-watchtower-prompt.json; đã kiểm ảnh game public/openworld-art/farm-buildings/village_watchtower.png (256px, normal cùng alpha). Chưa nghiệm thu hình toàn làng/bốn mặt hay tấn công chiến đấu của vệ binh.


Đợt diện tích xây và nới nhà: tách building-footprint dùng chung cho khung xem trước và model, xoay hoán đổi rộng/sâu. CanBuild kiểm hình chữ nhật toàn công trình với công trình cũ/công cộng/nhà/móng đang làm; kiểm mẫu phủ mép và bốn góc tránh nền dốc/nước/cây, và luống trồng bên dưới. Đường/mái che là lớp phủ có ngoại lệ tương ứng. Công trình lớn đặt được từ mép trong tầm, không buộc người chơi đứng bên trong vùng chợ; góp/xây/dỡ tính từ mép. Nâng nhà cấp 2/3 kiểm diện tích nở ra trước khi lập dự án, dành vùng đó cho dự án, và kiểm lại lúc hoàn thành; không đổi nội thất khi bị chặn. UI truyền địa hình/va chạm tự nhiên ngoài trời ngay cả khi bấm nâng trong nhà. Kiểm mô hình có 5 ca mới về chợ lớn/góc nước-vách-cây-luống/xoay/nâng nhà bị cản/tầm mép và 16 ca xây-nông nghiệp hiện hành đạt; TypeScript đạt. Các kích thước ở đây là chân ngoại thất đang vẽ, không tự đổi kích thước nội thất thành đất ngoài trời. Nhà cấp 4 và bộ ảnh bốn mặt vẫn còn thiếu.


Đợt nông trại công cộng Bến Lau: thay ruộng/vườn quả vẽ vòng lặp bằng Farming lưu riêng, dùng chung hạt–ẩm–4 giai đoạn–thu/tái gieo, không đặt lại tiến độ mỗi lần streaming. Đàn công cộng dùng Husbandry với 6 gia cầm và 3 thú chuồng lớn theo sức chứa, không cộng đàn người chơi vào hình trang trí; dữ liệu và sản phẩm lưu, chỉ khởi tạo đàn một lần. Kho công cộng độc lập với kho gửi của người chơi, có lượng khởi tạo một lần cho làng đã tồn tại; nông dân lấy hạt/nước/phân và trả thu hoạch thật, chăn nuôi lấy thức ăn/nước rồi trả sản phẩm/phân. Giếng cấp tối đa 48 nước/ngày từ tối đa 4 nguồn thực đã đăng ký; nhà ăn và bữa tối dùng chung model, thiếu ăn/nước thì mô phỏng tạm dừng hoặc cây khô. Thêm thùng ủ chung. Tám worker công cộng được hiển thị (6 nông dân, 2 chăn nuôi), có nhà và điểm làm, không giả làm thương nhân; tuyển người chỉ khi đủ giường/tiền rồi chuyển khỏi đội công cộng, không nhân đôi lao động. Kho gửi đồ hiển thị phần kho làng chỉ đọc; không cho làm luống cá nhân đè lên ruộng làng. 12 ca nông trại công cộng/nông dân/phân nhà đạt; TypeScript đạt. Các làng sinh tự động ngoài Bến Lau còn dùng vườn trang trí, không coi chúng đã chuyển. Phòng bên trong nhà dân, ảnh bốn mặt và toàn bộ nghiệm thu hình ảnh vẫn còn thiếu.


Đợt nội thất nhà dân: công trình villager_home được gắn một Residence purpose=residents, phòng 20×16 có bốn giường thật, rương và thùng chung. Cửa ngoại thất theo hướng đã đặt, vào/ra qua hệ thống RealmWorld/InteriorWorld hiện có; không vẽ thêm một căn nhà trùng phía ngoài. Sức chứa đếm giường trong phòng, không còn bốn giường ảo. Phòng, mã đồ và kho rương giữ qua tải lại/streaming/di chuyển công trình. Nhà này không bán làm nhà chính, không nâng theo nhánh nhà riêng, không ngủ/rút rương/thu đồ của cư dân; phải chuyển cư dân trước khi thu nhà. Dọn metadata khi công trình bị tháo, giữ phòng đang có người để không kẹt đường ra. Giới hạn snapshot Residence tăng 512 để đủ tối đa nhà riêng + công trình nhà dân đã cho phép, giữ ưu tiên phòng hiện tại/nhà sở hữu. 12 ca nội thất/phân nhà/nâng nhà đạt; TypeScript đạt. Chưa có duyệt trực quan nội thất trên trình duyệt, nhà cấp 4 và ảnh ngoại thất đủ bốn mặt vẫn tiếp tục.


Đợt Nhà Lãnh địa (chưa nghiệm thu toàn nhánh): thêm tier 4, nội thất 40×30, scale ngoại thất 2, tám giường tối đa và bốn phòng mở ra hành lang giữa. Đá/gạch, khung gỗ/thép, mái/kính chia ba đợt; chi phí cân bằng ban đầu 40 gỗ,40 đá,32 ván,12 dây,48 gạch,12 kính,8 thép. Bản vẽ chế tại forge khi đã học nhà đá, hoặc mua tại chợ 800 xu kho/uy tín40. Giữ toàn bộ rương/vật dụng khi nâng và tải lại; đồ cũ nằm tại tuyến vách mới được giữ, vách bỏ đoạn vướng đồ. Nhánh save, dự án xây, cửa và nhà sở hữu hỗ trợ cấp4. Bed cap các cấp 2/4/6/8, nhà dân vẫn4; không xóa giường cũ quá giới hạn khi tải save. 4 ca manor mới và 13 ca nâng nhà/nhà dân/chợ đạt; TypeScript đạt. Hầm bảo quản và cơ chế đi xuống hầm CHƯA có, không coi ảnh cửa hầm là tính năng đã làm. Ảnh manor riêng được tạo built-in image_gen, nguồn docs/art-map-upgrade/sources/manor-house.png; prompt docs/art-map-upgrade/manor-house-prompt.json; ảnh game/normal320px trong public/openworld-art/farm-buildings/house_manor_house.png, đã kiểm bản bake. Bộ ảnh bốn mặt chưa đủ.


Đợt tầng hầm: Nhà Lãnh địa có bậc thang ở cánh trước phải tầng chính và phòng hầm riêng 16×12. Tương tác gần thang đổi tầng, giữ đúng vị trí quay lên và lối ra ngoài ban đầu của từng nhà. Hầm là Residence purpose=cellar có nội thất/rương/đồ rơi riêng, không hiện thành nhà ngoài trời, không tính thêm căn sở hữu/giường/cư dân. Snapshot lưu profile, căn nhà cha và vị trí thang; tải lúc đang dưới hầm vẫn lên được. Tầng chính ẩn khi xuống; phòng hầm không nhận vách chia bốn phòng. Chặn đặt đồ mới lên thang, vẫn giữ đồ cũ khi load. Đã kiểm 12 ca hầm/nhà cấp4/nhà dân; TypeScript đạt. Đây là hầm kho và chuyển tầng thực, CHƯA có hệ thống tuổi/hỏng thực phẩm để chứng minh hiệu ứng kéo dài bảo quản; không gọi đó là hoàn thành tính năng hầm lạnh. Chưa có duyệt trình duyệt trực quan.


Đợt sản phẩm chăn nuôi: thêm Trứng luộc/Sữa hươu ấm tại bếp đất và quy trình lông thỏ + dây -> băng vải tại bàn thao tác, không cần giết vật nuôi. Trứng cút dùng thay gia cầm (2 trứng cút/1 phần); cả chế thủ công và thợ chế biến chọn được nguyên liệu thay thế. Món chín dùng trong dinh dưỡng, bữa tối/hạnh phúc và chợ; raw milk/egg không ăn sống. TownIndustry dùng gỗ/than/than bùn thật theo số giây cháy, lưu nhiên liệu thừa, thiếu nhiên liệu giữ việc đang làm; làm trong giờ 08–17. Bếp ở nhà sở hữu được nhận làm trạm chung; Bến Lau có góc bếp công cộng và tự chế biến theo kho. Kho công cộng nhận tiếp tế có kiểm đủ đồ trong túi, đúng vị trí và trần số lượng, không nhận hàng ảo. Khởi tạo làng thêm40gỗ một lần, dùng hết phải tiếp tế. 19 ca sản phẩm/xưởng/bữa ăn/nông trại công cộng đạt; TypeScript đạt. Bốn icon sữa/trứng/lông/phân đã vẽ riêng bằng built-in image_gen, nguồn docs/art-map-upgrade/sources/{deer-milk,poultry-egg,rabbit-wool,manure}.png; prompts docs/art-map-upgrade/ranch-products-prompts.json. Bản bake160px và normal cùng alpha tại public/openworld-art/ranch-products, đã kiểm ảnh cuối; món đã nấu dùng lại icon nhóm nguyên liệu, chưa có tranh món riêng.


Đợt sổ làng/HUD: bảy tab Tổng quan/Cư dân/Xây dựng/Trồng trọt/Chăn nuôi/Kho & xưởng/Giao thương, nhớ tab hiện tại khi thao tác; dùng tablist/tabpanel, phím mũi tên/Home/End và focus rõ. Dừng/lưu thao tác giữ xây khi đổi tab. HUD gọn chỉ xuất hiện khi đã lập lãnh địa, cập nhật một giây/lần, ẩn khi tạm dừng/hang/ký ức/chết; bấm số liệu hoặc cảnh báo mở thẳng tab tương ứng. Cảnh báo lấy giường/thức ăn/luống khô/vật nuôi/chòi và nhiên liệu thật, tự hết khi khắc phục. Hiển thị công việc xưởng còn lại và sổ giao thương đọc được khi xa chợ. Hai ca logic cảnh báo đạt; TypeScript/Vite đạt, chưa kiểm bố cục trực tiếp trong trình duyệt. Bảng FR được cập nhật để không lẫn các mục nhật ký cũ với việc còn thiếu hiện tại.


Đợt công trình công cộng bốn hướng: vẽ riêng Nhà Hội đồng/Chợ/Kho trung tâm/Nhà ăn theo style-reference, thay pavilion/granary dùng chung trước đây. Bốn atlas2×2, bake16sprite và16normal, khung320/512/256/320px theo kích thước, chung chân .94 và cùng hệ số tỷ lệ trong từng atlas. Chợ vẫn extent27, lớn hơn nhà. Runtime chọn ảnh theo rotation cho công trình đặt và lớp mái đang xây; Bến Lau gọi cùng định nghĩa, hội đồng chọn hướng theo sân đã có. Không đổi vị trí nhà đã mua. Loader lấy đúng thư mục metadata, không cố tải ảnh mới từ farm-buildings. Đã bỏ6quầy đồ họa trùng với quầy có trong nhà chợ và dừng dựng lặp kho tại cùng tọa độ; cờ khối rời hội đồng được thay bằng chi tiết nằm trong sprite. Sửa riêng mặt sau kho để không dùng lại cửa chính. Nguồn atlas docs/art-map-upgrade/sources/village_*-atlas.png; prompts docs/art-map-upgrade/public-buildings-prompts.json và warehouse-rear-correction-prompt.json, built-in image_gen. Bản game public/openworld-art/public-buildings/manifest.json. Đã kiểm bản bake mặt chính bốn loại và mặt sau kho;6ca định nghĩa/hướng/alpha/kho-xưởng đạt; TypeScript đạt. Chưa nghiệm thu toàn cảnh Bến Lau hay mọi góc của mọi công trình: các nhà thường/chuồng/phòng khám/hạ tầng khác vẫn thiếu bộ ảnh bốn mặt.


Đợt chăn nuôi trực tiếp: mồi kiểm tra chênh cao và vật cản trước khi trừ thức ăn; bắt thú/tiếp cận chuồng kiểm tra độ cao người chơi. Thú săn mồi khi đến trại không bước xuyên vùng bảo hộ; dữ liệu mồi được kiểm tra khi khôi phục. Ba ca tích hợp AdventureSession xác nhận một phần mồi/thú, mở cổng mới nhận thú vào chuồng, không nhử qua vách/độ cao, thú săn mồi chỉ gây hoảng một lần/đêm và đèn bảo vệ trại. Cùng kiểm tra sprite hành động và an ninh chuồng:12ca đạt; TypeScript đạt. Chưa nghiệm thu đường đi qua mọi kiểu cổng hoặc toàn cảnh trong trình duyệt.


Đợt đường đi thợ xây: mục tiêu góp vật tư ưu tiên công trình ghim còn thiếu nguyên liệu, điểm đứng nằm ngoài footprint theo hướng xoay thay vì cộng cố định3ô. Công trình đã đủ vật tư giai đoạn không giữ người vận chuyển. Lịch thợ xây ra làm từ06:00 khớp cửa sổ vận chuyển. NPC yêu cầu đường mới khi tọa độ nơi làm/nhà/nhà ăn đổi dù cùng ca, tránh đứng tại địa điểm cũ sau đổi nghề/xây mới. Giữ hành vi góp vật liệu theo spec, không tự thay bằng hoàn tất miễn phí. Kiểm tra xây dựng/nhà ở9ca và TypeScript đạt; chưa duyệt chuyển động toàn cảnh.


Đợt lính canh đánh chặn: RealmWorld gọi guardDefend từ vị trí NPC đang tuần tra ngoài trời (không dùng tâm chòi như đòn đánh từ xa). Chỉ nghề guard hoạt động ban đêm, đánh slime đang hoạt động hoặc sói/cáo hoang trong3.2ô, cùng độ cao và không có vật cản giữa. Mỗi lính hồi đòn1.2giây; slime bị ngắt đòn, sói/cáo sống sót bỏ chạy. Không nhắm vật nuôi/hươu/thú hiền, không phát XP hay phần thưởng giết của người chơi; slime chết có cooldown tái sinh. Sáu ca hạ tầng/phòng vệ đạt, TypeScript và Vite đạt. Chưa duyệt hình ảnh animation lính đánh chặn hoặc toàn chuỗi tuần tra trong cảnh thật.


Đợt bộ chuồng bốn hướng: built-in image_gen vẽ3atlas2×2 riêng cho chuồng gia cầm/thú nhỏ/chuồng lớn theo style-reference. Bake12sprite+12normal, kích thước256/256/320, chân.94 và binaryalpha; tất cả bản cuối mặt trước đã xem. Chuồng lớn thôi dùng granary, gia cầm thôi dùng coop cũ; chuồng nhỏ dùng atlas mới, extent8 khớp nền8×8 thay4.4. Runtime player+BếnLau và bách khoa cùng FARM_BUILDINGS/FARM_BUILDING_ART, chọn đúng biến thểrotation. Nguồn docs/art-map-upgrade/sources/farm_*-atlas.png; prompt farm-pen-prompts.json; game public/openworld-art/public-buildings/farm_*.png. Bộ normal chỉ pháp tuyến phẳng cho sprite, không phải dựng khối3D. Chưa có duyệt toàn cảnh; máng/kênh/mái che/thùngủ vẫn cần hình riêng.


Đợt thương nhân định kỳ: lịch cân bằng ban đầu ngày1/4/7...08–18 (thiết kế chỉ nêu định kỳ, chưa chốt chu kỳ). Session kiểm lịch cả bán hàng và mua bản vẽ trước mọi thay đổi kho/tiền; UI báo phiên kế tiếp, giữ sổ xem được, khóa thao tác ngoài phiên. NPC thương nhân nông sản xuất hiện phía cửa chợ gần người chơi khi mở phiên, ẩn/không tương tác khi đóng hoặc mất chợ, dùng lịch tính từ ngày đã lưu không resetquota. Không ảnh hưởng các dịch vụ bán dụng cụ/thuốc cố định.5ca chợ gồm save/reload và mở lại ngày4 đạt, TypeScript/Vite đạt. Chưa duyệt NPC trực quan.


Đợt hạ tầng nông trại: built-in image_gen tạo4atlas gồm máng ăn-nước, kênh tưới, mái che sương giá, thùngủ. Bake16sprite+16normal,192px cho vật nhỏ/256px mái, chân.94, binaryalpha, đã xem4bảnfrontcuối. FARM_BUILDINGS cập nhật cả4 art keys, catalog/runtime dùng chung; máng/mái/thùngủ hiển thị ảnh mới, kênh dùng ảnh riêng trong icon/preview còn cảnh vẫn ground geometry nối lưới có nước động/cạn thật (không dán ảnh nước đầy cố định lên nền). Sửa nối kênh chỉ cùng cao độ<.25, đổi y cập nhật meshkênh. Nguồn docs/art-map-upgrade/sources/farm_*-atlas.png; prompt farm-infrastructure-prompts.json; ảnh game public/openworld-art/public-buildings/farm_*.png.4ca bảnảnh/địnhnghĩa đạt, TypeScript/Vite đạt; chưa duyệt toàn cảnh hoặc che khuất cây dưới mái.


Đợt nhà dân/trạmxá: hai atlas4hướng320px riêng, nhàdân thôi dùng house_hut, extent10 khớp nền10×8; trạmxá giữ nhận diện tiệmthuốc mẫu, thôi dùng pharmacy cũ. Sửa top-rightrear cho cả2atlas bằngimage_gen riêng, giữ revisions/prompt. BếnLau trạm xá gọi common publicBuilding, nhàdân người chơi dùng chung kiến trúc; bốn giường20×16 và tọa độ/snapshot nhà không thay. Bảnfrontcả2 và trạmrear đã xem sau bake, alpha/normal tấtcảhướng đạt. Nguồn docs/art-map-upgrade/sources/village_resident_house-atlas.png và village_herbal_clinic-atlas.png; prompt residential-clinic-prompts.json + residential-clinic-rear-prompts.json, built-in image_gen; ảnh game public/openworld-art/public-buildings/. Chưa nghiệm thu toàncảnh hoặc toàn bộ nhà ở sẵn củaBếnLau; không tuyên bố các nhà riêng trước đây đều đã đổi sang atlas này.


Đợt nhà BếnLau có sẵn: thêm resolver village-house-art.ts cho nhà public town:origin, dùng resident_house bốn hướng (hội quán dùng council), giữ bề rộng từng sân/nhà. Không đổi tọa độ, tier, sở hữu, căn đang ở hoặc đồ nội thất. Nhà đã mua và làng khác giữ art theo tier. Hướng cửa nhà public chốt theo góc ảnh; bỏ mirror tự động trên atlas có hướng để tránh lật cửa/ngói. Đoạn lát trong sân nối từ cửa thật đến cổng sân, rồi nối đường vòng cũ. Hai ca toàn bộ sân chuẩn/ngoại lệ sở hữu và năm ca nhà ở đạt; TypeScript/Vite đạt. Đây là đồng bộ nhánh render nhà public cũ, chưa có nghiệm thu toàn cảnh; các kiểu nhà public hiện chia sẻ hình resident theo kích thước, chưa có biến thể mái riêng từng style A–G.


Đợt bảo quản kho thực: FoodStorage theo dõi lô hàng bằng proxy stock, mọi tăng/giảm từ nông dân/chăn nuôi/xưởng/bữa ăn/chợ tự cập nhật FIFO; hàng mới không reset hàng cũ. Thời hạn cân bằng ban đầu sữa2ngày,trái4–6,trứng6,mónchín3–5,đồkhô/mứt14,hạtngũcốc20; hạtgiống/chấtliệu không hỏng. Đồng hồ và giấc ngủ age kho làng, kho trung tâm chậm.5, nhàcấp4 có hầm chậm.25; BếnLau public kho riêng cũng age theo kho có thật. Expired loại khỏi lượng thứcăn thật và ghi nhật ký, không sinh tài nguyên từ hỏng. RealmSnapshot foodAge lưu mỗi lô; dữ liệu lô bị chặn theo stock thật, savecũ nhận hàng mới mộtlần. UI tabKho hiện mức bảo quản và lô<2ngày; HUD báo<1ngày.19ca kho/chợ/bữaăn/public và15ca kho/HUD/xưởng/sảnphẩm đạt (4ca kho trùng giữa hai lượt), TypeScript/Vite đạt. Phạm vi là realm.stock, không phải tuổi hàng trong túi, rương nội thất hay đồ rơi; gửi lại từ túi hiện được coi hàng mới, nên chưa coi toàn bộ bảo quản qua mọi loại chứa đã hoàn tất. Chưa duyệt cảnh trực quan.


Đợt cà rốt/nấm trồng: thêm carrot_seed1800s, thu2–3carrot+1–2seed; mushroom_spawn2400s yêu cầu1phôi+2gỗ, chỉ lớn khi canopy>=.45 hoặc có mái, giữ gỗ sau thu hoạch/hồi2400s. Mái bảo vệ sương giá, cây nấm không còn dùng hình mầm lá. Bộ image_gen2atlas4giaiđoạn192px +iconcà rốt160px, tấtcảnguồn/prompt lưu docs/art-map-upgrade/cultivated-crop-prompts.json, game public/openworld-art/crops/manifest.json; đã xem bảnmature/iconcuối. Quầy giống bán2loại; cà rốt ăn/nhử/cho thỏ,lợn/nấu súp; súp dùng bếp+nhiênliệu, xưởng làng bật quy trình, mónăn/nhàăn/chợ/bảoquản cùng dữ liệu. Cập nhật nông dân trả đầy đủ cost gieo gồm cảgỗ, không chỉ trừ1hạt.19ca câytrồng/vụ/côngtrình/nôngdân đạt, TypeScript/Vite đạt. Nấm hiện trồng trên luống ngoài trời có bóng cây/mái, chưa mở trồng tronghang; không sinh nấmsáng khác loài. Súp mới dùng icon mónsúp cósẵn. Chưa duyệt toàncảnh.


Đợt chuỗi chế biến: xưởng làng có plank, tước lanh, chỉ lanh/bông, vải thô/bông, vải lanh thượng hạng và phô mai sữa hươu. Plank bật mặc định sau các quy trình cũ, người chơi bật/tắt các việc khác trong tabKho. Ngâm lanh dùng stream_water hoặc clean_water thật; chuỗi20thân+6nước=>1fine_linen (có phần dư sợi) qua3trạm/côngđoạn. Cheese2sữa+1muối,35s bếp+nhiênliệu, jobs/fuel lưu khi thiếu. Cheese ăn/nhàăn/bảoquản14ngày và chợ22; fine_linen chợ32, vải cũ cũng bán được. Thêm đơn thànhphẩm2cheese+2linen=>140đồng+5uytín, trả hàng trước, lưu khóa nhậnlại/ngày. Hai icon riêng image_gen160px đã xem bảncuối; prompt artisan-product-prompts.json, nguồn docs/art-map-upgrade/sources/{deer-cheese,fine-linen}.png, game public/openworld-art/ranch-products/. Điểm làm processor nhận thêm bếp/bểngâm/giádệt ngoài trời.18ca chuỗichếbiến/nhàăn/sảnphẩm và4ca chuỗi/đơnhàng đạt (3ca trùng), TypeScript/Vite đạt. Chưa duyệt toàncảnh côngnhân đi đến mọi trạm.


Đợt góp công trình qua kho: contributeConstruction hỗ trợ nguồn town riêng với nút UI, mặc định vẫn túi. Chỉ được dùng khi đã lập lãnh địa, có central_warehouse thật và công trình/người trong vùng60bước của nhà sở hữu;60 là bán kính cân bằng ban đầu đồng bộ vùng nôngtrại, không coi kho public BếnLau là kho cá nhân. Góp phần vật tư còn thiếu của đúng phase, trừrealm.stock thật, lưu spent/delivered; không đi qua túi và không cộng hai lần. NPChaul cũng lọc dự án có kho phục vụ trước khi ưu tiên ghim. Sửa contribute/work lấy độ cao người chơi đã cập nhật thay vì tin y của project mà UI truyền vào.12ca xây/nguồnkho/nângnhà đạt; đã thử xây đủ3phase từ kho, reload giữaphase, từ chối kho thiếu/lãnhđịa thiếu/xa/khácđộcao. Chưa nghiệm thu UI/cảnh đi lại thực.


Đợt bộ nhà cấp1–4: built-in image_gen4atlas2×2 riêng cho house_hut/cabin/stone_house/manor_house, bake256/320/384/448 tươngứng,16sprite+16normal. Bốn mặt chính đã xem sau bake, các atlasnguồn đã xem cả4góc. Nguồn docs/art-map-upgrade/sources/house_*-atlas.png, prompt house-tier-prompts.json, game public/openworld-art/public-buildings/. MaincreateHouse chọnorientedBuildingArt theo rotation, chung foot.94, bỏdịch0.7legacy; renderkeygồm tọa độ/hướng/tier để đổi ảnh khi bố trí lại và xóa ảnh khi khôngcònnhà. Loader không ghiđè ảnh mới bằng v8cũ; nhàcấp4 không bị metadatafarm1mặtghiđè. Nhà thứhai/nhàđãmua dùng cùng resolver hướng; báchkhoa cập nhật3entry cũ+thêmNhàLãnhđịa, sync-house-tier-art.mjs tái lập.13ca ảnh/nângnhà/hầm đạt, TypeScript/Vite đạt. Chưa duyệt tỷ lệ cửa/bậc ngoài trời toàncảnh.


Đợt kiểm kê/bách khoa: build-assets-catalog trước chỉquét vN/chapter-ui/origin-life, bỏcác packnôngtrại mới. Đã nhận farm-buildings/public-buildings/ranch-products/crops/hero-motion/landmark-25d/materials, ưu tiên FARM_BUILDING_ART/RANCH_ITEM_ART thật thay vì thưmục sort, aliascatalogIds qua đườngảnh để furn_* và artkeykhác tên cùnglink. Báchkhoa adventure-encyclopedia dùng e.image làmchính, aliaschọnđúngasseticon/world/normal. Phânloại icon+normal và spritesheet+normal riêng, không báo thiếuworld giả; hero-motion64frames/4cột/16hàng128px. JSON/CSV hiện804record gồm cảlịch sử, khôngcoi804là sốspriteđangdùng.3ca tấtcảregistry/iconalias/herosheet đạt, nodecheckJS đạt. HTTP localhost3011 adventure.html/adventure-encyclopedia.html/assets-catalog và cácảnhnhà_r3/cà rốt/phômai trả200 đúngMIME. Cập nhậtcontenthashJS đểtránhcache. HTTP và kiểmfile khôngchứngminh bố cụcảnh đãđẹp trongtrìnhduyệt.


Đợt chuyển chuồng: UI chọn chuồng đích cạnh nhau; session yêu cầu người chơi gần cả2chuồng ngoài trời, cùng cao độ, model yêu cầu đãthuần/cổngcả2mở/cùngloạichuồng/cònchỗ/cóbờnướcnếuloàicần. Chuyển cùng record RanchAnimal, giữ ID/tên/tuổi/no/nước/bạnbè/thuần/lastProduct/lastBred; không sinh thêm con hoặc hoàn lồng. Giữ thời hạn chặn sản xuất của con đã bị raid khi sangchuồng khác, lưu field theo animal để không reset cooldown qua di chuyển.11ca nhử/an ninh/chuyển/reload đạt; TypeScript/Vite đạt. Chuyển hiện cập nhật vị trí chuồng sau thao tác, chưa có hoạt cảnh dẫn thú đi từchuồng này sangchuồng kia.

Đợt cảnh xem: thêm FarmReview readonly (6hạ tầng, kênh nối lưới, cây trồng trưởngthành và4giaiđoạn càrốt/nấm), nút Nông trại; Toàn làng town-wide mởrộng góc camera/chunks đểkhôngchỉ thấy khu nhà. NativeCUA đã mở tabriêng và xem cảnh town thực: ảnh nhà mới/côngtrình trungtâm cóhiện, khôngcoiđólà nghiệmthu mọi khuvực. Cảnh farm/town-wide mới chưađược chụp kiểm vì người dùngnhấnEscape dừng ComputerUse. Không chạy browser trong lượt này.


Đợt khẩu phần hỗn hợp: RanchPen.foodStocks giữ loại thật và tổngfood; fill dự trữ3phần/mỗi con hiện có, phân ưu tiên món ít loài cạnh tranh, không nạp toàn bộ kho vào một loại rồi bỏ đói loài khác. advanceDay chọn đúng thức ăn ưa thích, không cho sóc ăn sợi của thỏ. Khoảnfood tổng từsavecũ chưa cóloạivẫn dùng được để khôngmất hàng cũ; hàng mới luôn cóloại, restore chặn tổng typed vượtfood/giớihạn, snapshotdeepcopy. UI hiển thị từng khẩu phần, rút thứcăn/nước chưa dùng về túi theo chỗ trống và đúngloại, không đổi thứcăn cũ khôngrõloạithành vật phẩm mới.16ca khẩu phần/husbandry/chuyển/public đạt, sau thêm rút máng4ca khẩu phần đạt(3trùng); TypeScript/Vite đạt. Chưa duyệt UI trực quan.


Đợt đồng bộ giếng/chòi canh: hoàn thiện atlas bốn hướng village_stone_well (256px) và village_watchtower (320px), ảnh/normal cùng alpha, pivot .94. Giếng trung tâm và ba giếng vòng ngoài Bến Lau dùng chung BUILDING_ARCHITECTURE với công trình tự xây; giữ nguyên vị trí và giới hạn cấp nước 4 nguồn. Icon furn_well và catalog chuyển sang ảnh giếng mới; chòi canh giữ nguyên vùng bảo vệ/nhu cầu vệ binh. Nguồn và prompt tại docs/art-map-upgrade/sources/{village_stone_well,village_watchtower}-atlas.png và well-watchtower-prompts.json. Đã xem bản bake cả hai; 5 ca bộ ảnh và 9 ca hạ tầng/catalog đạt, TypeScript và build đạt. Chưa xác nhận toàn cảnh làng trong lượt này.

Sprite làm vườn: bổ sung 64 khung sow/water cho Lam Nhi và Phong Du, đủ bốn hướng, nối thao tác gieo/tưới thành công. Tài liệu/ảnh xem trước ở docs/heroes/v3/farm-actions.md và farm-actions-preview.png. Không thay hệ trang phục ghép.


Đợt liên kết giếng–kênh: giếng vật lý cấp tối đa12 phần/ngày từ06h, ưu tiên kênh trong6bước cùng cao độ rồi truyền qua đoạn kênh liền cạnh2bước; không truyền qua khoảng hở hay bậc cao khác. Nước dư được nông dân/người chăn/thợ chế biến đang làm việc đưa vào kho, cùng hạn mức với kênh, bỏ lần cộng nước riêng của TownIndustry trong session. Làng chỉ có nông dân vẫn lấy được nước. Ngân sách ngày toàn hệ và lượng còn trong từng giếng được lưu; thu/đặt lại giếng không tái sinh hạn mức, bản lưu cũ đã nhận nước hôm nay không được nhận lại. Bể8phần, tưới8ô và nạp/rút tay vẫn dùng nước thật. UI kênh giải thích nối giếng.16ca mục tiêu cấp nước/nông nghiệp/xưởng đạt; TypeScript, Vite và version tài nguyên đạt. Chưa nghiệm thu trực quan toàn bộ hệ thống.


Đợt sổ kho/sản lượng: StockLedger ghi nhập/xuất/chênh lệch thực theo vật phẩm, gộp theo ngày và giữ7ngày. Callback ở kho chung bắt nộp/nhận hàng, thu hoạch, đầu vào/đầu ra chế biến, ăn, xây dựng, giao thương và thực phẩm hết hạn; không suy diễn sản lượng từ số dư. Nạp kho ban đầu và restore không phát sinh nhập giả. Lịch ngày theo mô phỏng, hai kho lãnh địa/Bến Lau tách biệt; snapshot lưu bản sao và kiểm dữ liệu lịch sử mà không sửa tồn kho. Bảng chi tiết trong Kho & xưởng và kho công cộng tại dịch vụ gửi đồ, có chọn ngày và cột nhập/xuất/chênh lệch, cuộn ngang trên màn nhỏ. Đây là sổ vật phẩm, không thay sổ tiền chợ. Kiểm mục tiêu sổ kho/tuổi hàng/xưởng/nông trại công cộng đạt; TypeScript và Vite/version đạt. Chưa duyệt trực quan giao diện trong lượt này.


Đợt xưởng sản xuất và xem cảnh: đã xem toàn Bến Lau và nông trại trên Chrome; ghi nhận cối xay giữa làng còn ảnh cũ. Tạo ba atlas bốn hướng village_windmill384px/village_smithy256px/village_craft_bench256px bằng built-in image_gen, nguồn trong docs/art-map-upgrade/sources; prompt production-buildings-prompts.json. Dùng chung architecture, itemArt, forest-catalog và bộ ảnh runtime, giữ cối xay cao hơn nhà dân. Bàn trong nhà dùng pivot .94 và lưới pixel của ảnh mới. Đã kiểm bản bake,9ca ảnh/catalog và TypeScript/build đạt. Lượt xem lại ảnh sau thay bị người dùng nhấn Escape, không ghi nhận đã duyệt cảnh cuối.

Đợt nông dân xới ruộng thật: bỏ sản lượng quả mọng/thức ăn cộng ảo mỗi ngày cho nông dân ít luống. Sổ ruộng thêm chọn giống và giao ô đang đứng quanh kho trung tâm32bước/cùng bậc đất, trong vùng nhà sở hữu60bước, kiểm đất/biên công trình/nhà/móng và hạn mức làng. Dấu ruộng pendingTill lưu trong FarmPlot, hiện nền mờ, chưa gieo được trước khi nông dân xới; có thể hủy không mất vật tư. Nông dân08–17 xới, bón trước gieo nếu kho có phân, gieo trả đủ giống/vật tư, tưới/thu bằng mô hình hiện có. Kiểm lại đất khi bắt đầu xới, không xới xuyên vật cản mới. Chỉ thu hoạch thật mới nhập nông sản.20ca mục tiêu ruộng/lịch/vòng đời/sổ kho đạt; chưa duyệt tương tác UI trong cảnh thật.


Đợt thông tin nhanh trong cảnh: bổ sung inspectWorkAt chỉ đọc và panel giấy da #d9c48d/chữ #382c21 bám con trỏ. Luống hiện cây, bốn giai đoạn, độ ẩm, phân, thời gian đủ điều kiện, đóng băng/thiếu bóng/chờ xới; chuồng hiện sức chứa, thức ăn/nước, chỉ số trung bình, sản phẩm và phân; móng hiện giai đoạn, thanh góp vật liệu, vật tư thiếu và thời gian xây khi đủ vật liệu. Kho/đàn công cộng Bến Lau tách khỏi tài sản người chơi. Móng và chuồng dùng diện tích xoay đã lưu, không hiện xuyên bậc đất/nhà/hang. Tắt khi trỏ ra ngoài, mở giao diện, chết hoặc đặt công trình; không bắt sự kiện chuột của người chơi. Nội dung DOM chỉ cập nhật khi thông tin đổi, thanh sinh trưởng làm tròn phần trăm.5ca đọc dữ liệu/tiến trình/bản công cộng/xoay/khoảng không gian đạt, TypeScript/build đạt; chưa duyệt trực quan tooltip trên trình duyệt.


Đợt sửa đặt nội thất: thay chặn theo architectureFor bằng quy tắc placement của catalog, nên bàn thao tác chung với Bến Lau vẫn đặt được trong nhà, còn lò rèn/giếng/cối xay/chuồng và nhà dân giữ quy định ngoài trời. Thêm canPlaceKind/bedCapacity dùng chung giữa preview và đặt đồ, chặn giường vượt sức chứa trước khi trừ nguyên liệu hoặc đồ đóng gói; kiểm kết quả thanh toán và hoàn lại vật tư nếu đặt thất bại. Furnishing lưu rotation0..3, restore bản cũ mặc định0; InteriorWorld chọn đúng mặt và dựng lại view khi hướng thay đổi. Di chuyển giữ đồ trong rương, ID và trạm đang làm, không chặn việc dời giường trong nhà đã đầy giường.13ca nội thất/nhà dân/homestead đạt; TypeScript/Vite/version đạt. Chưa duyệt thao tác giao diện trong cảnh thật.


Đợt trạm xá công cộng: useClinic chọn realm.stock của công trình riêng hoặc villageAgriculture.realm.stock của trạm Bến Lau, không lấy nhầm thuốc cá nhân khi kho công cộng rỗng. Giải độc tiêu1antidote; hồi sức tiêu1bandage đúng kho và ghi sổ xuất thật, khỏe mạnh không tiêu thuốc. Bảng nút ghi rõ nguồn kho; cho tiếp tế bandage/antidote qua kho công cộng bằng đồ túi thật, có lưu. Chăm sóc và tiếp tế kiểm cao độ người chơi đã cập nhật, không tin y công trình mà UI truyền vào.4ca mục tiêu đúng kho/thiếu thuốc/tồn kho/restore/khác bậc đạt; TypeScript/Vite/version đạt. Chưa duyệt tương tác trạm xá trong cảnh thật; không bổ sung hệ sát thương NPC mới ngoài thiết kế đang có.


Đợt vệ binh công cộng Bến Lau: bổ sung2người gác vào dân số lưu (6nông dân+2chăn nuôi+2vệ binh), guardRosterVersion di trú một lần, không hồi sinh vệ binh đã tuyển sang làng người chơi. Tuyển công dân công cộng giữ nghề đang có, không đổi vệ binh/người chăn thành nông dân. publicResidentWork phân điểm làm theo nghề thật, đội gác nhận điểm ngoài chân chòi và dùng npcSchedule tuần tra18–06; nhận nhà công cộng và cơ chế guardDefend có khoảng cách/cao độ/vật cản/cooldown. Bỏ giả định mỗi chòi công cộng tự có một người trực; vùng bảo vệ và đèn chòi lấy publicStaffedTowers theo dân số gác thật, không mượn vệ binh riêng. Đèn đường độc lập vẫn bảo vệ12bước. Sổ kho Bến Lau hiện người gác/chòi được trực. Bữa tối khởi tạo ở ngày muộn tính theo dân số thật thay vì cứng4phần.18ca mục tiêu public guards/nông trại/hạ tầng/sổ kho đạt; TypeScript/build/version đạt. Chưa duyệt chuyển động gác trong cảnh thật ở lượt này.


Đợt chuỗi làng hai ngày: thêm kịch bản dùng đồng hồ AdventureSession,4cư dân, ruộng giao xới/cà rốt, giếng, gia cầm/máng, bếp, thùng ủ và nhà ăn; lưu/tải lại giữa ngày2, không ép tăng trưởng cây hay sản phẩm. Kịch bản phát hiện chăn nuôi chỉ thu hàng trước bước sinh sản phẩm nên trứng/phân chậm một ngày. Husbandry.advanceDay thêm callback sau sản xuất; session chỉ thu tiếp ở đúng chuồng mà người chăn đã chăm, giữ hạn mức lượt, không tự thu khi thiếu worker/máng. Trứng/phân đi vào kho đúng ngày để làm trứng luộc/ủ phân; log tuổi/kho lưu đúng ngày, không nhân sản phẩm khi update hoặc reload. Kịch bản xác nhận đúng2trứng/2phân từ2con qua lần lưu; chế biến có nguyên liệu/nhiên liệu thật,2bữa tối và số đàn giữ nguyên.11ca riêng biệt chuỗi/husbandry/live đạt (9ca nền+2ca chuỗi), TypeScript/build/version đạt. Đây là kiểm mô hình runtime, không thay cho duyệt camera/đường NPC thực trong trình duyệt.


Đợt sắp xếp công trình: chế độJ có nút Xoay90° cho kiến trúc có bộ ảnh bốn mặt; kiểm diện tích/cao độ/tầm và quyền sở hữu trước đổi hướng, giữ ID/vật tư/kho/đơn trạm. Controller dựng lại view khi kind/hướng đổi (vị trí vẫn cập nhật liên tục); RealmWorld signature nhà sở hữu nhận cảtọa độ/hướng. RanchPen lưu rotation, di chuyển cập nhật tọa độ/bờ nước ngay, xoay cập nhật hướng ngay; vùng nhận thú và lộ trình đi trong chuồng dùng kích thước/hướng mới. Không cho dời chuồng có vịt/hải ly ra khỏi bờ nước; nhà dân đồng bộ phòng ngay sau dời/xoay. Bản đồ đạt256công trình vẫn cho sắp xếp đồ cũ, chỉ chặn xây thêm.5ca sắp xếp và các ca nền nội thất/diện tích/chăn nuôi đạt, TypeScript/build/version đạt. Chưa duyệt nút xoay mới trong trình duyệt.


Đợt đèn đường dùng chung: tạo village_lamp_post atlas4hướng bằng built-in image_gen theo style-reference, nguồn docs/art-map-upgrade/sources/village_lamp_post-atlas.png, prompt village-lamp-prompts.json. Bake256px/cạnh, normal khớp alpha, mask emissive chỉ chọn kính lam từ ảnh nguồn, không phủ sáng gỗ/đá. PUBLIC/FARM metadata nhận glow, loader nạp4mask, civic-lamp dùng chung cường độ ban ngày/đêm; không thêm point-light. Bến Lau bỏ cặp blue-lantern-p2/glow riêng ở cột đèn chính, dùng cùng art với người chơi; các đèn chợ giải alias cùng metadata/foot.94 để không nổi chân. Icon/codex/catalog đồng bộ. Đã xem bản bake và mask; các ca lamp/atlas/catalog đạt, TypeScript/build/version đạt. Chưa duyệt hình đèn mới trong cảnh ban đêm trên trình duyệt.

### Sprite công việc nối thao tác thực tế
- Lam/Phong có 3 hành động till/feed/build, 96 khung mới, dùng chung khớp trang phục.
- Xới đất thành công chọn till; cho ăn thành công chọn feed; giữ xây chỉ kích hoạt build khi work/phase tăng. Không khởi động lại hoạt ảnh mỗi 100ms.
- Khi bảng lãnh địa tạm dừng: chỉ chạy hoạt ảnh feed/build, không chạy vật lý/chuyển động/đồng hồ; không cho hoạt ảnh chiến đấu chạy nhờ bảng.

### Lao động công cộng thực tế và hướng thân nhân vật
- Bến Lau chuyển một nông dân hiện hữu thành thợ chế biến, giữ tổng 10 người; bản lưu có version, không tạo lại người đã tuyển. Xưởng chỉ chạy theo số thợ chế biến và bữa ăn thực; chăm/gom chuồng phụ thuộc người chăn nuôi.
- Thợ chế biến đi tới trạm công cộng; thưởng hạnh phúc áp dụng thời gian chế biến, vẫn tiêu nguyên liệu và nhiên liệu thật.
- Góc nghiêng nhân vật: nẹp áo, cổ áo và mũi giày theo cùng hướng trái/phải của đầu, tránh thân đọc như quay ngược.

### Đồng bộ thưởng hạnh phúc cho lao động
- Thợ xây nhận townWorkEfficiency: bốn vật liệu/chuyến cơ bản, thưởng 20% tích lũy phần lẻ chỉ trên chuyến có vật liệu/công trình hợp lệ. Năm chuyến đủ hàng chuyển 24 thay vì 20. Phần lẻ lưu/khôi phục cùng cursor giờ, không thưởng khi thiếu người/kho/hàng. Thợ xây vẫn chỉ góp vật liệu, không tự hoàn tất pha thi công.
- Thợ chế biến nhận hiệu suất 1–1.2 theo hạnh phúc, tính trên tiến độ công việc thực, giữ kiểm nguyên liệu, trạm, người làm và nhiên liệu. Công cộng Bến Lau dùng cư dân processor thực.
- Kiểm tra: 16 ca xây móng/kho/chu trình thị trấn/chế biến đạt; TypeScript đạt. Chưa coi đây là nghiệm thu toàn bộ spec hoặc cảnh trực tiếp.

### Đối chiếu cảnh trực tiếp 04/12
- Khởi động lại source cổng 3011; mở openworld-scenes.html trong trình duyệt thực. Chờ cảnh Làng báo Cảnh đã sẵn sàng rồi xem ban ngày và 22:00 bằng thanh giờ.
- Quan sát: nhà mới, cối xay mái xanh và cánh buồm lớn, chòi canh, đèn cột hiện trong cảnh; đèn/bảng treo sáng khi chuyển 22:00. Nông trại xem riêng hiển thị ba chuồng, mái che, máng, bể ủ và các cây trồng.
- Bỏ nhãn thử nghiệm Trang trí chợ 2/3 hình riêng; thay số cư dân/luống/chuồng thực của Bến Lau, chỉ cập nhật DOM khi nội dung đổi.
- Lượt này chỉ đối chiếu hình; chưa kiểm trực tiếp UI xây dựng, thuần hóa, chiến đấu, vào nhà hay khẳng định toàn spec hoàn thành.

### Nhà ở: điểm hồi sinh theo hướng cửa
- Sửa hồi sinh ở z+3.4 cố định: dùng hướng cửa và bán kính 3.7×scale từng cấp nhà để nằm ngoài chân nhà. Ưu tiên trụ dịch chuyển vẫn giữ; nếu không có nhà chính thì dùng nhà thuộc sở hữu đầu tiên. Nhà dân/hầm không thành điểm hồi sinh.
- Nhà sở hữu cũ chưa có rotation dùng cùng hướng mặc định khi vẽ và hồi sinh; không đổi đồ hoặc phòng của bản lưu. Menu tử vong nhận đúng trường hợp nhà mua trong làng.
- 16 ca kiểm nhà ở/nội thất/hầm/nâng nhà đạt, gồm 4 cấp × 4 hướng sau tải lại và giữ nguyên đồ rương. TypeScript đạt. Chưa xác minh mọi vật cản thiên nhiên quanh điểm hồi sinh bằng chơi trực tiếp.

### Tương tác nông trại theo bậc địa hình
- Tưới, bón phân, nâng luống, giao/nhận luống và nạp/rút kênh kiểm cả khoảng cách ngang lẫn cao độ thực của người chơi. Không tiêu đồ khi đứng trên bậc đất khác; tưới không hoạt động khi tử vong.
- Máng ăn liên kết chuồng cùng cao độ, áp dụng chung cho nạp tay, chăm tự động và khẩu phần ngày. Không dùng máng trên vách phía trên/dưới chuồng.
- 19 ca kiểm cao độ/vòng đời cây/chuồng/chu trình thị trấn đạt; TypeScript và build đạt. Kiểm mô hình chưa thay cho duyệt thao tác trực tiếp.

### Bến Lau: đồng bộ kích thước, nền và đường theo yêu cầu
- Bỏ sai số co giãn từng sân; chòi/nhà gỗ/nhà đá dùng hình riêng theo cấp và kích thước cố định 6.8/9.18/11.56; hội đồng 14, chợ 27. Cùng loại cùng kích thước, vẫn có đủ bốn hướng.
- Một cao độ chung phủ khu ở, các khu công cộng và hành lang nối; chuyển tiếp mềm ngoài rìa. Đồ, dự án, luống và chuồng cũ trong vùng san được cập nhật cao độ; không xóa nội thất/ID. Áp dụng cảnh Bến Lau cả địa hình cũ và mới.
- Mạng đường nối cửa nhà, cổng sân, cổng khu công cộng và điểm tiếp cận từng công trình dịch vụ. Đi vòng va chạm nhà và vườn; mở khe hàng rào theo đường, bỏ cả hình và collider ở chỗ mở. Xác minh liên thông lần nữa sau khi dựng collider hàng rào cuối.
- Mặt lát đá liền .96 ô, không rải bỏ viên ngẫu nhiên; batch instancing, vẫn đăng ký vào communityRoads để giữ tăng tốc20%.
- Cảnh thực đã xem ban ngày, nền dựng xong: nhà phân loại rõ, mặt đường mới hiện trong làng. Trước khi thêm các điểm dịch vụ chi tiết, 34/34 cửa nhà/cổng khu nối được sau kiểm collider; số điểm dịch vụ hiển thị từ dữ liệu thật. 16 ca mục tiêu kích thước/nền/đường/nhà/nông trại đạt; TypeScript và build đạt.

Kết quả đối chiếu cuối trong trình duyệt sau khi thêm điểm tiếp cận dịch vụ: cảnh báo Cảnh đã sẵn sàng, 50/50 lối vào nối đường qua kiểm va chạm cuối. Bao gồm cửa/cổng sân/khu và công trình công cộng. Không dùng con số 34 cũ để thay cho phạm vi đã mở rộng.

### 04/12 — nối các đoạn đường bị công trình cắt
- Nối các thành phần đường quy hoạch bằng đường vòng ngắn qua ô trống trước khi thêm lối vào từng sân; tránh báo lối vào hợp lệ trên một đoạn đường cô lập.
- Test hồi quy: đường thẳng bị khối nhà cắt giữa vẫn nối cả hai lối vào về một mạng; không lát xuyên vật cản.
- Đã chạy 7 kiểm tra village-renewal và TypeScript. Chưa xác nhận lại toàn cảnh quy hoạch mới bằng trình duyệt; chưa coi toàn bộ hệ thống hoàn tất.


### 04/12 — trạm xá chăm sóc cư dân
- Lưu sức khỏe, thể lực và nhiễm độc trên từng cư dân; bản lưu cũ mặc định khỏe mạnh. Chuyển cư dân Bến Lau sang lãnh địa giữ tình trạng.
- Vệ binh giao chiến bị hao thể lực/bị thương; khi không đủ sức thì ngừng đánh. Cư dân cần chăm sóc chọn trạm xá làm điểm đến.
- Trạm xá mở 06–18, mỗi giờ dùng thuốc giải độc/băng gạc thật của đúng kho công cộng hoặc kho lãnh địa; không tiêu hao thuốc cho người khỏe, không điều trị trùng giờ sau tải lại. Ban ngày có phục hồi tự nhiên nhẹ và nghỉ thể lực.
- Bảng cư dân hiển thị tình trạng. 3 kiểm tra trạm xá, TypeScript và build đạt. Chưa kiểm chứng chuyển động đến trạm xá trong cảnh chơi.


### 04/12 — kiểm tra cảnh làng và sức lao động
- Đã mở cảnh town trên trình duyệt: hiển thị quảng trường hồ Artemis, cửa hàng vòng trong, nhà/sân vòng ngoài; 10 cư dân, 125 luống, 2 chuồng, 37/37 lối vào nối đường. Console không có lỗi. Đã bật Chuyển động; chưa xác minh cận cảnh mọi tia nước.
- Sức khỏe/thể lực thấp loại cư dân khỏi số lao động làm ruộng, xây dựng, chế biến, chăm chuồng, lấy nước và số vệ binh bảo vệ. Giữ nguyên số dân/giường/nhu cầu ăn.
- Test tích hợp: nông dân kiệt sức không tiêu nước; điều trị rồi tiếp tục tưới đúng từ kho. Tổng 11 kiểm tra clinic + village-renewal và TypeScript đạt.


### 04/12 — chuồng kín theo thanh rào xoay
- Thay flood-fill ô rào đặc bằng flood-fill không gian đi được quanh thanh rào có hướng. Chỉ rào/cổng đóng ở cùng bậc đất mới chặn; tính cả bán kính di chuyển của thú.
- Cache bảo vệ chuồng theo cả rotation: xoay rào lập tức tính lại. Rào xoay sai nhưng vẫn chiếm cùng các ô không còn tạo bảo vệ giả.
- 6 kiểm tra ranch-security đạt (kín/mở cổng, sai hướng, khác cao độ, dữ liệu con giống/lồng, đợt quấy phá và bắt/thả), TypeScript và build đạt. Chưa kiểm thao tác xoay chuồng trong trình duyệt.


### 04/12 — chuồng thú nhỏ và chuỗi thuốc công cộng
- Bến Lau có thêm vườn thỏ/sóc (68,42), đủ ba loại chuồng theo thiết kế; khu mới trên cùng nền phẳng, có lối nối đường riêng và máng chung.
- Đàn khởi tạo một lần: hai thỏ, hai sóc; dùng chăm sóc/thức ăn/nước/sản phẩm thật và không tạo thêm sau streaming/tải lại.
- Xưởng công cộng nhận công thức băng lông thỏ: 2 lông + 1 dây -> 1 băng tại bàn thao tác. Kiểm chuỗi chăm thú -> gom lông vào kho -> thợ chế biến làm băng -> trạm xá tiêu băng để chữa cư dân. Không sinh thuốc miễn phí.
- 14 kiểm tra village-agriculture + village-renewal đạt, TypeScript và build đạt. Chưa kiểm hình khu thú nhỏ mới trong cảnh.


### 04/12 — sửa phân hữu cơ theo thiết kế mới nhất
- Phân ủ thường và phân giàu đạm đều giảm 35% thời gian lớn, thêm một sản phẩm chính, không thêm hạt giống; chỉ bón một lần/vụ và giữ khi lưu. Trước đây phân thường còn thông số 25% và không tăng thu hoạch.
- Cập nhật mô tả catalog/bách khoa từ nguồn JSON; bộ sinh runtime xác thực 447 mục. Test mới kiểm phân thường, thời gian, sản phẩm và tải lại.

### 04/12 — nghiệm thu luồng cơ bản và đường ngoại vi
- Đã thao tác trên adventure.html bằng UI: T -> Xây dựng -> Đặt móng hiển thị khung/nhãn đúng; R đổi Nam sang Đông; B hủy. T -> Trồng trọt -> Ra làm vườn đóng sổ và bật chế độ V đúng. Không đặt/tiêu vật liệu thử vào bản lưu người dùng. Console không lỗi.
- Đã xem town-wide sau thêm khu thỏ: 10 cư dân, 125 luống, 3 chuồng, 40/40 lối vào nối đường; console không lỗi.
- Phát hiện nền đường ngoại vi còn chuyển bậc. Tách ORIGIN_OUTSKIRT_ROADS dùng chung cho lát và làm phẳng địa hình, giữ hai bước vai đường bằng nền làng, chuyển tiếp mềm ở ngoài. Test lấy mẫu toàn chiều dài từng tuyến và hai vai đường đều cùng cao độ; 8 ca village-renewal, TypeScript/build đạt. Cần xem lại ngoại vi sau sửa nền.


### 04/12 — vị trí bản lưu sau đổi quy hoạch
- Sau khi Bến Lau dựng xong và bắt đầu chơi ngoài trời, kiểm vị trí một lần. Chỉ khi đè collider công trình/hàng rào làng mới chọn ô trống, ưu tiên đường gần nhất, trên cùng bậc đất và cao hơn mặt nước; kiểm cả vật cản thế giới trước khi chuyển.
- Không thay vị trí hợp lệ, không xử lý trong nhà/hang/ký ức, không dời công trình hay đồ lưu. Không tìm được chỗ thì giữ nguyên thay vì dịch chuyển vào vật cản.
- 3 kiểm tra vị trí đạt, TypeScript và build đạt. Chưa chạy tình huống tải save bị chắn trực tiếp qua UI.


### 04/12 — xem cận hồ phun ngày/đêm
- Trang xem cảnh có thanh Thu phóng 0,5–3 lần, giữ nguyên góc nhìn 2,5D. Đã thao tác UI ở 2,9 lần và đổi giờ sang 21:30; tượng Artemis/vải xẻ/hoa văn ánh kim, bốn tia nước và mặt hồ hiển thị, nước sáng ban đêm. Console không lỗi shader/asset.
- Nước có shader mask dịch mẫu theo thời gian và gợn, hạt nước cập nhật riêng; không dịch UV tượng/đá. Ảnh chụp tĩnh không dùng để khẳng định toàn bộ chuyển động đã nghiệm thu.
- TypeScript/build đạt sau thêm thanh zoom. Toàn bộ hệ thống vẫn chưa chốt hoàn thành; còn các thao tác xây/nâng nhà và chăn nuôi cần nghiệm thu trực tiếp theo bảng hiện tại.


### 04/12 — tiến độ công trình ngay trong cảnh
- Giữ hình móng/khung/mái hiện hành và thêm dải tiến độ phía trên công trình, một đoạn cho mỗi giai đoạn thật. Phần góp vật liệu chiếm 70%, phần xây ba giây chiếm 30%; chỉ hoàn tất giai đoạn mới tô đầy xanh.
- Màu vàng khi chưa đủ vật liệu, lam khi sẵn sàng/đang xây, xanh khi xong. Cập nhật theo delivered/work mà không dựng lại sprite mỗi nhịp.
- Đây là cải thiện UI trong cảnh, chưa phải vẽ lại nguồn sprite các giai đoạn. TypeScript và build đạt; chưa duyệt trực quan thanh tiến độ.


### 04/12 — bản xem trực quan giai đoạn xây
- Thêm nút Giai đoạn xây và scene=construction trên trang xem cảnh. Dùng ConstructionProjects đặt/góp/xây để tạo ba trạng thái và ConstructionView của game để vẽ, không lưu/không sửa túi hay thế giới chơi.
- Đã mở qua UI: móng thấp, khung gỗ và mái rơm hiện ba trạng thái khác nhau, dải tiến độ nằm phía trên, không chìm đất. Console không lỗi. Đây là kiểm hình bằng bộ dựng thật, chưa phải nghiệm thu thao tác trả vật liệu/giữ xây trong bản chơi.
- TypeScript và build đạt. URL: /openworld-scenes.html?scene=construction.


### 04/12 — chuyển vật phẩm qua kho thật
- Gom hai nút chuyển vật phẩm (dịch vụ kho Bến Lau và tab Kho) vào AdventureSession.transferTownStock. Chỉ gửi/rút ngoài trời cạnh kho trung tâm thật, cùng cao độ, không thực hiện khi chết/trong nhà/hang; kiểm lượng nguyên, túi trống/đầy và trần kho trước khi trừ.
- Kho gửi riêng ở Bến Lau và kho lãnh địa cùng là tài sản người chơi; không rút nhầm kho công cộng Bến Lau. Sổ thu/chi cập nhật đúng ngày. UI giải thích điều kiện vị trí; gửi tối đa10 thay vì ép đủ10.
- 3 kiểm tra chuyển kho đạt, TypeScript/build đạt. Tuổi hàng vẫn chỉ được mô phỏng trong kho chung; chưa thêm tuổi túi/rương riêng, không tuyên bố đã xử lý vòng rút/gửi làm mới tuổi.


### 04/12 — lịch chữa trị và hướng cửa cư dân
- Tách điểm nghề khỏi trạm xá. Lịch NPC ưu tiên khám khi mở 06–18, người không đủ sức về nghỉ; vệ binh còn sức tiếp tục tuần tra đêm ở khu trực thật, không đi vòng quanh trạm xá do điểm nghề bị thay.
- Sau điều trị, lịch tự quay lại nghề đã phân. Đích trạm xá theo hướng cửa và đích về nhà lấy từ cửa thật của Residence, không mặc định luôn phía nam.
- 10 kiểm tra clinic/housing đạt; TypeScript/build đạt. Chưa xác nhận trực tiếp cảnh NPC bị thương đi khám qua UI.


### 04/12 — hàng rào một ô một thanh
- Hàng rào sân nhà và khu công cộng dùng module fence-grid: mỗi thanh đúng hai bước (một ô), không co giãn thanh cuối. Cửa giữa chừa một/hai ô để hai bên đều ghép nguyên thanh; giữ các hướng xoay.
- Va chạm rào làng dùng ba điểm dọc mỗi thanh như rào xây tay, thay hai điểm sát giữa để chặn phần đầu thanh.
- 10 kiểm tra fence-grid/village-renewal, TypeScript/build đạt. Đã mở cảnh town sau sửa, 40/40 lối vào nối đường và console không lỗi, sân/cổng hiển thị bình thường.


### 04/12 — va chạm thân công trình công cộng
- Thêm architectureBodyColliders dùng chung cho thân chợ, hội đồng, kho, nhà ăn, trạm xá, cối xay, chòi và nhà dân theo hướng xoay. Dải hình tròn phủ thân ảnh thay điểm nhỏ giữa; vùng sân/đặt móng không bị biến thành tường. Chuồng và bàn thao tác giữ kiểu va chạm riêng.
- Người chơi và đường đi NPC dùng cùng vùng chặn, cache theo loại/vị trí/hướng để không dựng lại mỗi khung. Cửa phía trước giữ trống.
- Hai kiểm tra phủ thân/cửa bốn hướng đạt, TypeScript/build đạt. Đã mở cảnh sau sửa: 40/40 lối vào nối đường, console không lỗi.


### 04/12 — nghiệm thu hình nhà dân/manor/hầm
- Trang xem cảnh thêm Nhà Lãnh địa (scene=4), Nhà dân 4 giường (scene=residents), Hầm bảo quản (scene=cellar), dùng InteriorWorld thật và không lưu.
- Đã xem qua UI: nhà dân20×16 có bốn giường, rương/thùng và lối ra; manor40×30 có bốn phòng/hành lang/thang; hầm16×12 có rương, thùng và thang. Chuyển liên tiếp manor->hầm không còn giữ nền/vách cũ; console không lỗi.
- InteriorWorld theo dõi cả loại phòng và kích thước thay vì chỉ tier. Test chuyển cùng tier18->20 và40->16 đạt; kiểm manor/housing, TypeScript/build đạt. Chưa thay kiểm hình bằng lời khẳng định đã đi lên/xuống thực tế trong bản chơi.


### 04/12 — độ bền và sửa công trình ngoài trời
- Bổ sung condition/weatherWearDay trên công trình đã đặt. Save cũ mặc định100%; dữ liệu ngoài phạm vi được giới hạn. Mưa/tuyết sau06h giảm2% tối đa một lần/ngày; chuồng bị quấy phá giảm12% tối đa một lần/đêm theo cursor raid. Không tự xóa công trình/đồ bên trong; độ bền dừng ở10%.
- Cầm búa đá, đứng gần/cùng bậc đất, trả2gỗ+1đá, hao1bền búa và3thể lực để sửa25%. Tab Xây dựng hiển thị sửa, HUD cảnh báo khi dưới70%.
- J ghi rõ Dỡ/thu hồi vật liệu khi chọn đồ hao mòn; dỡ trả floor(chi phí×50%×độ bền) tại chỗ, không biến thành furniture mới100%. Công trình nguyên vẹn giữ cơ chế đóng gói cũ. Rương chứa đồ, chuồng có thú, đơn chế tạo và nhiên liệu/nước vẫn chặn thu dọn như trước.
- 9 kiểm tra condition/overview/town-cycle đạt, TypeScript và build đạt. Chưa nghiệm thu thao tác sửa qua UI. Hệ này hiện áp dụng structures người chơi, chưa áp dụng độ bền cho nhà chính/Residence hoặc công trình công cộng Bến Lau.


### 04/12 — đồng bộ độ bền nhà và Bến Lau
- Nhà chính, Residence ngoài trời và công trình Bến Lau dùng cùng condition/weatherWearDay/sửa bằng búa-vật liệu. Không tính hầm như mái nhà ngoài trời; nhà dân có Structure được đếm một lần, không hao mòn trùng metadata Residence.
- Public building conditions lưu riêng trong VillageAgriculture theo ID; khi streaming dựng lại, gắn trạng thái cũ vào công trình mới, không hồi100% miễn phí. Bản lưu cũ không có điều kiện vẫn100%.
- Tab sửa liệt kê mục tiêu thống nhất (nhà/công trình riêng/công trình công cộng gần). Tài nguyên sửa lấy túi người chơi, không tự rút kho công cộng.
- 19 kiểm tra condition/house-projects/village-agriculture đạt, gồm sửa nhà giữ rương/đồ và tải lại công trình công cộng giữ độ bền/cursor thời tiết. TypeScript/build đạt. Chưa thao tác sửa công trình qua UI.


### 04/12 — thú hoang ăn ruộng không được chắn
- Nối rabbit/boar với mục3.3 thiết kế v2: tìm ruộng cà rốt/lúa mì/quả mọng/cỏ từ giai đoạn thân lá, đi tới bằng AI và chỉ ăn khi ở sát, cùng bậc, đường tiếp cận không bị rào/vật cản chặn. Nhử bằng mồi có ưu tiên trước việc tìm ruộng.
- Mỗi con và mỗi luống tối đa một lần/ngày, giữ cursor qua save; không cộng thu hoạch/hạt miễn phí. Cây ngắn ngày mất cây, còn đất; quả mọng giữ thân trưởng thành, bắt đầu hồi vụ sau. Hạt/mầm non, cây gỗ và loài khác không bị cơ chế này tác động.
- Dùng cùng mô hình trên ruộng cá nhân/công cộng. Cache danh sách mục tiêu theo giây game; không flood-fill mọi luống mỗi khung. Nhật ký nhắc dựng rào/đóng cổng.
- 14 kiểm tra crop/farming/ranch đạt trước thêm ca live; 4 ca crop-grazing (bao gồm live update) đạt sau cùng; TypeScript/build đạt. Chưa xem trực tiếp hoạt cảnh thú ăn cây qua UI.


### 04/12 — ô cầu gỗ/đá người chơi tự xây
- Catalog thêm furn_wood_bridge/furn_stone_bridge; ô2×2, xoay bốn hướng và kéo hàng. Gỗ2+ván2+dây1 hoặc đá6+đất sét1+ván1; đi qua móng/góp/xây, chưa hoàn thành không tạo sàn đi.
- Cầu bám bờ/cầu hoặc móng cầu liền kề, kiểm mực nước địa phương/độ sâu/vật cản, không cho ô cô lập. Mặt cầu hoàn thành cấp platform cho TerrainField, đi bộ và thưởng tốc độ20% chỉ đúng cao độ; save giữ vị trí/cao độ. Di chuyển chuẩn lại cao độ, không thu ô đang đứng.
- Bộ dựng ô ván/đá ghép trực tiếp hình học địa hình, thêm mẫu vào scene=farm; icon hiện dùng tài nguyên bến/cầu đá có sẵn, chưa vẽ icon riêng. Bản đồ bách khoa/runtime đã cập nhật449 mục.
- 14 kiểm tra bridge/construction/infrastructure, TypeScript/build đạt. CUA vừa báo Local browser access is unavailable for this chat khi mở cảnh farm, nên CHƯA duyệt hình mới hoặc đi qua cầu bằng UI; không coi cảnh đã nghiệm thu.


## Họa tiết ánh kim — 04/12
- Giữ hoa văn vàng cổ đã vẽ trên tượng Artemis, cung và đài; bake riêng metal-mask theo màu vàng, loại mặt đá trắng và nước lam.
- Thêm vệt lóe vàng nhẹ theo nhịp pixel 10 fps, chỉ nằm trên họa tiết kim loại; không dịch chuyển ảnh tượng hoặc hoa văn.
- Giữ nguyên nước động và ánh lam. TS và Vite build đã qua; chưa kiểm tra trực quan hiệu ứng mới trong trình duyệt.
- Hai icon cầu gỗ/cầu đá mới đã vào catalog; nguồn và prompt ở docs/art-map-upgrade/player-bridge-icons-prompts.json, bake nằm trong openworld:build.

## Cầu xây dựng — hoàn thiện điểm tựa và chất liệu
- Cầu đá dùng mặt lát 4×4, mạch ghép, viền đá và rêu; cầu gỗ có chốt sắt và vân ván ngắt đoạn, dùng chung bảng màu vật liệu.
- Kiểm tra móng cầu lần theo chuỗi đến bờ đất thật; cụm móng nổi tự đỡ lẫn nhau hoặc nối tới bờ bị chặn bị từ chối.
- Ba kiểm tra cầu (đặt móng, vật liệu, hoàn thành, mặt đi, lưu/tải và mất điểm tựa) đạt; TypeScript và Vite đạt. Chưa nghiệm thu hình cầu bằng trình duyệt.

## Sổ bảo trì công trình
- Tổng quan tính cả nhà chính, nhà dân/nhà sở hữu và công trình công cộng bị hao mòn, dùng chung danh sách đối tượng sửa thật.
- Tab xây dựng liệt kê công trình hao mòn theo khoảng cách, kèm tọa độ; công trình ở xa vẫn hiện để tìm đến, không biến mất khi mở cảnh báo.
- 10 kiểm tra tổng quan/độ bền đạt, TypeScript và Vite đạt. Chưa duyệt trực quan danh sách mới trong trình duyệt.

## Chặn bắt thú xuyên vật cản
- Bắt lồng và nhận thú vào chuồng dùng cùng kiểm tra đường thông/độ cao với mồi nhử khi địa hình phiên chơi đã sẵn sàng.
- Thao tác bị chặn không tiêu lồng, không xóa thú hoang và không tạo vật nuôi.
- 12 kiểm tra mồi/lồng/chuyển chuồng/rào/cổng và lưu dữ liệu đạt; TypeScript, Vite đạt. Kiểm tra mô hình không thay cho nghiệm thu thao tác trực tiếp.

## Nông dân không mắc kẹt bởi ô chờ xới
- Ưu tiên thu ruộng chín trước mở rộng đất; chọn ô chờ xới hợp lệ thay vì luôn lấy ô đầu tiên bị chặn.
- Khi mọi ô chờ bị chặn, ghi thông báo và tiếp tục tưới/bón/gieo luống đang dùng; không tạo sản phẩm hoặc tiêu vật tư cho ô chưa xới.
- 10 kiểm tra nông dân/chuỗi ruộng-kho đạt, gồm tình huống ô bị chặn cùng ruộng chín, ruộng khô và ô xới hợp lệ khác. TypeScript và Vite đạt.

## Chuồng ven hồ cao và ánh đèn cùng tầng
- Chuồng nhận mực nước địa phương qua waterLevelAt thay vì chỉ mực biển; cập nhật khi mô phỏng và khi di chuyển, giữ nguyên đàn/máng/sản phẩm.
- Nước cách chuồng quá hai đơn vị cao không tính là bờ nước; đèn cách tầng cao từ 1,5 không bảo vệ chuồng bên trên/bên dưới.
- 15 kiểm tra rào/cổng/đèn/ven nước/di chuyển/xoay/bắt thú đạt; TypeScript và Vite đạt. Chưa nghiệm thu hình ảnh trực tiếp.

## Mực nước địa phương trong xây dựng/nông nghiệp
- Đánh dấu ruộng và kiểm nền công trình từng ô lấy waterLevelAt; không cho đặt ruộng/nhà dưới mặt hồ trên cao dù cao hơn mực biển.
- Bể ngâm nhận nguồn hồ địa phương trong 4,5 bước, cùng tầng cao tối đa 1,5; không hút nước xuyên vách từ hồ thấp xa bên dưới.
- 16 kiểm tra ruộng/giếng/kênh/sắp xếp đạt; TypeScript và Vite đạt. Chưa xem trực tiếp tại hồ cao.

## Điểm làm việc theo cửa xoay
- Thợ chế biến/thợ thủ công ở lãnh địa dùng mặt trước theo rotation và footprint thật; thợ chế biến công cộng Bến Lau dùng cùng cách tính, chừa sân hai bước.
- Sáu kiểm tra nhà ở/lịch/đích làm việc đạt, gồm đủ bốn hướng cho thợ chế biến tư nhân và công cộng. TypeScript và Vite đạt.
- Đã xem hai icon cầu cuối: ván/chốt và mạch lát đá/rêu rõ, nền trong suốt. Trình duyệt vẫn báo Local browser access is unavailable for this chat; chưa nghiệm thu cảnh mới.

## Vận hành công cộng không phụ thuộc ruộng đã tải
- Khi công trình công cộng đã đăng ký, Bến Lau tiếp tục chế biến, dùng bữa và bảo quản kho dù vùng ruộng/chuồng chưa tải vào. Làng chưa có bất cứ dữ liệu công trình/ruộng/chuồng vẫn không tự vận hành.
- Kiểm đơn xay đã trừ nguyên liệu, lưu/tải, trả thành phẩm đúng một lần và dùng bữa không cần ruộng: đạt. Tám kiểm tra làng công cộng đạt; TypeScript và Vite đạt. Log tích hợp 212 kiểm tra trước đó là mốc trước thay đổi này.

## Sân nhà cũ theo cửa thật
- Nhà đã mua và phòng đang có người giữ hướng lưu; sân/rào/cổng lấy hướng cửa vừa dựng, không lấy hướng quy hoạch mới.
- Sân nhà sở hữu lấy kích thước theo cấp nhà thật (gồm nhà Lãnh địa), không lấy cấp thấp hơn của lô công cộng thay thế. Không đổi tọa độ, ID hay nội thất nhà.
- Chín kiểm tra lô đất/quy hoạch/đường hiện có đạt; TypeScript và Vite đạt. Các kiểm tra này không chứng minh trực quan sân nhà cũ; còn cần xem bản lưu trong game.

## Mua nhà giữ hướng cửa
- Lưu hướng ngoại thất công cộng ngay khi dựng; khi mua nhà không rơi về hướng mặc định. Không ghi đè hướng nhà sở hữu hoặc phòng đang có người.
- Nhà công cộng của bản lưu cũ chưa có rotation nhận hướng đang dựng một lần. Giữ ID, tọa độ và đồ trong rương.
- Chín kiểm tra nhà/cửa/bộ hình đạt, có chuỗi mua-lưu-tải đủ bốn hướng và kiểm đồ trong rương; TypeScript và Vite đạt. Chưa nghiệm thu tương tác mua nhà trong trình duyệt.

## Danh mục hình phát hành
- Quét thêm infrastructure: icon cầu gỗ/cầu đá liên kết đúng furn_wood_bridge/furn_stone_bridge trong danh mục hình. Đánh dấu là icon, không báo thiếu sprite world/normal cho icon thuần túy.
- Bỏ water-mask/metal-mask khỏi tài nguyên hiển thị; đó là mặt nạ shader chứ không phải vật thể để trưng bày.
- Đã dựng lại chapter-codex và assets-catalog; ba kiểm tra danh mục đạt, gồm liên kết hai cầu mới và toàn bộ registry công trình/chăn nuôi. Chưa nghiệm thu giao diện bách khoa trực tiếp.

## Bảo toàn bản lưu làng nhiều hạ tầng
- Giới hạn 256 công trình tính thêm các móng hạ tầng đã đặt, tránh hoàn thành hàng loạt vượt giới hạn.
- Nếu bản lưu cũ đã có quá nhiều công trình, quá trình tải giữ từng mục hợp lệ (tối đa 4096) thay vì xóa trắng cả danh sách chỉ vì vượt 256. Giới hạn đặt mới vẫn giữ nguyên.
- Công trình đang góp vật liệu gặp giới hạn khi hoàn thiện được giữ móng/vật tư và báo cần thu dọn, không mất đơn.
- Bảy kiểm tra xây móng đạt, gồm lưu/tải 257 công trình có rương chứa đồ và móng chờ; TypeScript và Vite đạt.

## Lý do bóng xây dựng không hợp lệ
- HUD chế độ B nêu lý do ngắn khi ô đỏ: giới hạn công trình, sát Đèn Hiệu, ngoài tầm, đứng trong chân công trình, lô đất đã giữ, cầu chưa nối bờ, nền dưới nước/không phẳng hoặc vướng cây đá.
- Ô xanh ghi Vị trí hợp lệ. Kiểm lý do chỉ đọc trạng thái, không đặt móng và không tiêu nguyên liệu.
- Tám kiểm tra xây dựng đạt, gồm mặt nước địa phương, chênh nền, vật cản và khoảng cách; TypeScript và Vite đạt. Chưa duyệt HUD trực tiếp trong trình duyệt.

## Kéo hàng rào đúng trục
- Hàng rào kéo nhiều ô tự chọn hướng thanh theo trục đường đã snap, tránh hàng dọc chứa các thanh ngang rời nhau. Khoảng cách hai đơn vị và một thanh mỗi ô giữ nguyên.
- Đặt một thanh riêng vẫn theo R. Đường/kênh/cầu giữ hướng chọn trước; không tự đổi hình các công trình đã đặt.
- Mười kiểm tra lưới rào/an toàn chuồng đạt; TypeScript và Vite đạt. Chưa nghiệm thu kéo đặt qua giao diện thực.

## Đo tải mô phỏng 40 cư dân
- Thêm scripts/benchmark-village-simulation.mjs: dữ liệu riêng trong bộ nhớ, không đọc/ghi bản lưu người chơi.
- Cấu hình: 40 cư dân đủ năm nghề, 256 luống, 128 vật nuôi, 240 công trình; làm nóng 60 nhịp rồi đo 600 nhịp update thật của AdventureSession.
- Node24.20.0: trung bình0,598ms, p95 0,969ms, cao nhất1,859ms/nhịp; snapshot147921byte. Kết quả lưu docs/building-simulation-benchmark.json.
- Chỉ chứng minh chi phí CPU mô phỏng trên địa hình phẳng không vật cản; chưa bao gồm GPU, render cây/công trình, đường đi NPC thực hoặc FPS trình duyệt. Không dùng số này để khẳng định hiệu năng toàn cảnh đã đạt.

## Phân bón dùng trực tiếp từ túi
- Sửa thông báo phân ủ/phân giàu đạm theo bản 04/12: giảm35% thời gian, +1 sản phẩm mỗi vụ; không còn thông báo25% cũ.
- Luống héo từ bản lưu cũ bị từ chối trước khi trừ phân; bón lặp cùng vụ không tiêu thêm.
- Chín kiểm tra farming-v2 đạt, gồm dùng thực từ túi cho cả hai loại phân, trước gieo và luống héo; TypeScript và Vite đạt.

## Đối chiếu kiểm tra tiến trình làng cũ
- Cập nhật ba giả định đã bị yêu cầu mới thay thế trong openworld-map-village-upgrade: nhà vòng ngoài48, con giống phải vào chuồng thật, phân35% thời gian thay vì tăng tức thì15% tiến độ.
- Giữ kiểm tra khoảng trống5đơn vị, tám kiểu nhà, tiền mua thất bại, hạn mua/ngày, đồ gửi kho, thưởng nhiệm vụ một lần/ngày, nội thất và hướng/nhà sở hữu không bị migration thay thế.
- Tám kiểm tra tiến trình làng đạt. Đây là cập nhật kiểm tra theo thiết kế hiện hành; không thay đổi hành vi game để chạy theo kỳ vọng cũ.

## Sửa tải cảnh và ranh giới Đèn Hiệu
- Cầu gỗ/đá dựng bằng địa hình không còn bị preload nhầm sprite v9 không tồn tại. Trang cảnh bắt lỗi tải để hiển thị lỗi thay vì đứng ở Đang tải bộ hình.
- Dời ba khu chuồng đông ra bắc/nam, đi lại đường phụ; giữ bán kính24 quanh Đèn Hiệu không bị san nền/dọn cây theo làng, chuyển tiếp tới34.
- Chuồng công cộng dùng ID ổn định và chuyển đàn/máng/sản phẩm từ ID tọa độ cũ, không tạo đàn mới khi dời khu.
- 18 kiểm tra quy hoạch/lưu đàn đạt; TypeScript và Vite đạt. Công cụ trình duyệt vẫn chưa kết nối được nên chưa xác nhận trực quan trang tải xong.

## Thiết kế lại bộ nhà — nhóm bốn cấp
- Nhà gỗ mẫu mới và ba atlas chòi/nhà đá/nhà Lãnh địa dùng chung nét pixel nhỏ, gỗ mật ong, cửa đọc rõ và hiên có cấu trúc. Mỗi cấp giữ vật liệu/nhận diện riêng, đủ bốn hướng.
- Nguồn trước thay đổi giữ ở docs/art-map-upgrade/revisions/house-redesign. Prompt built-in image_gen: house-redesign-prompts.json và house-tier-redesign-prompts.json; nguồn cuối ở sources/house_*-atlas.png.
- Đã bake ảnh/normal/pivot, xem bản trước thu nhỏ của cả bốn cấp. Tám kiểm tra ảnh/bốn hướng đạt; TypeScript, Vite và danh mục hình đạt.
- Chưa chốt toàn bộ mục tiêu Thiết kế lại phần nhà: còn nhà dân và nghiệm thu toàn cảnh. Phạm vi nội thất/hệ xây nhà đang chờ người dùng chọn.

## Nhà dân và cảnh so sánh nhà mới
- Vẽ lại village_resident_house theo bộ nhà mới: tường kem, khung gỗ, cửa trước có hiên, bốn hướng và mặt sau không có cửa thừa. Giữ kích thước/lô đất/nội thất.
- Nguồn/prompt built-in image_gen ở sources/village_resident_house-atlas.png và resident-house-redesign-prompt.json; nguồn cũ lưu trong revisions/house-redesign.
- Thêm scene=houses: năm loại nhà ở tỷ lệ thật cạnh nhân vật, dùng chính sprite/material game, nút xoay đủ bốn hướng. Cảnh không dùng hoặc ghi bản lưu.
- Đã xem ảnh nhà dân bake cuối; TypeScript và Vite đạt. Chưa xem trực tiếp cảnh so sánh trong trình duyệt; chưa đánh dấu mục tiêu hoàn tất.

## Duyệt trực tiếp bộ nhà mới trong Chrome
- Đã mở scene=houses qua Chrome trên máy bằng công cụ UI native: cảnh tải xong, thấy đủ năm loại nhà ở cả Nam/Đông/Bắc/Tây; nhân vật dùng đối chiếu tỷ lệ.
- Sửa bố cục so sánh từ một hàng bị cắt mép sang hai hàng; kiểm lại cửa sổ1050×810 hiển thị đủ mái và bậc cửa năm nhà.
- Đã mở cảnh town: nhà mới nằm trong sân/rào, cảnh báo Cảnh đã sẵn sàng,10cư dân/125luống/3chuồng/40 trên40 lối vào nối đường. Chỉ xem cảnh, không ghi bản lưu.
- TypeScript và Vite đạt sau sửa bố cục. Đây là nghiệm thu ngoại thất/cảnh so sánh; không coi là đã thiết kế mới nội thất hoặc hệ xây nhà.

## Thiết kế lại lớp kiến trúc nội thất
- Tường nhà gỗ/nhà dân sáng màu kem, có khung gỗ, chân/nẹp tường và cửa sổ kính ấm có bậu. Nhà đá/hầm có mạch đá bằng một instanced draw. Sàn phân bảng màu theo vật liệu, ngưỡng cửa rõ hơn.
- Lớp chi tiết chỉ trang trí, không thêm collider hoặc đồ vào bản lưu; giữ kích thước phòng và vị trí giường/rương/trạm.
- 12 kiểm tra nội thất/nhà dân/hầm đạt; TypeScript và Vite đạt. Đã mở Chrome scene=2 thấy Cảnh đã sẵn sàng, cửa sổ/sàn/nẹp và đồ cũ hiển thị. Các cấp khác chưa duyệt trực tiếp sau thay đổi này.

## Yêu cầu mới về làng và nội thất theo ô
- Chợ đã vẽ lại atlas bốn hướng mái thấp/sảnh mở; nguồn và prompt imagegen ở market-redesign-prompts.json, bản trước lưu revisions/house-redesign. Đã xem ảnh bake cuối.
- Ba giếng chuyển khỏi trục đường sang các sân lát5×5 tại(20,-18),(-20,-18),(20,18) tương đối tâm làng.
- Nội thất dùng ô một đơn vị với footprint nguyên: ví dụ giường3×2, rương2×1, thùng1×1, bàn3×2; xoay đổi vùng chiếm chỗ. Đặt/move/preview/collider cùng quy tắc; bản lưu cũ giữ tọa độ, đồ mới bám ô. Giữ đồ hai rương đặt sát nhau sau lưu/tải.
- 17 kiểm tra nội thất/hầm/xoay đã đạt trước hai kiểm tra ô mới; riêng6 kiểm tra interior-placement đạt sau thêm ô. TypeScript và Vite đạt.
- CÒN LÀM theo yêu cầu mới: giảm khoảng trống giữa các lô có sân; thay sạp bằng các tòa riêng: bệnh viện trung cổ, nhà thờ, đồn quân, tòa thị trưởng, chợ, tiệm vũ khí, tiệm đồ, tiệm dụng cụ, tiệm hạt giống, nhà hàng, hội thám hiểm. Không đánh dấu cả nhóm hoàn tất khi mới xong chợ.
- Còn nghiệm thu trực tiếp đặt/xoay/move nội thất theo ô và vị trí giếng sau đổi.

## Biển nhận diện 11 công trình
- Thêm bộ biển treo pixel vẽ bằng lệnh pixel nguyên, không font/emoji và không khử răng cưa; nguồn trong building-sign-design.ts, xem building-signs-preview.png.
- Biểu tượng: cối thuốc/lá, trăng, khiên, ấn/cuộn giấy, giỏ hàng, kiếm, rương hàng, cuốc, cây mầm, đĩa/dao nĩa, la bàn.
- Gắn vào billboard của công trình công cộng hiện có và bốn quầy theo trường sign, không phụ thuộc thứ tự quầy. Texture riêng được giải phóng khi dọn cảnh.
- Nhà thờ, đồn quân và hội thám hiểm mới có mẫu biển và ánh xạ; chưa có tòa nhà trong làng, không coi là đã hoàn tất các công trình này. Các quầy vẫn cần thay bằng tòa nhà theo yêu cầu trước.
- Đã xem bản tổng hợp biển, TypeScript/Vite đạt; chưa kiểm tra biển trực tiếp trong cảnh game.

## Bốn tòa tiệm thay sạp, kiến trúc riêng
- Vũ khí: cửa vòm đá, đai sắt, hốc trưng kiếm/khiên. Dụng cụ: mái hiên đầu hồi và kho có mái bên hông. Tạp hóa: mái bốn dốc thấp, cửa sổ trưng bày nhô. Hạt giống: hiên cửa và cánh nhà ươm kính.
- Imagegen tích hợp, atlas bốn hướng và normal khớp alpha; nguồn sources/village_{weapon,tool,general,seed}_shop-atlas.png; prompt shop-building-prompts.json. Không gắn chồng biển canvas vì biển đã có trong sprite.
- Thay bốn vị trí sạp tương ứng trong ORIGIN_SHOP_PLAN bằng công trình thật; khai báo footprint8×6, art extent10, collider thân và cửa tiếp cận, catalog/construction; giữ dịch vụ và vị trí NPC. Lối đường nối cửa được đưa vào mạng đường chung.
- Thu gọn lô nhà dọc trục: khoảng cách18 thay20 ở hai hàng và24 thay28 ở hai cạnh; hàng phía bắc giữ tránh phần sau chợ; nhà sở hữu/bản lưu hiện hành vẫn đi qua quy tắc bảo toàn cũ.
- TypeScript/Vite đạt;17 kiểm tra ảnh bốn hướng, collider, làng/đường đạt. Đã xem atlas nguồn và ảnh bake tổng hợp shop-buildings-preview.png. Chưa xem trực tiếp cảnh làng sau thay bốn tiệm.
- Còn hoàn thiện: bệnh viện trung cổ, nhà thờ, đồn quân, tòa thị trưởng, nhà hàng, Hội thám hiểm và kiểm tổng thể làng/nội thất; nhóm thiết kế nhà chưa hoàn tất.

## Cấu trúc lại làng theo trục tòa thị chính
- Tòa thị chính đặt đúng tâm(0,0), hướng cửa về quảng trường; hồ Nữ thần chuyển tới(0,16), toàn bộ nước/FX/collider đi cùng vị trí mới. NPC trước tòa, bảng thưởng, bia và đèn chuyển khỏi thân nhà.
- Chợ giảm extent27 xuống18; footprint32×26 xuống20×16, vẫn rộng hơn nhà dân. Chợ ở(0,-26), không chiếm quảng trường; tên/kích thước catalog cập nhật.
- Bệnh viện/tạp hóa/dụng cụ/vũ khí/hạt giống/kho/rèn xếp theo dãy ở±26. Nhà thờ và Hội thám hiểm vào dãy phía trước, thay hai sạp giữa làng; nhà hàng về góc phía sau cùng khu dịch vụ.14 nhà dân giữ vòng ngoài và sân riêng.
- Quầy con giống chuyển cạnh chuồng, quầy phân cạnh ruộng, các merchant theo nơi bán mới. Mạng đường có mục tiêu cho cả người bán. Vòng đường trong15 và ngoài39; quảng trường lát tại tâm hồ mới. Lô công trình lấy cỡ từ architectureFor thay bảng số bị lệch.
- Giữ25 slot cũ và chỉ số nhận diện nhà, kiểm tra bảo toàn nhà sở hữu vẫn đạt. Ngưỡng khoảng trống công trình công cộng của bài kiểm bố cục mới giảm5 xuống1 theo yêu cầu ghép khu sát hơn; migration bản lưu có nhà sở hữu vẫn giữ đệm5 cũ.
- TypeScript/Vite đạt;24 kiểm tra layout/đất khô/dịch vụ/chợ/va chạm đạt. Đã xem Chrome town-wide: thấy tòa thị chính trung tâm, hồ trước mặt, chợ thu nhỏ phía sau, nhà thờ/Hội ở dãy chính; Cảnh đã sẵn sàng và59/59 lối vào nối đường. Không ghi bản lưu trong cảnh xem.

## Hoàn thiện thao tác nội thất theo ô
- Sửa main.ts: đặt đồ trong nhà lấy điểm trỏ thật rồi bám ô nội thất1 đơn vị, thay việc chuyển qua ô terrain trước. Con trỏ và vùng xem trước cùng tọa độ sau snap.
- Chế độ J sắp xếp trong nhà hiện footprint xanh/đỏ cho món đã chọn; đi ra khỏi cảnh/tạm dừng sẽ ẩn preview. Preview và thao tác move dùng chung interiorMovePreview, không đổi bản lưu khi chỉ rê trỏ.
- Chọn đồ xếp sát nhau ưu tiên món gần điểm bấm nhất, thay việc chọn món đầu mảng nằm trong bán kính.
- 20 kiểm tra nội thất/hầm/xoay/di chuyển đạt, gồm preview không đổi dữ liệu, báo vướng và vị trí nhận cuối khớp ô xem trước; TypeScript/Vite đạt. Chưa kiểm thao tác mới bằng chuột trực tiếp trong game.
- Rà soát tiếp: nghiệm thu thao tác trực tiếp, các loại nội thất chưa có atlas bốn hướng hiện vẫn báo không hỗ trợ xoay; không coi nhóm thiết kế nhà hoàn tất khi chưa xác nhận các phần còn lại.

## Cảnh thử nội thất dùng quy tắc thật
- Thêm InteriorReviewControls: chọn đồ, Di chuyển thử, Hủy, ô footprint xanh/đỏ theo con trỏ. Cảnh dùng AdventureSession tạm riêng và cùng interiorMovePreview/moveFurniture của game, không nối storage/save coordinator.
- Cảnh nhà2/nhà3/nhà4/nhà dân/hầm có thanh thử; các cảnh ngoài trời và gallery không có thanh. Không thay đồ trong bản lưu.
- TypeScript và Vite đạt. Đã mở Chrome scene=2, chọn Rương gỗ, bấm Di chuyển thử và bấm ô sàn; ảnh rương đổi chỗ, trạng thái xác nhận Đã di chuyển Rương gỗ · giữ nguyên rương và tiến độ trạm; cảnh sẵn sàng. Đây là nghiệm thu điều khiển sandbox bằng cùng model, chưa phải thao tác trên bản lưu game chính.

## Đối chiếu kết thúc nhóm Thiết kế lại phần nhà
- Ngoại thất5 loại nhà: chòi, gỗ, đá, lãnh địa và nhà dân có atlas4 hướng, cùng tỷ lệ theo loại và pivot; bộ nhà đã xem bốn hướng ở các đợt trên. Nguồn/prompt ở art-map-upgrade/sources và các file house/resident prompt.
- Đủ11 công trình yêu cầu: bệnh viện, nhà thờ, đồn quân, thị chính, chợ, vũ khí, tạp hóa, dụng cụ, hạt giống, nhà hàng, Hội thám hiểm. Đối chiếu definition/catalog/vị trí và đủ4 ảnh+normal cho từng loại thành công. Kiến trúc/biểu tượng đã xem ở atlas nguồn, cảnh làng dùng cùng renderer với game.
- Bố cục mới: thị chính0,0; hồ0,16; chợ0,-26 extent18;14 nhà dân vòng ngoài, công trình có nền sân và đường. Native Chrome town-wide đã hiển thị59/59 lối vào và cảnh sẵn sàng. Giếng đã tách sang sân bên đường. Quầy nông nghiệp theo khu ruộng/chuồng.
- Sàn/tường/cửa sổ nội thất đã làm lại; đồ chiếm ô1 đơn vị và xoay footprint theo hướng; preview/move dùng chung luật, giữ lối cửa và nội dung rương. Native Chrome đã di chuyển rương thành công trong session thử riêng, không ghi bản lưu.
- Sửa gallery: chỉ18 món có chỉ định dùng trong nhà, loại công trình/bridge/cột ngoài trời; đặt bằng home.place thay tọa độ tùy ý. Native Chrome scene=furniture hiển thị đủ đồ trong phòng,18 nội thất và Cảnh đã sẵn sàng.
- Đã chạy48 kiểm tra liên quan: ngoại thất4 hướng+normal, tỷ lệ nhà, bảo toàn nhà/nội thất đã lưu, sân và hàng rào nguyên ô, nền phẳng, kết nối đường, nội thất/đặt/xoay/move/hầm;48 đạt. TypeScript và Vite đạt, asset manifest và content version cập nhật.
- Giới hạn hiện có được giữ rõ: đồ chưa có atlas4 hướng vẫn báo chưa hỗ trợ xoay; không tự xoay giả một sprite. Việc này không cản yêu cầu chiếm ô và di chuyển. Nghiệm thu thao tác chuột là cảnh thử dùng cùng model, không sửa bản lưu đang chơi.
- Kết quả: hoàn tất nhóm thiết kế nhà và bố cục làng theo yêu cầu hiện hành. Các mục Còn làm ở các đoạn cũ trong nhật ký là trạng thái lịch sử; đối chiếu kết thúc này thay thế chúng cho nhóm thiết kế nhà.

## Goal mới: sắp xếp và nâng cấp làng · quy hoạch và đường
- Sửa fitPublicVillage: giữ nguyên toàn bộ lô công cộng không vướng nhà sở hữu trước khi tìm vị trí cho lô cần dời. Không còn chạy lại khoảng cách5 cho mọi lô khiến toàn vòng thương mại bị xô lệch vì chỉ một nhà cũ.
- Lô cần dời tìm ô theo bước2, ưu tiên quãng dời ngắn, giữ parity với vị trí gốc; khoảng bảo vệ nhà sở hữu vẫn5.05, công cộng giữ1 như quy hoạch compact đã chốt. Không đổi tọa độ/nội thất nhà sở hữu.
- Merchant và mục tiêu nối đường dùng cùng offset của tòa tương ứng nếu phải dời. Không để người bán đứng lại ở vị trí cũ.
- Hai trục chính rộng5 ô, ngõ3 ô; đường có bảng màu theo cấp và quảng trường trước thị chính lát tông đá ấm, viền đá khác sắc. Vẫn dùng một instanced mesh đường, không thêm draw call theo số viên.
- TypeScript/Vite đạt,21 kiểm tra quy hoạch/migration/dịch vụ/nền/đường/rào đạt. Chưa xem trực tiếp hình mới sau thay bảng màu và bề rộng đường.
- Môi trường sandbox Windows lỗi CreateProcessWithLogonW32 cho PowerShell và Node; đã tiếp tục đọc/build bằng exec ngoài sandbox qua auto-review. Không còn bị chặn làm source.
- Goal sắp xếp và nâng cấp làng đang tiếp tục: xem tổng thể mới và hoàn thiện các dải cây/đèn/ghế theo không gian công cộng.

## Nâng cấp cảnh quan làng theo khu
- Bỏ vòng8 cây/hoa rải theo góc; thêm villageLandscape với góc ghế gần quảng trường, đèn cạnh góc nghỉ, hoa thấp và cây sồi ở rìa dân cư. Tái sử dụng sprite hiện có, không tạo ảnh hoặc hiệu ứng động mới.
- Chỉ đặt khi không đè đường, cách cửa đủ rộng, không chạm vật cản/luống/nhà sở hữu và trên đất khô ít dốc. Ghế/cây có collider; dựng trước lần kiểm cuối kết nối đường, nên kiểm tra đường tính cả cảnh quan mới.
- TypeScript/Vite đạt,18 kiểm tra quy hoạch/nền/đường/dịch vụ đạt. Kiểm tra component bằng thân11 công trình chính cho kết quả2 ghế,13 cây,2 cụm hoa,3 đèn và0 lối vào mất kết nối sau thêm trang trí. Số lượng thực tế có thể ít hơn vì runtime còn kiểm rào, luống và địa hình.
- Chưa xem trực tiếp lần này: CUA/Node kernel cũng lỗi CreateProcessWithLogonW32, thử lại một lần vẫn lỗi. Source/build tiếp tục được qua exec ngoài sandbox; chưa đánh dấu goal hoàn tất hoặc chặn toàn bộ công việc.

## Đồng bộ bản đồ làng với công trình thực tế
- Thêm visibleVillageBuildings đọc công trình công cộng thật, footprint đã xoay và biểu tượng theo chức năng. Đủ11 nhóm công trình có dấu riêng, thêm dấu kho/rèn/cối/giếng/chòi canh bằng ký hiệu phù hợp.
- Chỉ vẽ khi đã khám phá tâm và4 góc footprint, không dùng tọa độ quy hoạch để lộ nơi chưa biết. Khi công trình có vị trí thật, bỏ nhãn khu cũ tương ứng để tránh một nơi hiện2 dấu.
- Tên trên bản đồ tránh chồng nhãn, tự bỏ nhãn thiếu chỗ thay vì phủ kín biểu tượng. Tòa thị chính ưu tiên trong danh sách công trình. Chú giải cập nhật.
- ExpeditionMap giữ snapshot công trình công cộng trong phiên khi đã đi qua làng; NPC/đường trước đó và dấu bản đồ nay cùng dùng tọa độ mới khi cửa hàng được dời. Cache chỉ đổi khi danh sách/vị trí/hướng thay đổi. Snapshot bản đồ là tạm trong phiên, chưa thêm trường vào bản lưu.
- TypeScript/Vite đạt;17 kiểm tra bản đồ/khám phá/quy hoạch/dịch vụ đạt, gồm công trình bị dời, footprint xoay và vùng chưa khám phá. Đã xem ảnh tổng hợp ký hiệu map-service-symbols.png; chưa mở bản đồ trong game trực tiếp sau sửa.

## Đối chiếu đợt sắp xếp và nâng cấp làng · còn nghiệm thu hình
- Source/build đã có: giữ lô không vướng trong bản lưu cũ, dời đúng ô, người bán và đường theo vị trí cửa hàng; đường chính5/ngõ3, quảng trường phân sắc; cảnh quan có chừa cửa/đường/đất canh tác và nhà sở hữu; bản đồ có ký hiệu dịch vụ tại tọa độ thật, giữ quy tắc khám phá và nhãn tránh chồng.
- Kiểm tra đã thực hiện:21 quy hoạch/đường/rào ở nhóm đầu,18 quy hoạch sau cảnh quan,17 bản đồ/quy hoạch sau lớp dấu; TypeScript/Vite đạt ở từng nhóm. Kiểm tra component cảnh quan không làm mất11 lối vào công trình chính. Các số này là phạm vi kiểm tương ứng, không suy thành nghiệm thu hình toàn cảnh.
- Phần chưa đạt bằng chứng: hình làng sau phân cấp đường/cảnh quan và bản đồ game sau lớp dấu mới. CUA vẫn lỗi sandbox CreateProcessWithLogonW32; đã reset rồi thử lại, vẫn lỗi. Công cụ shell ngoài sandbox còn dùng được nên source không mất và build không bị chặn.
- Hiện không còn bước sửa source cụ thể đã biết trong phạm vi đợt này; phải khôi phục công cụ trình duyệt/Windows hoặc nhận kiểm tra trực tiếp từ người dùng để chốt hình. Không đánh dấu hoàn thành chỉ dựa trên build và kiểm tra model.
