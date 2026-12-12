# Vật phẩm rơi và nhặt nguyên liệu native

Nguồn: ground-items.ts, ground-item-view.ts, adventure-session.ts pickup/autoPickup. Runtime không chạy JavaScript.

- GroundLoot giữ ID loot-N, thứ tự spawn, offset góc/radius, merge cùng resource/space trong 1.8 và chênh cao < .8; quest duy nhất toàn danh sách, gear copy UID/durability, nearest reach 2.8 (tie chọn phần tử sau), timers và snapshot/restore.
- Restore kiểm tra resource/quest/gear theo catalog gốc, space, amount/position, ID trùng, gear trùng với owned và counter. Quy tắc này được kiểm tra ở DTO; chưa nghiệm thu parser của mọi JSON lỗi/malicious hoặc số ID vượt long C#. Gear rỗng do JsonUtility biểu diễn null được chuẩn hóa trước xử lý.
- WorldSave thêm groundItems, load trước dựng view, save cùng thế giới. Tạo mới có model mới, test mode vẫn qua guard không ghi save hiện hữu.
- NativeGroundLoot nối nguyên liệu vào túi theo số chỗ thực sự nhận được; phần dư còn trên đất. R dùng reach/height, tự nhặt radius 2.2 sau delay .35, giữ quy tắc playerDropped cho tới khi rời 3.5. Auto pickup bị tắt khi HP <= 0.
- Harvest hiện tại đã đổi đích từ cộng túi trực tiếp sang spawn xuống đất. Các luật harvest còn cũ (tier, hit, RNG/yield/skills/cooldown) CHƯA được nghiệm thu 1:1 chỉ vì luồng loot được chuyển.
- View icon .95, ring .27–.32/20 đoạn tại y+.04, bob/arc khi vừa xuất hiện, floatRemaining và hiệu ứng nhặt .24 giây theo source. Texture/material/mesh dùng chung; rings gộp mesh. Hai SVG icon được rasterize từ tài nguyên gốc, không vẽ lại.

Bằng chứng: ground-loot-parity-result.json so 12 thao tác/46 trạng thái item trực tiếp với GroundItems web (spawn/merge/height/quest unique/gear/timer/nearest/remove/restore). Sai số đo được 0. unity-ground-loot-final.log kết thúc exit 0: transfer checks túi đầy, partial pickup giữ dư, delay và playerDropped; WorldSave JSON roundtrip và shader render đạt. Pickup fly được kiểm tra còn ở .12 giây và kết thúc sau .24 giây. Đã xem Docs/Previews/unity-ground-loot.png.

Catalog: 399 mapping icon từ itemIcon gốc. Source hiện thiếu file cho furn_wood_bridge và furn_stone_bridge; ghi missingIcons trong ground-loot.json, không thay bằng mặt phẳng trắng. Các icon còn lại dùng file PNG gốc hoặc rasterize SVG gốc.

Giới hạn: gameplay nhặt gear/quest, điều kiện rune/chapter pouch, mask model riêng và chuyển space nhà/hang còn chờ hệ tương ứng; controller hiện chỉ chuyển resource vào túi. Drop gear/quest trong model được giữ để tích hợp, không tự trao quest reward vượt điều kiện. Combat/loot từ nai backend chưa nối click/projection. Stack/capacity kế thừa PixelInventory hiện hành (các luật túi đầy đủ còn trong kế hoạch chuyển đổi). Lighting/ACES của icon cũng chưa chứng minh từng pixel giống renderer web.
