# Market foundation redraw

Built-in image_gen used for three non-destructive drafts. Prompt texts and original outputs are retained here. The reference guide is generated directly from the intended fixed-camera projection, width16 depth20.

All three candidates currently fail foundation calibration. Draft02 slopes: +0.491/-0.453; draft03: +0.506/-0.533. Draft03 maximum world fit error0.573, required <=0.12. None is bound in building-redraws.json. The original market anchor defect remains open.

Run `python Tools/calibrate-market-redraw.py draft-03.png` to reproduce rejection. The tool measures alpha contour and never warps/resamples the PNG; rejected candidates cannot update runtime metadata.


Fourth built-in image_gen candidate: draft-04.png, exact request retained in prompt-04.txt. Rejected: measured slopes +0.410/-0.428, maximum world fit error 1.117; required projection +/-0.5 and error <=0.12. Original alpha retained, no warp/resample, no runtime replacement. Generated output provenance: exec-36c509b3-d825-4479-a84d-0a6737db4beb.png.

Fifth built-in image_gen candidate: draft-05.png, prompt-05.txt. Rejected: slopes +0.456/-0.429, maximum world contact error 1.402 (limit 0.12). It is retained for art review only, not bound to runtime. Original generated PNG copied byte-for-byte, no resampling or warping. Provenance: exec-5955feb1-95e1-4d1c-9ff1-590186cb5969.png. Added Editor BuildingGridReview.RunMarket to capture the actual market against its intended footprint independently of the weapon shop. Repeated free-form generation has not met the geometric constraint; do not describe this draft as a fixed house.


Draft 06 was generated from the source-style and footprint references but rejected (base slope +0.325/-0.241; contact error 2.70/4.14 world). Draft 07 was authored in pixel-space by `Tools/draw-market-redraw.py`; the calibration tool accepts it at width 16/depth 20 with slopes +0.5000/-0.5000, max projected contact error 0.0063 world and contour residual 0.504 px. It is installed as `Assets/StreamingAssets/Fixcel25D/building-redraws/village_trade_market_r1.png` through the existing redraw manifest; source art remains unchanged. The Editor capture `unity-market-redraw-review.log` could not start because Unity reported the `com.unity.editor.headless` entitlement unavailable (exit 198), so actual in-game appearance and packaging are still pending.
