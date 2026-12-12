import {ruinGroundBlend} from './ruin-ground.ts';
import {inMoonGateGarden} from './moon-gate-garden-plan.ts';
import {oldBridgeVegetation} from './chapter-crossings.ts';
import {SITE_VISUAL_DESIGNS} from './site-visual-designs.ts';
import {villageCourtyards} from './village-foundations.ts';
import type {BiomeId} from './biome.ts';
import {smoothstep} from './noise.ts';
import {inSilverLake,fallsVegetation,SILVER_FALLS} from './chapter-waterworks.ts';

export const beaconPulse=(elapsed:number)=>Math.sin(elapsed*6);
export const BEACON_RADIUS=25;
export const beaconNight=(hour:number)=>hour>=19||hour<5;

export interface HandcraftedSite {
  visualRadius?:number;heroRadius?:number;fadeRadius?:number;visualTier?:'S'|'A'|'B';palette?:readonly string[];
  id:string; code:string; name:string; x:number; z:number;
  /** A clearing is distinct from the area of a lake, swamp or mountain. */
  flatRadius:number; areaRadius:number; blend:number; y?:number; heightBias?:number;
  waterBias?:number; biome?:BiomeId; biomeRadius?:number; danger?:0|1|2|3|4;
  kind:'beacon'|'cave'|'village'|'meadow'|'circle'|'tower'|'lake'|'bridge'|'camp'|'waterfall'|'mountain'|'swamp'|'temple'|'hill'|'mother'|'gate'|'hollow'|'well'|'garden'|'floating'|'moon';
  reuse?:string; quest?:string; mapIcon:number;
}
type Input=Omit<HandcraftedSite,'id'|'areaRadius'|'blend'|'mapIcon'> & Partial<Pick<HandcraftedSite,'areaRadius'|'blend'>>;
const site=(s:Input,i:number):HandcraftedSite=>({...s,...SITE_VISUAL_DESIGNS[s.code],id:'lm:'+s.code.toLowerCase(),areaRadius:s.areaRadius??Math.max(12,s.flatRadius),blend:s.blend??10,mapIcon:i});
/** Spec v4 §3. One data source for terrain workers, game, map and validation. */
export const HANDCRAFTED_SITES:readonly HandcraftedSite[]=( [
  {code:'L01',name:'Đèn Hiệu Khởi Nguyên',x:0,z:0,flatRadius:0,areaRadius:18,kind:'beacon',reuse:'origin',quest:'main:01_ember'},
  {code:'L02',name:'Hang Rễ Cổ',x:16,z:-8,flatRadius:0,areaRadius:6,kind:'cave',reuse:'cave:16:-8'},
  {code:'L03',name:'Làng Bến Lau',x:-80,z:0,flatRadius:0,areaRadius:36,kind:'village',reuse:'town:origin',quest:'main:02_village'},
  {code:'L04',name:'Thung Lũng Bình Minh',x:70,z:50,y:0,flatRadius:26,blend:10,areaRadius:35,kind:'meadow',quest:'main:03_roof'},
  {code:'L05',name:'Đồng Hoa Lam Tinh',x:116,z:80,flatRadius:10,areaRadius:24,kind:'meadow'},
  {code:'L06',name:'Vòng Đá Khởi Nguyên',x:-18,z:-172,flatRadius:16,biome:'temperate',biomeRadius:30,kind:'circle',quest:'main:05_circle'},
  {code:'L07',name:'Tháp Canh Đổ',x:-268,z:-260,flatRadius:10,kind:'tower'},
  {code:'L08',name:'Hồ Gương Trăng',x:-220,z:80,flatRadius:0,areaRadius:40,blend:12,waterBias:-3,kind:'lake'},
  {code:'L09',name:'Cầu Đá Cổ',x:142,z:-24,flatRadius:0,areaRadius:12,kind:'bridge'},
  {code:'L10',name:'Trại Thợ Săn',x:200,z:-160,flatRadius:14,blend:18,areaRadius:22,kind:'camp'},
  {code:'L11',name:'Thác Tơ Bạc',x:348,z:-232,flatRadius:0,areaRadius:64,visualRadius:14,heroRadius:64,fadeRadius:92,biome:'temperate',biomeRadius:145,kind:'waterfall'},
  {code:'L12',name:'Núi Vọng Phong',x:380,z:-360,flatRadius:60,areaRadius:70,blend:20,heightBias:8,biome:'highland',biomeRadius:80,kind:'mountain'},
  {code:'L12b',name:'Hang Tinh Thạch',x:420,z:-380,flatRadius:4,areaRadius:8,kind:'cave'},
  {code:'L13',name:'Đầm Lầy Sương Mục',x:-470,z:450,flatRadius:0,areaRadius:90,biome:'wetland',biomeRadius:110,danger:4,kind:'swamp'},
  {code:'L13b',name:'Đền Chìm',x:-458,z:474,flatRadius:18,biome:'wetland',biomeRadius:110,danger:4,kind:'temple',quest:'main:08_rot'},
  {code:'L14',name:'Đồi Sói',x:260,z:300,flatRadius:8,areaRadius:28,kind:'hill'},
  {code:'L15',name:'Cây Mẹ',x:0,z:-566,flatRadius:45,blend:18,areaRadius:55,danger:4,biome:'temperate',biomeRadius:80,kind:'mother',quest:'main:10_heart'},
  {code:'L16N',name:'Cổng Bắc · Rừng Thông Tuyết',x:80,z:-630,flatRadius:8,biome:'taiga',biomeRadius:95,kind:'gate'},
  {code:'L16E',name:'Cổng Đông',x:595,z:-22,flatRadius:8,kind:'gate',quest:'main:11_second_light'},
  {code:'L16S',name:'Cổng Nam',x:0,z:630,flatRadius:8,kind:'gate'},
  {code:'L16W',name:'Cổng Tây',x:-619,z:26,flatRadius:8,kind:'gate'},
  {code:'L17',name:'Hốc Mộc Linh',x:40,z:-90,flatRadius:12,areaRadius:20,kind:'hollow',quest:'main:04_spirits'},
  {code:'L18',name:'Giếng Thì Thầm',x:-150,z:-60,flatRadius:6,kind:'well'},
  {code:'L19',name:'Vườn Người Hóa Mộc',x:-284,z:168,flatRadius:12,areaRadius:24,kind:'garden'},
  {code:'L20',name:'Rừng Đá Lơ Lửng',x:232,z:-314,flatRadius:12,areaRadius:28,kind:'floating'},
  {code:'L21',name:'Cổng Nguyệt',x:-200,z:-420,flatRadius:29,blend:12,areaRadius:42,danger:4,kind:'moon'},
  {code:'L22',name:'Hồ Bạc',x:224,z:-236,flatRadius:0,areaRadius:46,visualRadius:46,heroRadius:46,fadeRadius:90,kind:'lake'}
] satisfies Input[]).map(site);

export const STORY_ROADS:readonly (readonly [string,string])[]=[['L01','L03'],['L01','L04'],['L04','L05'],['L03','L18'],['L18','L06'],['L06','L07'],['L01','L09'],['L09','L10'],['L10','L11'],['L03','L08'],['L08','L19'],['L19','L13']];
export const LEYLINE_ROUTE=['L01','L17','L06','L15'] as const;
export const handcraftedSite=(code:string)=>HANDCRAFTED_SITES.find(s=>s.code===code)!;
/** Roads reach the shore; they must never pave over the lake to its island. */
export const storyRoadPoint=(code:string)=>code==='L08'?{x:-172,z:80}:code==='L11'?{x:SILVER_FALLS.x-3,z:SILVER_FALLS.z+SILVER_FALLS.halfWidth+5}:handcraftedSite(code);
const cells=new Map<string,HandcraftedSite[]>();
for(const s of HANDCRAFTED_SITES){const r=Math.max(s.areaRadius+24,s.biomeRadius??0);for(let x=Math.floor((s.x-r)/64);x<=Math.floor((s.x+r)/64);x++)for(let z=Math.floor((s.z-r)/64);z<=Math.floor((s.z+r)/64);z++){const key=x+','+z,list=cells.get(key)??[];list.push(s);cells.set(key,list);}}
export function nearbyStorySites(x:number,z:number){return cells.get(Math.floor(x/64)+','+Math.floor(z/64))??[];}
/** Clearing edges fade over twelve units; rivers, waterfalls and swamp remain natural. */
export function storyVegetation(x:number,z:number){if(ruinGroundBlend(x,z)>0)return 0;if(inSilverLake(x,z,1.65)||inMoonGateGarden(x,z,1.2))return 0;let weight=Math.min(fallsVegetation(x,z),oldBridgeVegetation(x,z));for(const s of nearbyStorySites(x,z)){if(!s.flatRadius||s.reuse)continue;weight=Math.min(weight,smoothstep(s.flatRadius+4,s.flatRadius+16,Math.hypot(x-s.x,z-s.z)));}return weight;}
export function storySiteConflict(x:number,z:number){return nearbyStorySites(x,z).some(s=>Math.hypot(x-s.x,z-s.z)<s.areaRadius+20);}

export interface StoryFoundation {x:number;z:number;y:number;radius:number;blend?:number}
export function storyFoundations(field:{heightAt(x:number,z:number):number;preset:{waterLevel:number;stepHeight:number}}):StoryFoundation[]{
  const result:StoryFoundation[]=[],quantize=(y:number)=>Math.round(y/field.preset.stepHeight)*field.preset.stepHeight;
  for(const s of HANDCRAFTED_SITES){
    if(s.waterBias!==undefined){result.push({x:s.x,z:s.z,y:quantize(field.preset.waterLevel+s.waterBias),radius:s.areaRadius,blend:s.blend});continue;}
    if(!s.flatRadius||s.reuse)continue;
    // The crystal entrance shares its parent's raised plateau instead of cutting a pit into it.
    const parent=s.code==='L12b'?handcraftedSite('L12'):s;
    const y=s.y??Math.max(field.preset.waterLevel+.6,field.heightAt(parent.x,parent.z)+(parent.heightBias??0));
    result.push({x:s.x,z:s.z,y:quantize(y),radius:s.flatRadius,blend:s.blend});
  }
  const lake=handcraftedSite('L08');result.push({x:lake.x,z:lake.z,y:quantize(field.preset.waterLevel+.8),radius:5,blend:3});
  result.push(...villageCourtyards(field));return result;
}
