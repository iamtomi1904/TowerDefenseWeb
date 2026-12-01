import fs from 'node:fs/promises';
import {TerrainField}from '../src/openworld/terrain.ts';
import {caveSites}from '../src/openworld/cave-sites.ts';
const preset={forestLandscape:true,tileSize:2,stepHeight:.85,waterLevel:-.25,spawnHeight:0,spawnFlatRadius:14,maxHeight:16};
const seeds=[20261125,42,997,8139,117];const report=[],panels=[];
for(let si=0;si<seeds.length;si++){
 const seed=seeds[si],f=new TerrainField(preset,seed),start=performance.now(),size=60,offset=30,seen=new Set(['0,0']),queue=[[0,0]];let water=false,cave=false;
 for(let i=0;i<queue.length;i++){const [x,z]=queue[i],h=f.heightAt(x*2+1,z*2+1);if(h<preset.waterLevel)water=true;if(Math.hypot(x*2+1-16,z*2+1+6)<5)cave=true;
  for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,key=nx+','+nz;if(Math.abs(nx)>offset||Math.abs(nz)>offset||seen.has(key))continue;const nh=f.heightAt(nx*2+1,nz*2+1);if(Math.abs(nh-h)>1)continue;seen.add(key);queue.push([nx,nz]);}
 }
 if(!water||!cave)throw Error(`${seed}: camp route missing (water ${water}, cave ${cave})`);
 const colors={coast:'#acbd9e',temperate:'#73bf4b',taiga:'#d5e4e7',dry:'#d6bd74',wetland:'#5c7947',highland:'#9c9f8b'};let svg='';
 for(let z=0;z<80;z++)for(let x=0;x<80;x++){const wx=(x-40)*16,wz=(z-40)*16,h=f.heightAt(wx,wz),color=h<preset.waterLevel?(h<-2?'#367d88':'#76aaa7'):colors[f.biomeAt(wx,wz).id];svg+=`<rect x="${x*3}" y="${z*3}" width="3" height="3" fill="${color}"/>`;}
 const sites=caveSites(seed,0,0,f);for(const d of sites)svg+=`<circle cx="${120+d.x/16*3}" cy="${120+d.z/16*3}" r="2" fill="#e76437"/>`;
 panels.push(`<g transform="translate(${si*250},22)">${svg}<circle cx="120" cy="120" r="2" fill="white"/></g><text x="${si*250+6}" y="16" fill="white">Seed ${seed}</text>`);
 report.push({seed,reachableCells:seen.size,campToWater:water,campToCave:cave,sampledCaveDoors:sites.length,checkMs:Math.round(performance.now()-start)});
}
await fs.mkdir('docs/validation-v31',{recursive:true});await fs.writeFile('docs/validation-v31/world-check.json',JSON.stringify(report,null,2));await fs.writeFile('docs/validation-v31/five-seeds.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1250" height="270" style="background:#18201d;font:12px sans-serif">${panels.join('')}</svg>`);console.log(JSON.stringify(report));
