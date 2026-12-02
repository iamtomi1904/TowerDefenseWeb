# Spec cuối — nghiệm thu Rừng Khởi Nguyên

Ngày: 02/12/2026. Thực hiện sau đợt triển khai tổng hợp. Chưa có kết quả thật thì để **CHƯA ĐO / CHƯA NGHIỆM THU**.

## Chuẩn bị

Game: http://localhost:3011/adventure.html. Thư viện: http://localhost:3011/openworld-art/. Ghi seed, build, CPU/GPU, độ phân giải, zoom và thiết lập hình. Dùng ô trống, không xóa hành trình thật để nghiệm thu. Kết quả máy ở `docs/validation-final/`; bộ Rừng riêng là `tests/openworld*.test.mjs` và `tests/forest-catalog.test.mjs`. Kiểm tra chung toàn repo còn có các chế độ khác.

## NT-01 — bắt đầu, sinh tồn, vật phẩm và chế tạo

1. Người thường có ba ô, Chơi tiếp chỉ khi có lưu; tạo mới về ban đầu, phải bỏ ô trước khi thay. Query không cấp quyền admin. Test 999 của admin không ghi đè ba thế giới.
2. Bắt đầu tay không, không bình nước miễn phí. Cây/đá đủ năm đòn thường mới rơi; công cụ giảm lượt và hao độ bền. Nhặt mới vào túi, vứt hiện vật rơi, kéo vào 1–9 dùng đúng món.
3. Thiếu trạm/bản vẽ/nguyên liệu/túi trống phải từ chối an toàn. Trạm cần nhiên liệu/nước đúng món. Lưu trong lúc chế không nhân hàng đợi.
4. Thuốc Linh Lực/Canh Sen/mật/Giải Mục có timer; cùng loại không tiêu thêm món; lưu giữa chừng giữ thời gian. Canh Sen không làm mát người quá nóng.
5. Lạnh/Sương Mục trừ thể lực trước máu, cảnh báo trước. Bơi qua hồ và về bờ; kiệt sức không kẹt vô hạn.

Đạt khi không mất/nhân vật phẩm hay vượt điều kiện trạm. Chơi tay: **CHƯA NGHIỆM THU**.

## NT-02 — địa danh, hang, nhà và sinh vật

Đi đủ L01–L21 và điểm con; kiểm lối đi, collider, bậc cao, môi trường riêng, decor rìa, đường nhìn. Không có thang công trình rải trong rừng; L07 có thang và đỉnh thật.

- Quái: mật độ theo vòng/trăng; đầm 7 Slime Bùn, 3 Cóc Đầm, 4 Hồn Mục vào đêm không trăng. Đi qua vệt bùn rồi rời vệt: chậm 3 giây; lưu giữa chừng không xóa hiệu ứng. Hồn Mục trong sương hiện ở 4 bước, Ánh Lam đẩy lùi; không hiện/đánh vào ban ngày. Đèn Hiệu thứ hai bảo vệ r45.
- Hồ: đáy phân tầng, bơi tới đảo, phản chiếu, cầu/đá trăng đúng điều kiện.
- Cầu cổ: qua hai chiều. Thác: đảo dòng 18:00–18:30, hốc/rương/Trụ Lam có nền đứng.
- Núi: đứng yên năm giây nghe Phong. Hang pha lê: sạch/xoay gương, cửa rune, qua cửa mới lấy thưởng; không lặp thưởng.
- Cửa nhỏ/vừa/lớn có hình riêng, không cắt chân khi xoay camera; mỗi cửa giữ quặng/quái trong world space riêng.
- Nhà cấp 1–3: vào nội thất, đặt/di chuyển trạm/giường/kho, lưu và tiếp tục cả trong lẫn ngoài.
- Tổ ong: đủ đòn rơi mật/sáp, ong đuổi năm giây. Ếch: phồng má/nhảy về nước; nguyên liệu nấu mới ăn.
- Qua lại cùng vùng mười lần: không sinh trước camera, giữ thương tích động vật và cooldown qua lưu/tải.

Đi bộ toàn tuyến/camera: **CHƯA NGHIỆM THU**. Kết nối địa hình tự động không thay cho collider thực tế.

## NT-03 — truyện, câu đố và cân bằng

Chơi thế giới mới tới Q11. Thử ít nhất ba thứ tự lấy mảnh. Giải đố trước khi nhận quest rồi kiểm tiến độ. Chết giữ đồ/nhà.

Kiểm phát lại chuông, menhir sai/reset ba giây, reset thiên cầu, hồ hết hạn, pha lê reset góc giữ trạng thái sạch, ba đèn và đá bay rơi về đầu. Không reset thưởng đã nhận.

Giếng tối đa một tiếng mới/đêm; tiếng thứ bảy đợi Q9. Tìm F1–F10 đúng điều kiện, quay lại bàn Hội Đồng sau Q11; nhật ký/bản đồ không lộ danh tính Vô Diện.

Ghi trang bị, thời gian và số lần chết khi đánh boss. Mục tiêu: boss đầu 3–6 phút, không quá hai lần chết trong trải nghiệm đầu theo thiết kế; chương 6–10 giờ. Điều chỉnh theo biên bản, không thêm thời gian chờ để đủ giờ.

Thời lượng/cân bằng: **CHƯA ĐO**.

## NT-04 — mỹ thuật, giao diện và âm thanh

Duyệt từng ID P1/P2 Phần 8 ngay trong game: file hoặc renderer tương ứng, ảnh ngày/đêm, normal/glow, tỷ lệ người, collider và kết luận. Tổng số PNG/bách khoa không chứng minh đã đủ 156 mục art.

Cho người mới chỉ bậc cao/thấp trong năm ảnh tháp/núi/thác/đá bay; tán Cây Mẹ che/mờ hợp lý. Mỗi vùng có mảng màu ngoài xanh. Không còn nền xám, halo, cắt chân hay sai hình.

Kiểm túi, chế tạo, giữ Z/LB, K, M, thoại và boss HUD ở 1280×720 và màn hẹp. Chữ có dấu, tương phản, cuộn không che nút. Tay cầm thật: LB + cần/A chọn hai ấn, thả LB; rút tay cầm không cast.

Buff giữ nhãn “Hết” nhấp nháy 3 giây rồi biến mất; tạm dừng không tiêu thời gian này.

Nghe rừng ngày/đêm, Bến Lau, di tích, đầm, hai boss; crossfade/khoảng nghỉ, tiếng phép/chuông/giếng/đá/thác/Cây Mẹ. Không giật âm lượng hay át cue.

Mỹ thuật/thiết bị/âm thanh: **CHƯA NGHIỆM THU**.

## NT-05 — TEC-05 hiệu năng

So v36 và bản hiện tại trên cùng máy/camera/độ phân giải. Cảnh: rừng dày, làng, đầm, boss VFX, Cây Mẹ, hồ, hang. Làm nóng 30 giây, lấy ít nhất 60 giây/cảnh; ghi FPS trung vị/1% thấp, frame time, draw calls, bộ nhớ. Lặp tuyến để phát hiện tăng bộ nhớ. Mục tiêu FPS giảm ≤10%, côn trùng tăng tải ≤2%. Thiếu baseline cùng điều kiện phải ghi thiếu baseline.

Có hai đoạn 600 mẫu v36 lịch sử ở `validation-v36/browser.json` (55/46 FPS trung bình); chưa có lượt đo hiện tại cùng điều kiện và đủ 60 giây/cảnh.

Bộ ghi mới có 30 giây làm nóng + 60 giây lấy mẫu thực; xuất trong `performanceCapture` của báo cáo lỗi. Xem [cách ghi và giới hạn](validation-final/performance/README.md). Chưa có bản ghi mới không được đổi trạng thái bên dưới.

Kết quả: **CHƯA ĐO**, không khẳng định đạt.

## NT-06 — TEC-06 người mới

1–2 người chưa chơi thử 30–60 phút, không hướng dẫn. Ghi thời điểm, hành động, chỗ kẹt trên ba phút, lỗi mất tiến độ và hiểu sai. Mỗi lỗi thành backlog có bước tái hiện/mức ưu tiên. Tự chơi của người phát triển và test tự động không thay người ngoài.

Kết quả: **CHƯA THỰC HIỆN**.
