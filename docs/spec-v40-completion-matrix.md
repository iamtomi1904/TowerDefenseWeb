# Rừng Khởi Nguyên — bản tổng hợp 02/12/2026

Nguồn: Lore v4, Spec v4 và Spec-Rung-Khoi-Nguyen-v5-final.docx trong workspace. Giữ tọa độ của bảng thiết kế; hình minh họa không tự đổi vị trí địa danh.

**Bản cập nhật tổng hợp đã triển khai vào source. Chưa nghiệm thu toàn bộ spec.** Các tiêu chí về người chơi ngoài dự án, thời lượng, mỹ thuật và FPS phải có kết quả thực tế, không suy ra từ test tự động.

## Phần đã triển khai

| Nhóm | Nội dung |
| --- | --- |
| MAP-01–12 | 21 địa danh chính / 26 điểm kể cả điểm con; nền, biome, độ khó, đường, trang trí theo seed, cổng nội dung, bản đồ sương mù |
| L07 | Tháp có thang công trình và tầng đỉnh thật, ba vòng thiên cầu, tia sáng, hồn lính gác, rương và trang nhật ký riêng |
| L08–12 | Hồ có đáy/bơi/phản chiếu/cầu trăng; cầu cổ đi được; dấu thợ săn; thác chảy ngược với hốc khô; đài núi và hang pha lê |
| L13–21 | Đền chìm, đầm độc, sói trăng, Cây Mẹ, ký ức hóa mộc, chuông, giếng bảy đêm, sen theo giờ, đá bay, Cổng Nguyệt |
| Hang / nhà | Không gian riêng, hang seed theo cửa và độ sâu; ba hình cửa nhỏ/vừa/lớn; nhà cấp 1–3, trạm/kho/nội thất, collider và lưu tải |
| SYS-01–09 | Mana, trăng tám ngày, thể lực trước máu khi lạnh/Sương Mục, buff có thời hạn, không chồng cùng loại, lưu thời gian còn lại |
| Vật phẩm / chế tạo | Rơi rồi nhặt, vứt đồ thành vật rơi, ô 1–9, công cụ/độ bền; yêu cầu trạm, bản vẽ, nhiên liệu, nước và nguyên liệu thật |
| MON-01–09 | Quái theo vùng/giờ, bốn boss với telegraph/pha/khiên, giới hạn dân số và sinh ngoài camera |
| QST-01–07 | 11 nhiệm vụ chính, 14 phụ; ba mảnh theo thứ tự tự do, điều kiện theo trạng thái, kết chương và cổng đông |
| MAG-01–10 / PZL-01–08 | Tám rune, phép/đá ấn/Gậy Rễ, Bàn Khắc Ấn, Cân Bằng Mạch; câu đố và reset an toàn |
| NPC-01–06 | Cư dân Bến Lau, thoại/chân dung/lịch, buôn bán/sửa đồ, cứu Khải, tuyển Mộc Linh và nghề làng |
| UI-01–08 | Mana, trăng, vòng hai rune Z/LB, quest/thoại/boss, icon địa danh/phép, buff đếm giờ, bảng lãnh địa/chế tạo |
| Dấu vết | F1–F10 chỉ hiện khi chứng kiến; F1/F4 quan sát đúng nơi, F10 quay lại sau Q11; bản đồ bảy vùng khóa; không lộ danh tính Vô Diện |
| Âm thanh | Bảy bản OGG theo vùng/boss, crossfade và khoảng nghỉ, ambient rừng đêm/đầm/núi/di tích, phép/câu đố/giếng/thác/đá bay |
| Mỹ thuật mới | Ong, tổ, mật, sáp; ếch ba hướng/18 khung, Chân Ếch; đá thủy triều/băng ký ức; ba cửa hang và bộ UI pixel |

Ô dân số giữ ID cũ 32 đơn vị cho động vật / 36 cho slime để tương thích lưu; khác chunk hình học 28 đơn vị. Trong mô phỏng, mỗi nhóm xét một ô mỗi lượt; scene ban đầu xử lý vùng slime trước khi chơi. Sinh vật cố định ở địa danh được quản lý riêng. Động vật dỡ khỏi khu giữ thương tích, chết giữ cooldown qua lưu/tải.

Ong đuổi năm giây sau khi tổ rơi. Mật là buff thể lực, sáp dùng chế đuốc. Ếch vô hại, tránh về nước; Chân Ếch phải nấu tại lửa trại. Tất cả vật rơi phải nhặt.

G-series dùng sprite native, shader và mesh/particle tùy hiệu ứng. Bảng [đối chiếu 156 mã](spec-art-156-audit.md) đã nối 155 mã hiện tại tới nguồn/renderer; B10 dành cho vùng sau theo spec. Đây không phải kết quả duyệt mỹ thuật. Không dùng tổng PNG hoặc tổng mục bách khoa để khẳng định đủ 156 mục art của spec. Phần ART P1/P2 còn cần duyệt từng ID trong cảnh chơi.

Nguồn ảnh imagegen tích hợp được giữ ở `docs/art-origin-life/sources/`; toàn bộ prompt ở `docs/art-origin-life/prompts.json`. Pipeline chuẩn bị atlas, normal và glow. UI vẽ bằng mã trên lưới pixel. Xem ảnh tại `/openworld-art/#origin-life-art`, `#origin-final-art`, `#chapter-ui-art`.

## Lưu và bản build

Game chính: `/adventure.html`. Ba ô lưu độc lập; bỏ ô cũ trước khi tạo thay thế. Test 999 kiểm quyền admin từ tài khoản, không chỉ query, và không ghi thế giới. Preview không ghi hành trình thật.

**Chốt máy 02/12/2026:** TypeScript/build đạt; 358/358 kiểm tra Rừng Khởi Nguyên và bách khoa đạt; 415 mục catalog hợp lệ; tiến trình tới cuốc sắt và 320 định danh, không có công thức bị khóa đường tiến triển. Lượt preview trước đã xem nhật ký, vòng ấn và trạng thái khóa khám phá. Lượt mới kiểm tra trực tiếp PNG/atlas; chưa xem được bản mới trong trình duyệt do công cụ dừng vì không xác định chắc URL Chrome. Chưa nghiệm thu toàn tuyến.

Kết quả máy: `docs/validation-final/build.txt`, `check.txt`, `openworld-tests.txt`, `assets.txt`. Lần chạy toàn repo `npm test` trong `tests.txt` có 74 lỗi thuộc các bộ chiến đấu/nhân vật/chế độ khác; không được gọi toàn repo đã xanh.

## Các điều kiện chưa được nghiệm thu

- TEC-05: FPS giảm không quá 10% so với v36; côn trùng tăng tải không quá 2%.
- TEC-06: 1–2 người chưa chơi thử 30–60 phút, ghi chỗ kẹt.
- Nhịp boss 3–6 phút và toàn chương 6–10 giờ.
- Duyệt toàn bộ ART P1/P2 theo Phần 8, tỷ lệ địa danh, collider, ngày/đêm và khả năng đọc độ cao.
- Tay cầm thật, độ rõ UI/màn hẹp, âm lượng/chuyển nhạc và đi bộ toàn tuyến.

Theo yêu cầu dồn test về cuối, các việc này nằm trong [spec nghiệm thu](spec-nghiem-thu-rung-khoi-nguyen.md). Chúng chưa có kết quả đo và chưa được đánh dấu đạt.

## Đợt hoàn thiện mỹ thuật và trạng thái

- B01–B06: NPC người có 36 khung/ba nhóm hành động, chân tại pivot (32,54); cư dân giữ hình theo ID. Già Lau có áo vải và áo Người Giữ riêng, chân dung theo tiến trình. Phản ứng khi người chơi ra đòn gần dân làng không gây sát thương cho NPC.
- B07/B09: Mộc Linh trưởng, bốn khung thu mình và ánh mũ tắt dần; bảy chân dung 128×128, mỗi người hai biểu cảm.
- A13–A17/C24: Nút Mạch, sạp, thùng/chồng thùng, kiện rơm, cối xay tách thân/cánh và cửa hang pha lê tím. Thư viện cảnh dùng cùng renderer, không ghi thế giới.
- D01/D03/D05–D07/D11: Lam Tinh vừa, búp sen ban ngày/nở 22:00–02:00, ba loại rễ bạc/khô/vòm, cây chết đầm cho gỗ sau năm đòn, lá súng ở bờ cạn, thông tuyết theo biome. Bản đồ cũ vào túi truyện sau Q5; Nhẫn Giữ Đèn minh họa trên tay Già Lau, không tự cấp món thuộc NPC cho người chơi.
- Sửa shader từng ép mọi sprite về lưới 64×64: địa danh giữ lưới native; Cây Mẹ tách tán/thân để dither không xóa thân, glow dùng mask và mạnh hơn ban đêm. Bách khoa, thư viện và game dùng cùng hình.

Ảnh native ở `public/openworld-art/origin-life/`; nguồn và toàn bộ prompt ở `docs/art-origin-life/`. Kết quả mới ở `docs/validation-art-acceptance/` và được nối vào `docs/validation-final/`.

## Đối chiếu gameplay và địa hình cuối

- MAP-02/TEC-04: đo cả 26 nền trên seed thật 20261125, gồm khoảng cách nước mặt, độ phẳng, khoảng cách địa điểm procedural và vách tăng thêm do san nền. Trại Thợ Săn tăng vùng chuyển tiếp từ 10 lên 18; giữ nguyên tọa độ. 26/26 điểm có đường tiếp cận trên địa hình; tuyến L08 kết thúc ở bờ, không chứng nhận đi bộ qua mặt hồ hay collider sprite. Kết quả ở `validation-final/handcrafted-sites.json` và `reachability-chapter.json`.
- MAP-06: nguy hiểm địa danh là mức tối thiểu, nhà/cổng không hạ cấp đấu trường; cả đầm L13 ép vòng 4. Đèn Hiệu thứ hai bảo vệ r45. Bến Lau, Thung Lũng và Hốc Mộc Linh giữ khoảng trống NPC an toàn. Cây Mẹ yên bình trước/sau đấu Thủ Hộ Rễ.
- SYS-05: nâng làng cấp 2 cần đã gieo Hạt Khởi Nguyên, kể cả trước khi thức tỉnh; chưa nhận Tàn Lửa không vượt điều kiện. Lưu cũ có làng cấp 2 không bị hạ cấp.
- MON-01/09: mật độ quái chung lấy hệ số vòng, đêm không trăng ×1,5 và làng mất cân bằng ×1,3. Đầm dùng dân số riêng 7 Slime Bùn, 3 Cóc Đầm, 4 Hồn Mục vào đêm không trăng; không cộng trùng quái chung. Kiểm một cư dân cố định mỗi khung, vẫn chặn sinh trước camera/gần người chơi. Định danh bản sao và cooldown giữ qua lưu/tải.
- Hồn Mục chỉ hoạt động/hiện vào đêm không trăng; trong sương chỉ hiện khi còn cách 4 bước hoặc có Ánh Lam. Slime Rêu thỉnh thoảng nghỉ quang hợp ban ngày. Vệt Slime Bùn có hình pixel trên đất, tồn tại 6 giây và làm chậm 3 giây sau khi giẫm; có lưu thời gian còn lại, giới hạn 96 vệt/một lượt vẽ.
- UI-08: buff nhấp nháy trước khi hết, giữ trạng thái “Hết” thêm 3 giây theo đồng hồ mô phỏng; gia hạn không giữ nhãn hết cũ.
- Catalog: thêm Lam Tinh vừa và Cây Chết Đầm cùng mô tả/sản lượng/công cụ và nguồn nguyên liệu ngược. Pipeline cập nhật ảnh runtime và CSV kiểm kê sau build, tránh hình/mục cũ lệch thư viện.

Các kiểm tra này không thay nghiệm thu tay, FPS hay người mới. Báo cáo v36 ở `validation-v36/browser.json` có hai đoạn 600 mẫu lịch sử (55/46 FPS trung bình); chưa đủ cùng cảnh/máy và thời lượng để kết luận TEC-05 của bản hiện tại.

## Rà soát từng mã backlog và chuẩn bị phép đo

- [Bảng 93 tiêu chí](spec-backlog-93-audit.md) giữ nguyên yêu cầu gốc và nối riêng tới source/test cho từng mã. Lệnh `npm run openworld:audit-spec` kiểm kê 156 mã art và tạo lại bảng 93 mã. Liên kết nguồn không tự đánh dấu nghiệm thu.
- Sửa ranh giới đêm không trăng bằng cùng khóa đêm với trăng tròn: sau nửa đêm không sinh Hồn Mục giữa đêm trăng tròn, cũng không kết thúc đêm không trăng sớm. Phép trói/tia không chọn Hồn Mục đang bất hoạt ban ngày.
- Ánh Lam chỉ hiện/đẩy Hồn Mục trong bán kính 6, thay vì ảnh hưởng mọi Hồn Mục trong vùng mô phỏng.
- Bộ ghi FPS thật có 30 giây làm nóng + ít nhất 60 giây lấy mẫu, loại thời gian pause/ẩn tab, giữ frame chậm thật và xuất dữ liệu có cấu hình vào báo cáo lỗi. [Quy trình và giới hạn](validation-final/performance/README.md). Chưa có bản ghi thực tế mới, chưa kết luận TEC-05 đạt.
- `benchmark-openworld.mjs` nay dùng seed/cấu hình chương thật và 26 chunk địa danh; không còn ghi đè báo cáo v32. Số liệu CPU giữ riêng với FPS.
