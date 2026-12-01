# Quy tắc sinh TNTN và bậc thang

Cập nhật 26/11/2026. Thay thế quy tắc sinh rộng trước đây.

Đối chiếu lại phụ đề và khung hình 02:43 của video https://www.youtube.com/watch?v=7TfQkBfuDuw: đoạn 02:13–02:51 tách trường nước/rừng, sau đó dùng nhiễu thưa để chọn vị trí; 05:00–05:18 giới hạn cây theo biome và khoảng cách tới nước. Các ngưỡng dưới đây là cân bằng riêng của dự án, không phải con số lấy từ video.

Pipeline: địa hình/nước → độ ẩm, tán rừng, nhiệt độ và nền đất/đá chủ → kiểm tra điều kiện riêng của loài → xác suất cụm → khoảng cách và va chạm. Một loại không có sinh cảnh hợp lệ sẽ không sinh, không chuyển sang đất cỏ làm dự phòng. Không có nguồn terrain context cũng không sinh TNTN thiết kế.

Tất cả lớp môi trường dùng seed và tọa độ thế giới, không dùng seed riêng mỗi chunk. Độ che tán là trường sinh thái ước lượng, chưa tính bóng tán của từng cây mesh. Địa chất là phân vùng đá chủ cho game, chưa phải mô phỏng địa chất thực. Màu mặt đất hiển thị khác nhau cho mùn, bãi bồi, bùn, cát, sỏi, granite và đá vôi.

42 loại được phép sinh; nấm phát sáng, than, muối chờ hang thực; lưu huỳnh và obsidian chờ vùng núi lửa. Bách khoa ghi trạng thái này rõ ràng. Giữ đủ hình và công thức thiết kế của cả 47 loại.

Các node mẫu cũ cũng được kiểm tra sinh cảnh lúc khởi tạo: tìm chỗ hợp lệ gần đó trong tối đa 96 đơn vị; không có vị trí thì ẩn, không cấp nguyên liệu. ID đã khai thác vẫn được giữ. Điểm nhặt cành/đá vụn là vật rời, không phải nguồn TNTN mọc.

Bậc thang xây bằng đá không còn sinh ngẫu nhiên ngoài vùng quảng trường pha lê. Bỏ mesh bậc thang cùng bề mặt dốc logic nhân tạo của chúng; không chỉ giấu hình. Giữ vách/thềm đất tự nhiên và cơ chế nhảy hiện có. Chưa tạo cầu thang riêng cho từng công trình tương lai.

| TNTN | Nền được phép | Cao độ | Quy tắc |
|---|---|---|---|
| Thông rừng | loam, humus, rocky | [2, 16] | Đất thoát nước, đồi và núi mát; không mọc trong bùn hoặc lòng nước. |
| Sồi già | loam, humus | [0, 16] | Đất thịt hoặc mùn của rừng hỗn giao. |
| Bạch dương | loam, humus, rocky | [3, 16] | Sườn đồi và núi mát, tránh ngập nước. |
| Bụi tre | loam, humus, alluvium | [0, 6] | Thung lũng ẩm gần nước, đất không ngập. |
| Cọ rừng | loam, humus, alluvium | [0, 7] | Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh. |
| Cây nhựa mủ | loam, humus, alluvium | [0, 7] | Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh. |
| Liễu ven nước | alluvium, marsh | [0, 3] | Bờ ẩm sát sông suối, rễ ở trên mực nước. |
| Phong đỏ | loam, humus | [1, 10] | Đồi rừng ôn hòa có đất thịt/mùn. |
| Tuyết tùng | loam, humus, rocky | [3, 16] | Sườn đồi và núi mát, tránh ngập nước. |
| Du rừng | loam, humus | [0, 16] | Đất thịt hoặc mùn của rừng hỗn giao. |
| Táo rừng | loam, alluvium | [0, 16] | Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm. |
| Dẻ rừng | loam, humus | [0, 16] | Đất thịt hoặc mùn của rừng hỗn giao. |
| Cây khô | loam, humus, rocky | [0, 16] | Cây khô trên đất không ngập. |
| Thân cây đổ | humus | [0, 16] | Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng. |
| Cây dây leo | loam, humus, alluvium | [0, 7] | Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh. |
| Cỏ sợi | loam, alluvium, humus | [0, 16] | Đất có dinh dưỡng, đủ ánh sáng, không trên đá trơ hoặc lòng sông. |
| Sậy | marsh, alluvium | [0, 3] | Bãi bồi thấp, mép bùn sát nước. |
| Cỏ nến | marsh, alluvium | [0, 3] | Bãi bồi thấp, mép bùn sát nước. |
| Lanh rừng | loam, alluvium | [0, 16] | Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm. |
| Gai sợi | loam, alluvium, humus | [0, 16] | Đất có dinh dưỡng, đủ ánh sáng, không trên đá trơ hoặc lòng sông. |
| Dương xỉ | humus | [0, 16] | Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng. |
| Rêu đệm | humus, rocky, alluvium | [0, 16] | Đá/đất ẩm dưới bóng tán cây. |
| Rong suối | shallow_water | [-1, 0] | Chỉ ô nước nông sát bờ; không mọc trên đất khô hoặc nước sâu. |
| Bụi quả mọng | loam, alluvium | [0, 16] | Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm. |
| Tầm xuân | loam, alluvium | [0, 16] | Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm. |
| Mây rừng | loam, humus, alluvium | [0, 7] | Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh. |
| Bông dại | loam, alluvium | [0, 16] | Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm. |
| Bạc hà rừng | alluvium, loam | [0, 16] | Bờ nước ẩm có ánh sáng. |
| Nấm mũ nâu | humus | [0, 16] | Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng. |
| Nấm sò rừng | humus | [0, 16] | Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng. |
| Nấm đom đóm | cave | [0, 16] | Cần hang thực. Tạm không sinh vì map chưa có hang; không thay bằng đồng cỏ. |
| Nấm tai gỗ | humus | [0, 16] | Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng. |
| Đá cuội lớn | rocky, gravel | [0, 16] | Đất đá, sườn đồi hoặc bãi cuội, tránh đất mùn và bùn. |
| Đá lửa | limestone | [2, 16] | Chỉ vùng nền đá vôi. |
| Thạch anh | granite | [2, 16] | Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ. |
| Mạch sắt | granite | [2, 16] | Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ. |
| Mạch đồng | granite | [2, 16] | Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ. |
| Mạch thiếc | granite | [2, 16] | Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ. |
| Vỉa than | cave | [0, 16] | Cần hang thực. Tạm không sinh vì map chưa có hang; không thay bằng đồng cỏ. |
| Bờ đất sét | alluvium, marsh | [0, 3] | Bờ bồi tụ ẩm thấp, không ở đỉnh núi. |
| Bãi cát | sand | [0, 3] | Bãi cát bồi ven sông, không sinh như mỏ trên đồi. |
| Đá vôi | limestone | [2, 16] | Chỉ vùng nền đá vôi. |
| Đá hoa cương | granite | [2, 16] | Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ. |
| Mỏ muối lộ thiên | cave | [0, 16] | Cần hang thực. Tạm không sinh vì map chưa có hang; không thay bằng đồng cỏ. |
| Mạch lưu huỳnh | volcanic | [0, 16] | Cần vùng địa chất núi lửa thực. Tạm không sinh ở rừng thường. |
| Bãi than bùn | marsh | [0, 2] | Đất ngập ẩm vùng thấp; không trên đá. |
| Đá núi lửa | volcanic | [0, 16] | Cần vùng địa chất núi lửa thực. Tạm không sinh ở rừng thường. |

Xác minh: TypeScript, build và 53 kiểm thử openworld đạt. Bộ mới kiểm tra điều kiện hợp lệ/không hợp lệ của toàn bộ 47 loại, nguồn thực tế tại 49 chunk, kết quả độc lập lần khởi tạo, không có bậc thang ở vùng hoang dã và node mẫu được đặt đúng sinh cảnh. Chưa kiểm tra trực quan bản dựng này trên trình duyệt.
