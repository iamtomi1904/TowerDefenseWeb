# Nâng cấp map theo file hình ảnh ngày 02/12/2026

Nguồn hiện hành: `C:/Users/Admin/Downloads/Nang-cap-hinh-anh-map-Rung-Khoi-Nguyen.docx` (12.970.902 byte, 06:19:52 +07). Đây là file bổ sung mới, **khác** spec v5. Văn bản, 51 hình và 26 phiếu thiết kế được trích ở `docs/reference-map-upgrade/`. Lore v4 và tọa độ/gameplay của spec v5 vẫn giữ.

Phạm vi do người dùng xác nhận: cả cảnh chơi và bản đồ M, nhưng ưu tiên các hạng mục trong file mới. Chỉ thay hình ảnh/cảnh quan; không thay areaRadius, flatRadius, nhiệm vụ, nguồn tài nguyên, công thức, âm thanh vận hành hoặc quyền lưu/admin. Bản đồ M không lộ vùng chưa khám phá.

## Tình trạng triển khai

1. Đã thêm `visualRadius/heroRadius/fadeRadius/visualTier/palette` cho đủ 26 địa danh từ bảng 6 và từng phiếu. `site-visual-designs.ts` là dữ liệu riêng; `visual-regions.ts` tra theo ô và giải quyết vùng chồng bằng max, không cộng mật độ. Bán kính cũ chưa đổi; test xác nhận đủ 26.
2. Đã nối F6 thảm hoa / F7 sân làng và `surfaceBlend` vào terrain + shader dither 10u. Sửa ánh xạ atlas: family F được shader đọc ở hàng `8-F`; giữ sprite ruộng cũ riêng. Đã chạy `build-chapter-ground-art.mjs`; cần xem lại atlas/bản build trong game. `openworld:build` đã thêm bước này.
3. Đã tạo `flower-density.ts` và `flower-field.ts`, nối `FlowerFieldView` vào `StoryWorld`. L05 sáu loài, giới hạn 6000/vùng, 12000 hoạt động; LOD đủ ở ≤60u / nửa ở 60–120 / ngoài 120 giải phóng mesh, có normal, gió và sparkle shader. Các vùng hoa phụ theo bảng 9 đã khai báo. L05 thô đạt ≥1,8 hoa/ô lõi/hero, màu lam ≥45%; còn cần kiểm số instance thực sau lọc đất/nước/lối đi và hiệu năng. Chưa có tầng sparkle dấu cộng 360 + 90 motes riêng.
4. Đã vẽ mới `lam_star` bằng image_gen tích hợp. Nguồn `docs/art-map-upgrade/sources/lam_star.png`, prompt `docs/art-map-upgrade/prompts.json`. Bakescript đã đăng ký vào `ORIGIN_LIFE_ART`, đang/đã chạy session 75766; lần poll cuối đã hoàn tất exit 0. Cần xem PNG 192, normal, glow. Asset mang tính trang trí, không thêm nguyên liệu gameplay.
5. **Chưa làm** làng 25 sân / 8 kiểu / 18 đèn / 14 ống khói / hàng rào / vườn ngoài. Cần bảo toàn nhà đã sở hữu/nội thất và ID khi đổi vị trí nhà chưa sở hữu. Không mở rộng gameplay `HOUSES` từ tier 1–3; dùng bảng style thị giác A–H riêng. Đọc kỹ `RealmWorld.update` dòng ~105, `house()`, `RealmState.ensureHouse`, `townLayouts` (hiện 1,2), `preservedTownSites()` trước khi làm. Có mâu thuẫn hình học trong đề xuất: nhà H rộng17u không vừa sân9u; hai vòng25/36 với mọi mép cách≥5 cũng không đủ cho đủ25 nhà. Cần tăng sân theo bề rộng nhà và điều chỉnh bố trí giữ mục tiêu khoảng cách, không thay areaRadius. Có thể kiểm bố trí vòng22.5/40, phân 8 nhà nhỏ +3 trung ở vòng trong, 8 trung+5 lớn+1 hội quán vòng ngoài, rồi tính min-gap thật.
6. **Chưa làm** `mythic-fx.ts`, fxTime/fxNight/fxPixel và chữ ký đủ công trình theo bảng17. Giới hạn600 hạt gần camera, 300/site, L05 450; không thêm PointLight. GPU particles, bậc sáng3–5, rune quay bước1/16. Phác thảo đầy đủ nằm cuối văn bản file mới (một số đoạn là một dòng rất dài).
7. **Chưa làm** hero scenery đúng mật độ Rc/Rh/Rt cho toàn bộ26 điểm. Bộ `landmark-scenery.ts` làm trước khi tìm thấy file mới mới có1298 điểm, còn dùng bán kính cũ trong LANDMARK_OUTSKIRTS, chưa đủ file. Đã instancing trong `StoryWorld.dressOutskirts`, có normal/camera-facing/dispose. Cần chuyển sang bán kính mới, max vùng chồng, màu/palette riêng, signature props từng phiếu. L06 vẫn giữ vườn nghi lễ dựng tay; không được lấp lõi/cản menhir.
8. **Chưa làm** QA mapdev Rc/Rh/Rt + mật độ. Hiện mapdev chỉ areaRadius; cấu hình cũng cần đồng bộ maxHeight16/hasRivertrue với game và checker.
9. Chưa nghiệm thu hiệu năng/N7/N10/N12, chưa có ảnh game mới do CUA browser inventory tiếp tục báo không khả dụng. Không dùng Playwright/CDP/HTTP UI để vượt hạn chế CUA. Đầu goal mới mới một lần xác nhận blocker; không đánh dấu blocked trước ngưỡng ba turn.

## Phần bản đồ M đã làm thêm

Màu atlas dùng chung terrain, 3 mức sâu nước, viền bậc cao; native pixel POI, la bàn/tỉ lệ, tìm địa danh chỉ đã biết, bật/tắt địa danh/Linh Mạch, zoom tại con trỏ, phím mũi tên/Home. Map worker nay nhận lựa chọn đập và generation, gắn epoch để kết quả cũ không ghi đè. CSS chọn địa danh/pressed/focus. Không có thay đổi save/fog.

`scripts/render-origin-map-review.mjs` tạo ảnh sơ đồ toàn vùng và JSON scenery tại `docs/validation-map-update/`; ảnh là render dữ liệu phục vụ review, **không phải ảnh chụp game**. Cần tạo lại sau khi xong hero/atlas vì ảnh hiện tại còn trước file nâng cấp mới.

## Kiểm tra đã chạy và cần chạy cuối

- TypeScript openworld đạt sau các source mới nhất (ngoại trừ nếu sửa tiếp).
- `openworld-visual-regions.test.mjs`:4/4 đạt (bán kính cũ, max overlap, mật độ L05, fade/F7).
- `openworld-map-update.test.mjs`:7/7 đạt **trước** F6/F7. Cần đổi kỳ vọng family L05 từ4→6, L13b từ3→2 theo thiết kế mới rồi chạy lại; không giữ assertion cũ sai thiết kế.
- 32 test map/landmark/exploration/billboard đạt trước phần file mới. Chưa chạy toàn bộ suite sau file bổ sung; baseline trước đó358/358 và catalog415.
- Chưa build Vite cuối. Chạy build/check/scoped suite khi code cả nhóm xong, không test lặp vô ích. Giữ các thay đổi cũ của người dùng, không commit/push tự động.

## Nơi đọc nhanh file mới

`map-upgrade.txt`: §4 từ dòng454; bảng26 radii~515–783; 26 phiếu~787–1747; overlap1748–1905; hoa1906–2224; làng2225–2359; FX2360–2598; ngân sách/LOD2599–2661; kế hoạch2662–2759; N1–N12 từ2760. `design-cards.json` có tất cả flora/props/palette/silhouette/FX từng địa danh. `image-index.json` nối caption→ảnh.

Đã xem ảnh `image35.jpg` (hoa trước/sau ngày), `image40.jpg` (làng khái niệm), cùng sprite blue bell hiện tại và Lam Star vừa tạo. Chưa xem bộ8nhà `image39.jpg` hay FX mẫu `image42`–`image49`.
