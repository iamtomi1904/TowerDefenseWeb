import {rollDrops}from './drop-tables.ts';
interface Point{x:number;y:number;z:number}
interface Field{waterLevel:number;heightAt(x:number,z:number):number;habitatAt?(x:number,z:number):{soil:string;canopy:number;moisture:number}}
export class TerrainForaging{
 private days=new Map<string,number>();
 source(p:Point,w:Field,day:number){const env=w.habitatAt?.(p.x,p.z);if(!env)return null;let kind='';if(Math.abs(p.y-w.waterLevel)<1.5&&w.heightAt(p.x,p.z)>w.waterLevel-.9&&Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return w.heightAt(p.x+Math.cos(a)*2.5,p.z+Math.sin(a)*2.5)<=w.waterLevel+.05;}).some(Boolean))kind='shore';else if(['humus','loam'].includes(env.soil)&&env.canopy>.4&&env.moisture>.55)kind='leaves';if(!kind)return null;const id=kind+':'+Math.floor(p.x/4)+':'+Math.floor(p.z/4);if((this.days.get(id)??0)>=day)return null;return {id,kind};}
 gather(seed:number,p:Point,w:Field,day:number){const source=this.source(p,w,day);if(!source)return null;this.days.set(source.id,day);const drops=source.kind==='shore'?[{id:'wet_sediment',min:1,max:2},{id:'river_shell',min:1,max:2}]:[{id:'leaf_litter',min:2,max:4}];return {drops:rollDrops(seed,source.id,drops,day),name:source.kind==='shore'?'Trầm tích và vỏ nhuyễn thể ven bờ':'Lá mục dưới tán rừng'};}
 soil(p:Point,w:Field,day:number){const env=w.habitatAt?.(p.x,p.z);if(!env||!['loam','humus','alluvium'].includes(env.soil)||p.y<=w.waterLevel+.1)return null;const id='soil:'+Math.floor(p.x/4)+':'+Math.floor(p.z/4);if((this.days.get(id)??0)>=day)return null;this.days.set(id,day);return {garden_soil:2};}
 snapshot(){return [...this.days];}
 restore(v:unknown){if(!Array.isArray(v))return;for(const row of v.slice(0,10000))if(Array.isArray(row)&&/^(shore|leaves|soil):-?\d+:-?\d+$/.test(row[0])&&Number.isSafeInteger(row[1])&&row[1]>0)this.days.set(row[0],row[1]);}
}
