import * as THREE from 'three';
import {handcraftedSite,LEYLINE_ROUTE} from './handcrafted-sites.ts';
import type {TerrainField} from './terrain.ts';

export class LeylineGlow {
  private readonly route:THREE.Vector3[]=[];
  private readonly positions:THREE.Float32BufferAttribute;
  private readonly colors:THREE.Float32BufferAttribute;
  readonly mesh:THREE.Points<THREE.BufferGeometry,THREE.PointsMaterial>;

  constructor(field:TerrainField){
    for(let i=1;i<LEYLINE_ROUTE.length;i++){
      const a=handcraftedSite(LEYLINE_ROUTE[i-1]),b=handcraftedSite(LEYLINE_ROUTE[i]);
      const samples=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));
      for(let j=i===1?0:1;j<=samples;j++){
        const x=THREE.MathUtils.lerp(a.x,b.x,j/samples),z=THREE.MathUtils.lerp(a.z,b.z,j/samples);
        this.route.push(new THREE.Vector3(x,field.groundHeightAt(x,z)+.23,z));
      }
    }
    const count=Math.ceil((this.route.length-1)/6);
    this.positions=new THREE.Float32BufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage);
    this.colors=new THREE.Float32BufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage);
    const geometry=new THREE.BufferGeometry().setAttribute('position',this.positions).setAttribute('color',this.colors);
    const pixels=new Uint8Array(16*16*4);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const k=(y*16+x)*4,dist=Math.abs(x-7.5)+Math.abs(y-7.5);
      pixels.set([255,255,255,dist<3?255:dist<6?112:dist<8?38:0],k);
    }
    const map=new THREE.DataTexture(pixels,16,16);
    map.needsUpdate=true;
    this.mesh=new THREE.Points(geometry,new THREE.PointsMaterial({
      map,size:.64,vertexColors:true,transparent:true,depthWrite:false,
      blending:THREE.AdditiveBlending,
    }));
    this.mesh.frustumCulled=false;
  }

  update(time:number,awakening:boolean){
    const length=this.route.length-1;
    for(let i=0;i<this.positions.count;i++){
      const along=(i*6+time*(awakening?5:3))%length;
      const j=Math.floor(along),a=this.route[j],b=this.route[j+1],t=along-j;
      this.positions.setXYZ(i,THREE.MathUtils.lerp(a.x,b.x,t),Math.max(a.y,b.y),THREE.MathUtils.lerp(a.z,b.z,t));
      const intensity=[.42,.7,1,.7][(Math.floor(time*8)+i)%4];
      this.colors.setXYZ(i,.48*intensity,.93*intensity,intensity);
    }
    this.positions.needsUpdate=this.colors.needsUpdate=true;
  }

  dispose(){
    this.mesh.geometry.dispose();
    this.mesh.material.map?.dispose();
    this.mesh.material.dispose();
  }
}
