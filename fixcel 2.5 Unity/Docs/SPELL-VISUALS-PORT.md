# Hiệu ứng thi triển và vỡ Khiên Lá

Đã nối NativeCastRunes vào lệnh dùng Ánh Lam và Khiên Lá. Vị trí vòng/ký tự được khởi tạo ngay khi bấm dùng phép, không chờ tick mô phỏng tiếp theo trong bảng Ấn Văn. Dùng phép thành công mới phát vòng ấn và hai ký tự; lệnh bị từ chối không phát thêm. Vòng ấn nằm ở chân nhân vật, lớn dần và xoay theo tám bước 12 fps; hai ký tự bay lên, mờ dần trong 0,85 giây. Với Ánh Lam, chúng hội tụ về vị trí quả cầu hiện tại.

Ảnh vòng/ký tự được xuất bằng chính hàm canvas trong chapter-magic-view.ts, không vẽ thay thế bằng ảnh phỏng đoán. Công cụ build-time dùng @napi-rs/canvas; font sans-serif của công cụ chưa được chứng minh giống từng pixel với trình duyệt người dùng. Runtime chỉ dùng PNG và C#, không cần Node hay JavaScript.

NativeShieldSpell phát strip gốc shield-break gồm bốn frame, kích thước 3,3 và thời lượng 0,35 giây khi khiên chuyển từ có sang hết. Vụ vỡ giữ vị trí lúc bắt đầu, quay về camera và tự hủy; không đi theo nhân vật sau đó. Mỗi hiệu ứng có material riêng. SpellCard hỗ trợ opacity và blend đích cho các strip/ký tự. Vòng dưới chân hiện dùng CastSigil riêng: một lượt viền mực tối và một lượt glow cộng sáng, theo yêu cầu làm vòng ma thuật nhìn rõ hơn.

PixelGame tách cập nhật cooldown khỏi trình bày. Hiệu ứng được trình bày sau bước combat trong cùng Update, nên khiên đã bị đòn đánh làm cạn không còn hiển thị tới frame tiếp theo. Chỉ trạng thái phép được lưu; nạp lại thế giới không phát lại vòng/ký tự hoặc vụ vỡ cũ.

## Bằng chứng

unity-spell-visual.log kết thúc exit 0 với SPELL_VISUAL_PASSED: 96 trạng thái lấy từ ChapterMagicView thật, 1.128 góc mesh, sai số world tối đa 0,000001922192. Đối chiếu cả vị trí, góc/độ lớn ảnh trong thế giới, frame strip, opacity, số hiệu ứng và vòng đời; gồm cast lặp, di chuyển trong lúc cast và khiên vỡ nhiều lần. Vòng ấn vẫn dùng blend additive.

Trong cùng lần chạy, ShieldSpellCheck kiểm tra lại thanh toán/cooldown/hấp thụ/tràn sát thương/hết hạn/lưu-tải. Luồng native dùng phép thành công, từ chối không phát thêm, chuyển sang vụ vỡ, giải phóng hiệu ứng và nạp lại không replay đã đạt. Slot -1 được dùng cho kiểm tra; không ghi thế giới người chơi.

Đã mở xem ba ảnh Unity: Previews/unity-shield-cast.png, unity-shield-break.png, unity-cast-runes.png. Ảnh giữ cường độ/strip nguồn; Khiên Lá khá nhạt trên nền tuyết sáng. Đây là ảnh chụp có điều khiển, chưa phải nghiệm thu bằng thao tác tay toàn game. Bộ chạy kiểm tra nền RuntimeSmoke có assertion ShouldRunBehaviour do gọi SendMessage trong Edit Mode; log vẫn chạy hết các assertion kiểm tra và thoát 0. Không coi log này là bằng chứng toàn game không có cảnh báo.

Các phép còn lại, full combat/âm thanh/phản hồi, cân ánh sáng toàn bản đồ, mỹ thuật công trình cũ và toàn bộ spec/native port vẫn chưa hoàn tất. Xem COMPLETION-PLAN.md.


## Vòng ma thuật dưới chân — yêu cầu tiếp theo

Giữ nguyên ba vòng/ký tự cổ trong PNG nguồn, kích thước mặt đất 3,2 và vị trí +0,085 trên chân, nhịp lớn dần/xoay/tan. Không đổi mặt bằng hay góc nhìn. CastSigil thêm viền tối một texel để vòng không mất trên nền sáng; nét giữa tăng glow 1,8 lần và vẫn hòa cộng sáng. Đây là thay đổi độ rõ có chủ đích theo yêu cầu người dùng, không phải tuyên bố màu shader giống hoàn toàn web.

Khi cast thành công từ tab Ấn Văn, bảng đóng để mô phỏng tiếp tục và hiệu ứng thực sự chạy trong cảnh. Lệnh bị từ chối giữ bảng, không tạo hiệu ứng mới. Khởi tạo vòng/ký tự vẫn diễn ra ngay tại vị trí dùng phép trước tick kế tiếp.

Kiểm tra mới: unity-cast-sigil.log, SpellVisualCheck. Ngoài đối chiếu hình học/lifetime với 96 trạng thái nguồn, có render GPU riêng trên nền xám sáng 0,9; yêu cầu còn cả pixel viền tối lẫn nét sáng để phát hiện trường hợp bị hòa mất trên nền. unity-sigil-contrast.png là probe phẳng, không phải cảnh chơi. unity-cast-runes.png và unity-cast-runes-night.png là cảnh chơi ở 12h/22h với cùng thời điểm hiệu ứng. Chưa nghiệm thu thao tác tay toàn game.
