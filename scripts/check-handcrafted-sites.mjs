import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
import {worldSites} from '../src/openworld/world-sites.ts';
import {caveSites} from '../src/openworld/cave-sites.ts';
import {LandmarkField} from '../src/openworld/landmarks.ts';
import {chapterRingAt} from '../src/openworld/difficulty.ts';

export function chapterField(seed=20261125){return new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2,chapterOne:true,maxHeight:16,hasRiver:true},seed);}
export function auditHandcraftedSites(field=chapterField()){
 const raw=new TerrainField({...field.preset,chapterOne:false},field.seed),landmarks=new LandmarkField(field),waterKinds=new Set(['lake','bridge','waterfall','swamp']),rows=[];
 const storyDoor=p=>p.kind==='cave'&&(HANDCRAFTED_SITES.some(s=>s.kind==='cave'&&s.x===p.x&&s.z===p.z)||p.x===270&&p.z===300);
 for(const site of HANDCRAFTED_SITES){
  const radius=site.flatRadius||site.areaRadius,heights=[];let submerged=0;
  for(let dz=-radius;dz<=radius;dz+=2)for(let dx=-radius;dx<=radius;dx+=2){if(Math.hypot(dx,dz)>radius)continue;const x=site.x+dx,z=site.z+dz,y=field.groundHeightAt(x,z);heights.push(y);if(y<field.waterLevelAt(x,z))submerged++;}
  if(!heights.length)heights.push(field.groundHeightAt(site.x,site.z));
  const y=field.groundHeightAt(site.x,site.z),span=Math.max(...heights)-Math.min(...heights),waterFraction=submerged/heights.length,channel=field.watercourseAt(site.x,site.z),streamEdge=channel.distance-channel.width;
  const candidates=[...worldSites(field.seed,site.x,site.z,field),...landmarks.around(site.x,site.z),...caveSites(field.seed,site.x,site.z,field).map(p=>({...p,id:'cave:'+p.x+':'+p.z,kind:'cave'})),...field.towns.around(site.x,site.z).filter(p=>field.townEligible(p)).map(p=>({...p,kind:'town'}))];
  const intentional=p=>site.reuse===p.id||site.code==='L03'&&p.id==='town:origin'||site.kind==='cave'&&p.kind==='cave'&&p.x===site.x&&p.z===site.z||site.code==='L14'&&p.kind==='cave'&&p.x===270&&p.z===300;
  const closest=candidates.filter(p=>!intentional(p)&&!storyDoor(p)).map(p=>({id:p.id,distance:Math.hypot(p.x-site.x,p.z-site.z)})).sort((a,b)=>a.distance-b.distance)[0];
  // Hydrology's noise-gradient distance is an approximation, and can point below an uplifted
  // plateau. Check the actual submerged terrain cells as well, rather than calling rock a stream.
  const searchRadius=Math.max(100,site.flatRadius+24);let surfaceWaterDistance=Infinity;
  for(let dz=-searchRadius;dz<=searchRadius;dz+=2)for(let dx=-searchRadius;dx<=searchRadius;dx+=2){const distance=Math.hypot(dx,dz);if(distance>=surfaceWaterDistance||distance>searchRadius)continue;const x=site.x+dx,z=site.z+dz;if(field.groundHeightAt(x,z)<field.waterLevelAt(x,z))surfaceWaterDistance=distance;}
  let edgeStep=0,introducedEdgeStep=0;if(site.flatRadius)for(let i=0;i<32;i++){const angle=i*Math.PI/16,r=site.flatRadius;for(let d=-2;d<site.blend;d+=2){const ax=site.x+Math.cos(angle)*(r+d),az=site.z+Math.sin(angle)*(r+d),bx=site.x+Math.cos(angle)*(r+d+2),bz=site.z+Math.sin(angle)*(r+d+2),change=Math.abs(field.groundHeightAt(ax,az)-field.groundHeightAt(bx,bz)),before=Math.abs(raw.groundHeightAt(ax,az)-raw.groundHeightAt(bx,bz));edgeStep=Math.max(edgeStep,change);if(change>before+1e-6)introducedEdgeStep=Math.max(introducedEdgeStep,change);}}
  const exceptions=[],issues=[];
  if(site.reuse||site.y===0)exceptions.push('Nền gốc / cao độ 0 được chốt tại §3.4; giữ ít nhất một phần bậc trên nước.');
  const minHeight=site.reuse||site.y===0?field.preset.waterLevel+.1:field.preset.waterLevel+.5;
  if(!waterKinds.has(site.kind)&&y<minHeight-1e-6)issues.push('Tâm dưới ngưỡng đất khô');
  if(site.flatRadius&&span>.85+1e-6)issues.push('Nền chênh quá một bậc');
  if(!waterKinds.has(site.kind)&&waterFraction>.1)issues.push('Nước chiếm quá 10% nền');
  if(site.flatRadius&&!waterKinds.has(site.kind)&&surfaceWaterDistance<site.flatRadius+6)issues.push('Nước mặt quá gần nền');
  if(closest&&closest.distance<site.flatRadius+20)issues.push('Site procedural quá gần');
  if(site.flatRadius&&!['tower','mountain'].includes(site.kind)&&introducedEdgeStep>1.7+1e-6)issues.push('Nền tạo mép mới vượt hai bậc');
  if(site.biome&&field.biomeAt(site.x,site.z).id!==site.biome)issues.push('Sai biome tại tâm');
  if(site.danger!==undefined&&chapterRingAt(site.x,site.z).id<site.danger)issues.push('Độ khó thấp hơn mức địa danh');
  rows.push({code:site.code,name:site.name,x:site.x,z:site.z,center:y,flatSpan:span,waterPercent:waterFraction*100,biome:field.biomeAt(site.x,site.z).id,streamEdge,surfaceWaterDistance:Number.isFinite(surfaceWaterDistance)?surfaceWaterDistance:null,nearestProcedural:closest??null,edgeStep,introducedEdgeStep,ring:chapterRingAt(site.x,site.z).id,exceptions,issues});
 }
 return {seed:field.seed,chapterOne:true,generationVersion:2,scope:'Terrain/foundations only; does not prove sprite colliders, swimming or interior access.',passed:rows.every(r=>!r.issues.length),rows};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const report=auditHandcraftedSites();await fs.mkdir('docs/validation-final',{recursive:true});await fs.writeFile('docs/validation-final/handcrafted-sites.json',JSON.stringify(report,null,2)+'\n');
 console.table(report.rows.map(r=>({code:r.code,y:r.center.toFixed(2),span:r.flatSpan.toFixed(2),water:r.waterPercent.toFixed(1)+'%',biome:r.biome,streamModel:r.streamEdge.toFixed(1),waterEdge:r.surfaceWaterDistance?.toFixed(1)??'>100',nearest:r.nearestProcedural?.distance.toFixed(1),ring:r.ring,issues:r.issues.join('; ')})));
 if(!report.passed)process.exitCode=1;
}
