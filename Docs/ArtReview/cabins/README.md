# Cabin redraw group

Built-in imagegen was used to paint four views over deterministic architectural sketches. The selected PNGs are copied byte-for-byte into Assets/StreamingAssets/Fixcel25D/building-redraws; there is no image crop, warp or resampling. Only the uniform sprite size and the painted front ground corner are calibrated. The source map, plots, collider snapshot and logical footprint dimensions are retained.

| Runtime view | Source map key | New drawing | Footprint |
|---|---|---|---|
| 0 | house_cabin.png | front, left gable | 9.18 × 6.426 |
| 1 | house_cabin_r1.png | front, right gable | 6.426 × 9.18 |
| 2 | house_cabin_r3.png | rear, left gable | 9.18 × 6.426 |
| 3 | house_cabin_r2.png | rear, right gable | 6.426 × 9.18 |

The legacy filename suffixes are kept as lookup keys. The sketches follow the actual footprint and renderer view; rear drawings do not put an entrance on the back of the house. A steep gable is used so the far roof plane is hidden at the source camera's 30-degree elevation. Earlier low-pitch drafts were rejected rather than installed. The first front-right candidate also failed the foundation measurement; its replacement was edited from the passing rear-right geometry.

Selected assets and prompts:
- house_cabin-candidate.png
- house_cabin_r1-candidate.png
- house_cabin_r3-candidate.png
- house_cabin_r2-candidate.png
- prompts.json (exact built-in tool prompts)
- group-fit.json and per-view *-fit.json (measured foundation contours)

All four final candidates passed slope ±0.5 (±.025 tolerance), ≤3-pixel contour residual, and ≤.12-world-unit projected footprint fit. The maximum fit error among these cabins is .075441 world units. These limits validate the measured foundation, not every artistic detail or pixel-perfect whole-game parity.

Unity validation: unity-cabin-redraws.log exited 0. All seven original cabin placements use the new art, covering four views. Their source footprint dimensions remain unchanged, including odd-quarter width/depth swaps. The shared fixed-projection check still passes 102 definitions / 408 source view samples and 170 live camera pans. Eight live placements are now calibrated redraws: seven cabins plus the weapon shop. Maximum measured projected contact error across them is .07885 world units.

All seven runtime previews in Docs/Previews/Cabins were visually inspected. Other house families (hut, stone house), public buildings, their old painted perspectives and the broader Unity port remain incomplete. Logical footprints are retained from the web; this is not a claim that their fractional dimensions now occupy an integer number of terrain tiles.

Reproduce the measurement/installation from the selected saved PNGs:
- python Tools/calibrate-cabin-redraws.py

The script installs the whole four-view group only after every candidate passes. It preserves other building redraw entries. Tools/calibrate-weapon-shop-redraw.py also preserves this group. The old normal maps are disabled for all new images because they depict different artwork; a dedicated new normal-map/lighting acceptance pass remains.


## Residential grid alignment — 2026-12-08

All 14 current residential placements now use calibrated replacement artwork: seven cabins, three huts and four stone houses. Hut and stone families add eight logical views; three right-hand views use rigid whole-sprite UV reflection of a selected painting, without stretching pixels. Five unique paintings were selected for this group. Exact prompts and provenance are in Docs/ArtReview/residential/prompts.json.

The fixed orthographic view direction determines the building view, independently of camera position. Painted foundation axes follow the 2:1 terrain projection. Source width/depth are retained, including fractional tile sizes; this does not snap every foundation corner to an integer terrain intersection. Public/service/farm buildings remain pending visual replacement.

Unity batch verification completed with exit code 0: FIXED_BUILDING_PROJECTION_PASSED (102 source buildings, 34 live, 170 pan samples), RESIDENTIAL_REDRAWS_PASSED (14 residences, seven new live placements, eight new logical views, max new contact error 0.087027 world units). Reviewed all seven new live screenshots. HUT_WINDOW_REGIONS_PASSED: 32 GPU probes and four legacy false-glow controls; authored pane regions prevent golden straw from emitting at night.

Calibration audit: contour endpoint search now allows 12 pixels while retaining the 3-pixel fitted contour residual and 0.12-world contact acceptance. Cabin maximum measured error is now 0.092193 (supersedes the earlier 0.075441 endpoint estimate); all four cabin views still pass. The weapon-shop independent endpoint estimator was not included in this audit.

Evidence: unity-residential-redraws.log; Docs/residential-redraw-result.json; Docs/hut-window-region-result.json; Docs/Previews/Residential/unity-residence-0.png through -6.png. unity-hut-night.png is a 20:00 capture. The older-named unity-hut-day.png has noon scene lighting but the probe left the window clock at 20:00; do not use it as evidence of daytime window scheduling. GPU probes independently verify the 18:00–23:00 window schedule.

Whole-game native parity, remaining public artwork, interiors, quests, combat and final acceptance remain unfinished. This is a residential exterior group, not full-game completion.
