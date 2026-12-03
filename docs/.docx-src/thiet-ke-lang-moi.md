# Thiết kế làng mới của người chơi

Bến Lau là một làng đã khép, đứng sẵn trên bản đồ để mua vài món cơ bản. Làng người chơi phải sống khác: hàng trong tiệm là hàng làng làm ra, chợ chỉ đông vào ngày phiên, vũ khí và dụng cụ phải đặt trước, đình có nghi lễ, ngựa có việc chở, ong và thuốc có vườn riêng.

Tài liệu này là bản thiết kế mới cho Rừng Khởi Nguyên. Số liệu dưới đây là luật muốn làm, chưa có trong code.

## Làng lớn lên bằng phố, không bằng một cái sân

Cấp làng 1 là bếp, kho, vài nhà dân, một vạt luống và một quảng trường đất. Chưa có tiệm.

Cấp làng 2 mới thành phố. Phố chợ, đình, chuồng, ngựa, ong và nhà nhuộm mở cùng lúc. Trần của chương rừng vẫn là cấp 2. Thị trấn bến nước, tường thành và chợ cảng để chương sau.

Mặt bằng cấp 2, tâm là trụ:

| Vùng | Chỗ | Kích thước | Việc của vùng |
| --- | --- | --- | --- |
| Quảng trường Đêm Đèn | Quanh trụ | Nền 18×18 | Phiên chợ, nghi lễ đèn, khách dừng |
| Đình Giữ Lửa | Mé bắc quảng trường | 14×12 | Ba lễ trong ngày |
| Phố Lá | Mé đông, một dãy | Sáu sạp, mỗi sạp 6×4, lối giữa 4 bước | Tiệm mở theo ngày |
| Sân nghề | Mé tây | 20×16 | Lò, xưởng đặt hàng, nhà nhuộm |
| Vườn | Phía nam | Bốn khoảnh, mỗi khoảnh 4×4 luống | Rau, lúa, thuốc, hoa mạch |
| Bãi chăn | Tây nam | Đồng cỏ 20×20, ba chuồng | Gà, lợn, ngựa |
| Dãy nhà | Sau đình | Tối đa 8 căn | Dân ngủ |
| Vườn ong | Cạnh khoảnh hoa | 8×6 | Mật và sáp |

Đường đất nối quảng trường với vườn và bãi chăn. Đường đá chỉ lát trong quảng trường và suốt phố lá.

## Quảng trường Đêm Đèn

Nền đất nện 18×18, lát đá vòng trong 10×10. Giếng làng lệch bắc, chưa chồng lên trụ. Bốn ghế, bốn cột đèn, một sân trống 6×6 ở giữa để trải chiếu.

Ngày thường sân vắng. Dân chỉ đi ngang để lấy nước và nộp kho.

Ngày phiên là ngày 1 và cứ mỗi 3 ngày sau đó. Sân 6×6 được trải chiếu. Tiệm trên phố lá mở cửa. Thương nhân được vào. Đêm phiên, bốn cột đèn thắp nếu kho còn nhựa thông. Thiếu nhựa thì phiên vẫn bán, mạch không được cộng điểm đèn.

Chủ quảng trường là làng. Người giữ phiên là một dân được gán vai Người Giữ Chợ. Người này ngày thường vẫn làm nghề cũ. Ngày phiên họ đứng giữa sân từ 08:00 đến 17:00. Không có người giữ chợ thì các sạp không mở, dù kho còn hàng.

## Đình Giữ Lửa

Đình 14×12, bốn cột gỗ, mái lá cao, không tường, bệ đá 2×2 giữa nhà, hai hàng ghế. Cửa nhìn thẳng ra trụ.

Ba lễ, mỗi lễ một người đứng tại bệ:

| Lễ | Giờ | Ai | Cần | Được |
| --- | --- | --- | --- | --- |
| Lễ nước | 06:30 | Nông dân | 1 nước đã đun rót lên bệ | Mọi luống giao được tưới một lần trong buổi sáng |
| Lễ hạt | 12:00 | Người chơi hoặc Người Chăm Mạch | 1 Hoa Lam Tinh hoặc 1 hạt bất kỳ | Mạch cộng 1 |
| Lễ đèn | 18:30 ngày phiên | Người Giữ Chợ | 1 nhựa thông | Đêm đó dân không đói thêm, slime không vào quảng trường |

Bỏ một lễ thì chỉ mất đúng phần thưởng của lễ đó. Đình không khóa cửa. Ngủ vẫn ở nhà.

Chủ là làng. Người giữ đình là Mộc Linh khi đã nhập làng. Chưa có Mộc Linh thì lễ hạt chỉ người chơi tự làm, hai lễ kia do dân.

## Phố Lá

Sáu sạp cùng một kiểu xương: rộng 6, sâu 4, mái lá, mặt bàn phía đường, kệ phía sau, biển gỗ ghi tên. Khác nhau ở đồ trên kệ và luật bán.

Sạp chỉ mở ngày phiên, trừ tiệm bếp và tiệm thuốc. Hai tiệm đó mở mỗi ngày vì làng ăn và làng ốm không chờ phiên.

Hàng bán ra trừ kho. Tiền vào ngân khố. Kho không có món thì biển con trên sạp lật úp, khách không mua được món đó. Không có hàng vô hạn.

### Tiệm Bếp Sáng

Mở mỗi ngày 06:00–09:00. Chủ là Bếp Làng, một dân vai mới. Bếp là sạp có bếp đất thật, nồi và mẹt.

Thực đơn có ba chỗ, lấy từ kho lương lúc 05:30:

| Chỗ | Ưu tiên nấu | Tốn | Ra | Giá một phần |
| --- | --- | --- | --- | --- |
| 1 | Bánh mì rừng | 2 bột, 1 nước đã đun | 4 phần | 8 |
| 2 | Nấm chín | 2 nấm sống | 1 phần | 6 |
| 3 | Món dư | Quả, táo hoặc trứng, món nào nhiều nhất | 4 phần | 5 |

Dân ăn ở đây thì suất ăn trong ngày của họ đã xong, không trừ tiếp kho lúc chiều. Một phần nóng no hơn phần sống: một phần bánh tính bằng hai suất kho. Người chơi mua bằng đồng trong ví.

Không có Bếp Làng thì tiệm tắt, dân ăn sống từ kho như cũ.

### Tiệm Lá

Mở ngày phiên. Chủ là một thợ thủ công. Kệ treo dây, tấm lá, chiếu, vải thô.

| Món làng làm được | Tốn để có một món trong kho | Giá bán |
| --- | --- | --- |
| Dây bện | 3 sợi | 6 |
| Tấm lá lợp | 4 lá cọ, 1 dây | 10 |
| Chiếu sậy | 6 sậy, 1 dây | 12 |
| Vải thô | 3 bông hoặc 3 thân lanh, qua khung dệt | 18 |

Tiệm không bán đồ người chơi đang mặc. Muốn có vải thô, làng phải có khung dệt và người gán việc dệt trước phiên.

### Xưởng đặt dụng cụ

Không bán sẵn. Người chơi hoặc Người Giữ Chợ đặt một món. Thợ nhận đơn nếu kho có đủ vật và lò hoặc bàn đang rảnh.

| Món | Vật làng phải có | Ngày làm | Tiền công vào ngân khố |
| --- | --- | --- | --- |
| Xẻng gỗ | 2 ván, 1 cán, 2 chốt | 1 | 12 |
| Rìu gỗ | Theo công thức rìu đang có | 1 | 14 |
| Cuốc đá | Theo công thức cuốc | 1 | 20 |
| Liềm đá | Theo công thức liềm | 1 | 18 |
| Xẻng sắt | Có lò và đủ lá sắt, cán, đinh | 2 | 35 |

Đặt xong, vật bị giữ trong xưởng. Hết ngày làm, món treo ở mái hiên. Ai cũng lấy được trong ngày hôm sau. Quá một ngày không lấy thì món vào kho làng và đơn đóng.

Xưởng rộng 8×6, nằm trong sân nghề, có bàn và giá. Đây là nhà, không phải sạp. Chủ là một thợ. Một lúc một đơn.

### Xưởng đặt vũ khí

Nhà 8×6 cạnh lò rèn. Cùng luật đặt hàng. Một lúc một đơn.

| Món | Ngày | Tiền công |
| --- | --- | --- |
| Kiếm gỗ | 1 | 16 |
| Dao đá | 1 | 18 |
| Giáo đá | 2 | 28 |
| Dao sắt | 2, cần lò và sắt | 40 |

Chưa có lò thì chỉ nhận đơn gỗ và đá. Có đơn sắt mà hết than giữa chừng thì đơn dừng, vật không mất, ngày làm chưa tính.

### Tiệm nguyên liệu

Sạp 6×4. Chủ là tiều hoặc thợ mỏ, đổi nhau mỗi phiên. Bán phần dư sau khi đã khóa kho.

Người chơi khóa trên sổ một mức giữ: gỗ, đá, sét, than, ván. Phần trên mức đó mới được bán. Giá bán một đơn vị: gỗ 3, đá 3, sét 5, than 8, ván 8. Mua vào từ khách thì làng không mua, để thương nhân mua.

### Tiệm thuốc sống

Nhà 7×6, mái lá, kệ lọ, một chậu, một giường cỏ để người nằm. Mở mỗi ngày. Chủ là Thầy Thuốc, vai mới. Kèm một khoảnh 4 luống bạc hà chỉ tiệm này được thu.

Việc của tiệm không phải tủ bán. Người chơi hoặc một dân đứng vào giường cỏ:

| Việc | Tốn | Kết quả |
| --- | --- | --- |
| Rửa độc | 1 lá bạc hà, 1 nước đã đun | Hết độc ngay |
| Băng | 1 sợi, 1 lá bạc hà | Được 1 băng gạc đưa vào túi |
| Sắc nhẹ | 1 lá bạc hà | Người nằm hồi 15 máu |

Mỗi ngày một người được một lần. Hết lá thì tiệm vẫn mở để nói chuyện, không chữa. Thầy thuốc tự hái khoảnh bạc hà trước khi chữa.

### Vựa hạt

Nhà nhỏ 5×4 cạnh vườn. Không bán cho khách. Giữ hạt riêng khỏi kho lương để dân khỏi ăn mất giống.

Lần đầu một loài được thu trong làng, loài đó được ghi vào vựa. Từ đó nông dân lấy giống ở vựa để gieo lại. Hoa Lam Tinh ghi vào vựa nhưng không gieo lại được vì hoa không trả hạt. Muốn thêm hoa thì người chơi đem hạt về.

Chủ vựa là nông dân gán kèm. Một người vừa trông vườn vừa trông vựa.

## Nhà dân ba kiểu

Dãy sau đình, mỗi căn cách nhau 5 bước. Tối đa 8 căn ở cấp 2.

| Kiểu | Mặt bằng | Ở | Đặc điểm |
| --- | --- | --- | --- |
| Nhà ngủ | 16×12, mái lá, một cửa | 2 người | Chỉ giường và rương nhỏ 20 đơn vị đồ riêng |
| Nhà bếp | 18×14, mái lá, ống khói thấp | 2 người | Có bếp riêng. Họ nấu một phần từ 2 nấm hoặc 1 trứng và không lấy suất kho |
| Nhà thợ | 18×14 cộng mái lệch 4×3 | 2 người | Ngày mưa họ chế tại mái lệch nếu là thợ. Ngày nắng họ ra xưởng |

Người chơi chọn kiểu lúc đặt móng. Đổi kiểu là phá và dựng lại, trả 50% vật. Dân được gán nhà trên sổ. Nhà đầy thì không mời thêm.

Nhà hộ của người chơi vẫn là chòi, nhà gỗ hoặc nhà đá, đứng riêng mé tây bắc, không nằm trong dãy này.

## Bốn khoảnh vườn

Mỗi khoảnh 4×4 luống, luống vẫn là ô 2×2. Lối đi 2 bước giữa các khoảnh. Hàng rào thấp quanh cả vườn.

| Khoảnh | Trồng | Ai thu | Dùng vào đâu |
| --- | --- | --- | --- |
| Rau | Cỏ sợi, bạc hà ăn, quả mọng | Nông dân | Kho lương và tiệm bếp |
| Lúa | Lúa mì | Nông dân | Bột, bánh, thức ăn chuồng |
| Thuốc | Bạc hà thuốc | Thầy thuốc | Tiệm thuốc, không bán sống ở phiên trừ khi kho thuốc dư quá 20 lá |
| Mạch | Hoa Lam Tinh, một góc táo | Người chăm mạch | Lễ hạt, mật ong cần hoa nở gần vườn ong |

Khoảnh mạch tối đa 4 luống hoa và 2 cây táo. Táo chiếm một luống rất lâu nên không trồng đầy khoảnh.

Ẩm dưới 0,15 thì cây dừng. Dừng quá một ngày thì héo, luống còn, hạt không trả. Lễ nước buổi sáng coi như đã tưới mọi luống giao một lần.

## Gà, lợn và đồng cỏ

Đồng cỏ 20×20 nằm sau ba chuồng. Có máng nước chung lấy từ giếng bằng một rãnh. Hết nước đã đun thì rãnh dùng nước suối của giếng, vật nuôi vẫn uống được. Người thì không uống nước suối này.

Chuồng gà 6×4, sân đất 6×4 phía trước, mái lá, sáu ổ. Tối đa 6 gà. Mỗi sáng còn 1 bó lúa hoặc 6 hạt cỏ cho cả chuồng thì mỗi gà đẻ 1 trứng. Trứng ưu tiên nhà bếp, phần dư sang tiệm bếp.

Chuồng lợn 8×5, sân bùn 8×6, tường đá thấp, máng. Tối đa 4 lợn. Mỗi con ăn 1 bó lúa hoặc 2 nấm. Đủ ăn ba ngày liên tiếp thì 1 thịt sống. Thịt để dành cho bếp làng, không bán ở cấp 2. Làng còn đang ăn, chưa phải lò mổ bán.

Người chăn cho ăn lúc 07:00 rồi ra vườn nếu họ cũng là nông dân. Một người được kiêm. Thiếu ăn thì vật không đẻ và không cho thịt, không chết.

## Chuồng ngựa và việc của ngựa

Chuồng 10×7, ba ngăn, một kho cỏ 3×3, một chỗ đóng móng. Mái ván, cửa từng ngăn, sân buộc 8×8 thông ra đồng cỏ. Giá dựng: 24 gỗ, 12 đá, 10 dây, 8 sợi, 4 ván.

Cấp 2 có một ngựa. Thương nhân gánh Bến Lau bán ngựa này một lần, giá 180 đồng, cần ngân khố chứ không trừ ví, vì ngựa là của làng.

Ba việc, mở dần:

| Việc | Điều kiện | Ngựa làm |
| --- | --- | --- |
| Chở | Có người chăn, đã ăn trong ngày | 20 đơn vị từ kho tới điểm ghim, một chuyến buổi sáng, một chuyến buổi chiều |
| Kéo xe | Đã đóng xe: 8 ván, 4 bánh gỗ, 2 dây | 40 đơn vị một chuyến, chỉ trên đường đất hoặc đường đá |
| Cưỡi | Người chơi đã tự cho ngựa ăn 5 buổi | Đi nhanh giữa trụ và một điểm trong rừng đã ghim, không đánh nhau trên lưng ngựa |

Mỗi ngày ngựa ăn 1 bó lúa và một nắm cỏ sợi. Ba ngày đói thì ngựa không ra chuồng. Đêm mạch dưới 30 mà rào đồng cỏ hở, ngựa sợ và mất việc ngày hôm sau, vẫn còn trong chuồng.

Người chăn là vai được gán. Họ không phải thợ rèn. Đóng móng cần thợ mang 1 thỏi và 1 than sang chuồng, mỗi bảy ngày một lần. Thiếu móng thì việc kéo xe đóng, việc chở vẫn còn.

Hình ngựa và xe cần vẽ mới. Chuồng dựng trước được. Ngựa hiện khi đã có hình và đã mua.

## Ba hạng thương nhân

Chủ tiệm là dân của làng. Họ đứng đúng nhà hoặc đúng sạp, bán đúng luật ở trên, không đi ra khỏi làng.

Gánh Bến Lau đến đúng ngày phiên, đi bộ theo đường đất, dừng trên chiếu 4×4 ở sân quảng trường. Họ mua đồ làng đã đánh dấu bán dư: mật ong 25 một hũ, vải thô 20 một tấm, than 6 một cục, tối đa 15 đơn vị mỗi loại. Họ bán cho làng: cá khô 8 đồng một phần, tối đa 10 phần, và con ngựa một lần. Cá khô là suất ăn. Tiền mua ngựa trừ ngân khố. Tiền bán đồ dư vào ngân khố.

Khách mạch chỉ đến khi làng đã là làng lớn, mạch trên 60, và đúng ngày phiên. Họ đứng cạnh đình, không trải chiếu giữa sân. Họ đổi, không mặc cả bằng đồng: 1 Gỗ Cổ lấy 1 mảnh Lam Tinh, hoặc 1 Sen Trăng lấy 1 mảnh. Mỗi chuyến một lần đổi. Họ không bán vũ khí.

## Phần thêm cho rừng này

Nhà ong 8×6, hai thùng, mái lá, đặt sát khoảnh mạch. Cần ít nhất 2 luống hoa đang nở trong vòng 12 bước. Mỗi ngày đủ hoa thì 1 mật và 1 sáp. Mật bán cho gánh Bến Lau. Sáp làm nến đình: 2 sáp ra 1 nến, nến thay nhựa thông trong lễ đèn. Người giữ ong là nông dân hoặc thầy thuốc, một người.

Nhà nhuộm 6×5 trong sân nghề. Một bể. 4 quả mọng ra một lần nhuộm vải thô thành vải đỏ. 4 than và 1 vỏ cây ra vải nâu. Vải màu chỉ để treo trên đình và cổng quảng trường, và để bán cho gánh Bến Lau giá 30. Chưa có nhà nhuộm thì đình không có giải màu.

Cổng làng là hai cột và một thanh ngang, rộng 4, cao hơn đầu người, đặt nơi đường đất vào quảng trường. Không có cánh cổng. Giải vải buộc ở đây.

## Một ngày cấp 2

05:30 Bếp Làng nấu ba chỗ nếu kho đủ.

06:30 Lễ nước nếu có nông dân và nước đã đun.

07:00 Người chăn cho gà, lợn, ngựa ăn. Ngựa đi chuyến sáng.

08:00 Ngày thường: thợ làm đơn đặt. Ngày phiên: phố lá mở, gánh Bến Lau vào.

12:00 Lễ hạt.

17:00 Phiên đóng. Ngựa chuyến chiều. Khách ra cổng.

18:30 Ngày phiên thì lễ đèn.

19:00 Dân về nhà ngủ hoặc nhà bếp của họ. Người chơi về nhà hộ.

## Việc cần vẽ mới

Ngựa, xe kéo, đình, sạp phố lá, nhà ong, nhà nhuộm, cổng có giải vải, biển tiệm. Cùng hạt pixel với tiệm thuốc mẫu, mái lá, chân chạm đất, khói chỉ khi bếp hoặc lò đang cháy.

Bến Lau giữ nguyên trên bản đồ như một nơi đã cũ. Không sửa Bến Lau thành bản thiết kế này. Bản này là làng người chơi tự dựng.
