# Luật nội thất native C#

SourceInterior.cs chuyển nguyên luật hiện hành từ interior-grid.ts, HomesteadState và InteriorWorld.sync của bản web. Runtime không chạy JavaScript. interior-definition.json giữ kích thước 53 loại nội thất và bốn cấp nhà; hệ ô nội thất có kích thước một đơn vị, độc lập với ô địa hình ngoài trời.

Đã có: đổi chiều footprint khi xoay, snap tâm ô chẵn/lẻ và làm tròn theo JavaScript, liệt kê các ô chiếm chỗ, chống chồng đồ, giữ vùng cửa thoáng, giới hạn 100 vật dụng, giới hạn giường theo loại phòng, vách ngăn nhà cấp bốn và khoảng trống lối xuống hầm. Nhà dân 20×16, hầm 16×12; bốn nhà dùng đúng kích thước nguồn 18×14, 26×20, 34×26, 40×30. Luật tạo ID đồ, trạng thái vào/ra và điểm xuất hiện tại cửa đã được chuyển. Vật cản phòng được tạo theo đúng thứ tự nguồn, gồm tường và từng ô nội thất.

## Bằng chứng

Tools/export-interior-reference.mjs chạy trực tiếp các hàm gốc để xuất fixture; không tính kết quả mong đợi bằng bản C#. InteriorRulesCheck.Run đối chiếu 3.180 trường hợp ô, 1.056 thao tác đặt đồ tuần tự, 360 truy vấn bỏ qua vật đang chọn và 1.992 vật cản qua sáu profile. Tổng 52.218 so sánh, sai số 1e-9. unity-interior-rules.log kết thúc exit 0; kết quả ở Docs/interior-rules-result.json.

Unity JsonUtility tạo object mặc định cho một số trường JSON null; bộ đọc fixture dùng ID nguồn để phân biệt lượt đặt bị từ chối, thay vì coi object mặc định đó là một vật được đặt thành công.

## Phần còn phải nối

Chưa có chuyển cửa từ cảnh ngoài vào phòng trong PixelGame, chưa dựng lại toàn bộ shell/ánh sáng/nội thất, chưa có lưu quyền sở hữu/đồ trong rương hay xác thực snapshot homestead, chưa có hang theo seed. Không tính dữ liệu hoặc bộ luật này là đã chơi được trong nhà. Phần mở rộng xây dựng/chăn nuôi mới vẫn được tạm gác theo yêu cầu người dùng.

## Renderer phòng — cập nhật 2026-12-08

NativeInteriorView dựng được sáu mẫu phòng bằng C#, qua ExactScene.LoadFile; Tools/export-interior-rooms.mjs chỉ dùng khi xuất tài nguyên. Bộ xuất nạp đầy đủ sprite gốc trước khi dựng InteriorWorld, giữ hình học/UV/màu/normal map và vị trí ban đầu. Không sử dụng khối dự phòng thay sprite giường/rương. Các mẫu giữ nguyên cách bố trí ban đầu từ HomesteadState; đây chưa phải snapshot động của từng căn nhà.

Đèn điểm nội thất có kênh riêng tối đa tám đèn, không dùng lại ba đèn đường ngoài trời. Mỗi mẫu hiện có năm đèn nguồn. NativeInteriorView.Dispose giải phóng mesh/material/texture và tắt kênh đèn, có kiểm tra khi mở/đóng liên tiếp. ExactScene.ReleaseResources là idempotent và được gọi cả khi huỷ scene.

unity-interior-render.log kết thúc exit 0: sáu phòng, 7.668 mesh instance nguồn, 1.134 collider, 30 đèn; sai số bounds lớn nhất 1.192093e-7. Bộ luật 52.218 so sánh vẫn đạt. Mỗi phòng phải có sprite nội thất được nạp; shader đang dùng không có lỗi compile. Đã xem tier1, tier2, tier3, tier4, residents, cellar và tier2-night trong Docs/Previews/Interiors/. Báo cáo: Docs/interior-render-result.json.

Kiểm tra này chứng minh renderer mẫu phòng và kích thước/collider, chưa chứng minh ánh sáng cuối cùng khớp từng pixel với web, chưa có thao tác qua cửa trong PixelGame, furniture động, quyền sở hữu hoặc lưu/tải nội thất. Các nội dung đó vẫn cần chuyển; G06 chưa hoàn thành.

## Đã nối cửa vào màn chơi — 2026-12-08

PixelGameInteriors.cs đã nối E/G vào 14 cửa nhà hiện hành tại Bến Lau. Vị trí/hướng/cao độ và loại phòng được xuất trực tiếp từ RealmWorld cho ba seed đang hỗ trợ. Điều kiện cửa giữ khoảng cách dưới 4 và lệch cao dưới 1; phép trừ tâm nhà rồi offset giữ nguyên thứ tự nguồn để khớp cả trường hợp sát biên.

Khi ở trong nhà, nhân vật dùng mặt phẳng và collider phòng, không dùng địa hình hoặc nước ngoài trời. Cảnh ngoài cùng nhãn NPC/lưới địa hình được ẩn; khi ra cửa, trạng thái hiển thị được khôi phục. Phải đến vùng vạch cửa mới ra được. Save giữ tọa độ trong phòng riêng với vị trí trở về bên ngoài; tiếp tục bản lưu mở lại đúng căn nhà. Dữ liệu mới mặc định ngoài trời; test 999 vẫn không ghi slot. Các căn hiện dùng mẫu đồ ban đầu, chưa chỉnh/di chuyển đồ hoặc rương.

unity-house-entry.log exit 0: 672 truy vấn cửa so với source trên ba seed; 240 bước di chuyển trong phòng; thực sự vào/ra cả 14 cửa trong runtime; serialize/restore vị trí trong nhà và trả về ngoài trời đạt. Bài kiểm tra dùng slot -1 nên không sửa ba bản lưu người chơi. Báo cáo ở Docs/house-entry-result.json; ảnh Unity đã xem: game-house-entry.png và game-house-return.png trong Docs/Previews/Interiors/.

Các báo cáo kernel/render trước đó có trường entryConnected/runtimeEntryConnected=false chỉ phản ánh phạm vi của bài kiểm tra tại thời điểm đó. Bằng chứng nối cửa hiện hành là house-entry-result.json. Còn phải chuyển furniture động, quyền sở hữu, rương, nhà công cộng và hang; G06 cùng toàn game vẫn chưa hoàn tất.

## Trạng thái riêng từng nhà và đồ động — 2026-12-08

WorldSave.interiors giữ snapshot theo ID căn nhà; bản lưu cũ không có trường này vẫn dùng bố trí mặc định. SourceInteriorState sao chép sâu đồ và nguyên liệu trong rương, giữ bộ đếm ID, kiểm tra phiên bản/nhà/profile, giới hạn số đồ, loại đồ và dữ liệu hữu hạn. Đây là envelope native; chưa phải bộ nhập toàn bộ HomesteadSnapshot/RealmSnapshot của web. Các vị trí cũ hợp lệ theo tâm phòng được giữ, không tự snap lại khi đọc.

Bộ xuất tách đồ khỏi sàn/tường bằng furnitureId và tạo 212 prefab hình học gốc (53 loại × bốn hướng). NativeInteriorGeometry dùng các prefab này để dựng lại vị trí/rotation/normal/UV; collider được làm mới cùng model. Các mẫu phòng ban đầu vẫn qua kiểm tra độc lập với dữ liệu nguồn: sáu phòng, 7.668 mesh và 1.134 collider. Mẫu nhà cấp bốn chưa cho đổi vị trí đồ vì shell có vách phụ thuộc bố trí lúc dựng; các cửa nhà hiện hành chỉ dùng cấp 1–3.

MoveInteriorFurnitureForReview chỉ là API xem thử khi TestMode và đang trong nhà; chưa có giao diện người chơi để sắp đồ. Chế độ thường không được sửa nhà chưa sở hữu. Không thêm tính năng xây dựng/chăn nuôi mới. Snapshot nguyên liệu trong rương đã được giữ nhưng tương tác gửi/rút rương vẫn chưa chuyển.

unity-interior-state.log exit 0: kiểm tra lại kernel, sáu phòng và cả 14 cửa; kiểm tra hai nhà độc lập, chuyển/xoay đồ và cập nhật renderer, chặn vị trí chiếm cửa, serialize/restore, snapshot rương không tham chiếu dữ liệu sống, và chặn sửa đồ trong mode thường. Bằng chứng ở Docs/interior-state-result.json; ảnh Unity đã xem: Docs/Previews/Interiors/game-furniture-moved.png. Các bài chạy slot -1 không ghi bản lưu người chơi.

Còn giao diện sắp đồ, quyền sở hữu/mua nhà, thao tác rương, state variants shell cấp bốn, giới hạn đèn nội thất dày đặc, nhà công cộng và hang. G06 chưa hoàn tất.

## Giao diện sắp đồ trong mode test — 2026-12-08

PixelInteriorHud.cs đã nối tab Sắp đồ trong bảng I khi đang ở trong nhà và TestMode. Chọn một món rồi dùng các nút Ô X−/X+/Z−/Z+ hoặc Xoay 90°. Mỗi lệnh đi qua controller được kiểm tra quyền test, selection đúng căn nhà và luật footprint/cửa/vật cản. UI báo lý do khi vị trí bị từ chối. Không thêm/đặt công trình mới và không ghi thế giới test vào ba slot.

unity-interior-review.log exit 0. InteriorStateCheck thực thi đúng command path dùng bởi các nút: chọn, dịch, xoay, chặn ngoài phòng và chặn mode thường; renderer/state cùng các kiểm tra sáu phòng/14 cửa trước đó vẫn đạt. Docs/interior-state-result.json có reviewControlCommands=true. Đây là kiểm tra command/controller và compile, chưa có thao tác click trực tiếp để nghiệm thu bố cục GUI trên mọi cỡ màn hình.

Giao diện hiện phục vụ xem thử; chưa nối quyền sở hữu/mua nhà và sắp đồ cho chủ nhà trong chế độ thường. Các luật session của web còn gồm tầm với, không đặt đồ lên người và khả năng xoay riêng theo loại; không lấy công cụ review làm bằng chứng các luật gameplay này đã được chuyển. Rương và các phần còn lại của G06 vẫn chưa hoàn tất.

## Mua nhà, quyền sở hữu và sắp đồ thường — 2026-12-08

SourceHouseOwnership chuyển RealmState.buyHouse: uy tín từ 10, giá cấp ×180, không bán nhà dân/hầm và không thu tiền lần hai. Wallet/uy tín/quyền nhà hiện lưu trong envelope native HouseOwnershipState; không tự cấp tiền hoặc uy tín cho người chơi. PixelGame có tab Nhà khi đang ở trong nhà để xem giá và mua. Mua giữ bố trí/rương hiện hành.

Sắp đồ trong mode thường chỉ mở khi còn sống và sở hữu căn nhà. SourceInteriorAccess giữ tầm tới đồ <=8, điểm mới cách người >=1.8 và <=9, cùng các điều kiện ô/vật cản/cửa. Việc xoay thường kiểm tra bộ bốn hướng thật qua architectureFor/PUBLIC_BUILDING_ART: 26 loại hỗ trợ; giường không được cấp quyền xoay chỉ vì preview có thể thay rotation. Test 999 tiếp tục có công cụ review riêng và không ghi slot.

unity-house-ownership.log exit 0: 384 trường hợp mua/trạng thái lặp và 120 preview di chuyển được so trực tiếp với source. Runtime kiểm tra mua thất bại khi thiếu uy tín, mua đủ điều kiện, giữ đồ, không trừ tiền lặp, sắp đồ thường sau mua, chặn ngoài tầm, chặn xoay khi thiếu bộ hình và serialize quyền/tiền/uy tín. Các kiểm tra nội thất và 14 cửa trước đó vẫn đạt. Docs/house-ownership-result.json là bằng chứng; không ghi bản lưu người chơi trong bài kiểm tra.

Việc nhận tiền/uy tín từ nhiệm vụ, thương mại và lịch NPC vẫn chưa nối, nên thế giới mới chưa có đủ vòng kinh tế để tự kiếm tiền mua nhà. Chưa có gửi/rút rương, shell động cấp bốn, nhà công cộng/hang hoặc nhập RealmSnapshot web đầy đủ. GUI được compile/kiểm tra controller; chưa nghiệm thu click và bố cục mọi độ phân giải. G05/G06/G11 và toàn goal vẫn chưa hoàn tất.

## Gửi/rút rương — 2026-12-08

Trong nhà → I → Rương. Controller yêu cầu sở hữu căn nhà và đứng cách rương/thùng dưới 4 đơn vị. Gửi chuyển toàn bộ stock RESOURCES, giữ lại trang bị có UID/độ bền. Rút đi theo đúng thứ tự tài nguyên nguồn và sức chứa túi; số không nhận được vẫn giữ trong rương. Snapshot của từng nhà giữ nội dung khi ra/vào lại.

SourceChestTransfers dùng nguồn AdventureSession.transferChest, không dùng hàm HomesteadState.transferChest cũ vốn không kiểm tra sức chứa. Tools/export-chest-transfers.mjs khởi tạo stock qua game.activeHomestead để giữ quan hệ chia sẻ extra với homestead chính; gán trực tiếp home.extra trước khi getter chạy tạo fixture sai và đã được sửa.

Catalog native bổ sung Lõi slime (gel) từ RESOURCES. Stone_arrow có định nghĩa ở cả gear và material của source, nhưng sản phẩm chế tạo thực tế đi qua nhánh đạn xếp chồng. InventorySlot có cờ resource để đạn không bị coi là trang bị duy nhất, không bị rút chỉ một chiếc hoặc cắt mất số lượng khi tải. UID gear cũ vẫn phân biệt được. Các đường cộng/gộp/lưu/tải/trang bị/vứt đồ đã dùng vai trò này; chế tạo mũi tên không bị chặn bởi quy tắc chỉ có một món gear.

unity-chest-transfers.log exit 0: 480 trường hợp nguồn, 262.400 đối chiếu stock; túi trống/đầy/gần đầy, rút một phần, chest/barrel, thiếu rương, không sở hữu, có gear và đạn. Runtime gửi/rút, bảo toàn tổng lượng, vào lại nhà, quyền/tầm với đạt. Stack 111 mũi tên lưu/tải không bị mất; các kiểm tra mua nhà, sắp đồ và 14 cửa vẫn đạt. Báo cáo: Docs/chest-transfer-result.json. Không ghi slot người chơi.

Kiểm tra nguồn hiện ở chế độ sức chứa thường; kho debug vô hạn của web chưa chuyển đầy đủ. Giao diện được compile và command/controller đã kiểm tra, chưa nghiệm thu click trên mọi độ phân giải. Tiền/uy tín từ nhiệm vụ/thương mại, trạm chế tạo trong phòng, shell động cấp bốn, nhà công cộng và hang vẫn còn; không đánh dấu G06/G07 hoặc toàn goal hoàn tất.


## Village rewards and shops — 2026-12-08

Connected original village-commerce daily bounties (5) and non-livestock purchase offers (31), nearest source NPC/opening-hours interaction, daily claims/limits and housing wallet/reputation serialization. Fixed empty service export: RealmWorld.addNpc requires sprite assets to be loaded; exporter now awaits loadSpriteAssets(true) and rejects missing bounty/materials NPCs. Re-exported seeds20261125,42,701.

Unity VillageCommerceCheck passed 60 source bounty cases and248 source purchase cases; runtime earned215 coins/11 reputation through three bounties, bought wood, serialized counters and bought a tier1 house, with repeated claims blocked. Test supplies were injected: this does not certify the gather/craft loop. No user slot written. Log unity-village-commerce.log exited0. Full main story rewards, selling, repair, livestock and dynamic visiting merchants remain outside this completed module.


## Merchant material buying/selling — 2026-12-08

Exported townOffers from original TypeScript for every merchant endpoint, preserving position-dependent stock, specials and prices. Added native C# buy/sell interaction and UI, batches of5, separate per-town/day/item/direction caps50 using original trade keys. Snapshot uses existing housing trade serialization. Unity TownTradeCheck exercised a reachable source merchant: ten sales, stock/coin conservation, eleventh sale denial, save/restore and next-day/direction independence, then a purchase after capped sales; passed, exit0 (unity-town-trade.log). This is runtime/invariant evidence, not exhaustive source-branch parity or manual UI acceptance. Dynamic visiting merchants, treasury surplus market, smith orders and repairs remain open.


## Daily smith order — 2026-12-08

Ported realm-panel.ts smith order: source NPC id/day claim key, atomic cost5plank+2cooked_mushroom, reward40wallet+10reputation capped100, exact source result messages. Plain smith NPCs now open commerce UI. Claims use existing saved housing claims. SmithOrderCheck passed runtime reach, insufficient materials without claim, cost/reward, duplicate denial, clamp and JSON restore/day/NPC isolation; unity-smith-order.log exit0. No repair service invented: source SurvivalState repair/repairAtStation remain separate outstanding work.


## Equipment repair at stations — 2026-12-08

Ported active repairAtStation action (not legacy nearHome repair): only damaged equipment matching nearby station is eligible; aggregate ceil(original ingredient * damage ratio *0.35), minimum1 per ingredient/item, atomic payment, repair eligible durability fully. Gear definitions/costs exported from SurvivalState GEAR. UI: I → Chế tạo → Sửa trang bị tại trạm gần đây. Nearby furniture within4 indoors; placed/community structures within5 and height delta<0.65 outdoors; windmill aliases grinding_stone. Dynamic dream/cave gates remain pending those systems.

Unity equipment repair check passed1044 source-generated cases across58 gear definitions, comparing messages, materials and durability; outdoor range/height checked. Runtime entered a house, used its source workbench, repaired a broken axe and serialized/restored its durability without writing user slots. Log unity-equipment-repair.log exited0. This does not certify manual UI layout or every station/location; full crafting queues remain open.


## Interior crafting station bridge — 2026-12-08

Native room furniture now registers stable station records with source object ids and a house-space key. Synchronization follows moved furniture; removed furniture is unavailable for new jobs. Room stations are excluded from outdoor/other-room selection. Nearest eligible station uses source horizontal bounds (indoor<4, outdoor<5 with height delta<0.65), windmill alias and least queued time then stable id. Saved room station records/queued jobs now restore rather than being rejected as packed outdoor items.

Unity InteriorCraftStationCheck entered a source house, queued plank at its workbench, verified source object binding, serialized/restored queue and station, advanced to delivery and verified no outdoor station leak; unity-interior-craft-station.log exit0. Existing generic crafting timing/output/queue implementation is still not a full port of source startCraft/updateCraft: recipe learning gates, furnace fuel laws, station buffs, vats, overflow loot and public station fallback remain open.


## Station fuel loading and consumption — 2026-12-08

Added source-based nearest heat-station fuel loading in the active house/outdoor space: range<5, original health/fuel validation order,1800-second pre-add cap,45/120/180/80 seconds for wood/charcoal/coal/peat, original resource labels/messages. Removed unused uncapped Fuel API. Craft tick now uses the source consumeFuel clamping formula; empty heat stations pause and each station shares its frame budget. UI Chế tạo exposes all four fuel buttons.

StationFuelCheck passed240 cases produced by actual AdventureSession.loadFuel and42 consumeFuel cases, plus empty forge pause, partial-fuel queue budget and queue serialization; unity-station-fuel.log exit0. Loaded fuel remains part of per-station saved state. Cave denial awaits cave system; source public-station fallback, crafting rates/buffs, water vats, overflow delivery and recipe learning remain open.


## Craft completion overflow and room loot — 2026-12-08

Jobs now capture station origin and item space when queued. Completion accepts inventory capacity and drops remaining resources at that origin; gear is generated once with a native persistent uid, equipped if accepted and otherwise spawned as gear loot. Full inventory no longer blocks completion when a loot sink is connected. Room discard/pickup/auto-pickup use room:<house id>, and loot renderers are shown for the active space. Legacy jobs without origin retain a position fallback.

CraftOverflowCheck compares six completions against actual AdventureSession.updateCraft (plank, wood_sword, stone_arrow with empty/full stock), including inventory/gear/drop amounts and room ids; drops restore from JSON. Runtime room pickup rejects outside-space access and accepts the same-room item. unity-craft-overflow.log exit0. Partial stack boundaries, every recipe, manual visuals and all legacy saves are not covered by these six cases. Full startCraft learning/rates/water logic still remains.


## Craft rates and alternative costs — 2026-12-08

Queue tick now follows source craftRate: outdoor windmill1.5x, outdoor campfire in rain0.5x, otherwise1x. Work duration is divided by rate before fuel/time budgeting, so sequential jobs at one station share elapsed time rather than work units. Runtime updates crafting weather from the saved weather system. Auto cost selection now uses the first affordable alternative in recipe order, otherwise the default cost; explicit alternative API remains available.

CraftRateCheck passed48 fixtures generated by actual AdventureSession.updateCraft across indoor/outdoor, rain/clear, fuel amounts and time slices with two queued jobs, comparing remaining queue times and fuel. An integration case also crafts stone arrows from the affordable secondary recipe. unity-craft-rates.log exit0. Full recipe learning, requirements, water vats and manual presentation remain unverified/incomplete.


## Secondary crafting stations and source names — 2026-12-08

Exported155 gear/processing definitions for original recipe names and requires lists. All four source recipes with secondary station requirements now check those stations before material payment. ItemCatalog overrides existing resource labels as well as filling missing ids, so all328 RESOURCES names match source; gear uses source EquipmentRules names. Craft UI uses original recipe names where defined.

CraftRequirementCheck passed328 label comparisons and all4 secondary-station recipes: missing helper station rejects atomically, adding it nearby permits queue creation; unity-craft-requirements.log exit0. Learning/progression gates and complete startCraft validation ordering still remain open; this does not certify all recipe artwork or aliases.


## Water vats and crafting input — 2026-12-08

Placed station records now retain water amount/type. Added source nearby-vat bounds,16 shoreline samples at radius4.5, rain fallback,20-unit fill, upstream stream/spring classification, mixed-water rejection and active-space isolation. Craft alternatives consider nearby vats and payment withdraws vat water first, then remaining bag water; other missing materials reject without draining vats. Craft UI exposes fill command.

StationWaterCheck passed96 cases produced by AdventureSession.fillWaterStation and controlled source-world inputs, mixed bag/vat atomic payment and JSON water persistence. Runtime rain-fill command and save/restore passed; unity-station-water.log exit0. Actual shoreline placement/manual UI and cave guards await further integration. This does not certify the entire water/survival system or all recipes.


## Chapter recipe gates — 2026-12-08

Ported ChapterGameplay.recipeAllowed for side/main completion, known recipes, distinct rune combinations and known spells, including test/debug override. WorldSave stores side/recipe/rune/spell unlock arrays; native completedQuests supplies main ids. Normal queue rejects unknown recipes before station/material use and rejects dead players; craft UI marks unknown recipes.

RecipeGateCheck passed9825 comparisons (393 ids ×25 source states generated by actual chapter.recipeAllowed), runtime normal rejection, unlock JSON save and test override. unity-recipe-gates.log exit0. IMPORTANT: native quest/puzzle reward flow is not ported yet, so normal advanced recipes remain locked until that progression is implemented. Injected unlock state in the check does not prove players can earn it. Full G08 remains open; no synthetic unlocks granted.


## Story bridge now connected

See STORY-PORT.md. The previous note that all quest awards are unported is superseded for the first three main quests: source dialogues, tutorial gating, elder reputation and house currency/blueprint reward are now wired and tested. Later quest/puzzle/side award interactions remain open.
