# Chuẩn pixel — chốt ngày 02/12/2026

Ảnh gốc: ngôi nhà gỗ mái ngói xanh, biển hiệu lá, mái hiên vải, lọ và chậu hoa. File mẫu 1024 × 935, phần nhà chiếm khoảng 856 × 858 pixel. Đây là mật độ và cách vẽ của mọi sprite mới: nhà, đồ vật, cây, thú, người.

## Hình chiếu

Nhìn chéo kiểu isometric 2:1. Cạnh đứng của tường, cột, ống khói giữ thẳng đứng. Cạnh mái, mép đất và mép mái hiên bước 2 pixel ngang rồi 1 pixel dọc. Hai mặt tường cùng lúc: mặt trước sáng hơn, mặt bên tối hơn một bậc.

## Pixel

Một pixel vẽ là một ô vuông đặc, màu phẳng. Cạnh sắc, không khử răng cưa, không viền mờ, không bóng nhoè. Alpha chỉ có hai giá trị: trong suốt hoàn toàn hoặc đặc hoàn toàn.

Chi tiết nhỏ nhất có hình (một viên ngói, một ô kính, một lá) rộng ít nhất 2 pixel. Nét 1 pixel chỉ dùng cho viền ngoài và đường ngăn vật liệu.

## Viền

Viền ngoài dày 1 pixel, màu mực `#281818`. Viền chạy quanh bóng của cả vật và quanh chỗ hai vật liệu gặp nhau: gỗ với tường, mái với tường, chậu với đất.

Bên trong một vật liệu không kẻ lại viền mực. Viên ngói, thớ gỗ, gạch ống khói tách nhau bằng bậc tối của chính vật liệu đó.

## Ánh sáng

Một nguồn từ trên-trái. Mỗi vật liệu có đúng ba bậc:

1. Sáng — mặt trên và cạnh hướng về nguồn sáng.
2. Gốc — mặt trước.
3. Tối — mặt bên, gầm mái, gầm mái hiên, khe tiếp đất.

Cửa sổ là màu vàng ấm phẳng, sáng hơn tường, không loá trắng và không toả quầng mờ ra tường.

## Màu neo

Lấy từ ảnh mẫu. Mỗi sprite giữ quanh các họ này; không thêm họ màu mới cho cùng một chất liệu.

| Việc | Màu |
|---|---|
| Mực viền | `#281818` |
| Tường sáng | `#f8d8a8` |
| Gỗ sáng, gỗ gốc, gỗ tối | `#c87838`, `#b86838`, `#884838` |
| Mái sáng, mái gốc, mái tối | `#688848`, `#687848`, `#586838` |
| Mái hiên | `#58a898` |

Lá, hoa, trái chỉ là điểm nhấn nhỏ trên cùng các bậc sáng–gốc–tối. Không dùng màu phát sáng ngoài cửa sổ và lửa.

## Cách đọc ngôi nhà mẫu

- Mái ngói: từng hàng là một dải xanh, mép trên của hàng sáng hơn, mép dưới tối hơn. Hàng cách hàng khoảng một viên, không vẽ từng viên bằng nét mực.
- Khung gỗ: dầm và cột dày nhiều pixel, có viền mực 1 pixel, mặt trước sáng hơn mặt bên.
- Tường trát: mảng kem lớn, chỉ đổi bậc ở gầm mái và cạnh khuất.
- Mái hiên: một dải vải, mép dưới lượn bằng bậc pixel, có một sọc sáng ngang.
- Đồ trên quầy, biển hiệu, chậu hoa: cùng cỡ pixel với mái và tường. Không vẽ sắc hơn, không vẽ cục hơn.

## Cùng một lưới

Người, quần áo, vũ khí, cây và nhà dùng cùng kích thước pixel với ngôi nhà mẫu. Một người đứng ngang cửa phải đọc được bằng cùng loại nét 1 pixel và cùng ba bậc màu.

Đổi màu đồ thì đổi trong cùng một họ, giữ nguyên hình. Đổi kiểu đồ thì vẽ món đó một lần trên cùng lưới, không vẽ lại cả người.

## File

PNG. Nền trong suốt, không viền màu lẫn vào nền. Neo ở điểm tiếp đất, giữa đáy sprite. Khi phóng lên màn hình thì phóng nguyên pixel, không làm mờ.

Khung đưa vào game là bội của 64, vì người đang vẽ trên khung logic 64. Ngôi nhà mẫu lớn hơn một khung: giữ nguyên mật độ pixel, chia nhiều khung, không thu cả nhà xuống 64 rồi phóng lại.
