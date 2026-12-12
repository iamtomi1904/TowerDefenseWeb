import fs from 'node:fs/promises';
for(const p of ['tests/openworld-architecture-colliders.test.mjs','tests/openworld-public-building-art.test.mjs']){let s=await fs.readFile(p,'utf8');s=s.replace("['weapon_shop','tool_shop'","['church','barracks','adventurer_guild','weapon_shop','tool_shop'");await fs.writeFile(p,s);}
