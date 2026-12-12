# Bướm và chuồn chuồn Hồ Bạc native

Nguồn: SilverLakeInsects trong silver-lake-insects.ts và các atlas từ silver-lake-art.ts.

- 24 silver-dragonfly và 30 white-butterfly dùng đúng loop góc/radius/lắc x/z và chiều cao max(ground,water); hướng lật theo cos(time × .55 + index). Không đổi kích thước nguồn (.95 chuồn chuồn, .75 bướm).
- Wing seed giữ float32 index × .73. Shader atlas 4 cột, 15 frame/s chuồn chuồn và 7 frame/s bướm, alpha test .4 và multiplier sáng 1 + night × .65.
- Halo giữ plane 2.2 × 2.2 chia sẻ transform theo đàn, radial alpha × night × .28, additive và tắt khi night <= .001.
- Mỗi loài một mesh hình và một mesh halo; cập nhật bộ đệm vị trí dùng lại, không cấp phát mảng vertex mới cho từng con mỗi frame. Chỉ cập nhật khi vùng Hồ Bạc active, dùng cùng VisibleTime của NativeSilverLake.
- ExactScene bỏ snapshot côn trùng thuộc L22 để không vẽ trùng. Côn trùng tại địa danh khác còn giữ hiện trạng riêng, không bị bỏ toàn cục chỉ vì trùng tên atlas.

Bằng chứng: lake-insects-parity-result.json so với SilverLakeInsects.update thực ở 4 seed, 5 thời điểm, 1.080 pose và 8.640 đỉnh hình/halo. Sai số tối đa 0.0000152 world unit. unity-lake-insects.log kết thúc exit 0, không có lỗi shader. GPU kiểm tra riêng: 764 pixel đổi khi chỉ đổi wing time (giữ vị trí), 1.168 khi đổi đường bay và 9.878 khi bật sáng/halo; kết quả ở lake-insects-render-result.json.

Đã xem ảnh Docs/Previews/unity-lake-insects-scene.png. Đây là ảnh cảnh với hiệu ứng cục bộ Hồ Bạc, không phải chứng minh lighting ban đêm toàn thế giới đã tương đương web.

Cánh hoa động đã chuyển native, xem LAKE-PETALS-MIGRATION.md. Còn lại của Hồ Bạc: ánh trăng/sparkles, nai và gameplay tài nguyên; các phần đó không được tính hoàn thành bởi bộ kiểm tra côn trùng này.


Lớp light card/sparkle đã chuyển native, xem LAKE-LIGHT-MIGRATION.md; local fill lên vật thể vẫn chưa hoàn tất.
