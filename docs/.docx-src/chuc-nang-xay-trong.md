
# Đặc tả chức năng xây dựng và trồng trọt

Chương này là tờ chức năng. Mỗi việc ghi theo thứ tự game đang kiểm tra, rồi ghi phần đề xuất để thành trò xây làng. Số “đang có” lấy từ farmAction, waterFarm, Farming.update, build và canBuild ngày 02/12/2026.

## 1. Ô đất

Mọi luống khóa vào lưới 2×2. Tâm ô là x = floor(x/2)×2+1, z = floor(z/2)×2+1. Một thế giới chỉ có một luống trên một ô. Id ô là floor(x/2):floor(z/2).

Một luống nhớ: tâm, cao độ lúc xới, hạt hoặc trống, độ lớn từ 0 đến 1, độ ẩm từ 0 đến 1, số lần đã thu. Lúc mới xới: chưa có hạt, độ lớn 0, độ ẩm 0,6, số lần thu 0.

Hình đang có: mặt đất 1,99×1,99, viền khi ô bên cạnh không có luống. Cây non khi độ lớn dưới 0,5. Cây giữa khi từ 0,5 đến dưới 1. Cây đủ hình loài khi độ lớn bằng 1. Chấm nước hiện khi độ ẩm dưới 0,15.

Trần kỹ thuật đang có: 256 luống. Đề xuất mức được xới thêm, không xóa luống cũ: nhà cấp 1 được 8, nhà cấp 2 được 16, nhà cấp 3 được 32. Luống giao cho làng tính riêng, tối đa 16 ở làng cấp 1 và 32 ở làng cấp 2. Người chơi xới quá mức thì câu trả lời là “Sân nhà đã đủ số luống của cấp này”.

## 2. Xới

Người chơi bấm V để vào làm vườn, cầm xẻng gỗ hoặc xẻng sắt, đứng ngoài trời, bấm đất trong 4,5 bước và lệch cao không quá 0,9.

Thứ tự đang kiểm tra:

1. Chết, đang trong nhà, hoặc trong hang: “Trồng cây trên đất ngoài trời.”
2. Xa hơn 4,5 bước hoặc lệch cao quá 0,9: “Đến gần luống đất.”
3. Ô đã có cây chưa chín: báo phần trăm lớn và phần trăm ẩm, nhắc tưới.
4. Ô đã chín: thu, đồ rơi trên luống, nhặt bằng R.
5. Đang chọn hạt mà ô chưa xới: “Dùng xẻng tạo luống trước.”
6. Ô trống đã xới, chưa chọn hạt: “Luống trống · chọn hạt từ túi.”
7. Không cầm xẻng hoặc xẻng hết độ bền: “Cần chế tạo và cầm xẻng để tạo luống.”
8. Thể lực dưới 4: “Chưa đủ thể lực.”
9. Ô ngập, hoặc đất không phải thịt, mùn, bồi; hoặc bị chắn; hoặc bốn góc lệch cao quá 0,1; hoặc có công trình trong 3 bước: “Chọn ô đất thịt bằng phẳng, trống và khô ráo.”
10. Đã 256 luống: “Đã đạt giới hạn 256 luống.”

Xới thành công trừ 4 thể lực, mòn xẻng, tạo luống. Xẻng gỗ làm từ 2 ván, 1 cán, 2 chốt, tại bàn, 15 giây. Xẻng sắt làm từ 1 lá sắt, 2 cán, 2 đinh, tại lò, 15 giây.

Đề xuất thêm bước 9b: đếm luống sân nhà. Vượt 8, 16 hoặc 32 thì từ chối trước khi trừ thể lực. Bước 9c: ô nằm trong vùng giao cho làng thì chỉ nông dân làng xới, người chơi nhận “Ô này đã giao cho làng”.

## 3. Gieo

Chọn hạt trong túi. Hạt hợp lệ: hạt cỏ, hạt bạc hà, hạt lanh, hạt lúa mì, hạt bông, hạt quả mọng, Hoa Lam Tinh, hạt táo. Bấm luống trống trong 4,5 bước. Trừ 1 hạt. Độ lớn về 0. Gieo hoa hoặc táo cộng 0,5 Cân Bằng Mạch. Hết hạt thì “Không còn hạt trong túi.” Ô đã có cây thì không gieo đè.

Đề xuất: gieo xong, sổ ô hiện tên cây, giờ còn lại nếu giữ ẩm, và nút “giao cho làng”. Giao được khi làng đã có tên và ô nằm trong bán kính làng. Bỏ giao được khi cây chưa chín. Thu hoạch của ô giao vào kho lương. Thu hoạch của ô nhà vào đồ rơi, người chơi nhặt.

## 4. Lớn

Mỗi giây, mọi luống cập nhật ẩm rồi mới lớn. Độ ẩm môi trường đang cố định 0,5. Nhiệt đang cố định 0,6.

Không mưa, ẩm giảm 0,000245 mỗi giây. Mưa, ẩm tăng 0,003 mỗi giây, đầy từ 0 lên 1 trong 333 giây, khoảng 6,7 giờ game. Một giờ game bằng 50 giây.

Từ lúc xới, ẩm 0,6 xuống 0,15 mất khoảng 1837 giây, tức khoảng 36,7 giờ game. Xuống 0 mất thêm khoảng 612 giây.

Cây lấy phần giây còn ẩm trên 0,15 nhân tốc độ đầy, phần giây còn lại nhân 0,12. Nhiệt 0,6 không làm chậm. Tốc độ đầy là 1 chia số giây của loài.

Hệ đang có không làm cây chết. Hạn chỉ kéo dài thời gian. Mọi cây ngắn hơn 1837 giây, nếu gieo ngay trên luống mới, chín trước khi ẩm chạm 0,15. Táo dài hơn nên phần cuối chỉ còn 12% tốc độ nếu không tưới và không mưa.

| Cây | Giây khi đủ ẩm | Giờ game khi đủ ẩm | Nếu không tưới, gieo trên luống mới |
| --- | --- | --- | --- |
| Cỏ sợi | 180 | 3,6 | Chín khi còn ẩm |
| Bạc hà | 240 | 4,8 | Chín khi còn ẩm |
| Lanh | 300 | 6 | Chín khi còn ẩm |
| Lúa mì | 420 | 8,4 | Chín khi còn ẩm |
| Bông | 480 | 9,6 | Chín khi còn ẩm |
| Quả mọng | 600 | 12 | Chín khi còn ẩm |
| Hoa Lam Tinh | 600 | 12 | Chín khi còn ẩm |
| Táo | 2400 | 48 | Khoảng 76% trong lúc ẩm, phần còn lại ở 12% tốc độ, tổng khoảng 5,4 ngày game |

Ngủ trừ giờ đến 06:00 và vẫn gọi cập nhật này, nên cây lớn trong lúc ngủ. Mưa trong những giờ đó tưới mọi luống.

Đề xuất đổi nhịp chậm thành dừng, để tưới có việc. Ẩm trên 0,5: tốc độ đầy. Ẩm từ 0,15 đến 0,5: một nửa. Ẩm dưới 0,15: dừng. Dừng quá 1 ngày game thì cây héo, luống còn, không trả hạt, nhật ký “một luống đã héo”. Cây không héo khi người chơi đang ngủ nếu sáng mưa hoặc nông dân đã tưới trước 19:00.

## 5. Tưới

Nút “Tưới luống” ngoài trời. Chọn luống trong 4,5 bước có ẩm thấp nhất. Ẩm trên 0,95 thì “Luống đã đủ ẩm.” Trừ 1 nước đã đun. Không có nước đã đun thì trừ 1 phần trong bình. Không có cả hai: “Cần 1 nước sạch hoặc một phần nước trong bình đã chế tạo.” Tưới xong ẩm bằng 1.

Nước đã đun: tại bếp đất, 1 than và 1 nước suối hoặc nước nguồn hoặc nước mưa, 20 giây, ra 1. Uống nước thô tại bờ được +25 nước cho người, trừ 2 máu và độc 30 giây. Nước thô không tưới được luống.

Đề xuất nông dân tưới bằng nước đã đun trong kho lương, mỗi lần 1, đưa ẩm ô đó về 1. Hết nước đã đun thì họ lấy nước suối từ giếng, và chỉ tưới được nếu làng có bếp đang có than để đun hộ một mẻ trước khi ra đồng. Không đun kịp thì ô đó chịu luật dừng ở mục 4.

## 6. Bón

Dùng phân ủ khi đứng trên ô đã có cây chưa chín. Trừ 1 phân. Độ lớn cộng 0,15, không vượt 1. Ẩm lên ít nhất 0,4. Cây đã chín thì bảo thu trước. Ô trống thì “Đứng cạnh ô đã trồng cây để bón phân.”

Phân làm tại bể ngâm: 3 sợi, 1 nấm sống, 2 vỏ khô, 45 giây, ra 3 phân. Bể ngoài trời lấy được 20 phần nước khi cách bờ tối đa 4–5 bước, hoặc khi mưa.

Đề xuất: nông dân bón một lần khi ô giao đang ở độ lớn từ 0,4 đến 0,7 và kho còn phân. Mỗi ô một lần mỗi vòng đời. Người chơi bón tay vẫn dùng đúng luật trên.

## 7. Thu

Ô chín, người chơi bấm luống. Độ lớn và hạt trên ô về trống. Số lần thu tăng 1. Đồ rơi trên luống, nhặt bằng R. Ngủ không tự thu. Quên thu thì cây đứng ở độ lớn 1, không hỏng, đang có.

Sản lượng mỗi lần, đang có, ngẫu nhiên trong khoảng:

| Cây | Chính | Hạt trả |
| --- | --- | --- |
| Cỏ sợi | 4–7 sợi | 2–3 hạt cỏ |
| Bạc hà | 3–6 lá | 2–3 hạt |
| Lanh | 3–5 thân | 2–3 hạt |
| Lúa mì | 3–5 bó | 2–3 hạt |
| Bông | 3–5 bông | 2–3 hạt |
| Quả mọng | 4–7 quả | 2–3 hạt |
| Hoa Lam Tinh | 2–3 hoa | không trả hạt trong bảng rơi |
| Táo | 4–8 quả | 2–3 hạt |

Hoa không trả hạt. Muốn trồng lại phải có hoa hoặc hạt từ nguồn khác. Đề xuất ghi rõ trên sổ ô: “Hoa không tự ra hạt.”

Đề xuất ô giao: nông dân thu khi độ lớn bằng 1, đồ vào kho lương, hạt vào đúng kho lương, rồi gieo lại cùng loài nếu kho còn hạt. Hoa không gieo lại. Táo sau khi thu vẫn replant nếu còn hạt, vì 48 giờ là dài, dân chỉ replant táo khi người chơi đã ghim “trồng lại cây ăn quả”.

Ô nhà vẫn rơi xuống đất. Dân không nhặt ô nhà.

## 8. Chuỗi sau thu

| Đầu vào | Trạm | Giây | Ra | Việc của dân |
| --- | --- | --- | --- | --- |
| 2 gỗ | Bàn | 8 | 2 ván | Thợ, nếu được ghim hoặc kho cần ván |
| 3 sợi | Bàn | 6 | 1 dây | Thợ |
| 2 bó lúa | Cối nghiền hoặc cối xay | 12 | 2 bột | Cối xay làng, tối đa 3 mẻ một ngày |
| 2 bột, 1 nước đã đun | Bếp đất | 18 | 1 bánh mì rừng | Người chơi, hoặc thợ nếu ghim bánh |
| 3 nấm sống | Giàn phơi | 30 | 2 nấm khô | Thợ nếu ghim |
| 1 phân trên ô đang lớn | Tại ô | ngay | +15% lớn | Nông dân một lần mỗi vòng |

Bánh, nấm khô, quả, táo, nấm sống, nấm chín đều là 1 suất ăn của làng. Mỗi ngày làng cần làm tròn số dân chia 2 suất.

## 9. Việc của nông dân trong một buổi

Đề xuất, chạy lúc 08:00, rồi lặp mỗi giờ game đến 17:00. Một người một hành động mỗi giờ.

1. Nếu kho lương thiếu suất của ngày, và có ô chín, thu ô chín gần kho nhất.
2. Nếu có ô giao ẩm dưới 0,5 và kho còn nước đã đun, tưới ô khô nhất.
3. Nếu có ô độ lớn 0,4 đến 0,7 chưa bón và kho còn phân, bón ô đó.
4. Nếu có ô trống đã giao và kho còn hạt của loài người chơi ghim cho vùng, gieo ô đó.
5. Nếu không còn việc trên ô, đứng tại kho.

Một nông dân một ngày, nếu có 8 ô quả và đủ nước, thu được số ô chín trong tầm 9 giờ làm. Quả chín sau 12 giờ, nên một vòng quả cho sản một lần mỗi ngày. Lúa 8,4 giờ có thể cho hơn một vòng nếu tưới và bón. Cỏ 3,6 giờ có thể cho hai vòng trong buổi nếu có người thu.

Sản lượng nộp đang có của nghề nông, khi chưa gắn ô, là 4 quả và 2 nấm mỗi ngày. Đề xuất bỏ khoản nộp ảo này khi người đó đã có ít nhất 4 ô giao. Chưa có 4 ô thì họ vẫn nộp 4 quả và 2 nấm, để làng mới không đói trong ngày đầu.

## 10. Dựng, đang có

Bấm món trong túi hoặc sổ, hiện bóng, bấm đất. Trừ đủ giá ngay, công trình hiện đủ hình ngay. Trong nhà thì đặt nội thất. Ngoài nhà thì thêm vào danh sách công trình, hoặc tạo nhà.

Thứ tự build:

1. Đang trong ký ức: không xây.
2. Ngoài nhà mà trong 3 bước có luống: “Ô đất đã có luống.”
3. Chết: hồi sinh trước.
4. Nhà mà lãnh địa đã 120 căn: dừng.
5. Chương chưa cho công thức, hoặc chưa có bản vẽ. Chòi cần bản vẽ chòi. Rào và cột đèn cần bản vẽ. Lò rèn cần bản vẽ lò.
6. Món đã thu vào túi thì đặt lại bằng món đó, không trả giá lần hai. Món chế tại trạm thì phải đứng gần đúng trạm, trừ bàn, lửa, lò, giường, rương.
7. Thiếu nguyên liệu: báo tên công trình.
8. canBuild thất bại: “Chọn đất bằng, trống, cách bạn 3–9 bước và cách đèn hiệu ít nhất 5 bước.”

canBuild ngoài nhà đang loại các trường hợp: trong nhà người khác, giường và rương đặt ngoài, đã 256 công trình, xa hơn 9 bước, gần gốc tọa độ dưới 5, nền ngập, bị chắn, quá gần công trình khác 3 bước hoặc 1,8 nếu là rào và đường, quá gần người chơi dưới 2,8, đè tài nguyên, đè slime còn sống, nền lệch quá 0,25. Rào và đường được kéo một vạch, đặt đến khi ô bị chặn thì dừng.

Trong nhà: cách người chơi từ 2 đến 9, trong sàn, cách tường 1,5, không lấp cửa, cách đồ khác 2,8, tối đa 100 món. Cửa chòi là |x| dưới 2 và z lớn hơn 3. Nhà gỗ z lớn hơn 6. Nhà đá z lớn hơn 9.

Thu dọn trả món vào túi nếu rương trống, trạm không còn đơn, không còn than, không còn nước. Di chuyển giữ đồ trong rương và giữ tiến độ trạm.

Nhà trừ đúng giá cấp 1 lúc dựng chòi. Nâng cấp trừ giá cấp mới, đổi hình, nới sàn, giữ đồ. Hết cấp 3 thì “Nhà đã ở cấp cao nhất của bản này.”

## 11. Dựng theo nhịp, đề xuất

Bóng chưa trừ kho. Bóng nhớ: loài, hướng cửa, nhịp hiện tại, số vật đã nhận từng loại.

Tổng đơn vị từ 10 trở lên thì ba nhịp. Dưới 10 thì một nhịp. Đủ vật của nhịp thì hình đổi. Người chơi đứng tại bóng, giữ 3 giây, hoàn nhịp nếu đã đủ vật. Dân chỉ khuân. Một chuyến 4 đơn vị, một loại. Buổi 06:00–08:00 khuân món đang ghim trước.

Chòi lá, giá đang có 12 gỗ, 6 đá, 8 sợi, 2 dây.

| Nhịp | Cần thêm | Hình | Dùng được |
| --- | --- | --- | --- |
| Nền | 4 gỗ, 6 đá, 2 sợi | Vòng đá, cọc | Chưa |
| Khung | 6 gỗ, 6 sợi | Cột, phên | Chưa |
| Mái | 2 gỗ, 2 dây | Mái lá | Ngủ, đặt đồ, tính 1 giường |

Nhà gỗ 24 gỗ, 16 đá, 12 ván, 6 dây. Nền 8 gỗ và 16 đá. Khung 10 gỗ, 6 ván, 3 dây. Mái 6 gỗ, 6 ván, 3 dây. Xong thì sàn 26×20 và sân 16 luống.

Nhà đá 20 gỗ, 60 đá, 20 ván, 8 thỏi, 12 sét. Nền 20 gỗ, 24 đá, 6 sét. Khung 24 đá, 10 ván, 4 thỏi, 6 sét. Mái 12 đá, 10 ván, 4 thỏi. Xong thì sàn 34×26, sân 32 luống, mở giếng hộ, chuồng lợn, lò trên sân.

Nhà dân cùng ba nhịp với chòi. Mái xong tự đặt một giường nếu kho còn 4 gỗ, 6 sợi, 1 dây. Hai dân. Người chơi không vào.

Phá trả 50% số đã khuân, làm tròn xuống, vào kho vật liệu. Không phá luống bằng lệnh này.

Xây đè luống vẫn bị từ chối như đang có. Xới đè công trình trong 3 bước vẫn bị từ chối.

## 12. Sổ người chơi thấy khi làm

Cạnh luống: tên, độ lớn, độ ẩm, thuộc nhà hay thuộc làng, đã bón chưa, chữ “héo” nếu đề xuất héo đã chạy.

Cạnh bóng: tên nhịp, từng món đã có trên số cần, nút ghim.

Sổ làng: suất ăn còn, nước đã đun còn, số ô giao, số ô chín, số ô đang dừng vì khô.

Một dòng nhật ký cho mỗi sự cố trong ngày: héo, kho đầy, hết hạt hoa, vùng chặt trống, thiếu nước. Tối đa tám dòng, đúng trần đang có.
