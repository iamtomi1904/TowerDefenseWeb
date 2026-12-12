import fs from 'node:fs/promises';
for(const p of ['tests/openworld-architecture-colliders.test.mjs','tests/openworld-public-building-art.test.mjs']){
 let s=await fs.readFile(p,'utf8');s=s.replace("['village_market','town_hall'","['weapon_shop','tool_shop','general_shop','seed_shop','village_market','town_hall'");if(p.includes('public-building-art'))s=s.replace("['watchtower','town_hall'","['weapon_shop','tool_shop','general_shop','seed_shop','watchtower','town_hall'");await fs.writeFile(p,s);
}
