Latest update: all 319/319 illustrations exist. Created the remaining 62 individual images using built-in image_gen; cleaned wood_bow, rough_axe and duck feather backgrounds; corrected badger claws and removed the uncrafted glass container from catfish mucus. Actual continued prompts: continued-prompts.json; revisions: continued-revisions.json. Production: public/openworld-art/v6/*.png. Earlier quota and missing-image notes below are historical. Wildlife has codex illustrations, not animated world sprites or AI.

# Forest catalog illustration pack

Update 26/11/2026: catalog now has 314 designs (47 nature + 3 terrain + 20 wildlife + 40 animal materials + the existing other categories). 60 wildlife/material images are pending in addition to the two missing furnishings. Overall 257/319 illustrations exist including five auxiliary images; no new image-generation calls or API fallback were run. The older 254/259 totals below describe the original pack. Live forest derivatives for all 47 nature subjects are in public/openworld-art/v6/world; build-live-forest.mjs grounds each existing illustration at the sprite origin.

- Mode: built-in image_gen; one generation request per individual illustration.
- 254 catalog illustrations: 50 nature, 100 raw, 50 processed, 20 tools/weapons, 16 clothes, 3 homes, 15 furnishings.
- 5 additional illustrations: one slime core and four distinct blueprint parchments.
- Production PNG files: public/openworld-art/v6/*.png (320 × 320, alpha preserved).
- Original source files: assets/openworld/v6/*-source.png. Originals from the generation tool are also retained in its default generated_images location.
- Exact submitted prompts: used-prompts.json, including the actual replacement-log prompt and extra prompts. prompts.json is the reproducible catalog prompt plan; extra-prompts.json and wood-prompt.txt record the additional/custom requests.
- Each catalog entry has its own image path. No source image is used as an icon for a different entry. The same item illustration can appear in its bag slot, ground pickup, recipe and codex detail.
- Preparation: node scripts/save-forest-art.mjs ITEM_ID SOURCE_FILE copies the selected source and normalizes a transparent thumbnail. It does not synthesize alternate items from the source.
- Verification: node scripts/check-forest-art.mjs checks existence, size, transparency and distinct PNG hashes; art-audit.json holds the result.
- Visual QA sheets: node scripts/preview-forest-art.mjs creates qa/*.png without changing the original or production images.

Current generation status: 257/259 created. Missing: furn_soaking_vat and furn_stone_bench. Background cleanup remains for wood_bow and rough_axe. pending-image-tasks.json records the exact remaining requests and references. Built-in tool quota resets at 2026-11-26 16:10 Asia/Bangkok. CLI/API fallback has not been authorized or run.
