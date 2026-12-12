import fs from 'node:fs/promises';
let p='src/openworld/public-building-art.ts',s=await fs.readFile(p,'utf8');s=s.replace('PUBLIC_ART_SIZES={','PUBLIC_ART_SIZES={village_weapon_shop:320,village_tool_shop:320,village_general_shop:320,village_seed_shop:320,');await fs.writeFile(p,s);
p='scripts/build-public-building-art.mjs';s=await fs.readFile(p,'utf8');s=s.replace("prompt:base==='village_trade_market'", "prompt:base.endsWith('_shop')?'docs/art-map-upgrade/shop-building-prompts.json':base==='village_trade_market'");await fs.writeFile(p,s);
