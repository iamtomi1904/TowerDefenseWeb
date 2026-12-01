# Nước và bờ sông — 27/11/2026

Áp dụng kiến thức WgYpjPIWCnY đoạn 01:13–02:27: đất dưới nước phải có độ sâu, màu đáy và thực vật chìm thay đổi cùng nhau. Đây là thích nghi Three.js, chưa phải toàn bộ cơ chế bơi của video.

Lòng sông có profile nông ở mép, sâu ở tâm, biến thiên nhỏ theo seed. Suối nông hơn sông. Độ sâu thực tế sau lượng tử tầng đất là waterLevel - heightAt, dùng chung cho màu đáy, phân loại sinh cảnh và luật lội. Nền dưới nhà/trạm cũ vẫn được giữ nguyên. Không tạo vật thể TNTN mạch nước/vũng/suối.

Đáy trộn màu cát sang xanh sâu theo độ sâu. Mặt nước giảm opacity còn 0.48 trong chế độ chơi để nhìn thấy đáy; chế độ thiết kế giữ opacity cũ. Mặt nước trong game không ghi depth để cây chìm còn hiển thị qua pass sprite; địa hình rắn vẫn giữ depth test. Các sprite có màu chìm theo vị trí world-space từng đỉnh, tăng dần theo độ sâu; bật ngoài trời và tắt trong nhà. Đây là tint xấp xỉ, chưa có khúc xạ/phản xạ vật lý hay mặt nước đổ dốc/thác.

Người chơi lội chậm còn 65% tốc độ đi bộ, không chạy nhanh dưới nước cạn. Nước sâu hơn 0.95 không được đi bộ vào. Kiểm tra theo toàn đoạn di chuyển, không chỉ đích. Nếu save cũ đang nằm trong nước sâu, được đi qua phần đáy cùng độ sâu hoặc nông dần để tìm đường ra. Không có sát thương chết đuối, hoạt ảnh bơi, năng lượng bơi hoặc thuyền trong đợt này. Thông báo trong game hướng dẫn tìm chỗ cạn/đi vòng.

TNTN ven nước tiếp tục qua quy tắc sinh cảnh đã có: sậy, cỏ nến, liễu, cát/sét sát bờ; rong chỉ vùng nông hợp lệ. Profile đáy mới làm thay đổi vị trí có thể sinh nhưng vẫn giữ ID/seed và các vật thể đã khai thác. Chưa có 20 động vật hoạt động trong map.

Kiểm chứng: TypeScript, build và 62 kiểm thử openworld đạt. Kiểm thử mới kiểm tra profile sông/suối, phân bố nhiều mức đáy ở terrain thật, nền nhà khô, water tint theo world-space và tắt trong nhà, chặn đi xuyên nước sâu và lối thoát cho save cũ. Browser đã vào bản chơi, thấy lòng nước qua mặt nước, không lỗi shader/console; vào/ra nhà và mở bản đồ M vẫn hoạt động. Luật lội được kiểm thử tự động, chưa kiểm tra trực quan mọi đoạn bờ và điểm vượt sông.
