# Bề mặt rừng và vách đá — 27/11/2026

Đối chiếu bản chép lời cục bộ: ez68sFkO6Qo 05:30–06:43 nói về nhiều lớp noise, height profile và biến thiên nhỏ; WgYpjPIWCnY 01:31–02:14 nói về đáy nước, độ sâu và thực vật bờ nước. Đây là phần hoàn thiện hiển thị trên địa hình đã có; không tuyên bố triển khai lại toàn bộ kỹ thuật của video.

## Đã triển khai

- `LandscapeSurface` dùng noise theo tọa độ thế giới có seed: lớp mảng rộng, lớp chi tiết nhỏ, khoảng cách tới lòng sông và cao độ so với nước tạo các mặt nạ cỏ/đất mùn/bờ ẩm/đá lộ thiên.
- Tô màu riêng từng đỉnh mặt đất, nội suy trong ô. Các đỉnh trùng tọa độ và cao độ ở hai chunk có màu giống nhau, không phụ thuộc thứ tự tải. Không tô tuyết trắng trên đỉnh núi rừng chỉ vì vượt một ngưỡng cao.
- Atlas nền rừng có 8 ô cỏ, 4 ô đất hạt nhỏ và 4 ô đá vụn. Chọn theo mặt nạ bề mặt, đáy nước dùng nền đất thay cho họa tiết ngọn cỏ. Đây là họa tiết nền vẽ bằng canvas, không phải TNTN mới có thể khai thác.
- Vách rừng dùng họa tiết đá không có dải trắng lặp và màu đất ở mép trên; chân vách tối hơn, phần dưới nước hòa sắc độ sâu. Thêm mức sáng nền thấp riêng cho vách rừng để mặt khuất không đen hoàn toàn. Đây là hỗ trợ đọc cao độ, không phải ánh sáng vật lý phát ra từ đá. Giữ riêng họa tiết vách của trang thiết kế.
- Không sửa height field, ID hoặc vị trí TNTN, điều kiện sinh cảnh, vật phẩm và nền công trình đã lưu. Không thêm cầu thang ngoài rừng. Các mẫu đất hiển thị không thay thế phân loại đất gameplay trong `ForestEcology`.

## Giới hạn

Các mảng bề mặt chuyển màu mềm nhưng mép atlas vẫn chọn theo ô; chưa dùng texture splatting nhiều lớp. Vách vẫn là mesh bậc khối hiện tại, chưa tạo lối dốc tự nhiên, thác, hang hoặc xói mòn thủy lực. Cây/quặng tiếp tục dùng các ảnh riêng đã có, không phát sinh bộ ảnh mới trong lượt này.

## Kiểm tra

Kiểm tra seed, giới hạn mặt nạ, tính liên tục, đủ nhóm nền, màu biên chunk, đỉnh mesh hữu hạn và cao độ trước/sau dựng mesh không đổi. Chạy cùng các kiểm thử sinh cảnh, nền nhà, dòng nước, di chuyển và save hiện có.

## Lớp cỏ thấp và lá mục

Tiếp tục hướng phân bố cảnh vật theo sinh cảnh của video WgYpjPIWCnY (đáy nước và thực vật bờ 02:05–02:16), áp dụng cho lớp phủ nền trên cạn: chỉ sinh trên đất phù hợp, dựa vào độ ẩm/tán cây, không rải đồng đều lên mọi bề mặt.

- Tọa độ và kiểu cụm lấy từ seed và ô toàn cục; chunk chỉ sở hữu cụm nằm bên trong nó. Tối đa 96 cụm/chunk, gộp thành một mesh, không có collider, ID vật phẩm hoặc dữ liệu save.
- Cỏ 5 ngọn nhỏ/cụm, cao 0,12–0,30 nhân tỷ lệ 0,75–1,25. Lá mục 4 lá nhỏ/cụm, nằm sát đất. Đây là hình học cảnh quan vẽ riêng bằng code, không dùng lại icon nguyên liệu để giả làm tài nguyên mới.
- Kiểm tra mặt đất tại tâm và bốn điểm cách 0,6 để toàn bộ cụm không chồm khỏi bậc địa hình. Loại nước, đất đá/cát/sỏi/đầm lầy, vùng dốc cao, khu trại, nền công trình và vị trí gần các TNTN đã sinh.
- Vách có emissive map dùng chung texture đá và nhân màu đỉnh: giữ họa tiết và độ đậm nhạt ở phần khuất, tránh lớp sáng nền thành màu nâu phẳng. Texture được giải phóng đúng một lần; vật liệu cỏ dùng chung được giữ khi unload từng chunk.
- Giữ nguyên nguồn cao độ, phân bố TNTN và vật phẩm; không thêm cầu thang trong rừng. Lớp cỏ này chưa có gió riêng, giẫm cỏ hoặc lan sinh học. Chưa thay thế hệ TNTN khai thác được.

Kiểm thử bổ sung: seed/thứ tự tải, sở hữu chunk và giới hạn số cụm; chân cụm trên cùng bậc, không sinh dưới nước hoặc vùng loại trừ; preview không có cỏ mới; hình học hữu hạn, đúng giới hạn chiều cao/kích thước.

## Gốc cây, biến thiên tán và gió theo vùng

Đối chiếu bản chép lời 7TfQkBfuDuw 02:22–02:51: noise liên tục xác định vùng rừng, ngẫu nhiên thưa hóa từng vị trí, cây không phủ kín mọi ô. Game đã có `WorldDistribution`; lượt này hoàn thiện điều kiện đỡ gốc và hình ảnh từng cá thể, không thay thuật toán toàn bộ thế giới.

- Cây và khoáng sản chỉ được giữ khi tám điểm quanh bán kính gốc/collider cùng cao độ với tâm (sai lệch tối đa 0,18). Kiểm tra gốc, không kiểm tra toàn tán: tán có thể vươn qua bờ/vách tự nhiên. Cây khởi đầu cũng dùng điều kiện này khi tìm sinh cảnh hợp lệ.
- Bộ lọc thực hiện sau phân giải khoảng cách, giữ nguyên tọa độ ứng viên, ID và thứ tự ưu tiên. Một số điểm cũ không đủ chỗ đỡ gốc sẽ không hiển thị; không di chuyển quặng sang nơi khác hoặc xóa ID đã thu hoạch. Không sửa cao độ bản đồ, đồ sở hữu hoặc nhà đã lưu.
- Dựa trên ID ổn định, mỗi cây có bề rộng 92–108%, chiều cao 94–106% so với scale cũ và sắc xanh biến thiên nhỏ. Không thay công cụ, sản lượng hay sức chịu đòn. Bóng dùng cùng tỉ lệ thân/tán. Chỉ là biến thiên cá thể, chưa là hệ cây non–trưởng thành.
- Flash khi khai thác cộng lên sắc nền và trả lại đúng sắc nền sau hit, tránh cây đổi thành màu trắng sau khi đánh.
- Gió gồm sóng chính theo tọa độ thế giới và dao động phụ từng cây. Cây gần nhau chia sẻ pha gió chính, ngọn dao động nhiều hơn gốc; gốc tại y=0 được giữ nguyên. Biên độ chặn theo chiều cao. Chưa mô phỏng lá rụng, cành vật lý hoặc thời tiết tác động riêng từng loài.
- Không thêm ảnh sprite mới trong lượt này; tiếp tục dùng ảnh riêng cho từng loài đã có. Không thêm cầu thang rừng.

Kiểm thử: gốc sát vách và góc chéo, số không hữu hạn, cho phép tán vươn qua vách, biến thiên ổn định theo ID và nằm trong khoảng, ID/vị trí sinh có seed độc lập thứ tự tải chunk và chân cây/khoáng thực tế đủ mặt đỡ. Bộ kiểm thử openworld hiện tại: 89 bài đạt.

## Gợn mặt nước và sóng ven bờ

Đối chiếu bản chép lời WgYpjPIWCnY 01:31–02:16: trong nước, độ sâu, đáy nước và cây ven bờ làm cảnh đa dạng hơn. Phần này bổ sung chuyển động hiển thị lên hệ độ sâu/rong/sậy/cỏ nến đã có, không thêm loài hay công thức mới.

- Shader mặt nước lấy tọa độ thế giới trước khi lượng tử thành các bước pixel nhỏ; texture chảy chậm và hai sóng giao nhau tạo vài điểm sáng thưa. Plane vẫn theo nhân vật để phủ vùng chơi, nhưng UV không trượt theo tâm plane.
- Vệt sóng ven bờ chỉ dựng từ ô ngập nông (sâu tối đa 1,1) sang ô khô thấp (cao hơn mặt nước dưới 0,7). Ô nước sở hữu cạnh; không nhân đôi vệt giữa các chunk. Mỗi chunk một mesh, vật liệu dùng chung và giải phóng khi đóng thế giới.
- Vệt rộng 0,12, nằm 0,045 trên mặt nước chuẩn và hướng vào ô nước. Shader làm đoạn sáng đứt, lên xuống nhẹ; không vẽ vòng trắng liên tục quanh mọi vách núi. Không cấp collider, tài nguyên hoặc dữ liệu save.
- Giữ độ trong của nước 0,48 và depthWrite=false trong adventure để nhìn đáy/rong. Không sửa cao độ sông, độ sâu gameplay, nền nhà hoặc vị trí TNTN; trang thiết kế giữ mặt nước cũ.
- Chuyển động này theo đồng hồ hiển thị giống gió/nước trang trí hiện có. Không mô phỏng thủy lực, hướng dòng chảy thực theo từng nhánh, bơi, thác hoặc sóng vật lý. Shader là lớp trình bày, không làm mất máu hoặc tiêu thể lực.

Kiểm thử: cạnh bờ chỉ có một chủ, bỏ nước sâu/vách cao/preview; segment thật có seed và nối chunk không lặp; mesh hữu hạn, đúng cao độ; vật liệu mặt nước/bờ dùng cùng đồng hồ hiển thị. Kiểm tra thêm shader thực trên trình duyệt sau build.

## Cụm thực vật ven nước có thể khai thác

Đối chiếu WgYpjPIWCnY 02:05–02:16: cây dưới nước và cỏ nến/sen ở vùng bờ tạo cảnh nước có sức sống. Bản chơi sử dụng ba loài đã có ảnh riêng: sậy, cỏ nến và rong suối; không thêm sen hoặc loài mới khi chưa có thiết kế.

- `ShorePlantGenerator` dùng một trường noise riêng cho mảng cây, kết hợp ứng viên có seed trên lưới toàn cục 1,8 đơn vị. Loài được chọn từ sinh cảnh đã thiết kế bằng `allowsHabitat`: sậy/cỏ nến trên đất bồi hoặc bùn ẩm, rong chỉ ở nước nông. Không nới điều kiện sinh cảnh để phủ xanh mọi bờ cát.
- Gốc cây thấp phải nằm trên một mặt đất đủ phẳng, cách nhau ít nhất 1,05 đơn vị và tránh khu trại/nền công trình. Cạnh chunk được phân giải theo ưu tiên ứng viên toàn cục, không nhân đôi cây khi đổi thứ tự tải. Tối đa 64 cụm bổ sung/chunk; cache ứng viên giới hạn 40.000.
- Lớp bổ sung nhường khoảng trống cho mọi ứng viên gốc của bộ sinh rừng, kể cả ứng viên gốc chưa thắng cạnh tranh. Cách kiểm tra bảo thủ này tránh dịch chuyển hoặc làm biến mất điểm TNTN gốc để chèn cây mới. Không đổi mật độ hoặc kích thước lưới gốc.
- Mỗi cụm mới có ID `shore:nature_...:gx:gz`, tham gia cùng vòng khai thác, độ bền dụng cụ, đồ rơi và nhặt như TNTN hiện có. Mã đã thu hoạch được giữ trong tập `removed` của save v3. Không tự tặng nguyên liệu khi chunk tải hoặc người chơi tới gần.
- Dùng lại ảnh riêng của đúng loài hiện có cho nhiều cá thể cùng loài, không dùng chung hình sậy cho cỏ nến/rong. Các mục loài, nguyên liệu và sản lượng giữ theo bách khoa. Không cấp collider cho cỏ thấp; không chặn đường bằng tường cây ven sông.
- Đây là lớp TNTN bổ sung có seed, chưa có chu kỳ tái sinh, mùa sinh trưởng hoặc mô phỏng quần thể thực vật. Các điểm đã thu hoạch không mọc lại khi unload/reload.

Kiểm thử: sinh cảnh của mọi cụm trên bản đồ thật, giữ bố cục TNTN gốc, khoảng cách qua biên chunk, sở hữu duy nhất và thứ tự tải độc lập; khai thác tạo đồ rơi, nhặt, save/restore mã đã thu hoạch; loại trừ công trình và preview.

## Chuyển động lớp phủ nền và tương tác cỏ

Tiếp tục nguyên tắc mảng noise liên tục kết hợp vị trí thưa trong 7TfQkBfuDuw 02:22–02:51. Phần tương tác cỏ là điều chỉnh cho game này, không khẳng định video đã hướng dẫn đúng shader này.

- Mật độ cỏ thấp và tỉ lệ lá mục giờ nhận thêm mặt nạ đất mùn `LandscapeSurface.humus`, dùng cùng mảng đã tô màu nền. Vẫn kiểm tra đất phù hợp, mặt đỡ, vùng loại trừ và giới hạn 96 cụm/chunk.
- `forestTime` là đồng hồ hiển thị dùng chung cho cây và cỏ. Shader lớp phủ dùng cùng nhịp gió chính theo tọa độ thế giới và dao động phụ nhanh hơn; ngọn dịch nhiều hơn chân. Dịch ngang do gió tối đa 0,06 đơn vị.
- Geometry lưu trọng số uốn và chiều cao riêng từng đỉnh: chân cỏ bằng 0, mọi đỉnh lá mục bằng 0. Lá mục không bị kéo giãn hoặc bay theo gió.
- Khi nhân vật ở trong bán kính 0,85, ngọn cỏ nghiêng ra ngoài tối đa 0,08 và thấp xuống tối đa 28% chiều cao. Trọng số giảm mềm theo khoảng cách, không chia cho 0 khi đứng đúng tâm. Rời đi cỏ trở lại theo khoảng cách; chưa lưu vết giẫm lâu dài hoặc làm hỏng cỏ.
- Mở rộng bounds của mesh cho phần dịch chuyển bằng shader để cỏ không mất hình đột ngột ở rìa khung nhìn. Không tạo thêm collider, vật phẩm, save hoặc mesh cho từng ngọn.
- Các thay đổi chỉ dành lớp phủ trang trí; không thay lực khai thác, mật độ TNTN, địa hình/công trình hay nguồn nguyên liệu. Cỏ dưới nước và thực vật TNTN tiếp tục dùng hệ riêng đã có. Chuyển động trang trí vẫn theo đồng hồ hiển thị như gió cũ.

Kiểm thử bổ sung: chân cỏ không dịch, lá mục không có trọng số uốn hoặc chiều cao nén, thuộc tính đủ đỉnh và giới hạn, uniform đồng hồ chung cây/cỏ, tọa độ nhân vật hữu hạn. Kiểm tra thêm shader thực trong game.

## Trộn họa tiết nền và rêu mép vách — 28/11/2026

Tiếp tục hoàn thiện nền dựa trên nguyên tắc nhiều lớp biến thiên của ez68sFkO6Qo 05:30–06:43 và phân bố tự nhiên trong 7TfQkBfuDuw 02:22–02:51. Shader trộn atlas và rêu dưới đây là cách triển khai cho Three.js hiện tại, không khẳng định video cung cấp mã shader này.

- Bổ sung UV cục bộ trong ô, chỉ số biến thể và hai trọng số đất/đá cho mọi đỉnh mặt đất rừng. Trọng số là các mặt nạ liên tục đã dùng tô màu nền. Mỗi fragment trộn ba lần lấy mẫu từ atlas cỏ/đất/đá hiện có; không còn chọn một họa tiết duy nhất theo ngưỡng của cả ô.
- Chặn UV cách biên atlas nửa texel để không đọc lẫn ô khác. Chỉ số biến thể có seed theo ô thế giới. Màu và mặt nạ chuyển mềm qua biên chunk bằng tọa độ và cao độ dùng chung; biến thể pixel giữa các ô vẫn khác nhau có chủ ý.
- Mặt đáy ngập nước nhận trọng số đất 1, đá 0, không mọc họa tiết ngọn cỏ dưới nước. Trọng số không thay phân loại sinh cảnh hoặc TNTN.
- Mặt vách lưu khoảng cách xuống từ mép trên. Shader lượng tử tọa độ thế giới để tạo sắc đá loang nhẹ và rêu đứt mảng trong dải trên cùng 0,38 đơn vị. Áp dụng cùng biến thiên cho lớp sáng nền để vách khuất vẫn có chi tiết.
- Không thêm mesh, collider, độ cao, ảnh TNTN, nguồn nguyên liệu hay dữ liệu save. Giữ vật liệu/thuộc tính của preview. Chi phí hiển thị mặt đất tăng từ một lên ba lần lấy mẫu atlas; chưa đo FPS trên các máy cấu hình thấp.
- Đây là rêu/họa tiết trang trí, chưa có vật phẩm rêu, tích nước trên vách hoặc xói mòn địa hình. Bậc địa hình vẫn giữ cấu trúc lưới logic hiện tại.

Kiểm thử: đủ thuộc tính trên mọi đỉnh, trọng số hữu hạn và đúng khoảng, trộn có giá trị trung gian, đáy nước không dùng lớp cỏ, chiều sâu vách có đủ chân/mép, dữ liệu biên chunk trùng khớp, preview không nhận thuộc tính mới và texture vách dùng chung đúng sở hữu. Kiểm tra shader thực trên trình duyệt sau build.
