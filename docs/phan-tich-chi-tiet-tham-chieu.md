# Phân tích chi tiết: hình ảnh · môi trường · địa hình · vật phẩm — game "Rừng Khởi Nguyên"

Mục tiêu: để bạn (hoặc một lập trình viên) nhìn vào là biết **làm gì, sửa file nào, tham số bao nhiêu**.

**Nguồn và cách đọc tài liệu này**
- *Code game*: `D:\New world\TowerDefenseWeb\src\openworld\*.ts` (bản sao đọc-chỉ ở `/workspace/gam1/game/openworld/`), cùng `scripts/build-forest-catalog.py`, `scripts/forest-wildlife.py`, `public/forest-catalog.json` và `docs/*.md` của dự án. Tất cả đọc-chỉ, không sửa gì trên máy bạn.
- *Video John-Brx*: chỉ trích phần có trong transcript tự động (đã lưu ở `/workspace/gam1/transcripts/`). Ký hiệu **[V1]…[V9]** theo `john-brx-lessons.md`:
  V1 = *1000 Days* (29I27vQM15o) · V2 = *Living Ecosystem* (WgYpjPIWCnY) · V3 = *3D Terrain* (ez68sFkO6Qo) · V4 = *First Playable* (Svz50X_fg5Q) · V5 = *2 Years* (lqNQcDW7rmU) · V6 = *Expanding open world* (7TfQkBfuDuw) · V7 = *Combat* (DuxJWwLbtls) · V8 = *Creating the world* (wiMqixx-8EU) · V9 = *3D Lighting* (UavoVWHrebM). Video thứ 10 (44 giây) không có phụ đề.
- Mỗi mục có 3 phần: **Hiện trạng (code)** → **John làm gì** (chỉ khi transcript nói) → **Cách làm** (phần này là **đề xuất của mình**, không phải nội dung video).
- Transcript là phụ đề tự động nên các con số John nói có thể sai; mình **không** lấy con số của John làm tham số, chỉ lấy ý tưởng. Mọi tham số trong "Cách làm" là điểm khởi đầu để bạn chỉnh bằng mắt.
- Mình **chưa chơi thử trực quan**: nhận xét về cảm giác/độ đẹp là suy ra từ code. Các chỗ cần xem bằng mắt được đánh dấu 👁.

---

## 0. Tóm tắt các phát hiện lớn

1. **Dự án đã có sẵn một "catalog thiết kế" rất giàu nhưng game chỉ dùng một phần nhỏ.** `public/forest-catalog.json` có **314 mục**: 47 nature, 100 nguyên liệu thô, 3 địa hình, **50 vật phẩm gia công, 20 công cụ/vũ khí, 16 món giáp, 15 nội thất/trạm, 20 động vật, 40 nguyên liệu động vật**, 3 nhà. Trong runtime (`homestead.ts`, `survival.ts`) chỉ có **5 công thức gia công** (`PROCESSING`), **8 trang bị** (`GEAR`), 6 công trình (`BUILDINGS`), 3 món ăn (`FOODS`). Ảnh icon cho gần hết đã có sẵn trong `public/openworld-art/v6/` (319 ảnh: `stone_spear`, `wood_bow`, `kiln`, `bronze_ingot`, `animal_deer`…). ⇒ **Cách rẻ nhất để game "dày" lên rất nhiều là làm công thức/trạm/thú đọc từ catalog, không phải vẽ thêm.** (Mục D.)
2. **Chưa có biome thật.** `forest-ecology.ts` đã có `temperature`, `moisture`, nhưng `temperature = 0.6 + fbm·0.6 − độ cao·0.035` nên gần như cả thế giới ấm; không có tuyết, sa mạc, đầm lầy thành vùng rộng. Catalog đã gài sẵn khoảng nhiệt độ cho từng loài cây (thông ≤0.7, cọ ≥0.55, bạch dương ≤0.6…) ⇒ **chỉ cần thay trường nhiệt độ/độ ẩm bằng noise tần số thấp là cả hệ thực vật tự đổi theo vùng.** (Mục B.1.)
3. **Nước rất ít:** `terrain.ts › watercourseAt` đặt cứng **một con sông chạy dọc x≈38** và 2 con suối ở z≈±54 chỉ tồn tại trong x∈(−150, ~40). Nền thấp nhất ≈ `0.6 − 1.1` nên gần như không có hồ/biển. John làm sông bằng đúng kỹ thuật cắt noise đã dùng cho hang [V1] ⇒ game đã có sẵn hàm `generateCave` dùng kỹ thuật này. (Mục C.1–C.2.)
4. **Hang: chỉ 1 hang cố định** (`cave.ts`, khóa `forest-cave:<seed>:16:-8`), `caveSeed()` đã tồn tại nhưng chỉ gọi 1 lần; tài nguyên "soil cave" trong catalog (than đá, muối mỏ, nấm đom đóm) đều `enabled:false`. Cần bật chúng đúng trong hang. (Mục C.5.)
5. **Hình ảnh nền tảng khá tốt** (render độ phân giải thấp, normal-map sprite, 2 pass ánh sáng, dither che nhân vật, shader rêu vách, shader lòng sông) nhưng thiếu: sao/trăng/mây, ánh sáng điểm cho lửa trại/lò rèn, đọc độ sâu của vách, và **sương mù (fogFar 260) nằm ngoài vùng chunk (±56 đơn vị)** nên mép thế giới sẽ lộ khi zoom ra. (Mục A.)
6. **Vật phẩm rơi dùng `Math.random()`** (`adventure-session.ts › reward`) ⇒ có thể tải lại để re-roll; không có độ hiếm, không có xếp chồng giới hạn, không có bảng rơi theo bậc công cụ. (Mục D.4–D.5.)
7. **Lưu ý ràng buộc của chính dự án:** `docs/nghien-cuu-5-video-isocore.md` đã phân tích 5 video và ghi rõ *không chép cơ chế xóa túi đồ khi chết*, *server là nơi quyết định HP/spawn/thưởng khi lên MMO*, *không dùng localStorage làm quyền sở hữu tài nguyên*. Danh sách đề xuất lần trước của mình có mục "hình phạt chết rơi đồ" (mục 20) — **hãy bỏ mục đó** vì trái hướng thiết kế đã chốt. Kênh có 10 video chứ không phải 5; các bài học mới của V2/V4/V5/V8/V9 bổ sung cho tài liệu cũ.

### Bảng ưu tiên tổng (chi tiết ở mục E)

| # | Việc | Tác động | Công sức | Phụ thuộc |
|---|---|---|---|---|
| P0-1 | Đồng bộ `viewRadius`/sương mù/zoom (A.4) | Tránh lộ mép thế giới | S | — |
| P0-2 | Trường nhiệt độ-độ ẩm → biome (B.1) | Rất lớn (cả thực vật/màu/mob) | M | — |
| P0-3 | Công thức/trạm đọc từ catalog (D.2) | Rất lớn (50+20+16 món có sẵn art) | M–L | — |
| P0-4 | Bảng rơi tất định + độ hiếm UI + hút vật rơi (D.4–D.5) | Lớn | S–M | — |
| P0-5 | Bật nguyên liệu "cave" trong hang (C.5) | Lớn | S | — |
| P1-1 | Sông/hồ bằng noise (C.1–C.2) | Lớn | M | — |
| P1-2 | Nhiều hang + quặng theo độ sâu (C.5) | Lớn | M | P0-5 |
| P1-3 | Lớp Mob + spawner + 3 loài (B.4) | Lớn | L | — |
| P1-4 | Ngày/đêm: bảng màu, sao, trăng, ánh sáng điểm (A.2) | Vừa–lớn | M | — |
| P1-5 | Dốc/ramp tự nhiên + dễ đi (C.3) | Vừa | M | — |
| P2 | POI sector, thị trấn, post-FX, AO, thời tiết mới | Vừa | L | — |

(S ≈ ≤1 ngày · M ≈ 2–4 ngày · L ≈ 1–2 tuần, cho một người đã quen codebase.)

---

## A. HÌNH ẢNH / PHONG CÁCH

### A.0 Pipeline hiển thị hiện tại (đọc từ code)
- `main.ts`: `WebGLRenderer({antialias:false})`, `setPixelRatio(1)`, kích thước = cửa sổ / `scale` với `scale = ceil(innerHeight/540)`, canvas `image-rendering:pixelated` ⇒ **pixel-perfect độ phân giải thấp**. `ACESFilmicToneMapping`, exposure 1.12 (adventure). Bóng: `PCFShadowMap`, map 2048², phạm vi ±55, bias −0.0005.
- Camera: `camera.ts` — Orthographic, `pitch = π/6` (dimetric 2:1), `yaw = π/4`, Q/E xoay bước 45°, zoom adventure khởi tạo 11, kẹp 7.5–32.
- Ánh sáng: `HemisphereLight` + `DirectionalLight` (mặt trời, quay theo giờ trong ngày) + `spriteFill` chỉ cho layer sprite (`SPRITE_LIGHT_LAYER=1`); ban đêm `nightBlend` kéo cường độ mặt trời → 0.12, hemi → 0.16, màu nền/sương → `#101921`.
- Sprite: `sprite-lighting.ts` — vật thể là thẻ billboard có **normal map vẽ tay theo ký tự** (`paintSpriteNormals`), ánh sáng riêng; `updateSpriteFocus` tạo **dither hình elip che nhân vật** khi thẻ sprite đứng trước người chơi; bóng đổ giả bằng thẻ đen opacity 0.26.
- Địa hình: `terrain-materials.ts` — shader trộn cỏ/đất/đá theo mask từng đỉnh (`blendForestGround`), lưới ô vuông mờ, vách có rêu theo `cliffDepth` (`shadeForestCliffs`).
- Nước: 1 mặt phẳng 240×240 opacity 0.38 + shader gợn sóng cho sông (`river-surface.ts`), màu lòng theo độ sâu (`water.ts › underwaterShade`: `1 − e^(−0.55·depth)`), mưa = 420 đoạn thẳng (`weather.ts`).
- Hiệu ứng: `effects.ts` — pool 512 hạt pixel, vệt chém cộng sáng, bụi bước chân, vòng gợn khi lội nước; `impact-feedback.ts` rung camera.
- Chưa có: sao, trăng, mây, ánh sáng điểm (trừ pha lê giữa quảng trường), hậu kỳ (vignette, grading, bloom), hạt môi trường (lá rơi, đom đóm, phấn hoa, tia nước mưa).

### A.1 Đọc độ cao/độ sâu (vấn đề lớn nhất của góc nhìn trực giao)
**John:** [V3] tự nhận camera trực giao khiến "khó biết cái gì xa/gần", viền ở mép vách "chưa đủ, chưa biết vực sâu bao nhiêu" và để ngỏ cho người xem góp ý. [V1] sau này thử "làm tầng thấp tối hơn" nhưng "không thích kết quả nào" ⇒ bản đồ tô màu theo gradient độ cao được dùng như giải pháp bù, "không hoàn hảo nhưng hữu ích". Tức là **chính John chưa có lời giải đẹp; đừng kỳ vọng sao chép được.**

**Hiện trạng:** vách có texture `createIsoCliffTexture` + rêu theo `cliffDepth`; mặt trên có màu theo độ cao `smoothstep(1,8,y)`; bản đồ `expedition-map.ts` có "vạch tối mép cao độ". Chưa có AO chân vách, chưa có chỉ báo độ cao cho vật bay/nhảy.

**Cách làm (đề xuất, giữ nhẹ):**
1. **AO giả ở chân vách và trên mặt trên sát vách** — thay vì làm tối cả tầng thấp (John thử và bỏ), chỉ làm tối *vùng tiếp giáp*. Trong `buildChunkTerrainMesh` (terrain.ts), khi tạo quad mặt trên, tính `drop = max_{4 láng giềng}(level_láng_giềng − level_ô)` (số bậc cao hơn ở cạnh). Gắn thuộc tính đỉnh `edgeAO` = `clamp(drop·0.35, 0, 0.6)` cho 2 đỉnh sát cạnh cao hơn, rồi trong shader (đã có `onBeforeCompile` trong `terrain-materials.ts`) `diffuseColor.rgb *= 1.0 - vEdgeAO * 0.35`. Chi phí: +1 attribute float/đỉnh.
2. **Gradient dọc trên mặt vách**: đã có `cliffDepth`; thêm `diffuseColor.rgb *= mix(0.78, 1.0, smoothstep(0.0, 1.0, vCliffDepth))` để chân vách sẫm hơn đỉnh vách. 👁 chỉnh 0.78 cho đến khi vách "đọc được" mà không bẩn.
3. **Điểm bám chân ("drop line")**: khi người chơi nhảy hoặc đứng trên tầng khác, vẽ bóng tròn nhỏ (`CircleGeometry` r≈0.45, màu `#000` opacity 0.3) tại `heightAt(x,z)` dưới chân — dùng lại logic bóng. Giúp biết đang cao bao nhiêu so với đất.
4. **Con trỏ ô**: `tileCursor` (main.ts) hiện nằm phẳng; đặt `tileCursor.position.y = field.heightAt(px,pz)+0.03` và thêm thanh dọc mờ nối xuống đất khi chênh >1 bậc.
5. **Bản đồ**: giữ màu theo độ cao (đã có); thêm đường đồng mức mỗi `stepHeight` (vẽ `ctx.strokeStyle='rgba(0,0,0,.18)'` khi `level` hai pixel kề khác nhau).

### A.2 Ngày–đêm, ánh sáng, bầu trời
**Hiện trạng:** `survival.ts` — ngày dài `DAY_SECONDS = 1200` s (20 phút), `hour` bắt đầu 8:00, `sunlight = sin((hour−6)/24·2π)`. `main.ts` nội suy tuyến tính `nightBlend` giữa 2 cực (sáng/đêm); hoàng hôn chỉ đổi `sunLight.color → #ffc18a` khi `|sunlight|<0.33`. `skyDome` là gradient 2 màu tĩnh nhân với màu. Không có sao/trăng/mây.

**John:** [V9] ban đêm dùng đèn 2D + normal map cho hiệu ứng khối; ban ngày dùng "global light" nên tạo thêm layer render riêng cho vật thể và một "sprite light" **quay quanh camera** để giả nắng, bóng là prefab xoay 45° trục x, tô đen, giảm opacity. Game của bạn đã có đúng cấu trúc này (`spriteFill`, thẻ bóng) — không cần làm lại. [V2] thêm đom đóm ban đêm, [V1] hang có ánh sáng ở cửa và nấm phát sáng.

**Cách làm:**
1. **Bảng màu theo khung giờ** (keyframes) thay cho `nightBlend` 2 cực. Tạo `sky-palette.ts`:
```ts
interface Key {h:number; top:string; bottom:string; fog:string; sun:string; sunI:number; hemiI:number}
export const SKY: Key[] = [
  {h:0,  top:'#070d1c', bottom:'#101921', fog:'#101921', sun:'#6f86c8', sunI:0.10, hemiI:0.16},
  {h:5.5,top:'#2a3558', bottom:'#c97d5a', fog:'#b88a76', sun:'#ff9d5c', sunI:0.7,  hemiI:0.45},
  {h:8,  top:'#5aa6e0', bottom:'#bce6fa', fog:'#bfe6f5', sun:'#fff8e8', sunI:1.95, hemiI:1.22},
  {h:17, top:'#5aa6e0', bottom:'#bce6fa', fog:'#bfe6f5', sun:'#ffe2b0', sunI:1.7,  hemiI:1.1},
  {h:18.7,top:'#3a3c70',bottom:'#e0805a', fog:'#c58a78', sun:'#ff8a4a', sunI:0.6,  hemiI:0.4},
  {h:21, top:'#0c1226', bottom:'#101921', fog:'#101921', sun:'#6f86c8', sunI:0.10, hemiI:0.16},
];
export function skyAt(hour:number){ /* tìm 2 key kề nhau, lerp từng trường (THREE.Color.lerp), wrap qua 24h */ }
```
   Trong `main.ts` dùng `skyAt(adventureSession.survival.hour)` rồi nhân thêm `cloudBlend`/`rainBlend` như hiện nay. Trời quang tham chiếu hiện tại đã có (`skyTop #5aa6e0`, `fog #bfe6f5`…) nên giờ 8–17 giữ nguyên.
2. **Sao + trăng**: thêm `THREE.Points` 400 điểm trên bán cầu (bán kính 250, `size 1.5`, `sizeAttenuation:false`, `fog:false`), `opacity = smoothstep(0.35, 0.7, nightBlend)`; mặt trăng là 1 sprite 24 px đặt ngược hướng mặt trời (`lightYaw + π`). Cả hai gắn vào `skyDome` để ẩn khi trong nhà (`skyDome.visible = !indoors` đã có).
3. **Ánh sáng điểm cho lửa trại/lò rèn/nhà** (hiện chỉ pha lê có `PointLight`): tạo `LightPool` 4 `PointLight` (`color #ffb15c`, `intensity 6–9`, `distance 14`, `decay 2`), mỗi khung gán cho 4 công trình `campfire/forge` gần người chơi nhất; nhấp nháy `intensity = base·(0.85 + 0.15·sin(t·11 + id))`. Giới hạn 4 để shader không biên dịch lại (số light cố định) — tạo sẵn cả 4 từ đầu với `intensity 0`. Sprite cũng cần `layers.enable(SPRITE_LIGHT_LAYER)` như pha lê.
4. **Mây**: 6–10 thẻ mờ lớn bay chậm trên cao ở layer riêng (bóng mây = mặt phẳng tối opacity 0.08 trượt trên đất) — tùy chọn, 👁 xem có hợp phong cách pixel không.
5. **Chuyển cảnh bình minh/hoàng hôn** nhờ bảng trên sẽ cho dải màu cam/tím đúng lúc, thay cho việc chỉ nhuộm màu mặt trời.

### A.3 Hậu kỳ (post-processing)
**Hiện trạng:** không có. Render chính vào canvas độ phân giải thấp; có 2 pass (nền + lớp sprite giữ depth) trong `main.ts` (xem đoạn xóa `scene.background` khi pass thứ hai).
**John:** transcript không nói về hậu kỳ — đây hoàn toàn là đề xuất của mình.
**Cách làm (rẻ, không đụng pipeline hai pass):**
- **Vignette + chỉnh màu bằng lớp CSS/canvas phủ trên HUD**: một `div` `position:fixed; inset:0; pointer-events:none; background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.35) 100%)`, cường độ tăng khi máu thấp hoặc ban đêm (đặt `opacity` theo `nightBlend`/`hp`). Không tốn GPU.
- **Hiệu ứng "sắp chết/đói/lạnh"**: viền đỏ/xanh dùng chính lớp trên, `opacity` theo `survival.hunger<15`, nhiệt độ sau này.
- Nếu muốn bloom thật cho đồ phát sáng (pha lê, lửa): dùng `EffectComposer` + `UnrealBloomPass` trên render target đã low-res; **rủi ro**: phải gộp 2 pass hiện có vào composer. Chỉ làm sau P1.

### A.4 Camera và khoảng nhìn (lỗi nên sửa ngay)
**Hiện trạng:** `chunks.ts` — `chunkCols = 14` ô × `tileSize 2` = **28 đơn vị/chunk**, `viewRadius = 2` ⇒ cửa sổ 5×5 chunk, tức nhìn thấy tối đa **±56 đơn vị** quanh người. Nhưng `camera.ts` cho zoom ra tới `isoZoom = 32`: nửa chiều cao khung nhìn = 32 đơn vị *màn hình*, tương ứng ≈ 32 / sin(30°) = **64 đơn vị trên mặt đất** theo trục dọc, và nửa chiều rộng ≈ 32·aspect ≈ 57 (16:9) — vượt hoặc chạm mép ±56 (ở zoom mặc định adventure = 11 thì còn an toàn: ≈ 22 trên mặt đất theo trục dọc). Sương mù `fogNear 120 / fogFar 260` (presets) nằm quá xa nên **không che được mép chunk**. Mỗi khung chỉ nạp **1 chunk** (`update()`), nên khi chạy nhanh/zoom xa dễ thấy chunk "bật ra".
**John:** [V8] nhấn mạnh thuật toán sinh phải *nhanh* để "không gây vấn đề khi liên tục nạp địa hình nền".
**Cách làm:**
1. Cho `viewRadius` động: `viewRadius = Math.ceil((Math.max(isoZoom / Math.sin(camCtrl.pitch), isoZoom * aspect) * 1.15) / chunkWorldSize) + 1` (zoom 11 → 2; zoom 32 → 3 hoặc 4). Đặt `chunkManager.viewRadius` mỗi khi `camCtrl.resize()` chạy. Hoặc **kẹp zoom tối đa 20** nếu muốn giữ chi phí.
2. Đặt sương mù theo vùng nhìn thấy: `fogNear = chunkWorldSize*(viewRadius-0.6)·0.7`, `fogFar = chunkWorldSize*viewRadius` (cho adventure) để mép tan vào màu nền thay vì cắt cứng. Màu sương = màu `weatherColor` đã có.
3. Ngân sách nạp chunk: đo `performance.now()` trong `loadChunk`; nếu >6 ms thì chia việc (địa hình → vật thể → cỏ) qua các khung kế (đưa vào hàng đợi `steps: (()=>void)[]`).
4. Làm mượt xoay: hiện `rotateStep(π/4)` nhảy ngay; thêm `yawTarget` + `yaw = damp(yaw, yawTarget, 12, dt)` để Q/E xoay mượt, tránh khó chịu. Sprite billboard đã tự quay theo camera (`faceInstancesToCamera`).
5. Lead-look nhẹ: đẩy tâm camera theo hướng di chuyển 1.2 đơn vị (damp 3) để thấy phía trước nhiều hơn; tắt khi đánh nhau/menu.

### A.5 Che khuất (occlusion fade)
**Hiện trạng:** dither elip chỉ áp cho **thẻ sprite** (`sprite-lighting.ts` ~dòng 141: `discard` khi pixel nằm trong elip quanh người và thẻ ở gần camera hơn). **Vách địa hình và mái nhà không có**, nên người đứng sau vách cao có thể bị che hoàn toàn. Cỏ nghiêng tránh người (`forest-motion.ts › coverFocus`).
**John:** [V2] "vật và block che người chơi mờ dần (fade) thay vì biến mất ngay" — làm theo yêu cầu cộng đồng.
**Cách làm:**
- Dùng chung uniform `focusUniform`/`focusDepthUniform` (đã export trong `sprite-lighting.ts`) cho vật liệu **vách** và **mặt trên** ở `terrain-materials.ts`: trong fragment shader thêm
```glsl
// vách/đất che người: dither Bayer 4x4 quanh vị trí người trên màn hình
vec2 d = (gl_FragCoord.xy - focus.xy) / focus.zw;      // elip
float inside = 1.0 - smoothstep(0.7, 1.0, length(d));
float bayer = bayer4(gl_FragCoord.xy);
if (vViewDepth < focusDepth && inside * 0.85 > bayer) discard;
```
  (`vViewDepth` = −mv.z truyền từ vertex). Chỉ kích hoạt khi mảnh nằm **gần camera hơn** người ⇒ không làm thủng mặt đất dưới chân.
- Mái nhà: khi `session.indoors` đã tách scene riêng nên không cần; với nhà ngoài trời, thêm `fadeRoof = near(player, house, 7) ? 0.3 : 1` cho `material.opacity` của mái (transparent), `damp` 0.2 s.

### A.6 Nước
**Hiện trạng:** mặt nước 1 plane (`opacity .38`, `depthWrite:false` cho adventure), lòng sông màu theo `underwaterShade`, shader gợn `river-surface.ts` (sóng sin pixel hóa), bọt/mép từ `shoreSegments`, lá súng `waterLeaves`, cây ven bờ `shore-plants.ts`; chân người tạo vòng gợn (`effects.trackPlayer`).
**John:** [V2] làm nước trong suốt + sinh địa hình dưới mực nước + **hàm chạy khi nạp mỗi block: nếu dưới mực nước thì đẩy màu gốc dần về màu preset theo độ sâu** + thực vật dưới nước (đã áp hàm màu) + cây cỏ nến/súng ven bờ + bơi. Game đã có phần lớn (underwaterShade, ven bờ, bơi trong `character.ts`).
**Cách làm (phần còn thiếu):**
1. **Bọt mép nước**: trong `chunks`, khi ô nước có láng giềng đất, thêm dải 0.15 đơn vị màu `#e8f6f2` opacity 0.5, shader dịch `uv` theo `sin(t*1.6 + x)` — dùng lại `shoreSegments`.
2. **Caustics trên đáy nông**: trong `blendForestGround` thêm khi `waterDepth<0.9`: `diffuseColor.rgb += 0.06 * step(0.85, sin(p.x*3.1+t)*sin(p.z*2.7-t*1.3))`. Rất rẻ.
3. **Hạt mưa chạm nước/đất**: khi `rainBlend>0.3`, mỗi khung `emit` 6–10 vòng gợn nhỏ (`this.ring(x, waterY+0.05, z, '#b1e8db', 0.35, 5)`) quanh người trong bán kính 12.
4. **Độ sâu 3 mức** thay vì chỉ `shallow_water/deep_water`: màu `#86aaa2 → #306d77 → #14343c` (đã dùng `cBed/cDeep` ở terrain.ts); thêm mức thứ ba cho vực sâu >2.2 sau khi có hồ/biển.

### A.7 Hạt, "juice" và phản hồi
**Hiện trạng:** va chạm có tia sáng 8 hướng, mảnh vụn theo vật liệu (đá/lá/slime), vệt chém, gợn tiếp đất, shake theo vật liệu (boulder 0.10, khác 0.065…), combo-3 shake 0.13, hit-stop 0.045/0.075 s. **Đã tốt** — khớp [V7] (knockback chỉ đòn 3, shake, tạm dừng thời gian).
**John:** [V2] chỉ nói về **ong** quanh tổ ong, làm bằng một lớp `insect` đơn giản (bay ngẫu nhiên một lúc rồi biến mất, spawn định kỳ quanh tổ) và ếch kêu thỉnh thoảng. Đom đóm/bướm/lá rơi trong bảng dưới là **đề xuất của mình**, không phải từ transcript.
**Cách làm (thêm, dùng pool hạt có sẵn):**
| Hiệu ứng | Điều kiện | Cách | Tham số khởi đầu |
|---|---|---|---|
| Đom đóm | `nightBlend>0.6`, soil humus/marsh, `Math.hypot(player)<30` | `Ambient` pool 24 điểm sáng `#e9ff8a`, bay `sin` chậm, nhấp nháy | size 0.12, life 6–10 s, tăng sáng `0.4+0.6*sin(t*2+i)` |
| Bướm | ban ngày, `canopy<0.6`, gần hoa/cỏ | sprite 2 khung, đi lang thang quanh tâm | 6 con/chunk tối đa 10 trong tầm |
| Lá rơi | trong rừng sồi/phong, `wind` | hạt 0.1, gravity −0.4, đảo `sin` | 1–2 hạt/giây, màu theo loài (`maple` đỏ) |
| Phấn hoa/bụi nắng | ban ngày, nắng | hạt rất mờ trôi chậm | 20 hạt trong tầm nhìn, opacity .25 |
| Nhặt vật phẩm | `pickup()` | tia sáng nhỏ + số `+3` bay lên, màu theo độ hiếm | life 0.5 s |
| Hồi máu/ăn | `eat()` | vòng xanh lá tại người + 4 hạt lên | life 0.4 s |
| Tia lửa lò rèn/lửa trại | gần trạm đang hoạt động | 1 hạt cam/0.15 s bay lên | size 0.07, gravity −1 |
Gom vào `ambient-life.ts` mới (`update(dt, focus, nightBlend, weather)`), gọi trong `tick()` ngay sau `effects`.

### A.8 Nhất quán nghệ thuật
**Hiện trạng:** ảnh nằm ở nhiều thư mục phiên bản (`v2` nhân vật/thông, `v4` avatar/giáp, `v6` icon+world 192px, `v7` vẽ lại 47 nature, `v8` vẽ lại 17 icon). `art-style.ts` ghi danh sách `REPAINTED_ITEMS` và `SIMPLE_NATURE_ART` — nghĩa là **icon cũ (v6) và icon vẽ lại (v8) đang trộn**.
**Cách làm:** (1) lập bảng `art-manifest.json` {id → file, kích thước, pixel/đơn vị, trạng thái(v6|v8), có normal?}; (2) viết script kiểm tra (`scripts/check-art.mjs`) báo ảnh nào lệch mật độ pixel/palette; (3) chốt **một bảng màu ~32–48 màu** (lấy từ icon v8 đẹp nhất) rồi quantize các ảnh v6 còn lại; (4) ưu tiên vẽ lại theo độ xuất hiện: cây/đá/quặng → thú (khi có spawner) → icon vật phẩm gia công. `docs/nghien-cuu-5-video-isocore.md` cũng nêu mục này ("cùng camera và mật độ pixel").

---

## B. MÔI TRƯỜNG

### B.1 Biome (ưu tiên P0 — tác động lớn nhất cho công sức nhỏ)

**Hiện trạng (code):**
- `forest-ecology.ts › ForestEcology.sample()` trả `HabitatSample {soil, elevation, moisture, canopy, temperature, bank, slope}`.
  - `moisture = clamp(humidity·0.65 + nearWater·0.55 − elevation·0.012)`, `humidity = 0.5 + fbm(x·0.012, z·0.012, 3)·0.8`.
  - `temperature = clamp(0.6 + fbm(x·0.004+82, z·0.004−24, 2)·0.6 − elevation·0.035)` ⇒ khoảng ≈0.3–0.9 ở đồng bằng; chỉ núi cao mới <0.5.
  - `soil` (chuỗi): `shallow_water/deep_water`, `marsh|sand|alluvium` (gần bờ), `granite|limestone` (đá/dốc/cao), `gravel|rocky`, `humus`, mặc định `loam`. Các soil `cave` và `volcanic` có trong catalog nhưng **không bao giờ được sinh** ở ngoài.
- `forest-data.ts` (sinh từ catalog) gài điều kiện `ecology {soils, elevation, moisture, canopy, temperature, bank, maxSlope}` cho từng loài; `allowsHabitat()` kiểm tra. Ví dụ: thông `temp 0–0.7`, bạch dương `0–0.6 & elev≥3`, tuyết tùng `0–0.6`, cọ/cây mủ/mây `temp 0.55–1 & moist≥0.5`, liễu `soil alluvium|marsh, bank 0–9`.
- `terrain.ts › biomeLabelAt()` chỉ có nhãn: "Trại", "Sông", "Bờ sông · rừng ẩm", "Dãy núi", "Rừng Khởi Nguyên" — **không phải hệ thống biome**; `docs/nghien-cuu-5-video-isocore.md` cũng khẳng định điều này.
- Mật độ cây: `forest.ts › originForestRules()` — cây thường (thông, sồi, bạch dương) `0.035`, cây khác `0.008`; khoáng thường (đá cuội) `0.024`, khác `0.008`; cỏ/bụi `0.015`; xác suất thực tế qua `world-generation.ts › WorldDistribution.probability` (nhân với nhiễu `forest`/`stone`, tần số 0.018/0.03).

**John làm gì:** [V6] thêm biome để hết "đồng nhất"; sa mạc = *giảm tần số* và *hạ ngưỡng nước* để nước hiếm, **cọ chỉ mọc cách nguồn nước một khoảng**; rừng tuyết = như rừng thường nhưng một số thực vật không mọc, một số chỉ mọc ở tuyết; **mỗi biome có vai trò riêng** (tuyết → vật liệu ma thuật/phù phép, sa mạc → nhiều quặng hiếm ở nơi khác ít); ban đầu 3 biome (rừng, rừng tuyết, sa mạc), còn băn khoăn biome nằm kề nhau hay qua portal. [V1] có mob theo vùng (cá mập chỉ ở biển rộng/nước sâu, sandworm ở sa mạc). [V2] hệ **nhiệt độ gắn với biome** làm *rào mềm giữa các biome* (xem mục 6 dưới).

**Cách làm từng bước:**

1. **Tạo `biome.ts`** — hai trường noise tần số rất thấp, có *domain warp*, không phụ thuộc chunk:
```ts
import {Noise2D, smoothstep} from './noise.ts';
export type BiomeId = 'temperate' | 'taiga' | 'dry' | 'wetland' | 'highland';
export interface BiomeSample {temp:number; wet:number; id:BiomeId; weights:Record<BiomeId,number>}
const clamp01=(n:number)=>Math.max(0,Math.min(1,n));
export class BiomeField {
  private t: Noise2D; private m: Noise2D;
  constructor(seed:number){ this.t=new Noise2D(seed^0x9e3779); this.m=new Noise2D(seed^0x51ed27); }
  sample(x:number, z:number, elevation:number): BiomeSample {
    const wx = x + this.t.sample(x*0.004+7, z*0.004)*40, wz = z + this.t.sample(x*0.004, z*0.004+9)*40;
    const near = 1 - smoothstep(60, 150, Math.hypot(x,z));        // quanh trại luôn "temperate"
    const tRaw = 0.5 + this.t.fbm(wx*0.0022, wz*0.0022, 3)*0.95 - Math.max(0, elevation-4)*0.03;
    const mRaw = 0.5 + this.m.fbm(wx*0.0026+31, wz*0.0026-17, 3)*0.95;
    const temp = clamp01(tRaw*(1-near) + 0.62*near), wet = clamp01(mRaw*(1-near) + 0.55*near);
    const w = {
      taiga:     smoothstep(0.42, 0.28, temp),               // lạnh
      dry:       smoothstep(0.62, 0.78, temp) * smoothstep(0.55, 0.38, wet), // nóng + khô
      wetland:   smoothstep(0.62, 0.78, wet) * (1 - smoothstep(0.30, 0.20, temp)),
      highland:  smoothstep(5, 9, elevation),
      temperate: 0
    } as Record<BiomeId,number>;
    w.temperate = Math.max(0, 1 - w.taiga - w.dry - w.wetland - w.highland*0.6);
    const id = (Object.keys(w) as BiomeId[]).reduce((a,b)=> w[b]>w[a]?b:a);
    return {temp, wet, id, weights:w};
  }
}
```
   (`smoothstep(e0,e1,x)` ở `noise.ts` tính `t=clamp((x−e0)/(e1−e0))` nên truyền e0>e1 sẽ đảo chiều đúng như sketch — đã kiểm tra trong mã.)
2. **Nối vào hệ có sẵn (thay đổi nhỏ nhất):** trong `ForestEcology.sample()` thay hai dòng `moisture`/`temperature` bằng giá trị từ `BiomeField`: truyền `biome.temp` làm `temperature`, và `moisture = clamp(biome.wet·0.7 + nearWater·0.55 − elevation·0.012)`. **Không đổi `forest-data.ts`** — các khoảng nhiệt độ/độ ẩm đã gài sẵn sẽ tự đẩy: vùng lạnh (`temp<0.4`) chỉ còn thông/tuyết tùng/bạch dương/phong; vùng nóng-ẩm (`temp>0.62 & moist>0.5`) mới có cọ/mây/cây mủ/tre; vùng ấm-khô ưu tiên táo/sồi/cỏ.
3. **Thêm soil mới trong `ecology.sample()`:** `snow` khi `temp<0.28 && elevation>1`, `dune` khi `temp>0.75 && wet<0.35`, `peat_bog` khi `wet>0.8 && elevation<2` (catalog đã có `nature_peat` với soil `marsh`). Rồi bổ sung `soils` tương ứng cho các loài/ảnh mới (xem D.3); với loài hiện có cứ dùng soil cũ để khỏi vẽ thêm.
4. **Màu đất/cỏ theo biome:** `chunks.ts`/`terrain.ts › landscapeColor` hiện lerp `grassLow→grassHigh` theo độ cao rồi `humus/shore/wet/rock`. Thêm sau cùng:
```ts
const b = field.biomeAt(x,z,y).weights;               // cache theo ô để rẻ
out.lerp(cSnow,  b.taiga*smoothstep(0.35,0.2,temp))    // #e8eef2
   .lerp(cDry,   b.dry)                                  // #c9a96a (cỏ khô)
   .lerp(cBog,   b.wetland*0.6);                         // #55633f
```
   Tham số khởi đầu: `cSnow #dfe9ee`, `cDry #bfa56a`, `cBog #566a40`. 👁 xem ranh giới có mượt không (weights đã mượt nhờ smoothstep).
5. **Ranh giới biome đọc được:** trải 40–60 đơn vị (từ ngưỡng smoothstep) thay vì cắt; thêm nhãn trong `biomeLabelAt` theo `id` để HUD hiện tên vùng khi bước vào (toast "Vào: Rừng thông tuyết").
6. **Vai trò riêng cho từng biome** (theo [V6]; nội dung mình đề xuất, dùng id có trong catalog):
   | Biome | Thực vật chủ đạo | Khoáng/đặc sản | Mối nguy (gắn vào sinh tồn) |
   |---|---|---|---|
   | Rừng ôn đới (khởi đầu) | thông, sồi, bạch dương, táo, dẻ, nấm | đá cuội, sét ven sông | slime, thú nhỏ |
   | Rừng thông tuyết | thông, tuyết tùng, phong; ít cỏ | thạch anh, đá lửa; muối/đá vôi | lạnh: tốn thể lực nhanh hơn ([V2]) |
   | Khô/savan | cỏ, hemp/lanh, ít cây, cọ gần nước | đồng/thiếc/sắt lộ nhiều hơn, sa thạch | nóng + khát nhanh |
   | Đầm lầy | liễu, sậy, cỏ nến, rêu, dương xỉ | than bùn, đất sét, `bog_wood` | lội chậm, muỗi/độc nhẹ (tùy) |
   | Cao nguyên đá | thông còi, tuyết tùng | granite, mica, quặng; lối vào hang | vách, gió |
   Cơ chế "nhiệt độ" theo [V2]: thanh nhiệt cạnh thanh năng lượng, tăng/giảm theo biome; vượt ngưỡng ⇒ *tốn năng lượng nhanh hơn trước*, rồi mới mất máu; xuống nước hoặc mưa hạ nhiệt. Trong code: thêm `body_temp` vào `SurvivalState` (`survival.ts`), cập nhật trong `update()` bằng `target = biome.temp` (0..1) kéo về với tốc độ 0.02/s, `water/rain` trừ 0.05/s; lưu vào `SurvivalSnapshot` (tăng `version` hoặc thêm trường tùy chọn — `restore()` đang kiểm tra chặt nên phải sửa cả validator).
7. **Kiểm thử:** viết test đếm loài theo biome trên lưới 200×200 với seed cố định: mỗi biome phải có ≥N loài khác nhau, vùng `taiga` không chứa `nature_palm`, trại (r<60) luôn `temperate`; sinh 2 lần cùng seed phải giống hệt (đúng tinh thần test "sông/suối/núi xác định bởi seed" mà dự án đã có).

### B.2 Ngày–đêm & thời tiết
**Hiện trạng:** `SurvivalState` — `WeatherId = clear|cloudy|rain`; chuyển ngẫu nhiên theo `rng` mỗi 150–330 s; HUD có nút đổi thời tiết (N) và giờ. Hiển thị: mây = giảm sáng 22%/55%, mưa = đường thẳng. **Mưa không tác động gameplay** (không dập lửa, không hạ nhiệt, không làm trơn).
**John:** [V2] mưa/nhảy xuống nước hạ nhiệt cho phép ở sa mạc không mất máu; [V1] thêm âm thanh ambient riêng cho từng biome và hố lửa cho phép *bỏ qua đêm*.
**Cách làm:**
1. Mở rộng `WeatherId` thêm `'fog'` (sáng sớm, ẩm cao) và `'snow'` (chỉ biome taiga) — thời tiết chọn theo biome nơi người chơi đứng: `choices = biome.id==='taiga' ? ['clear','cloudy','snow'] : …`.
2. Bảng hiệu ứng (đặt trong `weather.ts`, một chỗ để chỉnh):
```ts
export const WEATHER_FX = {
  clear:  {fogMul:1.0, light:1.0, rain:0, wind:0.3, temp:0,    campfire:1},
  cloudy: {fogMul:0.8, light:0.45,rain:0, wind:0.5, temp:-0.01,campfire:1},
  rain:   {fogMul:0.55,light:0.55,rain:1, wind:0.8, temp:-0.05,campfire:0.5}, // lửa trại yếu đi
  fog:    {fogMul:0.35,light:0.7, rain:0, wind:0.1, temp:0,    campfire:1},
  snow:   {fogMul:0.5, light:0.7, rain:0, wind:0.4, temp:-0.08,campfire:1},
};
```
   `scene.fog.near/far *= fogMul` (damp 0.4 như `cloudBlend`), `PixelRain` nhân số đoạn hiển thị theo `rain`, tuyết = cùng pool nhưng trắng, chậm (gravity ¼, drift `sin`).
3. Âm thanh môi trường và hiệu ứng gió: `wind` đưa vào `forest-motion.ts › forestTime` amplitude (cây/cỏ lắc mạnh hơn khi gió) — nó đã là uniform nên chỉ cần thêm `windStrength` uniform.

### B.3 Thực vật và đa dạng
**Hiện trạng:** 47 loài nature (15 cây thân gỗ, 8 cỏ/thấp, 5 bụi, 4 nấm, 15 khoáng) đều có art (`v7/world/` vẽ lại). `forestAppearance()` (forest-placement.ts) chỉ biến thiên ±4% màu, ±8% chiều rộng, ±6% chiều cao cho **cây**. Ground cover (`ground-cover.ts`) tối đa 96 mảnh/chunk, chỉ trên đất `humus/loam/alluvium`, tránh dốc >0.5 và ô có cây gần. `shore-plants.ts` + `water-garden.ts` đặt cỏ nến/sậy/lá súng sát bờ. Hai loài mở khóa cho hang (`nature_glow_mushroom`) và vài khoáng `enabled:false`.
**John:** [V4] thêm **nhiều biến thể cây khác màu để phá "màu xanh áp đảo" của rừng**, nhiều loại nấm mỗi biome, quặng mới (đồng, đất sét, đá vôi). [V2] mỗi sinh vật mới phải có *đúng sinh cảnh* (habitat) rồi mới thêm.
**Cách làm:**
1. **Tăng biên độ màu theo loài/mùa-vùng:** trong `forestAppearance`, thay biên độ cố định bằng bảng theo loài: sồi `[0.9–1.08, ngả vàng ở vùng dry]`, phong `[đỏ cam]` (loài `nature_maple` đã tên "Phong đỏ"), bạch dương sáng hơn. Dùng `biome.weights`: `tint = lerp(baseTint, autumnTint, weights.dry*0.4)`. Không cần ảnh mới (tint qua `instanceColor`, chunks.ts đã `setColorAt`).
2. **Cụm thay vì rải đều:** hiện xác suất = `probability()` mượt nhưng mỗi ô độc lập ⇒ rừng "đều". Thêm hệ số cụm: `cluster = smoothstep(0.35,0.75, 0.5+noise.fbm(x*0.06,z*0.06,2)*0.8)` nhân vào xác suất cây ⇒ tạo khoảng trống, bãi cỏ, bìa rừng (đây là đề xuất của mình, không phải từ transcript; John chỉ nói về white noise để chọn tile nền ở [V6]).
3. **Khoảng trống thỏa thuận** (clearings) quanh điểm quan tâm (hang, tàn tích, hồ): `probability *= smoothstep(0, 10, dist_tới_POI)`.
4. **Ba tầng thực vật**: tán (cây), bụi/cỏ cao (nature thấp), thảm (ground cover). Tăng `ground cover` từ 96 lên 160/chunk nhưng giữ **một mesh gộp/chunk** như hiện nay (rẻ); thêm loại thứ ba `flowers` (3–4 màu pixel) theo `moisture 0.35–0.6 & canopy<0.4`.
5. **Hoa/nấm theo biome** dùng id có sẵn: `nature_cap_mushroom|oyster|shelf_fungus` (humus), `nature_fern` (humus ẩm), `nature_moss` (đá ẩm); thêm nấm đỏ trắng và cỏ khô là *ảnh mới* (đánh dấu cần vẽ).
6. **Kiểm tra chân đứng:** `hasNaturalFooting` yêu cầu 8 điểm quanh gốc lệch ≤0.18 so với gốc — trên địa hình bậc 0.85 nghĩa là **cây không mọc ở mép vách** (tốt, đúng ý "chân cây không treo lơ lửng").

### B.4 Sinh vật và đời sống xung quanh (P1)
**Hiện trạng:** chỉ có slime (xem phân tích trước). `scripts/forest-wildlife.py` đã **thiết kế 20 loài** (hươu, lợn rừng, thỏ, sóc, cáo, sói, gấu, lửng, nhím, gà lôi, cút, cú, vịt, hải ly, rái cá, cá chép/trê/hồi, cua, tôm) với: sinh cảnh, giờ hoạt động, hành vi, `hp`, `attack`, `speed`, 2 nguyên liệu rơi (`deer_material_1/2`…), phương pháp thu, và ghi rõ "Đây là thiết kế, chưa có AI hay sprite trong bản chơi". Art icon `animal_*.png` đã có ở `v6/` (192 px chân chạm đất ở `v6/world/`) nhưng **chưa có ảnh động/hướng**.
**John:** [V2] viết **lớp Mob cơ sở lớn** (di chuyển, tấn công, AI, animation, sự kiện) và từng loài kế thừa; **bộ spawner theo chunk**: theo dõi hai số (thân thiện, thù địch) mỗi chunk, mỗi khung xử lý một chunk, nếu dưới giới hạn thì thử spawn ⇒ dân số ổn định; loài theo sinh cảnh (ếch gần nước & kêu ngẫu nhiên; nai & cáo ở rừng; cá mọi biome); nai rơi da dùng chế sách; mob chạy khi bị thương, dự định né người chơi trừ khi lén lại gần. [V7] lớp "creature script" tái dùng, spawn quanh người chơi, càng xa trung tâm càng mạnh/nhiều. [V1] mob hang theo giác quan (nghe bước chân khi đi/đào); cá là mob duy nhất sống ở mọi biome, chưa làm gì ngoài bơi, để dành cho câu cá sau này [V2].
**Cách làm (khung dữ liệu + code):**
1. **Dữ liệu loài đọc từ catalog** (đã có `hp/attack/speed/habitat/activity/behavior/drops`). Thêm vào `forest-data.ts` (sinh từ `build-live-forest.mjs`) mục `WILDLIFE` thay vì chép tay:
```ts
export interface Species {id:string; hp:number; attack:number; speed:number; group:'passive'|'skittish'|'hostile';
  habitat:{soils:string[]; biome?:BiomeId[]; elevation:[number,number]; water?:'land'|'shore'|'swim'};
  activity:('day'|'dusk'|'night')[]; flockMin:number; flockMax:number; drops:{id:string;min:number;max:number;chance?:number}[]}
```
2. **Lớp `Mob` cơ sở** (file mới `mob.ts`), tách khỏi `Creature` hiện tại (chỉ `roam/chase/windup/recover/return/dead`). Giữ máy trạng thái hữu hạn dùng chung:
```ts
type MobState='idle'|'wander'|'flee'|'chase'|'windup'|'attack'|'recover'|'return'|'dead';
abstract class Mob { constructor(readonly sp:Species, public x:number,public y:number,public z:number){}
  state:MobState='idle'; timer=0; hp=this.sp.hp; homeX=this.x; homeZ=this.z;
  abstract think(dt:number, ctx:MobCtx):void;        // chọn state
  move(dt:number, tx:number, tz:number, speed:number, ctx:MobCtx){ /* dùng canMove() như adventure-session.update */ }
}
class Skittish extends Mob { think(dt,ctx){ const d=ctx.distToPlayer(this); if(d<8||this.hp<this.sp.hp) this.state='flee'; … } }
```
   Tái dùng đúng điều kiện đi của slime (`Math.abs(Δheight)≤0.45`, không vào nước, không vào vùng bảo vệ `protectedAt`).
3. **Spawner theo chunk** (file `population.ts`), cấu trúc dữ liệu:
```ts
interface ChunkPop {friendly:number; hostile:number; nextTry:number}
class Population {
  private pops = new Map<string, ChunkPop>();         // key "cx:cz"
  private cursor = 0;                                  // mỗi khung xử lý 1 chunk trong danh sách đang nạp
  update(dt, loadedKeys:string[], ctx){
    const key = loadedKeys[this.cursor++ % loadedKeys.length]; const p = this.pops.get(key) ?? {friendly:0,hostile:0,nextTry:0};
    if (ctx.time < p.nextTry) return;
    const cap = ctx.capFor(key);                       // phụ thuộc biome & ban đêm: friendly 3, hostile 1 (đêm 2)
    if (p.friendly < cap.friendly) this.trySpawn(key,'friendly',ctx);
    if (p.hostile  < cap.hostile)  this.trySpawn(key,'hostile', ctx);
    p.nextTry = ctx.time + 8;                          // không spam
  }
}
```
   Quy tắc: không spawn trong bán kính 14 quanh người chơi hoặc `protectedAt`; chọn loài theo `habitat.soils`/biome/giờ; **lưu `pops` và danh sách mob sống vào save** (`AdventureSnapshot` hiện chỉ có `creatures[]` ≤100 và `killed[]` vĩnh viễn). Với thú: *không* dùng danh sách `killed` vĩnh viễn như slime; thay bằng `respawn: 2–5 ngày` có trong catalog (đếm theo `survival.day`).
4. **3 loài đầu tiên (ưu tiên, art có sẵn):** *hươu* (skittish, 60 hp, rơi `deer_material_1/2` = thịt + da), *thỏ* (20 hp, chạy nhanh), *lợn rừng* (90 hp, attack 14, húc khi bị áp sát — loài thù địch nhẹ để thử spawner thù địch). Cá/vịt sau khi có hồ.
5. **Côn trùng & môi trường** (lớp `insect` đơn giản là của John [V2] — ong quanh tổ ong; đom đóm/bướm là đề xuất của mình): lớp `Insect` nhẹ hơn `Mob` (không va chạm, không lưu): bay ngẫu nhiên vài giây rồi biến mất; spawn định kỳ quanh nguồn (ong quanh tổ ong — chưa có tổ ong trong game, có thể làm sau; bướm ở bãi cỏ; đom đóm ban đêm). Dùng `ambient-life.ts` (A.7).
6. **Hành vi nghe tiếng bước chân** [V1] cho quái hang: `stepNoise = sprinting?10 : mining?8 : walking?4 : 0` (bán kính nghe); `ctx.noiseAt(player)` tính mỗi khung, quái `hear(d<noise)` mới chuyển `chase`. Phù hợp với việc game đã có `sprinting`, `swinging`.
7. **Sprite & hoạt ảnh:** art thú hiện chỉ 1 ảnh/loài ⇒ làm bước đầu "đi" bằng nhún (scale Y sin) + lật ngang theo hướng, giống slime hiện nay (`forest-motion.ts`). Chờ ảnh khung đi để nâng cấp.
8. **Kiểm thử:** (a) chạy 10 000 khung với người chơi đứng yên: số mob mỗi chunk không vượt `cap`; (b) di chuyển qua lại qua biên chunk: không nhân đôi; (c) save/load giữa chừng: cùng số mob/cùng trạng thái ⇒ đúng yêu cầu "không sinh lại vô hạn khi đổi chunk" trong `docs/nghien-cuu-5-video-isocore.md`.

---

## C. ĐỊA HÌNH

### C.0 Cơ chế địa hình hiện tại (đọc từ `terrain.ts`, `chunks.ts`, `presets.ts`)
- Địa hình **bậc thang kiểu khối**: `levelAtGrid(gx,gz) = round(rawHeight(x,z)/stepHeight)`, `tileSize = 2`, `stepHeight = 0.85`; `heightAt()` trả `level·stepHeight` (hoặc nội suy nếu ô là bậc thang `stairAtGrid`). Chunk = 14×14 ô (28 đơn vị), cửa sổ nạp 5×5, **mỗi khung nạp 1 chunk**.
- `rawHeight()` khi `forestLandscape` (adventure): `blend = smoothstep(22,65,|p|)` trộn từ `spawnHeight` ở trại (phẳng, bán kính ~22) sang địa hình tự nhiên; **domain-warp** `noise(x·0.006)·23`; `broad = fbm(warp·0.005, 3 octave)·0.5+0.5`; `foothills = smoothstep(0.3,0.57,broad)·3`; `mountains = smoothstep(0.52,0.76,broad)·9 + foothills + ridge(warp·0.012,3)·1.8`; `detail = fbm(x·0.035,3)·1.1`; `height = lerp(spawnHeight, 0.6 + mountains + detail, blend)`. Cao nhất xấp xỉ 15–16 (≈18 bậc). `maxHeight 16` ghi đè ở `main.ts`.
  ⇒ **Đây đúng là ý tưởng của [V3]**: noise nhỏ (chi tiết) cộng lên "profile độ cao" lấy từ một noise thứ hai qua các ngưỡng để tạo thềm/vách/núi; dưới mực 0 là nước. Hướng đã đúng; việc cần làm là *thêm nước, thêm cấu trúc*, không phải đổi thuật toán.
- Nước: `watercourseAt()` (sông cố định + 2 suối) → `channelDepth()` → `height = lerp(waterLevel − depth, height, bank)` khi `|p|>24`. `waterLevel = −0.25`. Người chơi lội được tới `MAX_WADING_DEPTH 0.95`, sâu hơn là bơi (`character.ts`).
- Di chuyển: `canTraverse()` tối đa bước lên `0.48`; một bậc là `0.85` ⇒ **không leo được vách 1 bậc nếu không nhảy**; nhảy `jumpVelocity 10.5`, `gravity 26` ⇒ cao ≈ 2.1 (đủ ~2 bậc). Bậc thang/ramp chỉ ở quảng trường (`stairAtGrid`: `|p| ≤ 1.2·spawnFlatRadius`, xác suất 18%).
- `slopeAt()` = `maxΔlevel·stepHeight/tileSize` (đã sửa so với ghi chú cũ của `docs/` nói là hằng 0.55).
- Trang trí: `WorldPropGenerator` (world-generation.ts) — lưới ứng viên toàn cục, cỡ ô `max(minSpacing, √(0.65/density))`, lệch `0.15–0.85`, `rng` theo `seed ^ hash(id)` nên **không phụ thuộc thứ tự nạp chunk**, giải quyết khoảng cách qua biên chunk bằng `priority` + `spacing`. Lề an toàn: cấm bán kính 5.5 quanh gốc và hai "đường chữ thập" rộng 4.4 dài 21 quanh gốc.

### C.1 Sông, suối, hồ, biển — thay cho sông cố định (P1)
**Hiện trạng:** như trên; vì `rawHeight` nền ≥ ~0.6−1.1 nên gần như không có hồ/biển; sông chỉ ở `x≈38`.
**John:** [V1] *"dùng đúng cách đã sinh hình hang để **khoét sông** vào địa hình"* và thêm quy mô lớn (đại dương) bên cạnh ao hồ nhỏ; [V2] sinh địa hình dưới mực nước + nước trong + đổi màu theo độ sâu; [V3] mỗi block khí dưới mức 0 thành nước.
**Cách làm:**
1. **Sông = đường đồng mức "0" của một trường noise** (cùng ý "hai ngưỡng quanh 0.5" của hang [V1]):
```ts
// terrain.ts — thay thân watercourseAt, giữ nguyên chữ ký trả về {distance,width,kind}
private riverField(x:number,z:number){
  const wx = x + this.noise.sample(x*0.004+11, z*0.004)*30, wz = z + this.noise.sample(x*0.004, z*0.004-6)*30;
  const f = (px:number,pz:number)=> this.noise.fbm(px*0.006+5, pz*0.006-3, 3);   // [-1,1]
  const n = f(wx,wz), e = 0.6;
  const gx = (f(wx+e,wz)-n)/e, gz = (f(wx,wz+e)-n)/e;
  return {n, distance: Math.abs(n)/(Math.hypot(gx,gz)+1e-3)};   // ≈ khoảng cách thật tới đường n=0
}
watercourseAt(x:number,z:number){
  const r = this.riverField(x,z);
  const big = this.noise.sample(x*0.0015+90, z*0.0015) > 0.12;           // chỉ ~35% đường đồng mức thành sông lớn
  const width = big ? 4.5 + this.noise.sample(x*0.01,z*0.01)*1.2 : 1.6;
  return {distance: r.distance, width, kind: big ? 'river' : 'stream'};
}
```
   - Giữ nguyên `channelDepth`, `bank=smoothstep(width, width+9, distance)` trong `rawHeight`, nên lòng sông/ven bờ/thực vật ven bờ vẫn chạy. 
   - **Giữ vùng trại khô ráo**: `rawHeight` đã bỏ nước khi `distance(|p|) ≤ 24`; mở rộng thành 40 để sông không cắt quảng trường.
   - **Chi phí:** `watercourseAt` được gọi bởi `heightAt` (có cache `levelCache`), `habitatAt`, `surfaceAt` ⇒ mỗi lần gọi thêm 3 fbm. Cách giảm: cache theo ô 2×2 trong một `Map` (đã có kiểu cache 40000), hoặc dùng `octaves=2`.
2. **Hồ/biển:** thêm `basin` vào `rawHeight` (trước bước kênh): 
```ts
const lake = smoothstep(0.62, 0.78, 0.5 + this.noise.fbm(wx*0.0045-40, wz*0.0045+22, 3)*0.9);   // ~12% diện tích
height -= lake * (3.2 + (broad<0.35 ? 2 : 0));        // trũng sâu 3–5 đơn vị dưới bờ, chỉ ở vùng thấp
```
   Chỉ áp khi `broad < 0.45` (vùng thấp) để hồ nằm ở thung lũng; vùng núi thì không. Ngoài khơi (rất thấp) tự thành biển khi `height < waterLevel`.
3. **Mặt nước:** `waterMesh` là 1 mặt phẳng theo người; hồ và biển cùng mực nước nên không cần đổi. Nếu sau này muốn mực khác nhau (hồ núi), phải chuyển sang mesh nước theo chunk.
4. **Kiểm tra bắt buộc:** từ trại phải **đi bộ tới được** ít nhất một bờ nước (BFS trên `canTraverse`); sông không được chia đôi thế giới thành hai phần không qua được — **thêm điểm lội cạn** (đoạn `depth ≤ 0.7` mỗi ~50 đơn vị: `width` thu hẹp/`channelDepth` giảm theo `noise`), hoặc cầu gỗ chế được sau này.

### C.2 Hồ/biển, bờ cát, bãi
**Hiện trạng:** soil `sand` có khi `bank<6 && elevation<3 && rock>0.48`, `shore` mask làm màu `cShore #c3b080`; `nature_sand_bank` mọc ở soil `sand`, `nature_clay_bank` ở `alluvium|marsh`.
**Cách làm:** khi có hồ/biển, mở rộng dải bờ: `bank` hiện chỉ tính khoảng cách tới *kênh* (`watercourseAt`); thêm `shoreFromLevel = clamp((waterLevel+1.2 - height)/1.2, 0, 1)` để mọi ô cao hơn mực nước ≤1.2 có `shore` và `sand` — nhờ vậy hồ/biển tự có bãi cát/bùn không cần "kênh".

### C.3 Vách, bậc thang, đường đi
**Hiện trạng:** địa hình bậc 0.85 + `canTraverse(maxStep=0.48)`; `stairAtGrid` chỉ trong quảng trường. `docs/` ghi điểm này là việc cần xử lý "đọc địa hình": phân biệt vách và dốc, kiểm tra đường thoát.
**John:** [V3] tự nhận viền mép vách chưa đủ cho độ sâu; nhận xét chung: độ cao mang lại nhiều giá trị gameplay nhưng vẫn cần vài bản cập nhật nữa mới mượt (paraphrase).
**Cách làm:**
1. **Dốc tự nhiên (ramp):** bỏ giới hạn bán kính trong `stairAtGrid`, hạ xác suất cơ sở từ 0.18 xuống 0.10 và nhân theo `mountain-ness` để thung lũng có nhiều dốc hơn:
   - **Lưu ý thiết kế:** comment trong `stairAtGrid` ghi rõ *"Constructed steps belong to the crystal plaza, never random wilderness cells"* — hiện tại là chủ ý. Đổi sang ramp tự nhiên là thay đổi thiết kế; ramp ngoài đồng sẽ ảnh hưởng `heightAt`/va chạm/chân cây, nên làm sau khi có test liên thông.
   - Điều kiện đã có (hash `sin(...)` ≤ 0.18, ô ở `lvl`, láng giềng một phía `lvl+1`, phía đối diện `lvl` ⇒ tạo ramp theo hướng đó. Thêm: *cả hai ô hai bên (vuông góc) cùng `lvl`* để ramp không đâm vào tường; và không đặt nếu ô đã có cây/đá (`hasCandidateNear`).
   - Kiểm tra **liên thông**: sau khi sinh một chunk, chạy flood-fill trên lưới `canTraverse` giữa các ô "vùng đi được lớn nhất"; nếu có vùng có diện tích >200 ô bị cô lập, mở ramp tại ô biên có `lvl+1` kề nhất (hash tất định). Tận dụng module đi lại dùng chung nếu còn trong repo (`docs/` nhắc `src/shared/map-traversal.ts` với `GroundContact`/ramp/bridge — mình chưa mở file này nên 👁 kiểm tra trước) thay vì viết quy tắc song song — đây cũng là lời khuyên trong `docs/`.
2. **Bậc nhảy:** hiện 1 bậc (0.85) > bước 0.48 nên phải nhảy mỗi vách; nếu game muốn đi bộ lên được **vách 1 bậc** có thể đặt `maxStep = 0.9` *chỉ khi đang di chuyển bằng WASD* và giữ 0.48 cho click-to-move (cho pathfinding "A*" kiểu [V5] khỏi dẫn người chơi vào vách). 👁 thử cảm giác.
3. **Đọc vách:** áp A.1 (AO + gradient + dither che khuất).
4. **Địa hình thềm/cao nguyên rõ hơn (data-driven):** chuyển công thức `foothills/mountains` hiện nằm trong code thành **bảng profile** để chỉnh dễ (đúng tinh thần [V3] "height profile nói với chương trình độ cao mặc định theo noise thứ hai"):
```ts
const PROFILE: [number, number][] = [[0.00,0.6],[0.30,0.6],[0.45,2.5],[0.52,2.5],[0.58,9.5],[0.76,9.5],[1.0,11]]; // [broad, baseHeight]
function profile(b:number){ for(let i=1;i<PROFILE.length;i++) if(b<=PROFILE[i][0]){ const [a0,h0]=PROFILE[i-1],[a1,h1]=PROFILE[i]; return h0+(h1-h0)*smoothstep(a0,a1,b);} return PROFILE.at(-1)![1]; }
```
   Các đoạn bằng nhau (0.30→0.45 giữ 0.6; 0.45–0.52 giữ 2.5…) tạo **thềm phẳng** giữa các bậc, đúng kiểu cao nguyên có vách mà [V3] mô tả. Rồi `height = lerp(spawnHeight, profile(broad) + ridge + detail, blend)`.

### C.4 Chia chunk và hiệu năng
Xem A.4 (viewRadius động, ngân sách nạp). Thêm: **LOD thưa cho xa**: chunk ngoài `viewRadius−1` chỉ dựng mặt trên + vách, bỏ ground cover và prop nhỏ (`mineral/grass`) để giảm instance. Giữ `levelCache`/`stairCache` ≤40 000 như hiện nay; khi mở rộng sang hang/biome, theo dõi `Map` này vì `clear()` xóa toàn bộ (giật khung).

### C.5 Hang động (P0 bật tài nguyên · P1 nhiều hang)
**Hiện trạng:**
- `cave-layout.ts › generateCave(seed)`: lưới 40×40, `n = fbm(x·0.095, z·0.095, 3)·0.5+0.5`, giữ ô có `0.45 < n < 0.55` (**đúng "hai ngưỡng đối xứng quanh 0.5" của [V1]**), lấy **thành phần liên thông lớn nhất**, khoét lối từ `entry {x:20,z:36}` tới ô gần nhất bằng hành lang 3×3. Mỗi ô là 2×2 đơn vị.
- `cave.ts › CaveWorld`: **một hang duy nhất**, khóa `forest-cave:<seed>:16:-8`, cửa (portal) cố định `CAVE_DOOR {x:16,z:-8}`, địa hình phụ `heightAt = open ? 0 : 20`, sàn là `InstancedMesh`, tường là khối 1.98×1.5×1.98, một `PointLight` ở cửa. `AdventureSession.update` đặt `if(this.caveActive){this.combat.reset();return;}` ⇒ khi ở trong hang, bước cập nhật dừng ở đó: **không có chiến đấu/AI quái trong hang** (các việc chạy trước dòng 288 trong `update` vẫn chạy; 👁 kiểm tra xem sinh tồn có tick không). `nearStation()` cũng trả `false` khi `caveActive` (không chế tạo trong hang).
- `forest-data.ts`: `nature_coal`, `nature_salt`, `nature_glow_mushroom` có `soil:'cave'` và `enabled:false`; `nature_sulfur`, `nature_obsidian` có `soil:'volcanic'`, `enabled:false`. **Không đoạn code nào sinh `soil 'cave'`** nên chúng không bao giờ xuất hiện.
- Art đã có: `cave_entrance` (v8), `nature_coal`, `nature_salt`, `nature_glow_mushroom`… (v7).
**John:** [V1] hang là *world-space riêng*; seed = seed thế giới + vị trí cửa hang; Perlin + 2 ngưỡng; thêm noise độ cao; bảo đảm hang không nạp lung tung phía sau cửa; ánh sáng + ray ở cửa; nấm phát sáng; **chuyển quặng hiếm từ bề mặt xuống hang**; **quặng hiếm sinh càng xa cửa càng hiếm** (phải đi sâu) và **quái nhiều hơn khi vào sâu**; 3 quái (hạt-nghe-tiếng, nổ vùng, tầm xa + đạp né bằng nhảy). Chưa nói gì về cách sinh nhiều hang ngoài việc dùng seed theo vị trí cửa.

**Cách làm:**
1. **P0 – bật tài nguyên trong hang (rẻ, trước khi làm nhiều hang):**
   - Sau `generateCave`, tính **độ sâu** mỗi ô bằng BFS từ `entry`: `depth[cell] = steps` (cạnh 4 hướng). Lưu `maxDepth`.
   - Tạo `cave-spawns.ts`: với mỗi ô trống (bỏ ô cách `entry`≤4), quyết định bằng `rng` tất định theo `caveSeed ^ cell`:
```ts
// bảng theo độ sâu d∈[0,1] = depth/maxDepth
const CAVE_TABLE = [
  {kind:'nature_coal',          minD:0.10, chance:(d)=>0.030},
  {kind:'nature_salt',          minD:0.20, chance:(d)=>0.018},
  {kind:'nature_glow_mushroom', minD:0.00, chance:(d)=>0.040},      // trang trí + ánh sáng
  {kind:'nature_iron',          minD:0.35, chance:(d)=>0.010+0.020*d},
  {kind:'nature_copper',        minD:0.45, chance:(d)=>0.008+0.016*d},
  {kind:'nature_tin',           minD:0.55, chance:(d)=>0.006+0.014*d},
  {kind:'nature_quartz',        minD:0.70, chance:(d)=>0.012*d},
];
```
   - Điều chỉnh để thực thi **"càng sâu càng hiếm + càng nhiều quái"** [V1]: nhân `chance` với `0.5 + d` cho quặng quý, và `mobDensity = 0.004 + 0.02·d`.
   - Dùng lại cơ chế node của `AdventureSession` (`ResourceNode`, `harvestHit`) nhưng đặt `nodes` theo không gian hang (như `homestead.space`): thêm `space:'cave:<key>'` vào `ResourceNode` và `GroundItem.space` (hiện chỉ `outside|home`; `ground-items.ts` kiểm tra chặt nên phải cập nhật `restore`).
   - **Bật `enabled:true` cho `coal/salt/glow_mushroom` trong catalog** (`scripts/forest-ecology.py`/`build-forest-catalog.py` rồi chạy `build-live-forest.mjs`), nhưng đặt `soil:'cave'` nên chỉ sinh trong hang; ngoài trời vẫn không có (đúng ý [V1]: quý ra khỏi bề mặt).
2. **Quái hang (P1, dùng lớp `Mob`):** `cave_blind` (nghe bước chân), `skeleton_bomber`, `golem` — đặt ở B.4; hang là nơi thử loại thù địch đầu tiên. Tắt `caveActive → return` để mob hang chạy (sửa `adventure-session.ts` dòng ~`if(this.caveActive){...return;}` thành chạy `updateCaveMobs`).
3. **P1 – nhiều hang:** 
   - **Chọn vị trí cửa hang bằng lưới lệch (jittered grid)** — cùng thuật toán [V1] dùng cho thị trấn; ở đây dùng cho hang:
```ts
export function caveSite(seed:number, sx:number, sz:number, size=96, dead=14){
  const h = hash3(seed, sx, sz);                     // uint32 từ Math.imul như caveSeed()
  if ((h & 7) > 2) return null;                       // ~37% sector có hang
  const x = sx*size + dead + ((h>>>3)%1000)/1000*(size-2*dead);
  const z = sz*size + dead + ((h>>>13)%1000)/1000*(size-2*dead);
  return {x, z, seed: caveSeed(seed, Math.round(x), Math.round(z))};
}
```
   - `dead` (vùng chết ở viền sector) đảm bảo khoảng cách tối thiểu giữa hai hang ≥ 2·dead = 28 [V1]. Khi nạp chunk, gọi `caveSite` cho sector chứa chunk; nếu địa hình tại (x,z) không hợp lệ (nước, dốc >0.3, `|p|<30`) thì bỏ hoặc dịch tới ô hợp lệ gần nhất.
   - Mỗi hang tạo `new CaveWorld(field, site)` (hiện constructor cố định `16,-8`) — chuyển hằng `CAVE_DOOR`, khóa localStorage và seed thành tham số. `cave.toggle(...)` phải biết hang nào gần người chơi (`near`), `returned` theo hang. Chỉ **giữ tối đa 1 hang dựng mesh cùng lúc** (dispose hang cũ khi vào hang khác) để rẻ.
   - Lưu mỗi hang: `{key, discovered, resourcesTaken:Set<cellId>}`, khóa theo `seed+x+z` thay cho khóa cố định trong `localStorage`.
4. **Cải thiện không gian hang (nhẹ):** thêm noise độ cao nhỏ như [V1] ("noise khác cho độ cao hang"): `floorY = (fbm(x·0.2,z·0.2)·0.25)` (đừng vượt `maxStep 0.48`); thêm cột đá (ô đặc lẻ bên trong) bằng cách loại ô có `fbm(x·0.3)>0.55`; viền sáng ở cửa (`PointLight` đã có) + tia sáng giả (thẻ cộng sáng nghiêng).
5. **Bản đồ/định hướng:** cửa hang đã có biểu tượng `⌂` trên bản đồ; khi có nhiều hang, đánh dấu *đã vào* bằng `exploration.reveal` quanh cửa.

### C.6 Rải vật thể, địa điểm đáng đến (POI), thị trấn
**Hiện trạng:** `WorldPropGenerator` rải theo mật độ/chênh lệch noise; `ruin_pillar`, `fallen_log`, `stump` là prop đơn lẻ. Không có cụm công trình, không có địa điểm đặc biệt trừ pha lê giữa trại và 1 hang.
**John:** [V1] **jittered grid sampling**: mỗi loại địa điểm chia thế giới thành *sector*, mỗi sector chứa nhiều chunk; hash seed sector → *một* vị trí; "vùng chết" ở viền đảm bảo khoảng cách tối thiểu; **bố cục bên trong** (nhà nối đường, đường dẫn tới đâu đó) bằng **Wave Function Collapse kiểu frontier** (bắt đầu ô trung tâm, thêm lân cận vào danh sách ứng viên, chọn dần); thị trấn tạo một lần rồi **lưu vào bộ nhớ**; kỹ thuật dùng chung cho mọi loại địa điểm cần khoảng cách + luật riêng; có cửa hàng, giá khác nhau mỗi thị trấn; NPC chưa có nên là "thị trấn ma". `docs/` của dự án cũng khuyên **thử prefab nhỏ có luật trước khi làm WFC thị trấn lớn**.
**Cách làm:**
1. **Hạ tầng dùng chung `sites.ts`:** hàm `siteAt(kind, sx, sz)` giống `caveSite` ở trên, tham số `size/dead/probability` theo `kind`: `ruin (size 72, dead 10)`, `camp (size 120)`, `cave (96,14)`, `town (size 400, dead 60, p 0.5)`.
2. **POI tầng 1 (làm ngay):** `ruin_site` = một cụm 4–8 `ruin_pillar` xếp vòng + một rương rơi đồ (dùng `GroundItems.spawn` lần đầu khám phá) + vài `boulder`; **loại trừ** cây trong bán kính 8 (`hasCandidateNear` đã hỗ trợ "yield to every candidate" — cần ngược lại: thêm `exclude(x,z)` cho site, mẫu `chunks.exclude()` đã có). Thưởng khám phá: một món hiếm tất định theo `hash(site)`.
3. **Trại thợ săn/bãi cắm trại** (nhỏ): lửa trại + 1–2 rương + 1 NPC sau này.
4. **Thị trấn (P2):** WFC frontier trên lưới 12×12 với bộ ô: `đường`, `nhà`, `quảng trường`, `giếng`, `chợ`; luật: nhà phải kề đường; đường phải nối về quảng trường (như [V1]). Lưu bố cục vào `Map<siteKey, TownLayout>` và `save`. Thêm cửa hàng với `inventory` + `priceMul` theo `hash(site)`; chưa NPC thì để tượng/biển hiệu.

### C.7 Thủ tục kiểm thử địa hình (bắt buộc làm cùng)
- *Tất định:* cùng `seed` ⇒ cùng `heightAt` trên 10 000 điểm (đã có test kiểu này cho sông/suối/núi, mở rộng cho hồ và hang).
- *Liên thông:* từ trại tới (a) bờ nước, (b) ít nhất 1 hang, (c) ít nhất 1 tàn tích — BFS trên `canTraverse` trong bán kính 200.
- *Không chồng lấn:* không có cây/đá/công trình trên ô nước hoặc ô có `foundations` (nhà/trạm người chơi).
- *Ảnh chụp bản đồ nhìn từ trên (tool kiểm tra generator)* cho 5 seed: kiểm tra mắt thường tỉ lệ nước, núi, biome — hữu ích như John dùng bản đồ làm dev tool [V1].

---

## D. VẬT PHẨM, TÀI NGUYÊN, CHẾ TẠO

### D.0 Bức tranh thật: catalog giàu, runtime mỏng
Đã đối chiếu `public/forest-catalog.json` (314 mục, tất cả `status:"design"`) với mã chạy:

| Loại trong catalog | Số lượng | Đã chạy trong game? |
|---|---|---|
| `nature` (cây/cỏ/nấm/khoáng ngoài trời) | 47 | 43 loài bật (`ecology.enabled`); `coal, salt, glow_mushroom, sulfur, obsidian` tắt |
| `raw` (nguyên liệu thô) | 100 | Có tên trong `RAW_RESOURCES` (rơi được và nhặt được), **hầu hết chưa có công dụng** |
| `processed` (sản phẩm gia công) | 50 | Chỉ **5** có trong `PROCESSING` (cooked_mushroom, cord, plank, charcoal, ingot) |
| `tool` | 20 | Chỉ **8** trong `GEAR` (wood_axe, wood_sword, rough_axe, stone_pick, sword, good_axe, iron_pick, bark_vest) |
| `armor` | 16 (4 bộ × 4 món) | 1 áo (`bark_vest`, định nghĩa khác tên catalog) |
| `furniture`/`house` | 15 / 3 | 5 trạm/đồ (workbench, campfire, forge, bed, chest) + 3 nhà (chòi/nhà gỗ/nhà đá) |
| `animal` / `animal_material` | 20 / 40 | 0 / 0 (chỉ slime) |
| `terrain` | 3 (suối, mạch nước, vũng mưa) | không dùng thành tài nguyên |
| `stations` | 15 | 3 (workbench, campfire, forge) |

Cấu trúc một công thức trong catalog (đã đọc): `recipe:{cost:{id:n}, station:'workbench', seconds:8, count:2}`; trạm: `workbench, campfire, weaving_rack, clay_stove, soaking_vat, pottery_bench, kiln, stone_bench, forge, grinding_stone, drying_rack, seed_press, glass_furnace*, glass_bench*` (*"giai đoạn sau map đầu"*). Vật phẩm có `stack` (20 cho đồ gia công, 50 cho nguyên liệu thú), `durability`, `power` (rìu 2/3/5…), `slot`; khoáng có `tool` ("Cuốc đá trở lên", "Cuốc sắt"...), `hits`, `respawn`, `rarity` (`Phổ biến` 43 / `Hiếm` 4: granite, salt, sulfur, obsidian).

**Những điểm hiện tại cần biết (đã đọc code):**
- `survival.ts › GEAR` + `homestead.ts › PROCESSING/BLUEPRINTS` + `adventure-session.ts › BUILDINGS` là **ba bảng hằng tay**, khớp catalog ở *giá trị* nhưng không đọc từ catalog ⇒ mỗi món mới phải sửa 3–4 chỗ (kể cả HTML `recipes` tĩnh — đã thấy nhãn cũ lệch).
- `harvesting.ts › harvestTool`: cấp độ cuốc và danh sách "cứng" (`hard`) là **danh sách tên chép tay**; trong khi catalog đã có `tool:'Cuốc sắt'`, `hits`.
- `adventure-session.ts › reward()`: `Math.random()` trong vòng lặp `drop.min + floor(random·(max−min+1))` ⇒ mỗi lần tải lại và đập lại cây khác nhau — không tất định theo seed như phần còn lại; không có trọng số/độ hiếm; không có "xác suất rơi"; mọi `drops[]` đều rơi chắc chắn.
- `ground-items.ts`: mỗi lần rơi tạo `GroundItem` riêng, vị trí xoắn ốc hoàng kim (`angle=next·2.39996`); nhặt **thủ công R** trong bán kính 2.8, không hút, không gộp, không biến mất (giới hạn 50 000 khi nạp), không nảy/nhấp nhô.
- `inventory-view.ts`: hiển thị số lượng `stack-count`; **chưa có màu độ hiếm, tooltip công dụng/nguồn, giới hạn xếp chồng**.
- Chế tạo = nút bấm tức thời (`craftGear`, `process`), **bỏ qua trường `seconds` của catalog**, bỏ qua `count` (ván ra 2 thì được 2 vì tay chép; đinh sắt `count:8` thì không có).

**John làm gì (transcripts):**
- [V4] gộp menu xây dựng + túi thành *một hệ chế tạo*, công trình chế như vật phẩm và cất trong túi/rương; kéo-thả giữa ô; vứt đồ khi đầy; **vật phẩm rơi hút về người chơi (magnetic) + thông báo nhặt gộp lại thay vì spam** ("chuyện nhặt đồ là phản hồi phổ biến nhất sau video trước"); **công cụ mở khóa khả năng** (xẻng → đào/đặt khối & lấy đất sét; cuốc cày → biến khối thành đất trồng); bộ công cụ cấp đồng/sắt/thép; **độ bền** để công cụ không tồn tại mãi và buộc người chơi chọn công cụ hợp lý; thêm đồng, đất sét, đá vôi.
- [V1] *tách quặng hiếm khỏi bề mặt* sang hang vì "đi nhặt trên mặt đất không có rủi ro"; quặng chuyển xuống hang cùng nấm phát sáng.
- [V5] **vật phẩm rơi từ quái là nguyên liệu bắt buộc cho công thức** để người chơi không né quái hoàn toàn; [V2] da hươu (từ hươu) thay rương ở tàn tích để làm sách (vẫn giữ rương cho ai không muốn săn).
- [V6] mỗi biome có nguyên liệu đặc trưng (tuyết: ma thuật; sa mạc: quặng hiếm).

### D.1 Quy trình cấp độ (progression) đề xuất, dựa hoàn toàn trên catalog đã có
Mỗi bậc mở một nhóm tài nguyên + trạm + công cụ; tên id lấy từ catalog (không cần thiết kế lại).

| Bậc | Mục tiêu người chơi | Khai thác bằng | Trạm cần | Chế được (id catalog) |
|---|---|---|---|---|
| T0 Tay không | thu nhặt: cành, sợi, nấm, đá cuội | tay | — | `wood_axe` (branch 3, fiber 2), `wood_sword`, `cord` (fiber 3), `tinder` |
| T1 Bàn thao tác | gỗ, đá, ván, nhà chòi | rìu gỗ/đá | `workbench` (wood 6, stone 2) | `plank`, `beam`, `peg`, `rough_axe`, `stone_pick`, `wood_spear`, `wood_club`, `leaf/bark armor`, nhà chòi |
| T2 Lửa & gia công | than, nấu, phơi, sét | cuốc đá, xẻng gỗ | `campfire`, `drying_rack`, `clay_stove`, `stone_bench` | `charcoal`, `cooked_mushroom`, `dry_mushroom`, `fruit_jerky`, `clean_water`, `stone_blade`, `stone_knife`, `stone_hammer`, `wood_shovel`, `stone_sickle` |
| T3 Dệt & gốm | vải, giáp vải, gạch, vôi | liềm, dao | `weaving_rack`, `soaking_vat`, `pottery_bench`, `kiln` | `flax_fiber→linen_yarn→rough_cloth`, `cotton_*`, `felt`, `paper`, `clay_blank`, `brick`, `lime`, `mortar`, giáp `cloth/padded` |
| T4 Rèn | sắt, đồng, thiếc, đồng thiếc | cuốc đá→sắt | `forge` (wood 8, stone 16, clay 8) | `ingot`, `copper_ingot`, `tin_ingot`, `bronze_ingot`, `nails`, `iron_plate`, `blade_blank`, `good_axe`, `iron_pick`, `iron_knife`, `iron_shovel`, `bronze_sword`, nhà đá |
| T5 (sau) Thủy tinh | cát thạch anh, tro núi lửa | cuốc sắt | `glass_furnace`, `glass_bench` | `glass`, `glass_bottle` — để khóa cho tới khi có biome núi lửa/hang (D.3) |

**Lỗ hổng cân bằng thấy được trong catalog:** `copper_ingot` cần `copper_ore`, nhưng `nature_copper/tin/iron` hiện **chỉ** mọc trên `soil granite` (`elevation 2–16`; riêng `nature_granite` còn là mục "Hiếm") ⇒ chặn tiến trình T4 bằng độ khan hiếm. Khi thêm hang (C.5), nhân đôi nguồn quặng đồng/thiếc/sắt xuống hang theo bảng độ sâu để mở đường T4 mà không phụ thuộc vào đỉnh đồi.

### D.2 Hệ chế tạo hướng dữ liệu (P0, nền cho mọi thứ khác)
**Mục tiêu:** thêm một món = thêm một dòng vào catalog; không sửa mã. Gỡ ba bảng hằng tay.
1. **Sinh `RECIPES` từ catalog** trong `scripts/build-live-forest.mjs` (đang sinh `forest-data.ts`): xuất thêm
```ts
export interface Recipe {id:string; name:string; kind:'processed'|'tool'|'armor'|'furniture'|'house';
  cost:Record<string,number>; station:string; seconds:number; count:number; stack:number;
  durability?:number; power?:number; attack?:number; defense?:number; slot?:'weapon'|'body'|'head'|'legs'|'feet'; tier:number}
export const RECIPES: Record<string, Recipe> = {...};
export const STATIONS: Record<string, string> = {...};    // id → tên
```
   - `tier` suy ra bằng cách đọc đồ thị: `tier(item) = 1 + max(tier(nguyên liệu))`, nguyên liệu thô = 0, trạm cũng có `tier` (từ chi phí của nó). Dùng để xếp thứ tự trong UI.
   - Kiểm tra lúc build: mọi `cost` id phải tồn tại; mọi `station` phải có `furn_*`; **không chu trình**; mọi nguyên liệu thô phải có ít nhất một `nature_*.drops` hoặc `animal_material.sources` (không có thì in cảnh báo "mồ côi" — hiện có thể có vài mục như `clean_water`, `maple_syrup` là processed nên bình thường, nhưng `ochre`, `mica`, `heavy_sand`... cần xem).
2. **Hợp nhất trạm đã đặt:** trong `AdventureSession` thay `nearStation(kind: 'workbench'|'campfire'|'forge')` bằng `nearStations(player): Set<string>` (quét `structures` + `homestead.interior.objects` trong bán kính 5, giữ điều kiện `|Δy|<0.65`); `homestead.process(...)` đã nhận `stations: ReadonlySet<string>` nên sửa nhỏ.
3. **Hàng đợi chế tạo có thời gian** (dùng `seconds` của catalog):
```ts
interface Job {recipe:string; remaining:number; station:string; stationId?:string}
class CraftQueue { jobs:Job[]=[]; start(r:Recipe, stations:Set<string>, bag, rng){ /* trả cost ngay, push job */ }
  update(dt){ for(const j of this.jobs){ j.remaining-=dt; if(j.remaining<=0) deliver(j) } } }
```
   - Giao thành phẩm vào túi; nếu túi đầy thì rơi xuống đất cạnh trạm. Cho phép **đi xa trạm vẫn chạy** (đơn giản, thân thiện) hoặc yêu cầu đứng gần — chọn một và ghi vào `docs`. Gợi ý: lửa trại/lò nung **cần còn nhiên liệu** thì mới chạy (liên kết `charcoal`) — làm sau.
   - Lưu trong `AdventureSnapshot` (`craftQueue`); validator `restore` phải chặt như các phần khác (id phải ∈ `RECIPES`, `remaining ≤ seconds`).
4. **Gom UI chế tạo vào một danh sách** (theo [V4]): `inventory-view.ts` hiện vẽ riêng "Rèn/Gia công/Bản vẽ/Công trình". Thay bằng tab: *Công cụ · Giáp · Gia công · Công trình*, mỗi mục hiện `cost` (xám nếu thiếu, đỏ nhạt thành phần thiếu), trạm cần (kèm biểu tượng khoá nếu chưa có trạm), thời gian; lọc "chế được bây giờ".
5. **Công cụ/giáp:** `GEAR` sinh từ `RECIPES` (kind tool/armor). Giáp của catalog (4 bộ × 4 món) chưa có `defense` ⇒ đặt theo công thức: `defense = round(durability/20)` (lá 2, vỏ 4, vải 5, đệm 7 — chỉnh khi chơi thử) và dùng đủ 4 ô trang bị `head/body/legs/feet` (hiện `slot:'weapon'|'body'`).
6. **Thay `harvestTool` bằng dữ liệu:** đọc `nature.tool` của catalog (chuỗi "Cuốc sắt", "Cuốc đá trở lên", "Dao", "Xẻng", "Liềm"…) và phân tích thành `{type:'pick'|'axe'|'knife'|'shovel'|'sickle'|'hammer'|'hand', minTier}` một lần ở bước build ⇒ danh sách `hard` biến mất. Mối nối: nếu công cụ sai loại ⇒ `allowed:false` và HUD cho biết cần gì (đã có `required`).
7. **Kiểm thử:** (a) test dữ liệu: không chu trình, không id mồ côi, không trạm thiếu; (b) test mô phỏng: bắt đầu bằng nguyên liệu T0, duyệt đồ thị công thức phải ra được `iron_pick` — đảm bảo tiến trình có lời giải; (c) đổi tên một id trong catalog ⇒ build thất bại rõ ràng.

### D.3 Vật phẩm mới theo biome / hang (đề xuất; dùng id có sẵn, đánh dấu cái cần vẽ mới)
Nguyên tắc [V6]: mỗi biome có *vai trò*; [V1]: quặng hiếm xuống hang. Cột "Art" ghi sẵn nếu ảnh nằm trong `v6/v7` catalog; **mới** = cần vẽ.

| Nơi | Tài nguyên (id) | Dùng để | Art |
|---|---|---|---|
| Rừng ôn đới (khởi đầu) | `wood, oak_bark, acorn, wild_apple, chestnut, flint, clay, stone, mushroom` | T0–T2 | có |
| Rừng thông tuyết | `pine_resin, cedar_bark, maple_sap→maple_syrup, quartz, flint`; **mới**: `ice_shard`, `snow_berry` | keo nhựa, siro, đồ ăn chống lạnh; phù phép sau | mới (2) |
| Khô/savan | `copper_ore, malachite, ochre, sand, limestone, hemp, flax` | đồng, bột màu, vôi; vải lanh | có |
| Đầm lầy | `peat, bog_wood, reed_stem, cattail_root, clay, algae` | nhiên liệu than bùn (đốt như than, yếu hơn), keo tinh bột | có |
| Cao nguyên/núi | `granite, mica, iron_sand, ore, tin_ore, coal_dust` | cối nghiền, sắt/thiếc | có |
| Hang nông (depth<0.3) | `coal, glow_cap/glow_spore, rock_salt, bat_wing`(mới) | than, muối tinh, đèn nấm | có + 1 mới |
| Hang sâu (depth>0.6) | `quartz_sand, sulfur?, obsidian?`, **mới**: `crystal_geode` | thủy tinh, đồ hiếm | mới (1) |
| Quái/thú | `deer_material_1/2, rabbit_*, boar_*` (animal_material, 40 mục) | thịt, da → sách/giáp da (mới cần công thức) | có (icon) |
`sulfur`/`obsidian` hiện yêu cầu soil `volcanic`; giữ tắt cho tới khi có biome núi lửa hoặc hang sâu (bắt chước [V1]: cho vào hang sâu thay vì tạo biome mới).

**Vật phẩm tiêu thụ nên thêm để có nhịp sinh tồn** (mới, nhỏ, rẻ làm): `bandage` (cỏ + vải) hồi máu, `water_skin` (da + cuộn) chứa nước đã đun — vì `clean_water` đang có, `torch` (branch + resin_glue) làm sáng hang (gắn PointLight nhẹ như A.2), `stew` (thịt + nấm + muối tinh, tại `clay_stove`) hồi cao, `antidote` (mint_leaf + clean_water). Thêm vào catalog theo schema y như mục có sẵn.

### D.4 Bảng rơi (drop table) tất định & có độ hiếm (P0)
**Hiện trạng:** xem D.0 (`Math.random`, mọi mục đều rơi chắc chắn).
**Cách làm:**
1. **Mở rộng `drops[]`** trong catalog: `{id, min, max, chance?:number (mặc định 1), tool?:string, tier?:number}`. Ví dụ sồi: `[{wood,2,4},{oak_bark,1,2,chance:.9},{acorn,1,2,chance:.6}]`; khoáng đồng: `[{ore→copper_ore,2,4},{stone,1,2},{malachite,1,1,chance:.12}]` (khoáng hiếm đi kèm), granit đã `Hiếm` nên `hits` cao hơn.
2. **RNG tất định theo nút** (giữ nguyên ý "không phụ thuộc thứ tự nạp chunk" của `WorldPropGenerator`):
```ts
function dropRng(worldSeed:number, nodeId:string, strike:number){ // strike = số lần nút này đã bị khai thác (nếu có hồi sinh)
  let h = 2166136261 ^ worldSeed; for (const ch of nodeId+':'+strike) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return createRng(h>>>0);                                         // createRng từ noise.ts
}
function rollDrops(entry:Nature, rng:()=>number, toolPower:number){
  const out:Cost = {};
  for (const d of entry.drops) { if (rng() > (d.chance ?? 1)) continue;
    const n = d.min + Math.floor(rng()*(d.max-d.min+1)) + (toolPower>=5 && d.id==='wood'?1:0);
    if (n>0) out[d.id] = (out[d.id]??0)+n; }
  return out;
}
```
   Thay vào `reward()`. Hệ quả: tải lại, tới lúc đập lại cây ở save cũ cho cùng kết quả ⇒ không "save-scum" để cày may mắn. Kèm theo, lưu `strike` trong `ResourceNode`/`removed` để sau khi hồi sinh ra kết quả mới nhưng vẫn tất định.
3. **Hồi sinh theo catalog** (`respawn:"5–8 ngày khi giữ gốc..."`): hiện cây bị chặt là `removed` vĩnh viễn. Thêm bảng `respawnDays[min,max]` đọc từ chuỗi catalog (parse `\d+–\d+`), lưu `{id, day}` và hiện lại khi `survival.day ≥ day`. Cây "khô/chết" (`deadwood`, `fallen_log`) không hồi sinh ⇒ đã đúng trong catalog.
4. **Độ hiếm (rarity) → trọng số bố trí:** hiện 43 Phổ biến / 4 Hiếm; thêm hệ số độ hiếm vào `probability`: `Hiếm ×0.35`, chỉ khi `bank/elevation` đúng; cộng thêm bậc `Hiếm+` cho vật phẩm *rơi* có `chance<0.15` (hiển thị màu tím).
5. **Kiểm thử:** (a) 10 000 lần `rollDrops` với seed cố định ⇒ trung bình khớp `min/max/chance` (sai số <3%); (b) cùng `nodeId+strike` ⇒ cùng kết quả sau reload; (c) không có `drop.id` ngoài `RAW_RESOURCES`/`RECIPES`.

### D.5 Hiển thị vật phẩm: túi, rơi dưới đất, nhặt (P0 phần nhặt)
1. **Nhặt hút (magnet) + gộp thông báo** [V4] — thay cho R thủ công (giữ R cho vật ở xa/để tùy chọn):
```ts
// ground-items.ts
update(dt:number, player:LootPoint, space:'outside'|'home', canPickup:(item)=>boolean, take:(item)=>void){
  for (const it of [...this.items]) {
    if (it.space!==space || !canPickup(it)) continue;
    const dx=player.x-it.x, dz=player.z-it.z, d=Math.hypot(dx,dz);
    if (d<MAGNET_R(=2.2) && Math.abs(it.y-player.y)<0.9) {            // hút
      const v = 6 + (MAGNET_R-d)*6; it.x += dx/d*v*dt; it.z += dz/d*v*dt;
      if (d<0.45) { take(it); this.remove(it.id); }
    }
  }
}
```
   - `canPickup` kiểm tra túi còn chỗ (theo `stack`); nếu hết chỗ vật nằm lại.
   - **Gộp thông báo:** `toastStack = new Map<resourceId,{amount,timer}>`; nhặt cùng loại trong 1.2 s ⇒ cộng dồn "+7 Gỗ" thay vì 7 dòng.
2. **Nảy lên + nhấp nhô:** khi sinh `GroundItem` thêm `vy=4`, trọng lực 18; khi chạm đất → `bob = sin(t*3+i)*0.06` (hiển thị trong `ground-item-view.ts`, không lưu); vẽ bóng tròn mờ dưới vật (A.1 shadow).
3. **Gộp vật rơi:** `spawn()` hiện tạo 1 `GroundItem` cho mỗi loại; khi cùng `resource` trong bán kính 0.8 và cùng `space` ⇒ cộng `amount` thay vì tạo thêm (chống 50 000 mục sau nhiều giờ chơi). **Biến mất** vật rơi sau `10 phút` chơi nếu `|p|>80` (không phải trong nhà/gần trạm) — hoặc cho lưu mãi nhưng giới hạn 800/khu.
4. **Hiển thị trên túi** (`inventory-view.ts`): ô có viền màu theo `rarity` (xám/trắng = Phổ biến, lam = Ít gặp, tím = Hiếm), góc dưới phải = số lượng, thanh bền mỏng ở đáy ô cho đồ trang bị (`durability/max`), tooltip: tên, `description`, **Dùng để** (`uses`), **Nguồn** (`sources`/`finding`), công thức dùng nó (tra ngược `RECIPES` — đây là danh sách "dùng cho" miễn phí), giá trị `stack`.
5. **Giới hạn xếp chồng:** dùng `stack` từ catalog (20/50) ⇒ tạo khái niệm "ô túi" (ví dụ 24 ô + hotbar), vật rơi khi hết ô. Đây là thay đổi lớn tới `Materials`/save ⇒ làm sau D.2; trước mắt có thể chỉ *cảnh báo vượt 20* mà chưa chặn.
6. **Thanh công cụ nhanh (hotbar 1–5)** [V4 "dùng công cụ thay vì UI"]: hiện `selected` 0/1; mở rộng tới 5 ô với cuốc/rìu/dao/xẻng/liềm — công cụ tự chọn theo mục tiêu khi người chơi bấm "E gần nút" (auto-switch như nhiều game: nếu đang cầm sai và có đúng loại trong túi ⇒ tự đổi).

### D.6 Độ bền, công cụ mở khóa khả năng
**Hiện trạng:** `survival.ts › wearWeapon()` trừ **đúng 1 độ bền cho mọi cú đánh** (cả khai thác — `harvestHit` gọi ở `adventure-session.ts:207` — và chiến đấu, dòng 314) khi ô đang chọn là công cụ, và trừ 4 thể lực; không phân biệt vật liệu hay đúng/sai công cụ. `repair()` tốn cố định **2 gỗ + 1 đá** và **đặt lại toàn bộ** trang bị hỏng về tối đa (kể cả cuốc sắt) — gần như miễn phí, nên độ bền chưa tạo áp lực [V4].
**Cách làm:**
1. Phân biệt mức hao: `harvestHit` ⇒ `-1` cho nút thường, `-2` cho khoáng cứng (`hard`), `-0.5` khi dùng đúng loại công cụ (rìu với cây, cuốc với đá); gắn `power`/`hits` từ catalog để `hits × cost = tuổi thọ`: ví dụ cuốc đá 90 độ bền ⇒ khoảng 30 mạch quặng cấp 1; cuốc sắt 180 ⇒ >60. Đây là cân bằng tiêu hao giống [V4] "công cụ không tồn tại mãi".
2. **Sửa chữa tốn theo giá trị món đồ** (thay công thức 2 gỗ + 1 đá cố định): `repair` = trả `ceil(cost × 0.25 × missing%)` bằng nguyên liệu gốc (đá/phôi/thỏi) tại trạm tương ứng (workbench/forge). Không hồi 100% trừ khi trả đủ.
3. **Công cụ mở khóa khả năng** [V4] bằng dữ liệu, không if: `ABILITIES = {wood_shovel:['dig','collect_clay'], stone_sickle:['harvest_fiber_fast'], hoe:['till'], torch:['light']}` — `wood_shovel` đã có trong catalog (Xẻng gỗ), `stone_sickle` (Liềm đá) cho cỏ/sậy/lanh (đúng `tool:'Liềm'` trong catalog), thêm `hoe` nếu muốn trồng trọt (chưa có). Điều kiện `allowed` của `harvestTool` đọc từ đây.
4. Hạng công cụ khớp [V4] (gỗ → đá → đồng → sắt → thép); catalog có `bronze_sword` và `iron_*` rồi, thiếu **đồng** `copper_pick`, `copper_axe` — có thể thêm bằng `bronze_ingot` hoặc `copper_ingot` để lấp khoảng trống giữa đá và sắt (lưu ý `copper_ore` chỉ có ở soil granit hoặc hang, nên cần D.3/C.5 trước).

### D.7 Thông tin trên HUD & tính "đọc được" của vật phẩm
- Mỗi món có **icon 32 px nhất quán** (`item-art.ts` đã tạo từ `v6/*.png`): kiểm tra tất cả 314 `image` tồn tại (script quét; nếu thiếu dùng chữ cái đầu + màu theo `group` làm placeholder để test chạy).
- Khi `canPickup` hết chỗ: nhấp nháy ô túi đỏ + nhãn "Túi đầy".
- Gợi ý mục tiêu (tutorial nhẹ [V4]/[V1]): ba nhiệm vụ đầu, mỗi nhiệm vụ = một công thức đầu (rìu gỗ → bàn thao tác → lửa trại), đọc từ `RECIPES` theo `tier` để luôn đúng với catalog.

---

## E. LỘ TRÌNH THỰC HIỆN VÀ KIỂM THỬ

### E.1 Thứ tự đề xuất (công sức: S ≤ ½ ngày · M 1–2 ngày · L ≥ 3 ngày)
| # | Việc | Phần | Công | Lý do |
|---|---|---|---|---|
| 1 | Đồng bộ `viewRadius` & fog theo zoom (và chặn zoom vượt vùng nạp) | A.4 | S | sửa lỗi nhìn thấy ngay (mép thế giới) |
| 2 | Nhặt hút + gộp thông báo + nảy/bóng | D.5 | S | cải thiện "cảm giác" lớn nhất, đúng phản hồi John nhận |
| 3 | Drop table tất định + `chance` | D.4 | S–M | sửa bug may rủi; mở độ hiếm |
| 4 | `RECIPES/STATIONS` từ catalog + UI một danh sách | D.2 | M | nền cho T2–T5, giảm sửa tay |
| 5 | Thang nhiệt độ/biome (BiomeField → ecology) | B.1 | M | đa dạng nhìn thấy ngay; không cần art mới |
| 6 | Bật `coal/salt/glow_mushroom` trong hang + bảng quặng theo độ sâu | C.5 (1) | M | mở T4 (đồng/thiếc) và "đi xa/đi sâu" |
| 7 | Sông/hồ bằng noise + lội cạn | C.1–C.2 | M–L | địa hình đỡ đơn điệu; cần test liên thông |
| 8 | Palette ngày–đêm + sao/trăng + đèn điểm | A.2 | M | không khí; dùng pool PointLight |
| 9 | Mob base + spawner + hươu/thỏ/lợn | B.4 | L | sinh vật; cần art động nâng cấp sau |
| 10 | Nhiều hang (jittered grid) | C.5 (3) | M | tái dùng seed hang sẵn |
| 11 | AO mép + gradient vách + dither địa hình | A.1, A.5 | M | đọc độ cao rõ hơn |
| 12 | POI/thị trấn | C.6 | L | nội dung; sau cùng |

**Nhanh nhất để thấy khác biệt (một buổi):** 1 → 2 → 3 → chỉnh `cSnow/cDry` (một nửa của B.1 chưa cần ecology).

### E.2 Danh sách kiểm tra khi triển khai (checklist)
1. `npm run build` + test hiện có chạy xanh trước/ sau mỗi bước (có test về sông/suối/núi tất định, ecology, forest placement trong dự án).
2. **Tất định:** cùng seed ⇒ cùng bản đồ, cùng biome, cùng vị trí hang, cùng drop (D.4).
3. **Lưu/tải:** save cũ (không có trường mới) phải khôi phục được — thêm trường tùy chọn + giá trị mặc định (validator của `survival.ts`/`ground-items.ts` kiểm tra chặt nên sửa cả `restore`).
4. **Liên thông:** BFS từ trại tới nước, hang, tàn tích (C.7).
5. **Hiệu năng:** đo ms/khung trong lúc chạy ngang qua 6 chunk liên tiếp; draw calls (cần ≈ không tăng nhờ `InstancedMesh`/mesh gộp); không có `clear()` lớn của cache giữa lúc chơi.
6. **Hình ảnh 👁:** chụp 1 ảnh mỗi 6 thời điểm (bình minh, trưa, hoàng hôn, đêm, mưa, sương) và 4 biome; so với bảng palette; kiểm tra mép nước/vách và tên vùng hiển thị.
7. **Dữ liệu catalog:** script kiểm tra id/chu trình/trạm/art (D.2) chạy trong CI.

### E.3 Các điều cần biết / còn mở
- Nhiều chi tiết ở mục A có thể *chỉ xác nhận khi chơi*; các dòng có 👁 là cần xem tận mắt (mình chưa chạy game để chụp lại sau phần phân tích này).
- Không dùng số liệu của John làm tham số (ông ấy dùng Unity, đơn vị khác); các tham số trong tài liệu là *điểm xuất phát* để chỉnh.
- **Bỏ** yêu cầu số 20 trong `yeu-cau-chinh-sua.md` ("chết rơi đồ"): mâu thuẫn với tài liệu thiết kế của dự án.
- Những chỗ mình chỉ dựa vào `docs/` của dự án mà chưa mở file mã: `src/shared/map-traversal.ts`; các test hiện có (tên cụ thể); vị trí `forest-wildlife.py` đã đọc nhưng chưa thấy chỗ nào dùng ở runtime.
