import * as THREE from 'three';
import {textureOutline,type OutlineRow} from './pixel-tree-model.ts';

/** A thick relief preserves the painted three-quarter view while its shell occupies world space. */
export function paintedLandmarkGeometry(rows:readonly OutlineRow[],width:number,height:number,foot:number,sourceHeight?:number){
  const vertices:number[]=[],uvs:number[]=[],indices:number[]=[],colors:number[]=[];
  const across=8,levels=Math.min(24,rows.length-1);
  const rowIndex=(level:number)=>Math.round(level*(rows.length-1)/levels);
  // Enclose both adjacent strips so narrow branches between samples survive alpha testing.
  const sampled=Array.from({length:levels+1},(_,i)=>{
    const row=rows[rowIndex(i)];
    let {left,right}=row;
    for(let j=rowIndex(Math.max(0,i-1));j<=rowIndex(Math.min(levels,i+1));j++){
      left=Math.min(left,rows[j].left);
      right=Math.max(right,rows[j].right);
    }
    const halfPixel = sourceHeight ? .5 / sourceHeight : 0;
    const y = i === 0 ? row.y - halfPixel : i === levels ? row.y + halfPixel : row.y;
    return {y,left,right};
  });
  const surface=(u:number,v:number,t:number,side:number)=>{
    const vertical=(foot-v)*height,depth=side*width*(.055+.07*Math.sin(t*Math.PI))*Math.min(1,Math.max(.1,vertical/height*7));
    const taper=side<0?.77:1;
    vertices.push((u-.5)*width,vertical,depth);
    uvs.push(u,1-v);colors.push(taper,taper,taper);
  };
  for(const side of [1,-1]){
    const offset=vertices.length/3;
    for(const [y,row] of sampled.entries())for(let x=0;x<=across;x++){
      const t=x/across;
      surface(THREE.MathUtils.lerp(row.left,row.right,t),row.y,t,side);
      if(x===across||y===levels)continue;
      const a=offset+y*(across+1)+x,b=a+across+1;
      indices.push(...(side===1?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]));
    }
  }
  const back=(levels+1)*(across+1);
  for(let i=0;i<levels;i++)for(const edge of [0,across]){
    const a=i*(across+1)+edge,b=a+across+1;
    indices.push(a,a+back,b,b,a+back,b+back);
  }
  for(let i=0;i<across;i++)for(const a of [i,levels*(across+1)+i]){
    indices.push(a,a+1,a+back,a+1,a+1+back,a+back);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}

export function paintedLandmarkVolume(map:THREE.Texture,width:number,awake=false){
  const rows=textureOutline(map);
  if(rows.length<2)return null;
  const {width:sourceWidth,height:sourceHeight}=map.image as {width:number;height:number};
  const geometry=paintedLandmarkGeometry(rows,width,width*sourceHeight/sourceWidth,rows.at(-1)!.y + .5/sourceHeight,sourceHeight);
  const material=new THREE.MeshLambertMaterial({map,alphaTest:.5,side:THREE.DoubleSide,vertexColors:true,color:awake?'#fff2ce':'#ffffff'});
  const mesh=new THREE.Mesh(geometry,material);
  // StoryWorld aligns the relief to the live camera around its ground pivot.
  mesh.userData={card:true,ownedMaterial:true};
  mesh.receiveShadow=true;mesh.castShadow=true;
  return mesh;
}
