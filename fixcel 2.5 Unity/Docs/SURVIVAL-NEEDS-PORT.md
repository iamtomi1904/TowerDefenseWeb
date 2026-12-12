# Survival needs, temperature and recovery

Source: `SurvivalState.update/canSprint/moveFactor` in `survival.ts`, recovery/death ordering in `AdventureSession.update`, and player movement multipliers in `main.ts`/`adventure-controller.ts`. Web files are unchanged.

## Connected rules

The temporary independent hunger/thirst and movement-stamina updates are removed. The new core applies source hunger/thirst rates (walking .025/.04 per second, running .055/.085), stamina (swimming -6, running -14, cold idle -2, normal idle +8), hot thirst pressure, and the exhaustion hysteresis (enter at <=1, clear at >=25). Sprint requests respect the persisted exhausted flag; swimming retains the source <=1 slow-swim threshold. Hunger or thirst below 15 multiplies movement by .75, with the source equipped movement stat and the existing village road grid's 1.2 modifier when grounded.

Body temperature approaches the source ambient target using climate, hour, rain, armor warmth, shelter, nearby campfire/clay stove, swimming and marsh footing. The old temperature determines that frame's cold/hot pressure before warming/cooling. Starvation/dehydration and cold/heat pressure can now reach zero HP; the previous one-HP floor is removed. Death reasons and default beacon recovery reuse the connected native death flow.

Passive recovery follows the source rate selector: beacon night ward 1 HP/s; otherwise quiet, sufficiently fed/hydrated, safe-temperature, non-poisoned/non-swimming conditions give .8 HP/s, or 1.6 near home/fire. Source checks run on post-needs values. The native adapter uses owned-room/home proximity, registered/public heat stations, its attack-action timer, active hostile wildlife within 10, hostile mobs within 12, and every non-idle chapter boss within 30. This threat feed is now connected; its frame-order and runtime parity remain unverified.

Weather and clock retain their separate native source ports. The needs step receives the weather at frame start and the advanced clock hour; consumable buffs/poison run before needs, and passive healing runs after needs/death checks. Stamina is no longer also modified by `StepMovement`.

Saved fields include a needs-version marker and exhausted state. Old native saves infer exhaustion from stamina <25, matching the source fallback when that flag is missing. New saves preserve the flag explicitly, including cases in which food raises stamina before the next needs tick.

## Evidence

`Tools/export-survival-needs.mjs` uses actual `SurvivalState.update` over eighteen climate/activity traces, plus actual `AdventureSession.update` recovery scenarios. `unity-survival-needs.log` finished with exit code 0:

- 1,800 source steps matched hunger/thirst/stamina/body temperature, pressure damage, exhausted/canSprint and needs movement factor.
- 192 actual source session recovery cases matched HP after poison/needs/recovery ordering, across ward/home/fire, hunger thresholds, quiet time and swimming.
- Native command checks covered exhaustion/recovery at 25, denied sprint while exhausted, needs speed factor, whole-world exhausted save/reload, starvation death away from the ward and default beacon recovery.

`Docs/survival-needs-result.json` records the scope. Tests use slot -1 and scripted positions, time and needs. No player save slot is overwritten.

## Remaining scope

This is not full session survival/combat parity. Fog exposure/raw water are now connected with targeted evidence in ENVIRONMENT-HAZARDS-PORT.md. Mud/flood/bee/boss hazards, full wards/spells and caves still need broader parity review. Waystone-first and owned-home fallback respawn are now connected in the native death flow; numerical/runtime acceptance remains outstanding. Native need fields and some adapter values remain floats while kernel fixtures use doubles; long-session numerical/clock/weather boundary equivalence is not proven. Source sky/torch/fire lighting and manual UI/climate playthrough remain unaccepted. Full G07/G09 and the overall game goal remain open.

## Cập nhật kiểm kê adapter môi trường — 2026-12-11

Rà lại source runtime cho thấy một phần danh sách “Remaining scope” phía trên đã cũ: `ProtectedFromRotFog` nhận cả buff Ánh Lam (`Magic.HasBuff("light")`) và Kháng Mục; `TickBeeSwarm` được gọi trong `TickChapterHarvest` và callback gây sát thương/đặt hồi chiêu bất tử; nước lũ Vua Slime Mục giảm thể lực và kéo dài chậm do bùn; `SourceMudTrails`/`NativeMudTrails` dựng vệt, còn movement factor áp dụng chậm 0.6; `NativeCaveHazardView` dựng hazard trong hang. Hệ số đường làng/đường đá/cầu đã đặt cũng được tính vào movement.

Đây là xác nhận tồn tại và được nối trong mã, chưa phải đối chiếu từng nhịp với source web hoặc kiểm tra scene/hitbox trực tiếp. Các mục còn thật sự mở: so sánh số học đầy đủ cho ong/lũ/bùn/hazard hang, hazard combat từng boss, ward/phép khác ngoài Ánh Lam, độ chính xác số thực theo phiên dài và nghiệm thu GUI/thị giác. G07/G09 và toàn port vẫn chưa hoàn tất.

## Điểm hồi sinh tại nhà — 2026-12-11

Đối chiếu `AdventureSession.homeRespawn` và `respawn()` của bản web cho thấy thứ tự là Trụ Lam đang chọn → nhà sở hữu → đèn hiệu khởi đầu. Unity trước đây chỉ xử lý Trụ Lam/đèn hiệu. `RespawnAtBeacon` nay dùng nhà tự xây `home:1` trước, kế đó nhà động sở hữu, rồi nhà sở hữu đầu tiên; vị trí đặt trước mặt nhà theo hướng xoay và hệ số kích thước theo cấp nhà. Nút hồi sinh hiện nhãn theo điểm được chọn. Chưa có kiểm tra runtime sau thay đổi; G07/G09 và nghiệm thu tổng thể vẫn mở.

## Khóa hồi máu khi còn đe dọa chiến đấu — 2026-12-11

Đối chiếu `AdventureSession.update`: hồi máu bị ngắt khi có mob hostile trong 12, động vật đang chase/windup trong 10, hoặc boss chapter không idle trong 30 ô. `SurvivalThreatNearby` trước đó chỉ nhận mob thường, Hươu/động vật trong vùng hẹp, Lươn Chúa và Sói Bạch Mao; Vua Slime Mục và Thủ Hộ Rễ không khóa hồi máu. Đã nối bộ kiểm tra boss chung cho đủ bốn encounter và đưa vùng wildlife về 10 ô, bỏ điều kiện lệch vertical/safe. Chỉ xác minh mã và ngưỡng nguồn, chưa chạy Unity hoặc kiểm tra thứ tự frame; G07/G09 vẫn mở.
