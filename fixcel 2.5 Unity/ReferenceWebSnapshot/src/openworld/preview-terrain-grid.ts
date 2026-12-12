import * as THREE from 'three';
interface GridTerrain {heightAt(x:number,z:number):number;preset:{tileSize:number}}
interface GridSurface {cellSize?:number;bounds?:{minX:number;maxX:number;minZ:number;maxZ:number};maxHeight?:number}
/** One depth-tested overlay, rebuilt only after moving several tiles or changing the view. */
export class PreviewTerrainGrid {
 readonly root=new THREE.Group();private terrain?:GridTerrain;private key='';private line?:THREE.LineSegments;private cellSize=0;private heights=new Map<string,readonly number[]>();
 constructor(){this.root.visible=false;}
 update(terrain:GridTerrain,focus:{x:number;z:number},radius:number,surface:GridSurface={}){
  if(!this.root.visible)return;
  const ts=surface.cellSize??terrain.preset.tileSize,span=Math.ceil(Math.min(160,Math.max(12,radius))/ts),cx=Math.floor(focus.x/(ts*4))*4,cz=Math.floor(focus.z/(ts*4))*4,key=cx+':'+cz+':'+span+':'+ts+':'+JSON.stringify(surface);
  if(this.terrain===terrain&&this.key===key)return;
  if(this.terrain!==terrain||this.cellSize!==ts)this.heights.clear();this.terrain=terrain;this.cellSize=ts;this.key=key;
  const vertices=new Float32Array((span*2+1)**2*24),epsilon=.015,kept=new Set<string>();let cursor=0;
  for(let gx=cx-span;gx<=cx+span;gx++)for(let gz=cz-span;gz<=cz+span;gz++){
   const x=gx*ts,z=gz*ts,bounds=surface.bounds;
   if(bounds&&(x<bounds.minX||x+ts>bounds.maxX||z<bounds.minZ||z+ts>bounds.maxZ))continue;
   if(surface.maxHeight!==undefined&&terrain.heightAt(x+ts/2,z+ts/2)>=surface.maxHeight)continue;
   const cellKey=gx+','+gz;kept.add(cellKey);let heights=this.heights.get(cellKey);
   if(!heights){heights=[terrain.heightAt(x+epsilon,z+epsilon)+.14,terrain.heightAt(x+ts-epsilon,z+epsilon)+.14,terrain.heightAt(x+ts-epsilon,z+ts-epsilon)+.14,terrain.heightAt(x+epsilon,z+ts-epsilon)+.14];this.heights.set(cellKey,heights);}
   for(const n of [0,1,1,2,2,3,3,0]){vertices[cursor++]=n===1||n===2?x+ts:x;vertices[cursor++]=heights[n];vertices[cursor++]=n>=2?z+ts:z;}
  }
  for(const cellKey of this.heights.keys())if(!kept.has(cellKey))this.heights.delete(cellKey);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(vertices.subarray(0,cursor),3));
  if(this.line){this.line.geometry.dispose();this.line.geometry=geometry;}else{this.line=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:'#18352e',transparent:true,opacity:.72,depthWrite:false}));this.line.renderOrder=2;this.root.add(this.line);}
 }
}
