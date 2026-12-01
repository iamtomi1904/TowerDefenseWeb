# Chuỗi ba đòn — 27/11/2026

Tham khảo bản chép lời lưu cục bộ của video DuxJWwLbtls, 02:12–02:45: phản hồi khi đánh, chỉ đẩy quái ở đòn thứ ba để tránh phải đuổi theo sau mỗi đòn.

## Đã áp dụng

- Chỉ lần va chạm hợp lệ mới tính vào chuỗi; cùng mục tiêu và cùng vũ khí, không quá 1,1 giây giữa các lần trúng theo thời gian mô phỏng.
- Hai đòn đầu sát thương cơ bản; đòn ba làm tròn 150% sát thương, cho quái hồi phục 0,55 giây và đẩy tối đa 1,4 đơn vị. Sau đó bắt đầu chuỗi mới.
- Đánh hụt, đánh tài nguyên, đổi mục tiêu/vũ khí tại lần trúng tiếp theo, hết thời hạn, vào nhà hoặc hồi sinh đều ngắt chuỗi. Mở túi/menu tạm dừng thời gian.
- Đẩy theo hướng từ người chơi ra quái; kiểm tra mỗi 0,1 đơn vị với bán kính 0,45. Dừng trước vật cản, chênh cao trên 0,45, nước hoặc vùng bảo vệ. Không đẩy khi người và quái trùng vị trí.
- Event giữ vị trí tiếp xúc trước khi đẩy. Hiệu ứng và camera không quyết định sát thương hoặc vật phẩm. Đòn ba thêm vòng hạt vàng và rung camera mạnh hơn; mỗi lần trúng vẫn dùng hoạt ảnh khựng sẵn có của nhân vật.
- Mỗi đòn trúng hao độ bền một lần theo cơ chế hiện có; quái chết chỉ rơi một lõi slime. Combo là trạng thái tạm, không ghi save; không thay kho đồ, công trình hoặc địa hình đã lưu.

## Giới hạn

Áp dụng cho slime hiện có và các đòn cận chiến hiện tại. Đích đẩy lùi được mô phỏng kiểm tra ngay; hình ảnh nội suy về đích trong 160 ms, chưa là vật lý liên tục. Chưa bổ sung dash hoặc bộ hoạt ảnh ba đòn riêng. Không thay đổi quy tắc hồi sinh giữ túi đồ.

## Kiểm tra

`node --test tests/openworld-*.test.mjs`: 76 bài đạt, gồm chuỗi/timeout/đổi mục tiêu và vũ khí, hụt/khai thác, sát thương/độ bền theo cơ chế phiên chơi, vị trí event, save và vật phẩm rơi, vật cản mỏng/vách/nước/vùng an toàn.

## Bổ sung nhịp va chạm

Đối chiếu bản chép lời video 02:38–02:45. `ImpactClock` giữ 45 ms sau đòn trúng/nhận sát thương, 75 ms cho đòn cuối. Dùng thời gian thực để giải phóng nhịp giữ; trừ đúng phần bị giữ rồi trả phần thời gian dư cho mô phỏng, tránh phụ thuộc FPS hoặc bù thời gian đã dừng. Các sự kiện cùng khung hình lấy khoảng giữ lớn nhất, không cộng dồn.

Trong nhịp giữ, chuyển động/hoạt ảnh nhân vật, AI slime, vòng ra đòn, combo, nhu cầu và đồng hồ sinh tồn dùng cùng delta mô phỏng. Camera và hạt va chạm dùng delta thực. Gió/nước trang trí vẫn theo thời gian hiển thị. Mở menu/túi/bản đồ bỏ nhịp giữ còn lại và dừng mô phỏng; không lưu bộ đếm này vào save. Click tấn công mới bị chặn trong nhịp giữ, không xếp hàng tự đánh.

`PushOffset` chỉ bù vị trí hiển thị từ điểm tiếp xúc về vị trí thật đã được quét an toàn trong 160 ms. Không sửa HP, collider hoặc đồ rơi. Mở menu giữ nguyên phần nội suy. Xóa phần bù khi hoàn tất, quái chết, unload hoặc chuyển không gian.

Kiểm thử bổ sung: cùng tổng thời gian ở 240/60/30/20/10 FPS, phần frame dư, nhiều sự kiện không cộng dồn, menu bỏ nhịp giữ, nội suy kết thúc chính xác và delta 0 không làm AI/đòn chờ/nhu cầu tiến lên.
