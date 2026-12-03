# Cập nhật bản đồ Rừng Khởi Nguyên · 02/12/2026

Nguồn: C:/Users/Admin/Downloads/Nang-cap-hinh-anh-map-Rung-Khoi-Nguyen.docx. Bản trích văn bản, 51 hình và 26 phiếu thiết kế ở docs/reference-map-upgrade/. Người dùng xác nhận cập nhật cảnh chơi và bản đồ M, sau đó bổ sung làng có các khu sản xuất/dịch vụ và con trỏ mới.

## Đã triển khai

- 26 bộ Rc/Rh/Rt, tier, palette riêng; vùng chồng lấy max trong từng tầng thực vật; nền F6/F7, dither 10u, tint vùng và màu M dùng chung dữ liệu.
- Hoa sáu loài ở L05; hoa/rêu/nấm/dương xỉ/thủy sinh đúng môi trường. Cây và đá mở ra vành cảnh quan theo seed; chữ ký trang trí cho 26 điểm. Instancing, tối đa 6.000 mẫu/vùng và 12.000 cây nhỏ hoạt động, LOD 60–120u, giải phóng cache khi đi xa. Sinh hoa theo khối 14×14 ô trong worker; epoch bỏ phản hồi cũ khi đổi lựa chọn đập/thế hệ bản đồ. Khi worker lỗi, sinh từng khối với ngân sách khoảng 2ms/frame. Lau/cỏ nước bám đáy; sen nổi, đổi nụ/nở theo giờ và thở theo chu kỳ 4s.
- Hai batch GPU hạt/khói và một batch rune nằm trên đất. Rune dùng chung tám ký hiệu lore với UI, hai vòng sáng, quay theo bước 1/16. Sao Thiên Cầu dùng đúng tâm/bán kính/góc của mô hình và câu đố; dây sáng nối đúng những đá nổi đang được dựng. Nhịp sáng riêng chín cây, đèn Mộc Linh lệch pha, tia tinh thạch quét 8s, hạt thác mạnh ban ngày, đền tím chuyển vàng sau thanh tẩy, hạt bình minh 18→60. Hạt căn theo lưới render, có dạng rõ cả khi kích thước chẵn 2/4/6 pixel. 26 cấu hình, bốn cổng khác màu; phản ứng với giờ, trăng và nhiệm vụ. Không thêm PointLight. Batch mới tối đa 600 hạt/rune/vòng; tổng hiệu ứng cũ + mới cần đo thật.
- Làng 25 sân, 8 kiểu mái, khoảng cách mép nhà mới >=5u, rào/cổng/vườn, giếng, 18 đèn làng cộng đèn đường chợ, 14 nguồn khói. Nhà sở hữu/phòng đang ở giữ nguyên; nhà công cộng dịch quanh nhà cũ.
- Chợ 32×26u, lớn hơn nhà 17u. Ruộng, vườn quả, chuồng gà/lợn, nhà sinh hoạt, kho nông sản. Quầy giống/hạt-cây/phân/dụng cụ/tạp hóa/vũ khí/nguyên liệu, tiệm thuốc, kho gửi và bảng thưởng.
- Giao dịch kiểm tiền, sức chứa và hạn mức ngày trước khi trừ. Trang bị có độ bền. Kho giữ nguyên liệu và trang bị. Bốn đơn thưởng một lần/ngày. Tiệm thuốc chữa và giải độc. Con giống thuộc người chơi được nuôi tại trại Bến Lau và lưu quyền sở hữu; chưa có sinh sản/trại riêng.
- Phân ủ là vật phẩm thứ 416 trong bách khoa, có hình và công thức 45s tại bể ngâm; dùng trên ô trồng, tiêu hao một phần và tăng 15% sinh trưởng.
- Theo yêu cầu mở rộng làng sau file hình ảnh, village-foundations.ts bổ sung nền sân công cộng/lối nối ngoài làng cũ để quầy không nằm dưới nước/trên dốc ở seed khác. areaRadius/flatRadius vẫn giữ; nền nhà/ruộng/công trình đã lưu có ưu tiên cao hơn.
- M có độ sâu nước/màu nền thống nhất, POI pixel, la bàn/tỉ lệ, tìm điểm đã biết, lớp địa danh/Linh Mạch, zoom tại chuột và bàn phím. Chi tiết khu làng chỉ hiện khi toàn bộ phạm vi được khám phá. Worker nhận lựa chọn đập/generation/epoch, bỏ phản hồi cũ.
- Mapdev có vòng Rc/Rh/Rt và mật độ; bách khoa có chuyên mục làng/quầy/giá; gallery có ảnh mới.
- Con trỏ: bỏ mặt ô trắng và khung hộp, dùng viền rỗng nhỏ và tám trạng thái pixel. Chỉ hiện trên cảnh chơi, dấu nước ở mặt nước. Bấm NPC tiếp cận rồi mở tương tác. Mẫu từ mã ở docs/validation-map-update/pointer-design.png, không phải screenshot game.
- Đối chiếu tiếp phiếu trang trí: hai ghế đá L01, bốn cọc ruộng L04, hàng cọc nửa vòng L10, hai cờ gió L12, đủ 12 vòm rễ L15, chuông gió L18 và tám cây bao Vòng Đá. Bốn cổng biên có hai trụ cùng 12 cờ, bố trí ngang đúng trục biên và màu vải theo sinh quần; vải/chuông chuyển động bậc trên GPU. Bộ đặt trang trí giữ bốn hành lang rời Đèn Hiệu, tránh nhà/ruộng/công trình người chơi, kiểm nền khô/bằng cho đồ nội thất; 12 cọc đá Hồ Gương Trăng và đèn ven hồ neo theo mặt nước thay vì chìm xuống đáy. Chỉ thay cảnh trí, không tạo cầu/bậc đi bộ hay sửa va chạm của nhiệm vụ.

## Ảnh và prompt

14 sprite bằng image_gen tích hợp; nguồn cuối trong docs/art-map-upgrade/sources/. Manifest chứa đường dẫn tuyệt đối, prompt, icon/world/normal: docs/art-map-upgrade/manifest.json (tạo lại bằng script audit sau bake).
Lam Star, gà, lợn, chuồng gà, kho, ghế, nhà sinh hoạt, chợ, phân, tiệm thuốc, chòi Mộc Linh. Sau phản hồi “quá mịn”, hai hình cuối đã vẽ lại với nhà thật của game làm tham chiếu, sau đó người dùng chốt hạt nhỏ hơn ba lần; bake lưới 192/144 pixel và nearest-neighbour. Ảnh tiệm thuốc mịn bị loại khỏi runtime.

Thêm ghế đá khắc lá, chuông gió và cờ gió bằng ba lượt image_gen riêng, mỗi ảnh có lượt chỉnh cutout, tham chiếu đúng tiệm thuốc đã duyệt. Prompt: docs/art-map-upgrade/landmark-decor-prompts.json. Bake lưới gốc 160 rồi phóng nguyên 2 lần lên 320; alpha test được bake đồng nhất vào icon/world/normal để loại quầng mờ, có kiểm ảnh cuối 320. Ảnh đầu giữ trong revisions; ảnh trong gallery/bách khoa dùng bản cuối.

## Kiểm tra nguồn

- Full build ảnh đạt, hai hình đã bake 192/144 theo chuẩn người dùng chốt; TypeScript/Vite/catalog/gallery/bách khoa và hash đã cập nhật. Sau đợt worker/hiệu ứng: 18/18 kiểm tra map/hoa/visual/FX đạt; có kiểm phản hồi worker cũ, cây nước, tài nguyên GPU được giải phóng, vòng sao khớp mô hình, atlas glyph trong suốt và tổng batch <=600 tại mọi địa danh. Đây là kiểm tra dữ liệu/cấu trúc, chưa chứng minh GLSL chạy đúng trên GPU.
- Build cuối sau rune nằm đất và thông số hiệu ứng đạt TypeScript + Vite (188 module); worker hoa đã nằm trong gói chạy, script/style đã đổi hash. Catalog hiện có 669 hình/tệp đồ họa; các số thiếu lớp cũ không được tính là đã vẽ lại trong đợt này.
- Đợt trang trí/ảnh tiếp theo: full build đạt, TypeScript + Vite 189 module, 176 mục hình Chương 1, catalog 672 hình/tệp. Bốn kiểm tra mới đạt về hành lang Đèn Hiệu, vật nổi/nền khô, bố cục trụ/cờ và alpha/normal/lưới pixel. Năm seed (20261125, 42, 13, 99, 20261202) đều đặt đủ hai ghế, hai cờ núi, một chuông gió và 12 cờ mỗi cổng. style-check.json kiểm trực tiếp cả năm asset có nativeGrid đã chốt; đây vẫn là bằng chứng dữ liệu/tệp, không thay ảnh chạy trong game.
- 365/365 test openworld đạt trước nền sân công cộng. Sau nền: 18/18 map/village/visual và 24/24 địa hình/nhà/vận hành đạt. Sau tránh nhà cũ: 8/8 village đạt. Không cộng lượt trùng thành tổng mới.
- openworld:check đạt, 26/26 địa danh có đường tới; tới được cuốc sắt, không có công thức khởi đầu khóa ngoài ý muốn. Năm seed có mọi dịch vụ ở nền khô/bằng.
- Audit TerrainField trước LOD/công trình người chơi: 4.746 hoa L05, mật độ lõi 2,434 và vành 1,914/ô hợp lệ, hoa lam 61,34%, đủ sáu loài. Khoảng cách nhà seed mặc định tối thiểu 5,677u. Xem docs/validation-map-update/visual-data-audit.json.
- Sơ đồ dữ liệu thật: docs/validation-map-update/origin-map-overview.png; JSON scenery có 2.566 điểm. Đây là sơ đồ review, không phải ảnh game.

## Còn nghiệm thu hình ảnh và hiệu năng

Đã thêm bảng nghiệm thu chỉ cho `/adventure.html?preview=1&debug=1&review=map`: 26 địa danh, lõi/bốn rìa, zoom mặc định thật/thu xa tối đa thật, 12:00/21:00/00:00/bình minh, trăng tròn/không trăng. Đồng hồ được giữ ở giờ chọn nhưng hoạt cảnh vẫn chạy. PNG lấy sau khung render thật và chờ cảnh tải; JSON ghi vị trí/zoom/giờ/seed/canvas/chunk/hoa/FX, lỗi shader và các lượt đo 30s làm nóng + 60s ghi. Đổi cảnh hủy mẫu dở; lượt hoàn tất được gom trong báo cáo. Không bật mode 999, không cấp vật phẩm/quest và dùng sẵn cơ chế preview không ghi ba ô lưu. Ba kiểm tra mới đạt về cờ truy cập, 26 tọa độ/rìa và hủy mẫu; tsc/Vite đạt. Bảng này giúp thu bằng chứng, chưa phải kết quả nghiệm thu.
Build bản có bảng nghiệm thu: TypeScript/Vite đạt 190 module, URL preview trả HTTP 200. Khi người dùng bật lại goal, vòng kiểm blocker được tính lại từ đầu; người dùng đã trả lời sẽ kết nối trình duyệt. Lần kiểm hiện tại vẫn báo local browser access unavailable. `open_in_codex` đã nhận yêu cầu mở preview với trạng thái queued; chưa có tab điều khiển được, chưa coi là đã mở/chạy kiểm.

CUA kiểm tra lại sau đợt worker/hiệu ứng vẫn trả browsers: [] / Local browser access is unavailable for this chat. Không dùng công cụ khác vượt hạn chế.
Kiểm tra lại sau đợt trang trí/ảnh vẫn cùng lỗi; điều kiện này đã lặp qua ít nhất ba lượt goal liên tiếp. Chưa thể kết luận các cổng nghiệm thu cần hình chạy/FPS đã đạt. Bản game vẫn phục vụ tại localhost:3011; việc tiếp tục nghiệm thu cần phiên trình duyệt mà công cụ truy cập được.
N1 mới đạt mật độ dữ liệu; còn ảnh N2/N3/N5/N6/N7/N10/N12 ngày, 21:00, nửa đêm, zoom mặc định/tối đa, scale 1/2/3; khớp shader, che nhân vật, âm thanh thực. N9 cần baseline p95 (+<=1,5ms), draw calls (+<=12 tại L05), bộ nhớ (+<=20MB). Bộ ghi đã có triangles/cảnh L05-L21, 30s làm nóng và 60s RAF thật. Chưa có kết quả GPU/FPS mới; không đánh dấu toàn bộ file/spec hoàn tất chỉ bằng test Node.


## Đối chiếu cảnh 3D ngày 03/12/2026

Trình duyệt hiện truy cập được localhost qua CUA; các ghi chú thiếu kết nối ở trên là lịch sử. Đã xem cảnh L04/L07/L08/L10/L15/L20 và sửa hình học/vật liệu theo các lỗi thấy trực tiếp. Các nhóm vòng ngoài đá nổi, bát đá, giếng cũ, menhir, tường đổ và đá tảng hiện dùng mô hình 3D. Thẻ địa danh trong bách khoa ở chế độ thiết kế có liên kết mở cảnh ngày/đêm trong preview không lưu.

Chưa nghiệm thu toàn bộ: chất lượng silhouette/hoa văn của các địa danh còn cần đối chiếu lần lượt; bích họa gắn vách hang và Rễ Mục mới chưa được kiểm ảnh trực tiếp; Cây Mẹ còn cần xem hốc từ nhiều góc và cả trạng thái thức tỉnh. Làng và các công trình công cộng còn nhiều khối đơn giản. Chưa có phép đo GPU/FPS mới đủ để kết luận toàn map đạt. Build hay kiểm tra Node không thay thế bằng chứng hình ảnh này.


## Rà soát tiếp địa danh 3D — 03/12/2026

Trạng thái kết nối mới nhất: CUA trả browsers=[] và “Local browser access is unavailable for this chat”. Ghi chú truy cập được ở mục trước là kết quả của phiên cũ, không chứng minh các thay đổi mới đã được xem trên GPU.

Các thay đổi mới đã nối runtime: Giếng Thì Thầm có sao hai màu và gợn bốn nhịp; Đèn Rễ dùng vân gỗ bạc và gân cánh phân nhánh; bia A03 có rãnh tối, nét sáng nhỏ và nứt; Thú Giữ Cầu có nâng/cúi đầu và mắt dịu về 0,3; menhir phụ phân biệt đứng/nghiêng/đổ; gương C14 có thể tích, bệ xoay và mảng Mục; cửa C14 hai cánh có morph thu cánh, bốn nhịp nạp và mở; ba vách kho có mạch đá so le. Đã build TypeScript/Vite và cập nhật hash public. Hai kiểm tra hình học cửa/gương cùng bốn kiểm tra nền hang đạt; không dùng chúng để suy ra chất lượng hình ảnh.

Các mục còn thiếu hoặc chưa chứng minh, theo phạm vi toàn bộ goal:

| Nhóm | Bằng chứng hiện tại | Việc còn lại |
| --- | --- | --- |
| L01 Đèn Hiệu | Bệ ba tầng, chậu ba chân, lồng pha lê và bia đã có mô hình | Xem silhouette, tỉ lệ và glow ngày/đêm sau thay đổi vật liệu |
| L02/L12b hang | Cửa hang, cụm tinh thể, gương/cửa câu đố đã có 3D | Nghiệm thu hướng cửa, tiếp giáp nền và lối vào; chạy trực tiếp xoay/tẩy/mở cửa |
| L03 làng | Nhà, mái ngói, cửa sổ, cối xay đã có chi tiết | So sánh công trình công cộng và toàn bố cục với thiết kế; chưa đủ bằng chứng tất cả công trình đạt |
| L04/L05 | Giếng/tường phụ và trụ gãy đã dựng | Nghiệm thu màu chất liệu và độ đọc chi tiết giữa thực vật |
| L06 vòng đá | Bảy rune, bàn và tượng Gieo Hạt đã dựng | Nghiệm thu trạng thái kích hoạt, trăng tròn và góc nhìn khác |
| L07 tháp | Khối tháp, cửa vòm, khe cửa, dây leo và lửa đỉnh đã dựng | Cầu thang/độ cao tương tác chưa đồng bộ toàn bộ với chiều cao mô hình; chưa được coi hoàn tất |
| L08 hồ | Đĩa gương, mặt nước và đá bước đã dựng | Nghiệm thu phản chiếu, đá thật/ảo và hướng đĩa |
| L09 cầu | Cầu có chiều sâu, dây leo và tượng có hoạt cảnh | Thú Giữ Cầu còn cần đối chiếu hình dáng lân-hươu với ảnh thiết kế; kiểm hai trạng thái cầu |
| L10 trại | Lều thủng, giá da, đồ trại đã dựng | Xem giao cắt thực vật và tỉ lệ toàn cụm |
| L11 thác | Giữ hiện trạng | Không tăng kích thước/độ cao trong goal này theo yêu cầu người dùng |
| L12 núi | Kính thiên văn và bệ có mô hình | Bệ còn hình khối đơn giản; đối chiếu hoa văn theo mô tả cụ thể trước sửa |
| L13/L13b đầm/đền | Cột, rãnh, rong, bùn và dấu Mục đã dựng | Xem lại toàn sân, mặt bùn, mái sụp và hiệu ứng thanh tẩy |
| L14 đồi sói | Đồ xương và đá trong cảnh | Đá lớn trung tâm còn dùng ảnh phẳng trong story-world; cần đồng bộ 3D |
| L15 Cây Mẹ | Thân xoắn, rễ, hốc, vân gỗ và phù văn đã có | Lần xem trước còn lỗi hình dáng; cần sửa bằng ảnh chạy, xem hốc và hai trạng thái |
| L16 cổng | Bốn ký hiệu nguyên tố, rễ/ấn và trạng thái khóa/mở | Nghiệm thu từng cổng, dấu Mục, mép chuyển biome |
| L17 hốc | Vỏ cây rỗng, ban công, bậc nấm và đèn | Xem lại hướng vân sau đổi UV và độ rõ lối vào |
| L18 giếng | Bảy ký hiệu, cây du, sao và gợn đã có | Nghiệm thu rune sở hữu, nước và hiệu ứng thì thầm |
| L19 hóa mộc | Ba tư thế, mặt gỗ, vân/rune đã có | Xem lại chất liệu và giải phẫu sau thay atlas; chưa coi giống thiết kế |
| L20 đá nổi | Đá chính/vòng ngoài đã 3D | Nghiệm thu rễ/rêu rủ, bụi nâng và lối đứng |
| L21 Cổng Nguyệt | Vòng cong, chòm sao, chim, portal và gương phụ đã có | Đảo bay mới chưa xem trên GPU; kiểm tia trăng có che portal hay không |
| Toàn map | Chưa có mẫu GPU mới bao phủ thay đổi | Kiểm lỗi shader, độ hạt ở zoom thật, che nhân vật và hiệu năng; chưa đánh dấu goal hoàn tất |


### Chốt lỗi Tháp Canh từ source

watchtower.ts hiện TOWER_HEIGHT=2.55, Thiên Cầu ở TOWER_HEIGHT+1.75=4.30. story-world dựng thân tháp size12.5 (đỉnh khoảng8u), đống lửa tại7.55u. TOWER_STEPS chỉ gồm ba bậc tiếp cận thẳng và nền; bậc xoắn trong scenery-model không có cùng dữ liệu collision. L07 trong spec yêu cầu bậc vòng ngoài để nhảy lên đỉnh lộ thiên có Thiên Cầu. Đây là thiếu sót chưa giải quyết, không phải chỉ thiếu nghiệm thu.

Để sửa trọn nhóm phải dùng chung một dữ liệu đường bậc cho mesh và towerHeightAt; đồng bộ sàn, vòng Thiên Cầu, VFX sao, vị trí hồn, điểm tương tác, chỗ lửa và lối hồi về đất. Cần kiểm trực tiếp đường leo và mặt tường/cửa trước khi chốt hình học; không nâng riêng TOWER_HEIGHT vì sẽ gây vỡ đường tiếp cận. Đá lớn cạnh hang sói đã chuyển 3D sau bảng rà soát ở trên; còn kiểm tiếp giáp cửa hang.


## Đèn Hiệu — sửa theo ba ảnh tham chiếu người dùng 03/12/2026

Ba ảnh beacon altar / beacon flame / beacon ember là ba tài sản riêng. Đã bỏ mái nón, sáu thanh lồng và pha lê khỏi bệ. Bệ còn các tầng đá tròn, bốn trụ rune, rễ và chậu đồng ba chân; bổ sung mạch ghép đá. Lửa chính dùng beaconFlameModel (hình học có thể tích, màu lam cứng và nhịp 8 fps), đặt tại mép chậu thay ảnh phẳng. beaconEmberModel là lồng giọt nước bốn gọng, khuyên treo, nắp nhỏ, ngọn lửa trong lồng; hiển thị cạnh nhân vật khi đã có Tàn Lửa. Không thay hình icon 2D trong bách khoa. Đã xuất Vite và cập nhật hash; không chạy kiểm thử hoặc nghiệm thu trình duyệt theo yêu cầu trước đó.


### Đèn Hiệu: tăng chi tiết theo phản hồi “thô sơ”

Ba tầng đá được thay bằng 18+14+12 viên ghép riêng, cạnh vát và mẻ nhỏ. Trụ đặt lại ở ±0,23 thay ±0,29 để chân được bệ đỡ; thêm chân/mũ, nẹp, nền rãnh rune trên bốn mặt và rêu nhỏ. Rễ có độ thuôn, rãnh vỏ, nhánh phụ. Chậu có thành trong/ngoài bằng LatheGeometry, lòng tối, vành kép, đinh tán nhỏ và ba chân cong có bàn chân. Vật liệu kim loại chọn đúng màu chậu thay ngưỡng xanh vốn làm rêu cũng bóng. Đã xuất game; chưa có nghiệm thu hình ảnh trực tiếp.


### Đèn Hiệu: phong hóa và tỷ lệ lửa/chậu theo phản hồi mới

Giảm 16% đường kính chậu, chân và hoa văn, giữ nguyên cao độ miệng chậu. Tăng lửa chính từ 3 lên 4,1 đơn vị; tăng ánh hắt từ 2,5 lên 6 và phạm vi từ 10 lên 14. Lửa dùng màu tự sáng mạnh hơn, không chịu tone mapping tối đi. Đá có mất cạnh nhỏ theo tọa độ ổn định, vết nứt phân nhánh, địa y ở chân trụ. Shader riêng cho Đèn Hiệu tạo mảng phong hóa, vệt ẩm theo khe và ôxy hóa loang trên chậu đồng bằng ô màu cứng; giảm độ bóng kim loại. Không thay màu/nguyên liệu các địa danh khác. Chưa nghiệm thu trực tiếp trong trình duyệt.


## Dựng lại ba cụm theo ảnh phản hồi 03/12/2026

- Hang Rễ Cổ L02: module root-cave-detail.ts dựng vòm đá có lòng hang lùi sâu, đá tảng bất đối xứng, ba rễ bạc có độ thuôn và vân, rễ con và nấm phát quang. Chỉ áp dụng cửa (16,-8), giữ phép xoay -3π/4, tọa độ tương tác và điểm hồi ra. Bỏ hai rễ trang trí cũ ở L02 vì đã tích hợp rễ vào mô hình.
- Trụ Lam gãy L05: module broken-waystone-detail.ts giữ bệ nghiêng 8°, chữ AI VÂN bị cạo; hai nửa bát diện riêng có mặt gãy, vết nứt phát sáng, dải phản quang và điểm glint. Nửa rơi đặt theo mặt đất thay vì nghiêng cùng bệ.
- Vòng Đá L06: module council-landmark-detail.ts thay thân cột bằng đá nguyên khối mòn, không dùng texture gạch; thêm bản gãy hai khúc, khe nứt/rêu. Bàn có trụ rộng, mép mòn, ba hốc giọt nước và bảy hốc nhỏ thật, tám rễ khắc phân nhánh. Tọa độ rune lấy từ metadata mô hình mới; trạng thái câu đố giữ nguyên.
- Trình biên dịch TypeScript đạt cho source sau tích hợp. Không chạy test suite hoặc nghiệm thu trình duyệt theo yêu cầu trước đó; chưa khẳng định chất lượng hình ảnh đã được duyệt.


## Chuyển về 2,5D — 03/12/2026
Theo yêu cầu mới: khóa camera dimetric, giữ zoom; hiển thị địa danh bằng sprite pixel từ thư viện thiết kế. Module landmark-25d thay phần nhìn của bệ, cây mẹ/hốc, vòng đá, tháp, giếng, đền, cổng, pha lê, tượng giữ cầu, kính và đồ trại. Cửa hang giữ ID và biến thể nhưng dùng sprite. Cao độ/va chạm không đổi. Chưa hoàn tất: mặt cầu, mô hình phụ trong story-world và nhà/công trình làng còn khối 3D; chưa nghiệm thu trong trình duyệt. Video đã có tại D:/New world/video-review/29I27vQM15o.mp4; mới đối chiếu phụ đề và khung hình đã lưu, chưa xem lại toàn bộ.

### Cầu và công trình làng về sprite
Mặt cầu dùng lm_bridge_old/lm_bridge_broken theo tiến trình sửa cầu; oldBridgeHeight và collider vẫn độc lập. RealmWorld bỏ nhánh buildingSceneryModel/windmillSceneryModel, quay lại redrawnProp có normal map/pivot và billboard. Nhà vẫn giữ vị trí cửa logic. Chưa duyệt trực tiếp ảnh sprite cửa so với điểm vào nhà; không coi nhóm này đã nghiệm thu mỹ thuật. Các mô hình phụ trong story-world vẫn cần chuyển tiếp.

### Chi tiết phụ và hướng sprite
Đổi bia ấn văn, rễ đen, đá bước thực/ảo, lửa và tàn lửa sang ảnh pixel. Sửa alias tower-signal-pyre sang hunter-cold-hearth để không tải URL ảnh không tồn tại. Cuối update StoryWorld giữ quaternion sprite theo camera, tính cả parent để hoạt cảnh rune/đá không quay mặt ảnh khỏi camera. Các phần hình học nền, bậc tháp và Thiên Cầu vẫn cần xử lý phù hợp 2,5D; chưa kiểm cảnh chơi trực tiếp.

### Kiểm trực tiếp trình duyệt
Đã xem L01, L07, L03 và L09 trong openworld-scenes. Tìm lỗi NaN do metadata lm_root_lantern_on không có width/height; helper nay kế thừa 192px. Sau reload không có log lỗi mới. Ảnh cầu dùng pivot đáy khiến cả cầu bị đẩy về một bờ; đổi sang pivot giữa .5 vì cầu đặt theo tâm OLD_BRIDGE. Vẫn cần xem lại cầu sau thay pivot, hai trạng thái và đi thực tế.

### Cây/đá trang trí trong địa danh
Nhánh naturalSceneryModel của renderer địa danh dùng redrawnProp/CHAPTER_ART thay mô hình cây/đá. Geometry mang landmark25d để các mesh tạo lại từ geometry/material cũng được giữ góc camera. Cây du cạnh giếng, cây thông rừng đá nổi và đá cạnh hang sói đi theo nhánh này. Chưa nghiệm thu trực tiếp lượt thay mới. Cầu hai trạng thái và Cây Mẹ thức tỉnh đã được xem trong trình duyệt trước thay này, không có console error.

### Đèn nấm treo và Cổng Nguyệt
Vẽ mới đèn nấm treo bằng built-in imagegen theo spec: mũ kem, gân be, đốm lam, dây leo. Nguồn docs/art-map-upgrade/sources/mushroom-lamp-25d.png; prompt mushroom-lamp-25d-prompt.txt. Sprite native 192×288, normal phẳng và glow mask tách mũ/đốm, giữ nhịp ngày/đêm. Cổng Nguyệt chọn lm_moon_gate_dormant/lm_moon_gate theo fullMoonNight thay một ảnh chung. Chưa kiểm ảnh trực tiếp lượt mới; bệ quan sát còn cần chuyển.

### Bệ quan sát 2,5D
Vẽ bệ đài đá tròn riêng theo L12: granite xanh xám, phiến hướng tâm, hai vòng khắc, mép mẻ và rêu thưa. Built-in imagegen; nguồn observatory-dais-25d.png và prompt observatory-dais-25d-prompt.txt dưới docs/art-map-upgrade. Sprite 384×224, tâm .5; kính vẫn là sprite riêng, điểm tương tác không đổi. Chưa xem bản mới trong cảnh chơi; chưa kết luận toàn bộ chuyển đổi hoàn tất.

### Phạm vi bổ sung: terrain 3D dưới sprite 2,5D
Người dùng bổ sung video ez68sFkO6Qo. Đã đọc lại phụ đề phần tách tọa độ logic 3D khỏi hình ảnh 2D và đối chiếu khung hình 07:48. Source TerrainField đã có cao độ, vách và dốc tự nhiên; giữ mesh nền/collision/picking, không chuyển về mặt phẳng hoặc xóa địa hình. Cửa rune hang dùng atlas chín khung, gương dùng atlas bốn hướng × sạch/bẩn; trạng thái câu đố điều khiển UV thay xoay mesh. Chưa nghiệm thu chạy câu đố sau đổi atlas.

### Yêu cầu bổ sung: hạt pixel nhỏ và hiệu ứng thần thoại
logicalPixels giữ scale=1 (một pixel render trên một CSS pixel), bỏ việc phóng hạt ở màn hình lớn. Không tạo thêm chi tiết cho ảnh nguồn v7. Renderer landmark-25d nối glow mask của CHAPTER_ART; StoryWorld điều chỉnh sáng theo ngày/đêm bằng landmarkGlowIntensity, giữ điều khiển riêng của đèn nấm/Thiên Cầu. MythicFx theo từng địa danh vẫn được giữ. Bản build/TypeScript đạt; chưa đo GPU trên màn hình lớn và chưa duyệt đủ ảnh nguồn để kết luận yêu cầu giảm hạt đã hoàn tất. Điểm dịch chuyển/giếng procedural và quặng hang cũng đã chuyển sang sprite; pha lê dịch chuyển cắt đúng tám khung atlas.

### Kiểm camera cố định và cao độ
Thêm openworld-fixed-camera.test.mjs kiểm kéo chuột trái/phải, lệnh rotateStep/toggleMode và inspectReflection không đổi quaternion; wheel vẫn zoom và camera theo đủ 5 đơn vị khi nhân vật lên nền cao. Cùng bốn kiểm terrain-picking, 6/6 đạt. Chỉ xác nhận các cơ chế đã kiểm, không thay nghiệm thu mỹ thuật toàn bộ. Đường natureArtDirectory nay lấy từ ORIGIN_LIFE_ART để ảnh repaint mới đồng bộ tự động.

### Trạng thái cạn và thu hồi atlas
Sprite tài nguyên có hậu tố _depleted dùng đúng ảnh cơ sở, tối màu/tắt glow thay vì trả null làm hỏng nhánh thay geometry trong hang. Atlas gương, cửa rune và pha lê dịch chuyển được đánh dấu sở hữu; disposeLandmarkMaterial giải phóng chúng khi thay trạng thái hoặc dỡ cảnh, giữ nguyên texture cache dùng chung. Hai kiểm tra trạng thái/dispose đạt. Chưa thay nghiệm thu tương tác trực tiếp.
