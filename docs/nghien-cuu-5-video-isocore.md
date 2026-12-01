# Nghiên cứu 5 video ISOCORE và hướng áp dụng cho game

Ngày đối chiếu: 25/11/2026. Nguồn: 5 video JohnBrx do chủ dự án cung cấp,
tổng thời lượng metadata 53 phút 17 giây. Đã đọc hết phụ đề tiếng Anh tự động,
đối chiếu khung hình ở các đoạn kỹ thuật và các mốc được đánh dấu.
Đây là phân tích devlog, không có source Unity hoặc shader gốc của tác giả.
Các đề xuất thiết kế/kiến trúc bên dưới là phần thích nghi cho repository này.
Nội dung tài trợ và lời mời mua sản phẩm không dùng làm tài liệu kỹ thuật.


## Đối chiếu kỹ lại ngày 27/11/2026

Phạm vi lần này: đọc lại phụ đề kỹ thuật đã lưu của 5 devlog, đối chiếu các khung hình tại 02:43 của 7TfQkBfuDuw, 06:10/07:48/09:30 của ez68sFkO6Qo, 03:42 của WgYpjPIWCnY, 13:17 của 29I27vQM15o và 02:48 của DuxJWwLbtls. Đây là đối chiếu phụ đề và khung hình, không phải khẳng định đã phát lại trọn thời lượng từng video trong lần này. Phụ đề tự động có lỗi tên thuật toán và con số; không sao chép nguyên các ngưỡng. Các bảng trạng thái prototype cũ bên dưới là lịch sử, không còn là mô tả đầy đủ của source hiện tại.

### 1. Sinh thế giới phải có cấu trúc lớn và mục đích

[7TfQkBfuDuw, 00:49–02:51](https://www.youtube.com/watch?v=7TfQkBfuDuw&t=49s): tác giả chuyển khỏi bộ chunk dựng sẵn sang sinh từng thành phần; vẫn đặt một số thành phần quan trọng dựng sẵn rồi sinh thế giới quanh chúng. Nước, vùng rừng và vị trí từng cây là các bước riêng. Nhiễu vùng tạo cụm; nhiễu thưa quyết định ô nào thực sự có cây. Chunk phục vụ tải dữ liệu, không nên quyết định ranh giới khu rừng.

[03:25–04:38](https://www.youtube.com/watch?v=7TfQkBfuDuw&t=205s): cộng octave tần số cao/biên độ thấp, chuẩn hóa tổng biên độ. Tăng chi tiết phải giữ hình khối lớn, không biến mọi nơi thành nhiễu vụn.

[05:00–06:07](https://www.youtube.com/watch?v=7TfQkBfuDuw&t=300s): biome khác điều kiện sinh và có vai trò nguyên liệu riêng. Ví dụ cọ trong biome sa mạc của video chịu điều kiện gần nước. Không suy ra mọi cọ trong mọi game đều phải dùng cùng điều kiện. Với game này, habitat từng TNTN do catalog và thiết kế rừng quyết định.

Source hiện tại có noise thế giới, điều kiện đất/ẩm/tán/nước và 42 loại được phép sinh; đó chưa phải hệ biome hoàn chỉnh với ranh giới, tài nguyên chủ đạo, mối nguy và vòng tiến triển riêng. Bổ sung 47 loại ảnh không tự tạo được 47 trải nghiệm khám phá khác nhau.

### 2. Cao độ phải đọc được và đi được

[ez68sFkO6Qo, 01:32–01:54](https://www.youtube.com/watch?v=ez68sFkO6Qo&t=92s): vị trí logic 3D tách khỏi vị trí vẽ 2D. Va chạm, chiến đấu và tương tác phải dùng vị trí logic.

[04:21–06:51](https://www.youtube.com/watch?v=ez68sFkO6Qo&t=261s): noise biến thiên nhỏ cộng profile độ cao lớn tạo các vùng thềm, vách và núi. Các khoảng số trong phụ đề bị nhận dạng lỗi; không có cơ sở coi chúng là cấu hình chuẩn cho game này.

[07:01–07:48](https://www.youtube.com/watch?v=ez68sFkO6Qo&t=421s): tác giả tự chỉ ra viền vách vẫn chưa giúp đọc được độ sâu đầy đủ dưới camera orthographic. Vì vậy không được xem thêm viền hay tăng chiều cao là giải quyết xong địa hình.

Điểm source cần sửa ở đợt triển khai tới: terrain.slopeAt hiện quy mọi chênh tầng từ một bậc trở lên thành 0.55, nên không phân biệt vách một bậc và vách cao. Character chỉ tự bước lên 0.48, trong khi một tầng đất là 0.85. Đây là lý do cần kiểm tra đường đi và điểm nhảy/thoát thực tế, thay vì chỉ kiểm tra phân bố độ cao. Giữ yêu cầu người dùng: không dùng bậc thang xây dựng để vá rừng tự nhiên.

### 3. Sorting và bóng là hai vấn đề riêng

[ez68sFkO6Qo, 08:01–10:52](https://www.youtube.com/watch?v=ez68sFkO6Qo&t=481s): tác giả dùng trọng số cao độ, cắt vật thể cao thành lát và thay tilemap để có thứ tự vẽ riêng từng block. Đây là giải pháp cho renderer 2D của tác giả. Three.js hiện có depth buffer; không nên sao chép nguyên công thức sorting sang mesh 3D. Cần kiểm tra nhân vật sau tán cây, giữa hai vách, dưới mái và trên hai tầng.

[DuxJWwLbtls, 00:27–01:00](https://www.youtube.com/watch?v=DuxJWwLbtls&t=27s): mask giảm bóng chồng đậm dựa theo lớp; tác giả vẫn thừa nhận trường hợp hai bóng cùng lớp chưa giải quyết hết. Đây không phải giải pháp hoàn chỉnh cho mọi loại bóng.

Bóng silhouette hiện tại là xấp xỉ mặt chiếu, cần kiểm tra bám mặt đất khi bóng đi qua vách, không kéo dài xuyên nhiều cao độ hoặc tô đen cộng dồn. Normal mới suy ra từ độ sáng ảnh chỉ là relief xấp xỉ. Mảng màu sáng không chứng minh bề mặt nhô ra; màu tối không chứng minh hốc. Kiểm tra vector đơn vị chỉ xác nhận dữ liệu hợp lệ, chưa chứng minh hướng mặt đúng về mỹ thuật.

### 4. Nước cần có đáy và chiều sâu thật trong dữ liệu

[WgYpjPIWCnY, 01:13–02:27](https://www.youtube.com/watch?v=WgYpjPIWCnY&t=73s): tác giả sinh đất dưới mực nước, làm mặt nước trong, đổi màu đất/vật thể dưới nước theo độ sâu, thêm cây ven bờ và hoạt ảnh bơi. Đây là nhiều hệ phối hợp, không phải đổi một màu mặt nước.

Game hiện có mặt nước và lòng sông/suối nhưng chưa có bơi hoàn chỉnh, độ sâu đa dạng và tint thống nhất cho thực vật dưới nước. Mạch nước, trũng mưa, sông/suối vẫn phải thuộc lớp địa hình theo yêu cầu người dùng. Tranh động vật dưới nước không phải cá đang bơi trong map.

### 5. Quặng hiếm phải gắn khám phá và rủi ro

[29I27vQM15o, 01:08–03:55](https://www.youtube.com/watch?v=29I27vQM15o&t=68s): tác giả chủ động đưa quặng hiếm khỏi bề mặt vì chỉ đi quanh nhặt ngẫu nhiên không có rủi ro. Hang dùng world-space riêng; seed suy từ seed thế giới và vị trí cửa. Noise trong khoảng ngưỡng tạo đường hang, noise khác tạo cao độ.

Game này nên có chuỗi gỗ/đá bề mặt → trạm và công cụ → mỏ/hang → vật liệu cao hơn. Việc cho quặng đúng đá chủ hiện tại là bước đầu, chưa đạt vòng chơi đó. Cần giữ một phần nguồn cơ bản để không khóa người chơi trước khi chế được công cụ. Hang tương lai cần đường vào/ra và kiểm tra liên thông; noise không tự bảo đảm đi tới mọi vùng.

### 6. Công trình cần vị trí và bố cục có luật

[29I27vQM15o, 07:25–10:40](https://www.youtube.com/watch?v=29I27vQM15o&t=445s): jittered grid/sector và vùng cấm biên quyết định vị trí POI; frontier-based WFC quyết định bố cục bên trong. Không dùng noise sinh cây để đặt làng. Vị trí hợp lệ chưa bảo đảm cửa có lối đi; luật kề nhau chưa tự bảo đảm cả thị trấn liên thông. Đối với ba nhà đầu game, layout dựng tay có lối vào được kiểm tra nên đi trước bộ sinh thị trấn lớn.

[WgYpjPIWCnY, 10:09–11:34](https://www.youtube.com/watch?v=WgYpjPIWCnY&t=609s): nội thất là scene/space riêng để có thể rộng hơn hình nhà bên ngoài. ID phải bao gồm vị trí và space. Source hiện mới có ngoài trời và một nhà; ground-items chỉ chấp nhận outside/home. Chưa đủ cho nhiều nhà, hang và thành có cùng tọa độ local.

### 7. Bản đồ khám phá hỗ trợ cả chơi và kiểm tra generator

[29I27vQM15o, 12:10–14:14](https://www.youtube.com/watch?v=29I27vQM15o&t=730s): bản đồ dùng cao độ, biome và thực vật; chỉ mở phần quanh người chơi/điểm kích hoạt. Tác giả cũng dùng bản đồ nhìn từ trên để đánh giá thay đổi địa hình, rồi mở rộng sông bằng cách lấy khoảng ngưỡng noise tương tự đường hang.

Bước nên làm trước khi tiếp tục chỉnh generator bằng cảm giác: công cụ nhìn tổng thể độ cao, đất, nước, TNTN và vùng đi được từ cùng seed. Bản đồ chơi phải lưu vùng đã khám phá riêng; không vô tình công khai toàn thế giới qua chế độ kiểm tra.

### 8. Sinh vật và phản hồi phải có hành vi thật

[WgYpjPIWCnY, 02:31–03:58](https://www.youtube.com/watch?v=WgYpjPIWCnY&t=151s): bộ hành vi chung, bộ sinh theo dõi dân số thân thiện/thù địch từng chunk, loài có sinh cảnh và công dụng cụ thể. Không sinh lại vô hạn khi đổi chunk. 20 động vật của game hiện mới là thiết kế và tranh, chưa có locomotion/AI/quần thể.

[DuxJWwLbtls, 02:12–03:27](https://www.youtube.com/watch?v=DuxJWwLbtls&t=132s): knockback mỗi đòn làm người chơi phải chạy đuổi; tác giả chuyển sang combo ba đòn, chỉ đòn cuối đẩy lùi, thêm rung và hit-stop. Học lý do thiết kế, không gắn mọi hiệu ứng vào mọi đòn. Không tự sao chép hình phạt xóa túi khi chết của video vì khác yêu cầu game này.

### Thứ tự áp dụng tiếp theo

1. Đọc địa hình: phân biệt vách và dốc trong dữ liệu, kiểm tra đường đi/điểm thoát; bản đồ kiểm tra generator nhìn từ trên.
2. Mỹ thuật nhất quán: cùng camera và mật độ pixel; giảm chi tiết thừa trên icon khi chuyển thành sprite thế giới; normal theo hướng khối, bóng theo tầng.
3. Nước và khám phá: đáy nông/sâu, cây ven nước hợp lý; sau đó mới bơi và sinh vật dưới nước.
4. Vòng nguyên liệu/công cụ/hang và các điểm đáng khám phá, thay vì tiếp tục chỉ tăng số lượng nguồn trên mặt đất.
5. Một loài thú có hành vi và lưu trạng thái đầy đủ trước khi đưa cả 20 tranh vào map.

Đây là kết quả nghiên cứu và kiểm tra source, chưa phải tuyên bố đã triển khai các mục còn thiếu. Lần này không sửa gameplay hay tạo thêm hình.

## 1. Bài học theo từng video

### Cập nhật triển khai 25/11/2026 — phản hồi hành động

Đối chiếu lại phụ đề `video-review/DuxJWwLbtls.en-orig.txt` đoạn 02:12–02:45
và khung hình 02:48. Áp dụng ý tưởng phản hồi vào thu thập của prototype:
rung camera 160 ms có biên độ giới hạn, giảm dần về 0; giữ hoạt ảnh người chơi
45 ms tại impact; thêm chớp hạt ngắn và xoay vệt chém theo hướng mục tiêu trên
màn hình. Đây là thích nghi của dự án, các thông số không phải công thức của tác giả.
Không dừng simulation, đồng hồ thu thập hay việc lưu thưởng. Chưa triển khai combo,
knockback hoặc HP/AI quái trong đợt này.

Chọn tài nguyên kiểm tra vị trí thật của mục tiêu: tầm ngang tối đa 3,6 đơn vị,
chênh cao tối đa 0,65, kể cả khi người chơi đang nhảy. Đây là kiểm tra tầm/cao độ,
chưa phải raycast chống chặt xuyên mọi vật cản. Giữ nguyên save và generator.

Xác minh: TypeScript, build và 18 kiểm thử đạt. Browser tải bản mới, click cây cạnh
nhân vật người làm cây biến mất, nhân vật quay đúng hướng, không có console error.
Các hiệu ứng rất ngắn chưa được đo bằng ghi hình chậm; biên độ/thời gian rung và
trường hợp ngoài tầm/khác tầng đã được kiểm thử tự động.

### A. Chiến đấu và cảm giác trúng đòn — 4:14

[Adding a combat system to my indie game](https://www.youtube.com/watch?v=DuxJWwLbtls&t=1s)

- **00:37–01:00:** mặt nạ bóng theo lớp vẽ để tránh vùng giao nhau bị tô đậm
  nhiều lần; tác giả vẫn ghi nhận trường hợp hai bóng cùng lớp chưa giải quyết hết.
- **01:27–02:04:** dùng nền hành vi sinh vật chung, cấu hình cách di chuyển/mục tiêu
  để thêm loài mới. Đây là nền combat, khác với việc chỉ làm slime nhún lên xuống.
- **02:12–02:45:** phản hồi gồm knockback, combo ba đòn; đòn thứ ba mạnh hơn và
  mới đẩy lùi. Có rung camera khi knockback và dừng thời gian rất ngắn khi trúng.
- **03:05–03:40:** dash theo hướng nhìn, va vào mục tiêu gây hit; spawn quanh người
  chơi và tăng sức ép khi đi xa tâm thế giới.

**Áp dụng:** tách thời điểm bắt đầu, trúng và hồi chiêu; một hit chỉ ghi nhận một lần.
Hit-stop trong bản MMO phải là phản hồi trình bày/local, không dừng thời gian chung.
Combo, dash và knockback cần đọc cấu hình nghề/skill hiện hành. Space đang là nhảy
trong prototype, không tự thay bằng dash. Hình phạt mất túi đồ của video không phải
quy tắc của game này.

### B. Thế giới mở đa dạng và biome — 7:01

[Expanding the open world](https://www.youtube.com/watch?v=7TfQkBfuDuw)

- **00:50–01:29:** chuyển từ pool chunk làm sẵn sang sinh từng thành phần; vẫn đặt
  các cấu trúc quan trọng được thiết kế sẵn rồi sinh phần tự nhiên xung quanh.
- **01:31–02:49:** Perlin tạo vùng nước/rừng liên tục; white noise chọn biến thể tile
  và làm thưa cây trong vùng rừng, tránh mọi ô đều thành cây.
- **03:23–04:39:** nhiều octave cộng chi tiết với tần số cao hơn, biên độ nhỏ hơn,
  rồi chuẩn hóa tổng biên độ. Không chỉ tăng số octave mà quên ngân sách thời gian.
- **04:40–06:07:** lưu trạng thái ô, thay đổi quy luật theo biome; biome có mục đích
  tài nguyên riêng. Tác giả khi đó còn cân nhắc nối biome liền kề hay qua cổng.

**Áp dụng:** giữ seed và lớp thay đổi; tách noise độ cao/nước/cây/quặng. Nhiều preset
chọn bằng dropdown chưa phải một hệ biome liên tục. Rừng, vùng lạnh và sa mạc cần
khác tài nguyên, dấu hiệu cảnh và đường khám phá, không chỉ thay màu nền.

### C. Địa hình cao thấp với hình ảnh 2D — 12:10

[Adding 3D Terrain to my 2D Game](https://www.youtube.com/watch?v=ez68sFkO6Qo&t=468s)

- **01:32–02:38:** tách vị trí logic 3D khỏi vị trí vẽ 2D. Va chạm và tương tác
  dùng thế giới thật, không suy từ tọa độ màn hình.
- **04:21–06:51:** noise chi tiết cộng với một noise/profile cao độ lớn để tạo
  thềm, vách, núi và vùng dưới mực nước. Không lấy các con số phụ đề tự động làm
  cấu hình chuẩn: bản chép lời có các khoảng ngưỡng không nhất quán.
- **07:31–07:48:** viền mép giúp nhận biết vách nhưng chưa giải quyết hoàn toàn cảm
  nhận độ sâu dưới camera orthographic; đoạn sau mốc người dùng chuyển sang sorting.
- **08:01–10:52:** tác giả xử lý sorting 2D bằng trọng số lớp và cắt vật thể cao thành
  lát, rồi thay tilemap để gán thứ tự từng block.

**Áp dụng:** Three.js hiện đã có tọa độ 3D và depth buffer; giữ lợi thế này, không
chép hệ sorting lát sprite của Unity 2D. Cần thêm kiểm tra cùng mặt đất/cao độ cho
hit, tương tác và đường đi. Bóng phẳng hiện tại không phải decal bám vách. Có thể
dùng viền tầng, bóng tiếp xúc, texture mặt đứng và bản đồ cao độ để tăng độ dễ đọc.

### D. Hệ sinh thái, sinh tồn và nội thất — 12:57

[I Turned My Indie Game Into a Living Ecosystem](https://www.youtube.com/watch?v=WgYpjPIWCnY&t=222s)

- **01:18–02:28:** nước trong hơn, sinh đáy nước, đổi màu theo độ sâu; cây ven bờ
  và hoạt ảnh bơi. Không chỉ giảm opacity của một mặt phẳng nước.
- **02:29–04:42:** nền hành vi chung và bộ quản lý quần thể thân thiện/thù địch
  theo chunk; kiểm tra một chunk mỗi khung hình. Mỗi loài có sinh cảnh và công dụng.
  Gần **03:42**, hươu là nguồn da, đồng thời vẫn còn đường lấy da qua rương.
- **05:29–06:04:** ong quanh tổ, bướm ban ngày, đom đóm ban đêm; tái sử dụng lớp
  côn trùng có vòng đời ngắn thay vì mỗi con một hệ riêng.
- **07:18–10:07:** thức ăn phục hồi năng lượng; nhiệt độ tạo ranh giới mềm giữa biome;
  elixir có hiệu lực theo thời gian và hiển thị thời gian còn lại.
- **10:09–11:34:** nội thất là scene riêng; khóa vị trí trong save cần thêm world-space
  ID. **11:48–12:04:** tương tác túi đồ thuận tiện và làm mờ vật cản người chơi.

**Áp dụng:** tách sinh vật nền, sinh vật lấy tài nguyên và quái chiến đấu. Spawn phải
theo môi trường, vùng an toàn và giới hạn quần thể. Năng lượng/nhiệt độ là đề xuất
chưa được tích hợp vào thiết kế nhân vật hiện có; không tự thay mana hoặc tài nguyên
nghề. Nội thất cần namespace riêng trước khi lưu đồ đạc vào nhà.

### E. Hang động, thị trấn và kết nối các hệ thống — 16:55

[I Spent 1000 Days on My Indie Game...](https://www.youtube.com/watch?v=29I27vQM15o&t=33s)

- **01:31–03:55:** hang dùng world-space riêng. Seed hang suy từ seed thế giới và
  vị trí cửa; một dải ngưỡng noise tạo đường hang, noise khác tạo cao độ.
- **04:18–05:32:** loài nghe tiếng động, loài nổ gần và loài đánh xa tạo thử thách
  khác nhau. Quặng quý ở sâu hơn gắn phần thưởng với rủi ro, không chỉ với xác suất.
- **07:25–10:40:** jittered grid theo sector và vùng cấm ở biên quyết định vị trí
  công trình; WFC/frontier collapse quyết định bố cục nhà và đường bên trong.
- **11:16–12:08:** hỗ trợ tay cầm được trình diễn nhưng video không giải thích sâu API.
- **12:10–14:14:** bản đồ dựa vào cao độ/biome/cây, mở dần quanh người chơi và điểm
  kích hoạt; sau đó mở rộng sông, hồ, biển và sinh vật dưới nước.
- **14:26–15:01:** tác giả đánh giá các hệ còn rời rạc, cần kết nối, cân bằng và sửa lỗi.

**Áp dụng:** seed hang nên hash từ ID cửa ổn định và world ID; kiểm tra đường từ
cửa vào đến vùng chơi được bằng flood fill, vì ngưỡng noise không tự bảo đảm liên
thông. WFC cũng không tự bảo đảm mọi nhà có đường tới trung tâm: cần kiểm tra toàn
cục, số lần thử hữu hạn và layout dự phòng. WFC bị bỏ cho đảo ở video cũ nhưng được
dùng lại cho thị trấn; không kết luận một thuật toán tốt/xấu cho mọi loại nội dung.

## 2. Đối chiếu source thật

| Hệ thống | Đang có trong prototype `src/openworld` | Phần chưa có đầy đủ |
|---|---|---|
| Hình ảnh 2.5D | Card sprite, normal map, hai pass ánh sáng, terrain mesh có depth, dither trước nhân vật | Bộ asset/animation đạt chất lượng nghệ thuật của video; bóng bám tầng và chống tô đậm vùng giao |
| Thế giới | Perlin/fBm, noise cây/quặng riêng, candidate toàn cục, spacing qua biên chunk, tải dần | Biome chuyển tiếp trong cùng world; hồ/biển có quy luật; nhiều POI có mục đích |
| Thu thập và hành động | Vung rìu, trễ va chạm 0,22s, flash/rung, slash, hạt lá/đá, bụi, tiếp đất; gió/slime nhún | Inventory thật, công cụ, độ bền và chuỗi chế tạo. Dòng `+2 WOOD` hiện là thông báo, chưa là kho đồ |
| Chiến đấu | `ActionClock` chống commit lặp cho thu thập | HP quái/người chơi, AI, damage, combo, dash, hit-stop, knockback. Slime hiện vẫn là prop |
| Lưu tiến trình | Preset + seed + ID đã thu thập + vị trí, browser storage | World-space ID, túi đồ, nội thất/hang, khám phá bản đồ, lưu server cho MMO |
| Sinh vật/nước | Slime có chuyển động shader; nước và mưa hiển thị | Quần thể, spawn/leash, hành vi loài, bơi, màu đáy theo độ sâu và sinh vật dưới nước |

Không coi nhãn biome trong telemetry hoặc các preset khí hậu là hệ sinh thái đã hoàn
thành. Không coi animation slime, hiệu ứng chém hay con số thông báo là combat,
inventory hoặc kinh tế đã hoàn thành.

## 3. Ràng buộc của game hiện có

- Prototype Three.js ở `src/openworld` đang chạy local/browser. Client MMORPG riêng
  ở `src/mmorpg`, API/service tại `mmorpg-service.mjs` và `server.mjs`. Khi đưa cơ chế
  sang MMO, server phải quyết định HP, hit, spawn, tiêu vật phẩm và thưởng; client vẽ
  hiệu ứng từ kết quả đã xác nhận. Không dùng localStorage làm quyền sở hữu tài nguyên.
- `src/shared/map-traversal.ts` đã có `GroundContact`, surface, ramp, bridge và topology.
  Đây là kiến thức cần đối chiếu cho cao độ/đường đi thay vì tạo quy tắc song song.
- [Combat hiện hành](../design/mmorpg-design-checklist-v1/03_CHIEN_DAU_VA_PHAT_TRIEN.md)
  và các hồ sơ V2 tiếp tục có hiệu lực. Devlog là nguồn tham khảo, không thay catalog nghề.
- [Chết/hồi sinh](../design/mmorpg-design-checklist-v1/104_COMBAT_13_CHET_VA_HOI_SINH.md)
  đã quy định không đổi phạt chết thành mất trang bị; không chép cơ chế xóa túi đồ.
- [Sinh cảnh và quái](../design/mmorpg-design-checklist-v1/182_MAP_12_SINH_CANH_QUAI_DONG_VAT_VA_BOSS.md)
  đã có giới hạn V01 không quái bay, vùng an toàn và server quản lý cá thể. Không đưa
  đầu lâu bay hoặc công thức tăng quái theo bán kính trong video vào mọi vùng.

## 4. Thứ tự triển khai đề xuất

Đây là đề xuất từ việc đối chiếu source, chưa phải các tính năng đã triển khai.

1. **Một vòng chơi có ý nghĩa:** inventory thật → thu thập nguyên liệu → chế một
   công cụ → dùng công cụ lấy tài nguyên/đánh một loài → quay về điểm an toàn và lưu.
   Tiêu chí: tài nguyên tăng/giảm thật, tải lại không nhân đôi, người chơi có mục tiêu
   tiếp theo. Ưu tiên việc này trước thêm hàng chục loại hạt/ánh sáng.
2. **Combat một loài hoàn chỉnh:** dữ liệu loài, idle/roam/aggro/attack/return/dead,
   hitbox cùng mặt đất, damage một lần mỗi swing, telegraph và phản hồi. Thử combo/dash
   trên kit phù hợp; dash không xuyên vách hoặc tầng không có đường. Tách time của
   animation/hiệu ứng khỏi tick có quyền quyết định gameplay.
3. **Biome và dân số:** cùng seed sinh vùng nhất quán, tài nguyên phù hợp sinh cảnh,
   giới hạn quần thể/chunk và vùng cấm spawn sát người chơi. Không sinh bù vô hạn
   chỉ vì unload/load hoặc reconnect. Chỉ thêm vài loài có vai trò khác nhau trước.
4. **Đọc cao độ và nước:** dấu mép/vách, bóng đúng mặt đất, màu theo độ sâu, hoạt ảnh
   bơi và vật thể ven bờ. Kiểm tra người ở sau cây, dưới vách, trên cầu và ở tầng khác.
   Tách "nước nhìn trong" khỏi gameplay bơi/năng lượng.
5. **Namespace world-space rồi mới nhà/hang:** khóa định danh tối thiểu gồm world ID,
   space ID, chunk/cell và entity ID. Lưu vị trí cửa ra/vào, trạng thái tài nguyên,
   discovery. Sau đó làm một hang hoặc một nhà có đầy đủ vòng đi/về trước.
6. **POI và định hướng:** vị trí POI theo sector, khoảng cách tối thiểu, kiểm tra
   địa hình/đường tiếp cận; map mở dần. Thử prefab nhỏ có quy tắc trước khi làm town
   WFC lớn. Thị trấn cần có hoạt động/dịch vụ, không chỉ thêm nhà trang trí.

## 5. Hợp đồng kỹ thuật nên giữ

- **Simulation → events → presentation:** sự kiện hit chứa action ID, target ID,
  tick và vị trí 3D/space. Một event chỉ trao thưởng một lần; hiệu ứng không tự đổi HP.
- **Sinh có seed và lưu phần thay đổi:** thêm phiên bản generator/save và kế hoạch
  chuyển đổi trước khi đổi quy luật tạo ID hay bố cục đã lưu. Giữ world-space riêng
  cho hai hang/nhà có cùng tọa độ local.
- **Ngân sách:** hạn chế số mob/particle, thời gian tạo chunk và số lượt WFC thử lại.
  Đo cold start, đi qua biên chunk, quay về vùng cũ và cảnh rừng đông; không chỉ đo FPS
  đứng yên. Tải một chunk/frame không phải bảo đảm frame không khựng.
- **Mỹ thuật:** cùng camera, mật độ pixel, palette và ánh sáng khi so khung hình.
  Shader không thay thế một bộ sprite có silhouette và animation nhất quán. Chất lượng
  art hiện tại là bản thử, chưa khẳng định ngang với asset trong video.

## 6. Bộ kiểm tra khi làm từng bước

- Damage/thưởng không lặp khi spam click, frame rate thấp, reconnect hoặc unload.
- Dash/attack không xuyên wall hoặc đánh mục tiêu sai tầng; collider không theo tán/bóng.
- Cùng seed/space cho cùng kết quả, độc lập thứ tự tải và tọa độ âm.
- Mob cap vẫn đúng sau chết/chuyển chunk; loài trên cạn không sinh dưới hồ/sàn.
- Nội thất/hang thoát được, trạng thái hai space không ghi đè nhau; cave có đường từ cửa.
- Map chỉ mở phần đã khám phá; POI được đánh dấu lại đúng sau load.
- UI thể hiện cái đã tồn tại: vật phẩm thật, HP thật, trạng thái/đường thoát đọc được.

Tài liệu kỹ thuật và lệnh kiểm tra prototype hiện tại: [openworld-25d.md](openworld-25d.md).
