import * as THREE from 'three';
import {redrawnPine,redrawnProp} from './sprite-assets.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';

export type OutlineRow = {y:number;left:number;right:number};
const outlines = new WeakMap<THREE.Texture,OutlineRow[]>();

/** Sample the painted silhouette, from top to roots. No sampling per tree instance. */
export function textureOutline(texture:THREE.Texture):OutlineRow[]{
  const cached=outlines.get(texture);
  if(cached)return cached;
  const source=texture.image as CanvasImageSource & {width:number;height:number};
  if(typeof document==='undefined'||!source?.width||!source.height)return [];
  const canvas=document.createElement('canvas');
  canvas.width=source.width;canvas.height=source.height;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  if(!context)return [];
  context.drawImage(source,0,0);
  const {width,height}=canvas;
  const {data}=context.getImageData(0,0,width,height);
  const rows=pixelTreeOutline(data,width,height);
  outlines.set(texture,rows);
  return rows;
}

export function pixelTreeOutline(data:ArrayLike<number>,width:number,height:number):OutlineRow[]{
  const rows:OutlineRow[]=[];
  for(let y=0;y<height;y++){
    let left=width,right=-1;
    for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]>127){
      left=Math.min(left,x);right=x;
    }
    if(right>=0)rows.push({y:(y+.5)/height,left:left/width,right:(right+1)/width});
  }
  return rows;
}

/** Wrap the authored bark and leaf clusters around a solid profile with no flat facet shading. */
export function pixelTreeVolume(rows:readonly OutlineRow[],width:number,height:number,foot:number,detail:'near'|'far'='near') {
  const sides=detail==='near'?10:6,bands=Math.min(detail==='near'?14:7,rows.length-1);
  if(bands<2)return null;
  const positions:number[]=[],uvs:number[]=[],indices:number[]=[],textureProfile:number[]=[];
  for(let band=0;band<=bands;band++){
    const {y,left,right}=rows[Math.round((rows.length-1)*band/bands)];
    const rx=(right-left)*width*.5;
    const center=((right+left)*.5-.5)*width;
    for(let side=0;side<=sides;side++){
      const angle=side/sides*2*Math.PI,x=Math.cos(angle);
      positions.push(center+rx*x,(foot-y)*height,rx*Math.sin(angle)*.76);
      uvs.push((left+right)*.5+(right-left)*.48*x,1-y);
      textureProfile.push((left+right)*.5,(right-left)*.48,x,Math.sin(angle));
      if(band<bands&&side<sides){
        const a=band*(sides+1)+side,b=a+sides+1;
        indices.push(a,a+1,b,b,a+1,b+1);
      }
    }
  }
  // Cap each end. Tree crowns remain closed when viewed from above.
  for(const band of [0,bands]){
    const row=rows[band===0?0:rows.length-1],start=band*(sides+1);
    const center=positions.length/3;
    positions.push(((row.right+row.left)*.5-.5)*width,(foot-row.y)*height,0);
    uvs.push((row.left+row.right)*.5,1-row.y);
    textureProfile.push((row.left+row.right)*.5,(row.right-row.left)*.48,0,0);
    for(let side=0;side<sides;side++){
      if(band===0)indices.push(center,start+side+1,start+side);
      else indices.push(center,start+side,start+side+1);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setAttribute('treeTextureProfile',new THREE.Float32BufferAttribute(textureProfile,4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Weld lighting across the texture seam, keeping duplicate vertices for UV sampling.
  const normal=geometry.getAttribute('normal'),a=new THREE.Vector3(),b=new THREE.Vector3();
  for(let band=0;band<=bands;band++){
    const left=band*(sides+1),right=left+sides;
    a.fromBufferAttribute(normal,left);b.fromBufferAttribute(normal,right);
    a.add(b).normalize();
    normal.setXYZ(left,a.x,a.y,a.z);normal.setXYZ(right,a.x,a.y,a.z);
  }
  return geometry;
}

export function crossedLeafSheets(width:number,height:number,foot:number){
  const geometry=new THREE.BufferGeometry(),positions:number[]=[],uvs:number[]=[],indices:number[]=[];
  for(const angle of [0,Math.PI/2]){
    const base=positions.length/3;
    for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
      const x=(u-.5)*width;
      positions.push(Math.cos(angle)*x,(v+foot-1)*height,Math.sin(angle)*x);
      uvs.push(u,v);
    }
    indices.push(base,base+1,base+2,base+2,base+1,base+3);
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** A fixed dimetric relief preserves the maple's open branch gaps without inflating it into an egg. */
export function paintedMapleRelief(rows:readonly OutlineRow[],width:number,height:number,foot:number){
 if(rows.length<3)return null;const bands=Math.min(72,rows.length-1),positions:number[]=[],uvs:number[]=[],indices:number[]=[],r=Math.SQRT1_2;
 for(let band=0;band<=bands;band++){
  const row=rows[Math.round((rows.length-1)*band/bands)],depth=Math.max(.04,(row.right-row.left)*width*.075),y=(foot-row.y)*height;
  for(const face of [1,-1])for(const u of [row.left,row.right]){const x=(u-.5)*width;positions.push((x+face*depth)*r,y,(-x+face*depth)*r);uvs.push(u,1-row.y);}
  if(band<bands){const a=band*4,b=a+4;indices.push(a,b,a+1,a+1,b,b+1,a+2,a+3,b+2,a+3,b+3,b+2,a,a+2,b,b,a+2,b+2,a+1,b+1,a+3,a+3,b+1,b+3);}
 }
 indices.push(0,1,2,1,3,2);const end=bands*4;indices.push(end,end+2,end+1,end+1,end+2,end+3);
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}

/** A single fixed dimetric card keeps every painted leaf gap intact, without extruded UV strips. */
export function paintedTreeCard(rows:readonly OutlineRow[],width:number,height:number,foot:number){
 const roots=rows.filter(r=>r.y<=foot&&r.y>foot-.06),anchor=roots.length?roots.reduce((n,r)=>n+(r.left+r.right)/2,0)/roots.length:.5;
 const geometry=new THREE.PlaneGeometry(width,height);geometry.translate((.5-anchor)*width,(foot-.5)*height,0);geometry.rotateY(Math.PI/4);return geometry;
}
export function paintedTreeModel(kind:string,visualKind:string,extent:number,flat=false){
  const key=visualKind==='pine_tree'?'nature_pine':visualKind==='oak_tree'?'nature_oak':visualKind;
  const art=redrawnProp(key)??(kind==='pine_tree'?redrawnPine():null);
  if(!art)return null;
  const map=art.map;
  const entry=ORIGIN_LIFE_ART[key];
  const source=map.image as {width:number;height:number};
  if(!source?.width||!source.height)return null;
  const height=extent*source.height/source.width;
  const rows=textureOutline(map);
  const foot=entry?.foot??rows.at(-1)?.y??1;
  const openBranches=/bamboo|palm|willow|vine_tree|deadwood|dead_tree|fallen_log|stump/.test(kind);
  const maple=key==='nature_maple',volume=flat||openBranches?null:maple?paintedMapleRelief(rows,extent,height,foot):pixelTreeVolume(rows,extent,height,foot);
  const geometry=flat?paintedTreeCard(rows,extent,height,foot):volume??crossedLeafSheets(extent,height,foot);
  const material=new THREE.MeshLambertMaterial({map,alphaTest:.48,side:volume?THREE.FrontSide:THREE.DoubleSide});
  if(volume&&!maple){
    material.customProgramCacheKey=()=> 'painted-tree-azimuth-v1';
    material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec4 treeTextureProfile;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        #ifdef USE_MAP
          mat3 trunkView=mat3(modelViewMatrix);
          #ifdef USE_INSTANCING
            trunkView*=mat3(instanceMatrix);
          #endif
          vec2 screenRight=normalize(vec2(trunkView[0].x,trunkView[2].x)+vec2(0.00001,0.0));
          float paintedU=treeTextureProfile.x+treeTextureProfile.y*dot(treeTextureProfile.zw,screenRight);
          vMapUv=(mapTransform*vec3(paintedU,uv.y,1.0)).xy;
        #endif
      `);
    };
  }
  const farGeometry=volume&&!maple?pixelTreeVolume(rows,extent,height,foot,'far')??undefined:undefined;
  return {geometry,material,farGeometry};
}
