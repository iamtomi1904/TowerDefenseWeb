# Painted root weave v1

Generated with the built-in image_gen.imagegen tool, generate mode. The exact final prompt and source path are in prompt-v1.json. No CLI/API fallback was used.

Runtime master: Assets/StreamingAssets/Fixcel25D/art-redraws/root-weave-v1.png, 1254×1254 RGB. SHA256: 256D2AB910ACDE015F97AEF6C9EC772615DC0659D2EA36E29332F84CD0E76C78. The generated PNG was copied byte-for-byte; the original is retained in the Codex generated_images folder. No master crop, warp or resampling.

NativeRootWeave applies this top-down painted material with world-sized UVs to a deck and curved, braided roots. Mirrored texture wrapping handles tile boundaries; a shared mip chain with Point filtering reduces distant aliasing. Length changes regenerate the geometry rather than stretching a single bridge illustration. The current bank-to-bank sloped placement deliberately replaces the initial fixed 12-unit primitive chain according to the user's follow-up requests.

Inspected native captures: Docs/Previews/unity-root-bridge.png, unity-root-bridge-cast.png and unity-root-bridge-night.png. Current checks: unity-bridge-placement-final.log, bridge-placement-result.json. Free rotation/length/endpoints, bank validity, native walking and save/expiry are checked separately from visual inspection. Legacy source anchor comparisons do not certify the new visible geometry as unchanged.

Whole-scene/manual/EXE art acceptance is still separate work. See Docs/ART-DIRECTION.md for the standard applied to new assets and Docs/ROOT-BRIDGE-PORT.md for current controls and bounds.
