"""Authored wildlife design, loaded by build-forest-catalog.py. No runtime spawn yet."""
animals = [
('deer','Hươu rừng','Rừng thưa, đồng cỏ ven rừng','Ngày','Bầy 2–4; bỏ chạy khi nghe bước chân',60,0,8,'Thịt hươu','Nấu ăn','Da hươu thô','Thuộc da, áo, túi','a gentle chestnut deer with small branched antlers'),
('boar','Lợn rừng','Bụi rậm, rừng sồi','Sáng sớm, chiều','Đơn lẻ hoặc bầy 2–3; húc khi bị áp sát',90,14,6,'Thịt lợn rừng','Nấu chín, hun khói','Lông cứng lợn rừng','Chổi, bàn chải','a stocky brown wild boar with short ivory tusks'),
('rabbit','Thỏ rừng','Đồng cỏ, bìa rừng','Sáng sớm, chiều','Bầy 1–3; chạy về hang, không tấn công',20,0,9,'Thịt thỏ','Nấu ăn','Da thỏ thô','Thuộc da, lót áo','a sandy brown forest rabbit with long upright ears'),
('squirrel','Sóc đỏ','Tán cây, rừng thông','Ngày','Leo cây, nhặt hạt; tránh người chơi',18,0,8,'Thịt sóc','Nấu chín','Lông đuôi sóc','Chổi nhỏ, đồ trang trí','a red squirrel with a large curled russet tail'),
('fox','Cáo đỏ','Bìa rừng, đồi thấp','Chiều, đêm','Rình con nhỏ; rút lui khi bị thương',45,8,8,'Da cáo thô','Thuộc da, đồ giữ ấm','Nanh cáo','Mặt dây, mũi dụng cụ','a slender orange red fox with black feet and white tail tip'),
('wolf','Sói xám','Rừng sâu, sườn núi','Đêm','Bầy 2–4; cảnh báo bằng tiếng hú, truy đuổi có giới hạn',85,16,8,'Da sói thô','Thuộc da, áo choàng','Nanh sói','Trang trí, linh kiện','a gray forest wolf with pale muzzle and alert ears'),
('bear','Gấu nâu','Chân núi, rừng sâu gần sông','Ngày','Đơn lẻ; bảo vệ lãnh địa, có thời gian báo đòn',220,28,5,'Da gấu thô','Thuộc da dày, áo mùa lạnh','Mỡ gấu','Nấu lấy dầu, xà phòng','a large rounded brown bear with dark paws'),
('badger','Lửng rừng','Đồi đất mềm, gốc cây','Đêm','Đào hang; phòng vệ gần tổ, truy đuổi ngắn',55,10,4,'Da lửng thô','Thuộc da, bọc dụng cụ','Móng lửng','Móc nhỏ, đồ trang trí','a low gray badger with black and white striped face'),
('hedgehog','Nhím gai nhỏ','Thảm lá, bụi thấp','Đêm','Cuộn mình khi nguy hiểm; gai phản đòn tay không',25,3,2,'Gai nhím','Kim, đồ trang trí','Mỡ nhím','Nấu lấy dầu','a small hedgehog with cream face and brown spines'),
('pheasant','Gà lôi','Bìa rừng, cỏ cao','Ngày','Bầy 2–4; chạy rồi bay ngắn khi bị đuổi',24,0,7,'Thịt gà lôi','Nấu ăn','Lông gà lôi','Đuôi tên, đồ trang trí','a bright pheasant with bronze body green neck and long tail'),
('quail','Chim cút','Đồng cỏ dày, bụi thấp','Ngày','Bầy 3–5; tổ ẩn trong cỏ, lấy trứng để lại một phần',16,0,6,'Trứng cút rừng','Lấy từ tổ, nấu chín','Lông cút','Đuôi tên nhẹ','a small mottled brown quail with short round body'),
('owl','Cú rừng','Cây già, hốc cây','Đêm','Đậu quan sát; tìm lông rụng và viên nhả dưới cây, không cần săn',35,0,7,'Lông cú rụng','Nhặt dưới cây ngủ, trang trí','Viên nhả cú','Tách xương vụn, nghiên cứu','a tawny owl with broad facial disk and warm amber eyes'),
('duck','Vịt trời','Bờ sông, đầm cạn','Ngày','Bầy 2–5; bơi và bay tránh người, tổ trên bờ',30,0,5,'Thịt vịt trời','Nấu ăn','Lông vịt chống nước','Lót áo, đồ câu','a mallard duck with green head brown chest and gray wings'),
('beaver','Hải ly','Bờ sông nhiều liễu','Chiều, đêm','Bơi, kiếm cành; hoạt động quanh ổ cố định',65,8,4,'Da hải ly thô','Thuộc da, đồ chống ẩm','Răng cửa hải ly','Dụng cụ cạo thô','a brown beaver with flat broad paddle tail and orange incisors'),
('otter','Rái cá','Suối sạch, ghềnh thấp','Sáng sớm, chiều','Bơi theo cặp; lặn tránh người, lên bờ nghỉ',50,6,7,'Da rái cá thô','Thuộc da, lớp chống ẩm','Mỡ rái cá','Nấu lấy dầu','a sleek brown river otter with cream throat and long tail'),
('carp','Cá chép suối','Sông chậm, vực nước sâu','Ngày','Đàn 3–6; sống dưới nước, dùng cần câu hoặc lưới',16,0,3,'Thịt cá chép','Nấu, phơi khô','Vảy cá chép','Keo cá, trang trí','a golden brown freshwater carp with large scales'),
('catfish','Cá trê rừng','Đáy sông bùn, hố nước sâu','Đêm','Bơi sát đáy; câu mồi hoặc bẫy cá',24,0,3,'Thịt cá trê','Nấu, hun khói','Dịch nhớt cá trê','Chất kết dính sau xử lý','a dark olive catfish with broad head and long whiskers'),
('trout','Cá hồi suối','Suối lạnh, nước chảy','Sáng sớm','Đàn 2–4; chỉ sinh ở ô nước đủ sâu, câu mồi',18,0,5,'Phi lê cá suối','Nấu, hun khói','Trứng cá suối','Nguyên liệu nấu, chỉ một số cá trưởng thành','a silver stream trout with pink lateral stripe and dark speckles'),
('crab','Cua suối','Đá ven suối, nước nông','Chiều, đêm','Ẩn dưới đá; bắt bằng giỏ, có thể kẹp nhẹ',12,2,2,'Thịt cua suối','Nấu chín, món hầm','Vỏ cua suối','Nung bột khoáng, đồ ghép','a small freshwater crab with reddish brown shell and broad claws'),
('shrimp','Tôm suối','Suối cạn có cỏ nước','Chiều, đêm','Đàn 4–8; giỏ hoặc vợt mắt nhỏ',6,0,2,'Thịt tôm suối','Nấu chín, mồi câu','Vỏ tôm suối','Bột khoáng sau xử lý','a translucent amber freshwater shrimp with long antennae'),
]
for sid,name,habitat,activity,behavior,hp,attack,speed,m1,u1,m2,u2,art in animals:
    aid='animal_'+sid
    material_ids=[sid+'_material_1',sid+'_material_2']
    passive=sid in ['quail','owl']
    aquatic=sid in ['carp','catfish','trout','crab','shrimp']
    method=('Quan sát và nhặt dưới cây' if sid=='owl' else 'Kiểm tra tổ; chỉ lấy trứng, không phá tổ' if sid=='quail' else 'Cần câu / lưới / giỏ đúng loại; làm sạch tại bàn sơ chế' if aquatic else 'Săn; dùng dao ở xác để lấy nguyên liệu, mang về bàn sơ chế')
    drops=[dict(id=material_ids[0],min=1,max=2),dict(id=material_ids[1],min=1,max=2)]
    add(aid,name,'animal','Dưới nước' if aquatic else 'Bán thủy sinh' if sid in ['duck','beaver','otter'] else 'Động vật trên cạn',name+' sống tại '+habitat.lower()+'. '+behavior+'. Đây là thiết kế, chưa có AI hay sprite trong bản chơi.',art,habitat=habitat,activity=activity,behavior=behavior,hp=hp,attack=attack,speed=speed,method=method,drops=drops,respawn='2–5 ngày; giới hạn theo ô sinh thái, không hồi trước mắt người chơi')
    for mid,mname,use in zip(material_ids,[m1,m2],[u1,u2]):
        add(mid,mname,'animal_material','Thực phẩm cần chế biến' if any(k in mname.lower() for k in ['thịt','trứng','phi lê']) else 'Nguyên liệu động vật',mname+': '+use+'. '+method+'.', 'an isolated bundle of '+mname,uses=use,sources=[aid],finding=name+' · '+habitat+'. '+method,stack=50)
