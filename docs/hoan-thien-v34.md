# Rừng Khởi Nguyên — đối chiếu yêu cầu và bản chơi

Trang chơi chính: **http://localhost:3011/adventure.html**. Trang thiết kế, thư viện hình, đối chiếu cảnh và bách khoa vẫn giữ riêng trong cùng website.

## Đối chiếu các yêu cầu của người dùng

| Yêu cầu | Đã triển khai |
|---|---|
| Game một người chơi bên cạnh trang thiết kế | Chế độ phiêu lưu có điều khiển, va chạm, sinh tồn, chế tạo, xây dựng và lưu/tải. `/openworld.html` vẫn là trang thiết kế. |
| Giữ ô vuông, nét pixel theo ảnh tham chiếu | Địa hình dimetric theo tầng, sprite sắc nét, bộ ảnh riêng và bảng màu gọn. Bộ v7–v14 dùng trong game và bách khoa. |
| Địa hình núi, suối, sông và đáy nước phân tầng | Thế giới theo seed/chunk; khí hậu và nước ở tọa độ thế giới; sông/hồ, bờ cát và đáy theo độ sâu. Tài nguyên phải khớp đất, nhiệt độ, độ ẩm, độ cao và khoảng cách. |
| Không rải bậc thang công trình trong rừng | Bậc xây không sinh trong hoang dã. Vách tự nhiên giữ dạng ô, nhân vật nhảy tầng phù hợp hoặc tìm đường vòng. |
| Nước là địa hình, có thể bơi | Lội nông, bơi sâu với thân chìm/đầu nổi, gợn nước và hao thể lực. Không biến mạch nước, vũng mưa, suối thành khối TNTN mang đi. |
| Giữ nhân vật cũ, thêm nhân vật người | Hai nhân vật; thân không cầm sẵn vũ khí, vũ khí xuất hiện khi dùng. Bốn ô đồ mặc đầu/thân/chân/giày theo hướng và tư thế. |
| Túi đồ, kéo vào ô 1–9 | Túi 32 ô, xếp chồng theo loại, trang bị, độ bền, sử dụng, vứt đồ, rương và thanh nhanh. Nội thất thu gọn cũng là vật phẩm có thể vứt/nhặt/lưu và đặt lại. |
| Máu/no/khát/thể lực | Ba nhu cầu trên máu; thân nhiệt, thức ăn, nước thô/nước sạch, ngộ độc, thuốc và đuốc. Chết/hồi sinh giữ túi và công trình. |
| Khai thác phải đánh đủ lượt, dụng cụ giảm lượt và có độ bền | Năm đòn tay không cho cây/đá thường; đúng dụng cụ giảm lượt, quặng cứng cần đúng cấp cuốc; hết bền giữ món hư để sửa tại trạm. |
| Tài nguyên phải rơi rồi nhặt | Chặt/đập/săn/thu hoạch tạo vật phẩm rơi. R nhặt trong tầm; túi đầy giữ phần dư trên đất. Khi vứt hiện lại món đồ, giữ số lượng và độ bền. |
| 50 TNTN, 100 nguyên liệu thô, 50 gia công | Có 50 TNTN, 103 nguyên liệu thô, 51 gia công. Hình riêng, mô tả, phân loại, nguồn tìm, công cụ, sản lượng và công thức trong bách khoa. |
| 20 vũ khí/công cụ, nón/áo/quần/giày | Có 24 vũ khí/công cụ và 16 đồ mặc. Tiến trình gỗ/đá/kim loại/thép, chỉ số thật, chế tạo và sửa theo nguyên liệu của món. |
| Chế tạo cần nội thất đúng trạm | Công thức đọc từ catalog; trạm thật, kiểm vật liệu, hàng đợi, thời gian, nhiên liệu và lưu tiến độ. Nguyên liệu thay thế hiển thị đúng vật liệu đang có. |
| Không cấp sẵn bình nước | Bình phải chế qua thủy tinh/lò/bàn tạo hình. Nước suối, nước nguồn và nước mưa là nguyên liệu giữ tại bể, lọc/đun tại bếp; không có bình tưởng tượng khi bắt đầu. |
| Ba nhà thô sơ có cấp độ và bản đồ nội thất | Chòi 18×14, nhà gỗ 26×20, nhà đá 34×26; cần học bản vẽ và trả vật liệu. Vào/ra bằng G; mỗi nhà có đồ đạc/rương/đồ rơi và vị trí trở về riêng. Có thể xây thêm nhà. |
| 15 nội thất | Có 17 nội thất/trạm. J chọn đồ, bấm vị trí mới để di chuyển, hoặc Thu vào túi rồi dùng để đặt lại. Nhà dân chưa sở hữu không cho sửa/thu đồ. |
| 20 động vật, có loài dưới nước | 21 loài kể cả dơi; 504 khung hoạt ảnh, sinh cảnh, phản ứng, giờ ngày/đêm và nguyên liệu. Tổ cút/lông cú nhặt được mà không hạ con vật. |
| Hang theo seed và vị trí cửa | Nhiều cửa hang, map riêng, noise và liên thông tới cửa, quặng theo độ sâu, dơi nghe tiếng động, đuốc và dữ liệu riêng cho từng hang. |
| Trời/nắng tự xoay/ngày đêm/thời tiết | Đồng hồ, ánh nắng theo giờ, palette bình minh/trưa/chiều/đêm, sao/trăng, mây, mưa/sương/tuyết theo khí hậu, ánh lửa/đuốc và âm thanh tùy chọn. Mưa làm lửa trại ngoài trời nấu chậm. |
| Nền tảng thế lực | Làng có đường/nhà dân, mua bán, đơn hàng, mua nhà, tuyển cư dân, năm nghề, kho/lương thực, ngân khố và cấp lãnh địa 1–5. NPC đi làm/nghỉ theo giờ. Sản lượng tính theo ngày trong game. |

## Các luồng bổ sung và sửa trong bản này

- **Câu cá bằng cần**: chế cần tre ở bàn thao tác với 2 thân tre, 2 dây bện, 1 mảnh đá lửa. Cầm cần, có ấu trùng gỗ hoặc hạt cỏ làm mồi, đứng ở bờ/nước cạn và bấm gần cá trong tầm 2–12 bước. Đợi phao chìm rồi R hoặc nút Kéo cần trong khoảng hai giây. Mỗi lần mất một mồi và một độ bền; đổi công cụ, rời chỗ, thu dây hoặc bỏ lỡ sẽ mất lượt. Lưu giữa lúc chờ không tạo lượt câu mới. Thành công kéo nguyên liệu rơi cạnh người chơi để nhặt.
- **Sắp xếp nội thất**: di chuyển giữ ID/rương/hàng đợi/nhiên liệu/nước. Thu vào túi chỉ khi trạm rỗng và không còn đơn; túi đầy hoặc chưa sở hữu thì không thay đổi dữ liệu. Đặt món đã thu không trả vật liệu lần nữa. Không thu cả căn nhà vào túi.
- **Sáu nguồn gắn với địa hình**: trầm tích ướt/vỏ nhuyễn thể nhặt ven bờ; lá mục nhặt dưới tán rừng ẩm; nước suối lấy tại bể gần bờ, nước nguồn tại đầu suối phía Tây (x < −110), nước mưa hứng khi đang mưa. Nguyên liệu nước ở bể, dùng trực tiếp trong công thức nước sạch ở trạm gần. Không tạo thêm khối nước TNTN.
- **Động vật**: lịch hoạt động lấy từ catalog; nghỉ vẫn giữ con vật trong thế giới. Không sinh con mới trong bán kính 14 bước hoặc khu bảo vệ. Tổ/lông có thời hạn thu theo ngày và giữ qua tải lại.
- **Combat hang**: sát thương dơi đi qua sự kiện đau/chết, giáp và thời gian miễn sát thương như luồng chiến đấu, tránh tình trạng hết máu mà không mở hồi sinh.
- **UI**: công thức nhận nguyên liệu thay thế và nước tại bể; hướng dẫn cần câu trong túi/thanh trạng thái; tách vị trí J khỏi nút lãnh địa ở màn hình nhỏ. Bách khoa đồng bộ cách lấy nguyên liệu với hành vi thật.

## Ảnh và nguồn

Catalog hiện có **334 mục**, mỗi mục dùng ảnh riêng. Kiểm tra bitmap gồm thêm 5 hình phụ là **339 ảnh**. Cần câu mới dùng **image_gen tích hợp**, đã kiểm tra bằng mắt và lưu bản gốc/prompt trong `assets/openworld/v14/`.

- PNG trong game: `public/openworld-art/v14/fishing_rod.png`.
- Sprite/normal: `public/openworld-art/v14/world/fishing_rod.png` và `fishing_rod-normal.png`.
- Prompt và nguồn: `assets/openworld/v14/sources.json`.
- Đăng ký ảnh/công thức: `scripts/prepare-v34-art.mjs`.

Ảnh là hình gốc của dự án, hướng theo ảnh tham chiếu; không tuyên bố khớp từng pixel với video. Các ghi chú “chưa có” trong tài liệu phân tích gốc mô tả bản trước, đối chiếu với bảng triển khai ở trên.

## Kiểm tra và phạm vi

Kết quả nằm trong `docs/validation-v34/`: build/TypeScript, bộ kiểm tra openworld, bitmap, liên thông năm seed và chuỗi chế tạo. Bộ kiểm tra mới phủ toàn bộ vòng thu–vứt–lưu–nhặt–đặt nội thất, rương đầy, trạm đang làm, câu thành công/thất bại/tải lại, nguồn nước thay thế, nhặt địa hình, lịch sinh vật và chết trong hang.

Trình duyệt đã kiểm tra dựng bàn, chế xong cần, chọn trạm bằng J, khóa thu khi đang chế, vật phẩm ven bờ rơi và cần câu xuất hiện trong túi. Các bài kiểm tra trạng thái kiểm tra chính xác bắt cá và các tình huống lỗi; không thay thế kiểm thử chơi lâu trên mọi cấu hình.

Đây là phạm vi **chế độ sinh tồn một người chơi và nền tảng map đầu** đã yêu cầu. Mở rộng thành các vùng/thành/công trình và vận hành nhiều người chơi về sau là giai đoạn phát triển tiếp theo; bản hiện tại không dùng thời gian đóng trình duyệt để cộng sản lượng.
