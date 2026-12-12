import fs from 'node:fs';
const edit=(f,fn)=>{const p='src/openworld/'+f;fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')));};
edit('realm-world.ts',s=>{
 s="import {buildVillageWall} from './village-wall.ts';\nimport {buildVillageCurbs} from './village-curb.ts';\n"+s;
 s=s.replace("  const shopOffsets=new Map", "  {const wall=buildVillageWall(at);this.root.add(wall.root,buildVillageCurbs(at));this.dressingColliders.push(...wall.colliders);}\n  const shopOffsets=new Map");
 // Public storefronts share an open street frontage; only homes retain wood perimeter fences.
 const start=s.indexOf("     if(shop.kind!=='village_market'){"),end=s.indexOf("     if(shop.kind==='adventurer_guild')",start);
 if(start>=0)s=s.slice(0,start)+s.slice(end);
 const a=s.indexOf('   const distance=Math.hypot(yard.x,yard.z);'),b=s.indexOf('\n  }\n  this.villageActivities',a);
 if(a>=0)s=s.slice(0,a)+s.slice(b);
 s=s.replace("if(a.kind==='bench'||a.kind==='tree'){this.sprite(a.kind==='bench'?'village_bench':'nature_oak'", "if(a.kind==='bench'||a.kind==='tree'){this.sprite(a.kind==='bench'?'village_bench':'nature_maple'");return s;
});
edit('village-landscape.ts',s=>{
 const a=s.indexOf(' for(const side of [-1,1]){'),b=s.indexOf(' const street=',a);
 return s.slice(0,a)+" for(const z of [43,47,51])candidates.push({kind:'bench',x:-44,z,radius:1.1});\n for(const [x,z]of [[-53,43],[-53,51],[-45,53],[-55,47],[-43,41],[-55,-47],[-47,-55],[-43,-49]])candidates.push({kind:'tree',x,z,radius:1.3});\n"+s.slice(b);
});
