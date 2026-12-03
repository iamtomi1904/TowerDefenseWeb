# Lam Nhi và Phong Du · nhân vật dùng trang bị theo lớp

## Kết quả

- Chỉ còn hai diện mạo chơi được: Lam Nhi (`lam`) và Phong Du (`phong`). Đã bỏ Nhà thám hiểm/Lữ khách khỏi trang chơi, trang test và bách khoa.
- Tóc và khuôn mặt có bốn hình riêng: trước, phải, sau, trái. Nguồn vẽ bằng imagegen tích hợp nằm trong [sources](sources); prompt và tham chiếu được giữ ở [prompts.json](prompts.json).
- Quần áo trên tấm turnaround chỉ là nguồn tham khảo ban đầu. Khi tích hợp, chỉ lấy phần nhận diện đầu/tóc. Áo, quần, giày trong game được dựng bằng rig và cấu hình trang bị, không ghép nguyên bộ đồ vẽ sẵn vào thân.
- Bộ khởi đầu là áo vải đơn giản, quần và giày nâu. Đây là mặc định hiển thị, không tự cấp vật phẩm hay chỉ số giáp.
- Bản lưu `human` chuyển sang Phong Du, `hooded` chuyển sang Lam Nhi; giữ thế giới, vật phẩm, vị trí và tiến trình. Ảnh trong thư mục phiên bản cũ được giữ như tư liệu, không đăng ký thành nhân vật chơi được.

## Thay đồ không vẽ lại nhân vật

`src/openworld/hero-doll.ts` khai báo `WEARABLE_VISUALS`. Mỗi món có ô trang bị, bảng màu và kiểu chất liệu: vải, lá, vỏ cây, chần bông hoặc lông sói. Một định nghĩa dùng cho cả hai nhân vật, bốn hướng và 13 trạng thái chuyển động.

Luồng mặc/tháo đồ: `SurvivalState.armorItems` → `armorVisual` → `outfitFrame` → `paintHero`. Bảng nhân vật và cảnh chơi cùng gọi `outfitFrame`, không có ảnh xem trước riêng hoặc lớp áo cũ nằm dưới áo mới. Tháo món đồ trả về lớp cơ bản của ô đó. Đồ hư không nằm trong `armorItems`, vì vậy cũng trở về lớp cơ bản.

Thêm một món mới chỉ cần khai báo vật phẩm/chỉ số và `WEARABLE_VISUALS[id]`; không phải vẽ một spritesheet cho Lam Nhi và một spritesheet khác cho Phong Du. Nón phủ lên đầu; đầu/tóc nhận diện được giữ nguyên dưới lớp nón. Công cụ/vũ khí rời vẫn chỉ hiện khi sử dụng và bám `heroHandSocket`.

## Điểm neo và chuyển động

- Cell 128×128, chân chung ở `(64,108)`. Giữ tỷ lệ chân khi đổi trang bị hoặc đổi hướng.
- Rig trong `hero-poses.ts` dùng cùng khớp cho thân, áo/quần/giày, bàn tay và công cụ. Không bóp hình mặt trước để giả góc nghiêng và không lật cả mesh nhân vật.
- Vẽ lại nguồn đầu/cổ sạch bằng imagegen tích hợp: [Lam](sources/lam-heads-clean.png), [Phong](sources/phong-heads-clean.png), [prompt](head-cleanup-prompts.json). Bỏ toàn bộ cổ áo/lông trắng khỏi lớp đầu. Bake theo điểm cổ da thật, không căn giữa hộp tóc. Cả bốn hướng có cổ tại `(64,56)`; [số đo](head-measurements.json). Không còn mảnh cổ áo rời dưới cằm.
- 13 trạng thái: đi, chạy, đánh, trúng đòn, cúi nhặt, thi triển, chặt cây, đập quặng, với hái, bơi, giương cung, giữ/kéo cần, thả câu. Mỗi trạng thái có bốn khung cho mỗi hướng. Đầu và nón dùng cùng điểm neo; cẳng tay nâng cao được xếp trước tóc khi cần.
- Cung bám tay đỡ phía trước; tay còn lại kéo về mặt. Rìu, cuốc, cung và cần câu dùng điểm cầm riêng; hướng trái/quay lưng phản chiếu cả khớp và dụng cụ. Bơi ẩn vũ khí, để vai/tay xuất hiện qua mặt nước; trở lại bờ dùng động tác đi bình thường.
- `harvestAnimation` phân biệt cây/quặng/bụi quả và cây thấp/nấm. Cảnh chơi, trang test, hang, luống cây chín đều dùng đúng động tác. Thả câu chuyển sang vòng giữ cần, R hoặc nút kéo dùng động tác câu; dây nối từ đầu cần đến phao.
- Tất cả khớp từng khung nằm trong [anchors.json](../anchors.json). Bộ chuẩn này thay số đo mock v2.

## Ảnh đối chiếu từ đúng renderer của game

- [Đầu/cổ trước và sau](neck-before-after.png).
- [Lam Nhi: bốn hướng và các bộ đồ](lam-outfits.png).
- [Phong Du: bốn hướng và các bộ đồ](phong-outfits.png).
- [Lam Nhi: toàn bộ tư thế](lam-actions.png) và [Phong Du: toàn bộ tư thế](phong-actions.png).
- Động tác sinh tồn có dụng cụ: [Lam PNG](lam-survival-actions.png), [Phong PNG](phong-survival-actions.png), [Lam GIF](lam-survival-actions.gif), [Phong GIF](phong-survival-actions.gif). Đây là preview CPU dùng `paintHero`, `heroHandSocket`, `heldWeaponPose`; không phải ảnh chụp GPU/trình duyệt.

Ảnh trong các bảng được dựng bằng `paintHero`, cũng là hàm được dùng trong cảnh chơi; chúng không phải bản minh họa độc lập.

## Tái tạo và xác minh

1. `node scripts/build-hero-heads.mjs`: crop/bake các đầu từ nguồn đã lưu, tạo dữ liệu RLE cho runtime. Không tạo hay gắn quần áo vẽ sẵn.
2. `node scripts/build-hero-portraits.mjs`: ảnh chọn nhân vật dùng đúng bộ cơ bản.
3. `node scripts/build-hero-review.mjs`: bảng trang bị/động tác và số đo khớp.
4. `node scripts/build-hero-action-review.mjs`: bảng động tác có dụng cụ và GIF.
5. `node --test tests/hero-doll.test.mjs tests/hero-actions.test.mjs tests/adventure-start.test.mjs`: 12 kiểm tra đạt. Gồm đổi áo đúng phạm vi, toàn bộ món mặc dùng rig chung, cổ da thật liên tục, neo đầu/cổ 208 tư thế, chuyển bản lưu cũ và lớp nhân vật runtime chọn đúng động tác/chu kỳ bơi/câu.
6. `npx tsc -p tsconfig.openworld.json --noEmit` và build Vite đã đạt; bản build đã được cập nhật mã phiên bản tài nguyên.

Bản xem thử trang bị không ghi bản lưu: `http://localhost:3011/adventure.html?preview=1&debug=1&scenario=character`. Mở túi đồ để mặc/tháo áo và xoay nhân vật. Bản xem thử có rìu, cuốc, kiếm, cung, cần câu, mũi tên và mồi; các món này không được tự cấp vào bản lưu chơi thật.

Kiểm tra tự động và ảnh đối chiếu đã hoàn tất. Chưa xác nhận thao tác trong Chrome bằng computer-use: lần kiểm tra bị công cụ dừng vì không xác định chắc chắn URL hiện tại trên Windows. Không dùng kết quả đó để khẳng định đã kiểm GPU hoặc thao tác trình duyệt thành công.
