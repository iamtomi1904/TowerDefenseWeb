# Cầu Rễ: mỹ thuật mới và đặt cầu tự do

Cầu Rễ hiện xoay liên tục 360° và lấy chiều dài từ hai đầu đặt, trong tầm 0,75–12 bước. Điểm đầu là vị trí người đang đứng trên bờ; di chuột chọn bờ bên kia, bấm trái để xác nhận, Esc/chuột phải để hủy. Camera vẫn cố định theo phong cách 2,5D. Q dùng lại phép gần nhất; nếu là Cầu Rễ thì mở chế độ đặt cầu. Đá ấn trên hotbar và các nút trong bảng Ấn Văn cũng mở bản xem trước.

## Điều kiện đặt và tương tác

RootBridgePlacement kiểm tra hai đầu trên đất khô, chiều dài trong tầm, chênh cao không quá độ dốc 0,68, có nước/khe trũng bên dưới và không bị vật thể/địa hình chắn. Bản xem trước xanh/đỏ thể hiện kết quả cùng góc và chiều dài. Đầu còn dưới nước hay ngoài tầm sẽ không đặt và không trả vật phẩm. Vị trí hợp lệ mới đi qua kiểm tra phép/vật dẫn rồi trừ 10 Nguyên khí, đá ấn hoặc cặp rune, hoặc độ bền Gậy Rễ bậc 2.

Cầu tồn tại 20 giây, hồi phép 15 giây. Mặt đi rộng 2,2, theo độ cao nội suy giữa hai bờ; khi hết thời gian, hình và mặt đi cùng mất. Cầu mới thay cầu cũ. Các platform đã có vẫn giữ thứ tự ưu tiên. Vòng tròn ma thuật/ký tự dưới chân dùng chung NativeCastRunes khi thực sự thi triển, không phát khi chỉ xem trước.

## Hình ảnh

Bản mới thay hàng cylinder trơn bằng một mesh rễ đan có thân cong, rễ viền, bề dày và đầu rễ kín. Họa tiết vỏ cây/rêu được vẽ mới bằng built-in ImageGen, PNG 1254×1254 giữ nguyên byte. Asset: Assets/StreamingAssets/Fixcel25D/art-redraws/root-weave-v1.png. Prompt và nguồn ảnh ở ArtReview/root-bridge/prompt-v1.json.

UV lặp theo mật độ thế giới, không kéo dài một hình cầu cố định. Mip chain với Point filtering tránh nhiễu khi nhìn xa. Bản thật và bản xem trước dùng chung texture có đếm tham chiếu; mỗi bản là một MeshRenderer. Không tải texture cầu khi chưa cần, không cập nhật lại các anchor khi cầu chỉ giảm thời gian. Nền sáng/tối được chụp trong Unity và mở xem; RootWeave giữ mức sáng tối thiểu để không thành một mảng đen ban đêm.

12 anchor gốc vẫn được giữ để so sánh vị trí tham chiếu của dữ liệu cũ. Chúng không còn là hình cầu nhìn thấy. Các phép đối chiếu ma trận cũ không được xem là chứng nhận mỹ thuật mới giống từng pixel với web.

## Lưu/tải và khác biệt có chủ đích

WorldSave.rootBridge lưu hai đầu, thời gian và cờ followsBanks. Cầu được khôi phục trước khi đặt nhân vật để người đang ở giữa cầu vẫn đứng đúng mặt cầu khi tải. Bản lưu cũ thiếu cờ giữ luật mặt đi phẳng theo nguồn; bản mới theo độ cao hai bờ. Restore kiểm tra tọa độ hữu hạn, chiều dài, thời gian và độ dốc.

Theo yêu cầu mới của người dùng, cầu không còn bị ép luôn dài 12 từ hướng ngắm. Chọn chiều dài thực, nối hai bờ và mỹ thuật rễ đan là các thay đổi có chủ đích; chi phí/hồi/thời gian và dữ liệu/lore còn lại giữ như trước.

## Bằng chứng và giới hạn

unity-bridge-placement.log đã thoát 0: BRIDGE_PLACEMENT_PASSED với 87 tổ hợp góc/chiều dài, gồm góc lẻ; kiểm tra đầu ướt, ngoài tầm, vật cản, đất liền, mặt dốc và khôi phục độ dốc. Trong địa hình sinh thật, native preview/xác nhận/hủy được kiểm tra qua command path; đích lỗi không mất đồ/mana. Nhân vật đi tới giữa cầu trên vùng nước sâu, lưu/tải vẫn đứng trên cầu, hết hạn trở lại bơi, sau đó tải lại và đi được sang hẳn bờ đối diện. bridge-placement-result.json và các ảnh Previews/unity-root-bridge*.png là bằng chứng.

RootBridgeCheck còn so sánh 40 snapshot cầu cũ lấy từ source, 2.000 điểm nền, 240 tick, 480 ma trận anchor và 22 trường hợp restore. Nhóm này kiểm tra tương thích dữ liệu cũ; không tuyên bố lệnh thi triển mới vẫn kéo dài 12 như web. Lần chốt có bộ thử 3 phép cho Test 999 và kiểm tra lại light/shield/cast-sigil: unity-bridge-placement-final.log.

Thao tác và đồng hồ trong kiểm tra được điều khiển bằng script, chưa phải nghiệm thu chơi tay/EXE toàn game. Phần còn lại của spec/native port vẫn chưa hoàn thành.
