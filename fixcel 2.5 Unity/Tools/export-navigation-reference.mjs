import fs from 'node:fs/promises';import path from 'node:path';import {root,load} from './web-export-runtime.mjs';
const {findRoute}=await load('navigation');const cases=[];
for(let scenario=0;scenario<6;scenario++)for(const from of [{x:0,z:0},{x:-.5,z:-.5},{x:2.3,z:-3.7}])for(const to of [{x:8,z:6},{x:-9,z:3},{x:0,z:0},{x:70,z:0}]){
 const world={waterLevel:0,heightAt:(x,z)=>scenario===3?Math.floor(x/3)*1.2:scenario===4?(x>3?4:0):0,blocked:(x,z,r)=>scenario===1?Math.abs(x-3)<.4&&Math.abs(z)<4:scenario===2?Math.abs(x)<.7&&Math.abs(z-1)<.7:false,...(scenario===5?{preferred:(x,z)=>Math.abs(z)<.5||Math.abs(x-8)<.5}:{})};
 for(const maxNodes of [25,1800]){const route=findRoute(from,to,world,.3,maxNodes);cases.push({scenario,from,to,maxNodes,hasRoute:route!==null,route});}
}await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/navigation.json'),JSON.stringify({cases}));console.log('NAVIGATION_REFERENCE',cases.length);
