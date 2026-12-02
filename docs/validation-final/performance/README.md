# Đo hiệu năng Rừng Khởi Nguyên — TEC-05

**Chưa có phép đo FPS mới.** `terrain-chapter-cpu.json` là thời gian CPU của worker trên 26 chunk địa danh, seed 20261125, `chapterOne: true`, địa hình v2. Không dùng số này làm FPS hoặc kết luận giảm ≤10%.

## Ghi một cảnh thật

1. Mở `/adventure.html?preview=1&debug=1` để dùng hành trình kiểm tra tách biệt. Không xóa bản lưu người chơi. Preview không cấp quyền test 999/admin.
2. Đi tới cảnh cần đo rồi mở menu. Chọn cảnh trong ô “Cảnh đo hiệu năng”, bấm **Đo lại hiệu năng**, tiếp tục chơi với camera/lộ trình đã ghi.
3. Bộ ghi bỏ khung đầu, làm nóng ít nhất 30 giây hoạt động rồi ghi ít nhất 60 giây hoạt động. Menu tạm dừng và tab ẩn không tính vào phép đo; khung đầu sau khi quay lại bị bỏ để tránh tính cả thời gian chờ. Chưa đủ thời gian thì `sufficient: false`.
4. Mở menu, bấm **Tải báo cáo lỗi**. JSON có `performanceCapture`: build, seed, địa hình, kích thước viewport/canvas, DPR, browser, số luồng CPU, thiết lập, frame time từng khung, FPS trung bình/trung vị/1% thấp, p95/p99, CPU/render, draw calls và bộ đếm geometry/texture. Render ms là CPU gửi lệnh render, không phải phép đo thời gian GPU.
5. Lặp với rừng dày, Bến Lau, đầm, boss VFX, Cây Mẹ, hồ và hang. So baseline v36 trên cùng máy/GPU, thiết lập, độ phân giải, camera/lộ trình, trạng thái thế giới và thời lượng. Ghi tên CPU/GPU thủ công vì thông tin browser/số luồng không chứng minh cùng phần cứng. So riêng côn trùng bật/tắt cho tiêu chí ≤2%; hiện chưa có kết quả cặp đo đó.

1% low được định nghĩa là 1000 chia trung bình frame time của 1% khung chậm nhất. Không lấy trung bình các giá trị FPS từng khung. Khung bị chậm vẫn được giữ khi tab đang hoạt động; không lọc đi để làm đẹp số đo.

## Benchmark CPU

`node --experimental-strip-types scripts/benchmark-openworld.mjs` dùng cấu hình chương hiện tại và giữ kết quả riêng tại đây. `--legacy` ghi một báo cáo procedural riêng, không ghi đè số liệu lịch sử v32/v36.

`scripts/benchmark-vfx.mjs` hiện kiểm tra hiệu ứng của chế độ chiến đấu cũ. Kết quả của script đó không chứng minh FPS của Rừng Khởi Nguyên; cảnh boss/phép của chương phải dùng bộ ghi khung thật ở trên.

Việc có bộ ghi và test đồng hồ không đồng nghĩa đã thực hiện nghiệm thu TEC-05. Báo cáo v36 lịch sử chỉ có hai đoạn 600 mẫu, chưa đủ mọi cảnh/thời lượng của quy trình này.
