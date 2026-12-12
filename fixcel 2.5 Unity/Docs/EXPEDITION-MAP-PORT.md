# Native expedition map

Source: `expedition-map.ts`, `map-raster.ts`, `map-cartography.ts`, `exploration.ts`, `village-map-buildings.ts`, `story-chapter.ts`, `adventure-controller.ts`, `magic.ts`. Web files are unchanged.

## Connected behavior

M opens/closes the north-up paused exterior map, including from another inventory panel. Near/region/far presets use 96/192/384 units; wheel zoom is anchored at the pointer and clamps 64–1536 like the source. Dragging pans, arrows pan by 20% of span, and recenter returns to the exterior player position even inside a house. Right click or pin mode places a rounded pin only on seen terrain, with the source 32-pin limit. Pins can be removed from the list and survive native world reload.

Terrain colors use the source water-depth colors, biome palette, chapter-ground family/tint, slope, contour and canopy formulas. Eight-unit discovery cells retain the source 64x64 region bit layout; unknown pixels remain transparent over the source dark background. The north-up upload reverses Unity texture rows explicitly. Region revisions invalidate only changed tiles. A 64-tile cache and incremental sampling replace expensive synchronous GUI work: a soft 2ms sampling budget and 96-sample cap per update; texture upload and an individual cold terrain sample can exceed that budget. This is not a measured whole-game frame-rate guarantee.

Outdoor discovery now runs from the ordinary gameplay update, reveals terrain/XP, and checks authored sites, nearby generated waystones/wells and eligible generated towns on the source 0.75-second cadence. Town discovery reveals the source 120-unit radius and saves the POI. The map lists discovered or hinted authored sites, rather than exposing every landmark by default. Source landmark/moon atlases and code-generated source pixel symbols are used; ley segments draw only when both endpoints of each eight-unit segment are seen and the ember is held. Public Bến Lau footprint/symbol data comes from actual source community structures (19 entries per supported seed) and requires all five footprint samples to be seen. Residential/owned-house marks, moon phase and compass/scale are connected. The source 24 village-district fallback areas are exported from `VILLAGE_DISTRICTS`; Unity draws their color-coded footprints, farm/pen/town symbols and collision-checked labels only after the center and four corners are explored. Fallbacks are suppressed when their corresponding real public building kind exists, following the web mapping.

The native map exposes the web source's Vọng Phong sight shortcuts after `summitSurveyed` is saved, centered on Cây Mẹ, Đền Chìm and Cổng Nguyệt without teleporting. At Trại Thợ Săn (L10), reading Khải's final diary page now persists `hunterTrail`, collects the Bùa Xương and Túi Cát Đỏ, reveals the Đồi Sói hint, hides those three source keepsake meshes (including the diary page), and enables the Dấu vết Khải map marker/button at the cave entrance (270, 300). Rescuing Khải hides the lead. This implements the source F3 clue milestone in native C#; the clue is also shown in the story journal. Latest scene-visibility edits have not yet been compiled or visually reviewed.

## Authoritative evidence

`Tools/export-expedition-map.mjs` obtains fixtures directly from the actual web modules. `unity-expedition-map.log` finished with exit code 0 after the final cache/input changes:

- 24,576 raster pixels across six source regions and three seeds matched RGBA exactly.
- 60 source pointer-anchored zoom cases matched.
- 41 source reveal/pin/remove/POI operations matched results, counts, revisions and ordered pin IDs/data.
- The runtime denied an unseen pin, discovered the origin site without revealing a distant site, and preserved pins/POIs/known sites through whole-world JSON reload.
- The incremental tile builder completed and its uploaded pixel rows matched the tested raster, including vertical orientation.

`Docs/expedition-map-result.json` records these scopes. Slot -1 prevents touching player save slots. `Docs/Previews/unity-map-raster.png` was inspected; it is a terrain-layer fixture preview with intentional mask gaps, not a screenshot of the complete interactive GUI.

## Still open

Manual Unity GUI check completed for the no-save full-map preview: entered Mode Test 999, pressed M, opened **Toàn rừng · xem thử**, saw the complete raster and landmark list, scrolled over the map (span changed from 1440 to 1152), and dragged to pan. Play Mode was exited without selecting or writing a world slot. This does not cover pin placement/removal, keyboard navigation (arrow/Home/+/-), district rendering/label layout, or a saved full-window capture. Live non-landmark POI discovery sources remain incomplete. Hint icons now use a cached grayscale copy of the source atlas; Unity GUI color/alpha acceptance remains open. The waystone reveal pulse is connected in code but still needs GUI timing and visibility acceptance. Full dynamic terrain/foundation/dam invalidation is not ported; native construction expansion remains paused. The web worker implementation is replaced by incremental native sampling, while tested raster results remain identical. Native save chunks use an array for Unity serialization; legacy browser arrays/object-save import is still a separate compatibility task. This group does not certify all G10 presentation or the whole game.

### Source district fallback update — 12/12/2026

The exporter now writes all 24 `VILLAGE_DISTRICTS` records and generates the source farm/pen symbols. Unity's map draws these fallback areas only after the source center-and-corners exploration gate, hides those replaced by a matching public structure, and uses source fill colors, outline, symbol category, scale threshold and label collision rule. Export completed (`EXPEDITION_MAP_EXPORTED 6 60 41`); the district overlay has not yet been accepted in Unity GUI. Follow-up source audit found outdoor discovery was wired only through tower update; it now runs during normal world play, throttles POI checks to the web's 0.75 seconds and recognizes eligible nearby towns with the source 120-unit reveal. This C# integration has not been compiled or visually accepted.

### Bản đồ khám phá — hoàn tất bổ sung phím bàn phím, GUI còn chờ nghiệm thu

Unity đã có phím mũi tên pan; nay thêm Home về vị trí người chơi và +/- zoom quanh tâm bằng đúng hàm nguồn `zoomMapAt` (64–1536, hệ số 0,8/1,25). Còn kiểm tra tương tác bằng Unity GUI, pin, render full-window và các điểm khác nêu ở EXPEDITION-MAP-PORT.md.



