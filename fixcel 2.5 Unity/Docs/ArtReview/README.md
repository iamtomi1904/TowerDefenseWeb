# Building art alignment review

## Fixed orthographic projection

A renderer bug was found after the initial art review: house view/quadrant was selected from camera position relative to each building. With an orthographic fixed camera, all view rays are parallel. Camera translation therefore must not select a different building facade or billboard plane.

NativeGroundedBuilding now selects its quadrant from the fixed world view direction, transformed as a vector into parent space. At the usual Bến Lau focus the old method chose a different quadrant for 14 of 34 houses. This correction applies to all 34 live houses and preserves footprint dimensions, map coordinates, original art and source camera angle.

See ../fixed-building-projection-result.json and unity-fixed-building-projection-final.log. Three seeds/102 building definitions retain their 408 original geometric view samples. Live testing checked 170 camera translations with no texture/frame/vertex changes. The renderer's plane axes remain aligned with the camera.

## Redrawn weapon-shop view

Drafts 01 and 02 are rejected and are not loaded. Draft 03 was painted by built-in imagegen over a deterministic architectural sketch, then measured against the true 6×8-unit footprint. The final candidate is bound to village_weapon_shop_r1 in Unity.

- weapon-shop-projection-sketch.svg/png: architectural guide, not a game asset.
- weapon-shop-draft-03.png: copied generated output.
- weapon-shop-draft-03-prompt.json: exact prompt and tool mode.
- weapon-shop-draft-03-fit.json: alpha-foundation contour fit (742 samples).
- ../../Assets/StreamingAssets/Fixcel25D/building-redraws/village_weapon_shop_r1.png: runtime image.
- ../../Assets/StreamingAssets/Fixcel25D/building-redraws.json: uniform image scale and measured contact corner.

Measured edge slopes are +0.49149 and -0.49271 (target ±0.5). Painted foundation corners fit the projected world footprint with maximum error 0.07885 world units (0.12 tolerance, tile size 2). The PNG is copied byte-for-byte: no image stretch, warp, crop or resampling. The uniform sprite size is set from the actual painted footprint; no anisotropic correction is used. The old normal map is disabled for this replacement because it depicts different art. The new view still needs broader lighting/art acceptance; this is not a claim that all house views have been redrawn.

Original texture files are byte-identical to current web source, verified in ../building-original-art-integrity.json. Web source and fountain statue are not modified.

## Remaining

Other legacy images still need their painted wall-ground corners and foundation directions reviewed. The old building-grid-alignment.json compares legacy calibration points, not audited painted wall corners; it is not a pixel-accurate acceptance test. A global rotation of terrain cannot align independently inconsistent painted edge angles. House footprints, yards, roads and the camera remain on the original world grid.


## Cabin group added

The four cabin views have now been redrawn and calibrated together for all seven original house_cabin placements. See cabins/README.md, cabins/prompts.json and ../cabin-redraw-result.json. Eight live buildings now use separate calibrated drawings (seven cabins and the weapon shop). Other families remain to review. The original PNG files are still retained; no old source image is overwritten.


## Residential grid alignment — 2026-12-08

All 14 current residential placements now use calibrated replacement artwork: seven cabins, three huts and four stone houses. Hut and stone families add eight logical views; three right-hand views use rigid whole-sprite UV reflection of a selected painting, without stretching pixels. Five unique paintings were selected for this group. Exact prompts and provenance are in Docs/ArtReview/residential/prompts.json.

The fixed orthographic view direction determines the building view, independently of camera position. Painted foundation axes follow the 2:1 terrain projection. Source width/depth are retained, including fractional tile sizes; this does not snap every foundation corner to an integer terrain intersection. Public/service/farm buildings remain pending visual replacement.

Unity batch verification completed with exit code 0: FIXED_BUILDING_PROJECTION_PASSED (102 source buildings, 34 live, 170 pan samples), RESIDENTIAL_REDRAWS_PASSED (14 residences, seven new live placements, eight new logical views, max new contact error 0.087027 world units). Reviewed all seven new live screenshots. HUT_WINDOW_REGIONS_PASSED: 32 GPU probes and four legacy false-glow controls; authored pane regions prevent golden straw from emitting at night.

Calibration audit: contour endpoint search now allows 12 pixels while retaining the 3-pixel fitted contour residual and 0.12-world contact acceptance. Cabin maximum measured error is now 0.092193 (supersedes the earlier 0.075441 endpoint estimate); all four cabin views still pass. The weapon-shop independent endpoint estimator was not included in this audit.

Evidence: unity-residential-redraws.log; Docs/residential-redraw-result.json; Docs/hut-window-region-result.json; Docs/Previews/Residential/unity-residence-0.png through -6.png. unity-hut-night.png is a 20:00 capture. The older-named unity-hut-day.png has noon scene lighting but the probe left the window clock at 20:00; do not use it as evidence of daytime window scheduling. GPU probes independently verify the 18:00–23:00 window schedule.

Whole-game native parity, remaining public artwork, interiors, quests, combat and final acceptance remain unfinished. This is a residential exterior group, not full-game completion.

## Tòa thị chính căn lưới — 2026-12-08

Đã cài bốn hướng ảnh mới của tòa thị chính, giữ mặt bằng 12×10, không ép méo ảnh. Unity kiểm tra bốn hướng đạt, sai số chân nền tối đa 0.107294 world; xem Docs/ArtReview/civic/README.md, prompts.json và civic-redraw-result.json. Chưa hoàn thành các công trình còn lại hay toàn game.
