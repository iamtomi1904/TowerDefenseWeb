# Thiên Cầu Tháp Canh Đổ — native C#

Source: `watchtower.ts`, `puzzles.ts`, `chapter-gameplay.ts`, `chapter-interface.ts`, `story-world.ts`, `adventure-session.ts`, and `exploration.ts` in the web source. Web files remain unchanged.

## Connected commands

- E/G on the actual summit opens the ghost page at 19:00–05:00, otherwise the armillary page. Summit bounds and height match `onTowerSummit`, including strict X/Z edges and the 0.3 height tolerance.
- The ghost clue is recorded persistently. The three rings start at 3/6/5, rotate by one eighth turn and solve at 5/5/5. Unsolved rings reset when leaving 40 units. Each command checks the current outdoor/alive/summit context.
- Solving shows the original cache and light path. The player must reach the original chest and open it, then collect the actual ground quest item. Opening also records the L07 diary page. The shard uses the story pouch, consumes no bag slot, grants Thạch through existing story unlocks, and cannot be duplicated by reopening/reloading.
- Lighting the signal records the flag and reveals 200 units using the original eight-unit discovery cells and 64x64 region bit layout. The current map list marks explored sites and reports discovered cells. A native fog canvas/pins/POI interface is now connected; see EXPEDITION-MAP-PORT.md for its tested scope and remaining UI differences.
- Rings, ghost/cache/signal flags, diary pages, discovery chunks, uncollected ground shard and collected story shards persist through native whole-world saves.

## Presentation

`export-tower-visuals.mjs` builds the original source L07 group for all three supported seeds and matches dynamic meshes to existing exported geometry hashes/matrices. Seventeen authored parts are identified: crystal, three indicators, chest, beam cylinder, nine moving motes, impact ring and signal. They are removed from static batching and rendered with their original geometry/material metadata. The state gate prevents the solved cache/path from appearing before solving and hides it after opening. Indicator positions, crystal emission, path-mote interpolation, impact animation and flame motion/color follow source formulas. The original geometry and pixel art are retained. Rerun this metadata exporter when regenerating scene snapshots; its index metadata must correspond to those snapshots.

`ExactScene.CreateDynamicObject` preserves the source vertex positions, winding reflection, normals, vertex colors, UV/normal UV and emission channels. Source signal coloration has a dedicated shader; impact uses the corresponding additive pass.

## Evidence and limits

Latest `unity-tower-puzzle.log` finished with exit code 0: 610 source ring operations, 100 summit boundary cases, four source discovery byte layouts, and a native real-terrain command flow covering ghost/rings/signal/cache/story-pouch pickup/save. The check reloads both before and after pickup and verifies no duplication. It also checks twelve cache/path parts are hidden before solving, shown after solving and hidden after opening. No user save slots are written (slot -1).

`Docs/Previews/unity-tower-puzzle.png` was visually inspected. The tower is still too dark in the nighttime rendering; the fixed-camera view also obscures portions of the rear cache/beam behind tower geometry. These remain presentation issues. The test scripts position/time and invoke the command paths; it is not a manual stair climb or mouse/keyboard/UI acceptance. The earlier traversal checks cover their own movement scope. Ghost dialogue is connected, but the dynamic ghost actor has not yet been ported. Other diary-page sources, diary treasure, full map UI acceptance and remaining shard/boss/cave gameplay remain open.

Native discovery storage uses an array of base64 chunks for Unity serialization; full web-save compatibility, source pins/POI migration and legacy browser discovery arrays are not claimed here.
