import {LANDMARK_OUTSKIRTS} from './landmark-outskirts.ts';
import {MEADOW_RUNE,MEADOW_SIGNS,meadowRuneVisible} from './meadow-runes.ts';
import {HOUSES}from './homestead.ts';
import type {Collider}from './props.ts';
import {reverseFalls,damWaterZone,beaverDamPoint}from './chapter-waterworks.ts';
import {fullMoonNight}from './magic.ts';
import {setRiverDiversion,animateRiverMaterial}from './river-surface.ts';
import {createWaterTexture}from './terrain.ts';
import * as THREE from 'three';
import {BEACON_RADIUS,beaconNight,beaconPulse,HANDCRAFTED_SITES,STORY_ROADS,LEYLINE_ROUTE,handcraftedSite,type HandcraftedSite} from './handcrafted-sites.ts';
import type {TerrainField} from './terrain.ts';
import {focusUniform,focusDepthUniform} from './sprite-lighting.ts';
import {createLitSpriteMaterial,SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {chapterActorFrame,redrawnProp} from './sprite-assets.ts';
import {SPIRIT_DEER,FIREFLY_POINTS,MENHIR_POINTS,WISP_POINTS,ROOT_LAMPS,PURIFY_PILLARS,LAKE_SHORE_STONES,MIRROR_POINTS,RESONANCE_POINT,FLOATING_POINTS} from './chapter-gameplay.ts';
import {MENHIR_ORDER,MENHIR_RUNES} from './puzzles.ts';
import {RotMistView} from './rot-mist-view.ts';
import {GARDEN_TREES} from './petrified-garden.ts';
import {OLD_BRIDGE} from './chapter-crossings.ts';
import type {AdventureSession} from './adventure-session.ts';

/** Authored chapter sprites streamed independently of procedural vegetation. */
export class StoryWorld {
  readonly root=new THREE.Group();private models=new Map<string,THREE.Group>();private time=0;
  private materials=new Map<string,THREE.MeshLambertMaterial>();private cube=new THREE.BoxGeometry(1,1,1);
  private cards=new Set<THREE.Mesh>();private textures=new Map<string,THREE.Texture>();private cardMaterials=new Map<string,THREE.MeshBasicMaterial>();
  private readonly lakeTime={value:0};
  private readonly fullMoon={value:0};
  private rotMist:RotMistView|null=null;
  private bridgeWakeTime = -Infinity;
  private ley:THREE.LineSegments;private flame:THREE.Group|null=null;
  private chapterCards=new Map<string,THREE.Mesh>();private chapterMaterials=new Map<string,THREE.MeshStandardMaterial>();private actor:THREE.Mesh|null=null;private deer:THREE.Mesh|null=null;private ghost:THREE.Mesh|null=null;private diverted:THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>;private wisp:THREE.Mesh|null=null;private elder:THREE.Mesh|null=null;
  constructor(private field:TerrainField,private game?:AdventureSession){
    const waterTexture=createWaterTexture(),waterMaterial=new THREE.MeshStandardMaterial({color:'#6ba9c0',map:waterTexture,transparent:true,opacity:.38,depthWrite:false,roughness:.2,metalness:.1});animateRiverMaterial(waterMaterial,true);this.textures.set('diverted-water',waterTexture);this.diverted=new THREE.Mesh(new THREE.PlaneGeometry(1,1),waterMaterial);this.diverted.rotation.x=-Math.PI/2;this.diverted.visible=false;this.root.add(this.diverted);this.root.name='chapter-one-landmarks';const points:number[]=[];
    for(let i=1;i<LEYLINE_ROUTE.length;i++){const a=handcraftedSite(LEYLINE_ROUTE[i-1]),b=handcraftedSite(LEYLINE_ROUTE[i]),n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2);for(let j=0;j<n;j++){if(j%3)continue;for(const t of [j/n,(j+.7)/n]){const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;points.push(x,field.heightAt(x,z)+.12,z);}}}
    this.ley=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3)),new THREE.LineBasicMaterial({color:'#5fd6e0',transparent:true,opacity:.65,depthWrite:false}));this.ley.frustumCulled=false;this.ley.visible=false;this.root.add(this.ley);
    const leyAtlas=new THREE.TextureLoader().load('/openworld-art/v39/chapter-leyline-atlas.png');
    leyAtlas.colorSpace=THREE.SRGBColorSpace;
    leyAtlas.magFilter=leyAtlas.minFilter=THREE.NearestFilter;
    this.textures.set('leyline-decal',leyAtlas);
    const decalMaterial=new THREE.MeshBasicMaterial({map:leyAtlas,transparent:true,depthWrite:false,opacity:.48});
    const positions:number[]=[],uvs:number[]=[];
    for(let i=1;i<LEYLINE_ROUTE.length;i++){
      const from=handcraftedSite(LEYLINE_ROUTE[i-1]),to=handcraftedSite(LEYLINE_ROUTE[i]);
      const dx=to.x-from.x,dz=to.z-from.z,length=Math.hypot(dx,dz),count=Math.ceil(length/2);
      const sideX=-dz/length*.42,sideZ=dx/length*.42;
      for(let j=0;j<count;j++){
        const x=from.x+dx*j/count,z=from.z+dz*j/count;
        const endX=x+dx/count,endZ=z+dz/count;
        const tile=j===0?5:j===count-1&&i===LEYLINE_ROUTE.length-1?4:0;
        const corners=[[x+sideX,z+sideZ],[endX+sideX,endZ+sideZ],[endX-sideX,endZ-sideZ],[x-sideX,z-sideZ]];
        for(const corner of [0,1,2,0,2,3]){
          const [px,pz]=corners[corner];
          positions.push(px,field.groundHeightAt(px,pz)+.085,pz);
          uvs.push((tile+(corner===1||corner===2?.99:.01))/6,corner<2?0:1);
        }
      }
    }
    decalMaterial.side=THREE.DoubleSide;
    const decalGeometry=new THREE.BufferGeometry();
    decalGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    decalGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    const decals=new THREE.Mesh(decalGeometry,decalMaterial);
    decals.userData.card=true;decals.userData.ownedMaterial=true;
    this.ley.add(decals);
  }
  private box(g:THREE.Group,x:number,y:number,z:number,w:number,h:number,d:number,color:string){let mat=this.materials.get(color);if(!mat){mat=new THREE.MeshLambertMaterial({color});this.materials.set(color,mat);}const mesh=new THREE.Mesh(this.cube,mat);mesh.position.set(x,y+h/2,z);mesh.scale.set(w,h,d);g.add(mesh);return mesh;}
  private painted(id:string,size:number,footOverride?:number,localArt=false){const art=localArt?{world:'/openworld-art/v39/'+id+'.png',foot:.88,width:64,height:64}:(CHAPTER_ART as Record<string,{world?:string;foot:number;width?:number;height?:number}>)[id];if(!art?.world){
      const frame=redrawnProp(id);if(!frame)return null;
      let material=this.chapterMaterials.get(id);
      if(!material){material=createLitSpriteMaterial(frame.map,frame.normalMap);this.chapterMaterials.set(id,material);}
      const geo=new THREE.PlaneGeometry(size,size);geo.translate(0,size*.44,0);
      const card=new THREE.Mesh(geo,material);card.layers.set(SPRITE_LIGHT_LAYER);card.userData.card=true;this.cards.add(card);return card;
    }let mat=this.chapterMaterials.get(id);if(!mat){const load=(url:string,data=false)=>{const t=new THREE.TextureLoader().load(url);t.colorSpace=data?THREE.NoColorSpace:THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;this.textures.set(url,t);return t;};mat=createLitSpriteMaterial(load(art.world),load(art.world.replace('.png','-normal.png'),true));mat.emissive.set('#ffffff');mat.emissiveMap=mat.map;this.chapterMaterials.set(id,mat);}const h=size*(art.height??192)/(art.width??192),geo=new THREE.PlaneGeometry(size,h);geo.translate(0,h*((footOverride??art.foot)-.5),0);const mesh=new THREE.Mesh(geo,mat);mesh.layers.set(SPRITE_LIGHT_LAYER);mesh.userData.card=true;this.cards.add(mesh);return mesh;}
  private card(id:string,size:number,foot:number,faceCamera=true){let mat=this.cardMaterials.get(id);if(!mat){const map=new THREE.TextureLoader().load('/openworld-art/v39/'+id+'.png');map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;this.textures.set(id,map);mat=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.3,side:THREE.DoubleSide});
      mat.onBeforeCompile=shader=>{shader.uniforms.storyFocus=focusUniform;shader.uniforms.storyFocusDepth=focusDepthUniform;shader.vertexShader='varying float storyAnchorDepth;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nstoryAnchorDepth=-(modelViewMatrix*vec4(0.0,0.0,0.0,1.0)).z;');shader.fragmentShader='uniform vec4 storyFocus;\nuniform float storyFocusDepth;\nvarying float storyAnchorDepth;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
        vec2 delta=(gl_FragCoord.xy-storyFocus.xy)/storyFocus.zw;
        if(storyAnchorDepth<storyFocusDepth&&dot(delta,delta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;
      `);};mat.customProgramCacheKey=()=> 'chapter-one-card-dither-v1';this.cardMaterials.set(id,mat);}const geo=new THREE.PlaneGeometry(size,size);geo.translate(0,size*(foot-.5),0);const mesh=new THREE.Mesh(geo,mat);mesh.userData.card=true;if(faceCamera)this.cards.add(mesh);return mesh;}
  private glowStrip(parent:THREE.Mesh,id:string,size:number){
    const glow=this.card('chapter-glow-'+id,size,.5,false);
    glow.geometry.dispose();
    glow.geometry=parent.geometry.clone() as THREE.PlaneGeometry;
    glow.material.transparent=true;
    glow.material.alphaTest=0;
    glow.material.depthWrite=false;
    glow.material.blending=THREE.AdditiveBlending;
    glow.position.z=.02;
    glow.renderOrder=1;
    parent.add(glow);
    return glow;
  }
  private glowFrame(glow:THREE.Mesh,frame:number){
    if(glow.userData.frame===frame)return;
    glow.userData.frame=frame;
    const uv=glow.geometry.getAttribute('uv') as THREE.BufferAttribute;
    for(let i=0;i<4;i++)uv.setX(i,(frame+i%2)/4);
    uv.needsUpdate=true;
  }
  private addMoonlight(group:THREE.Group,feathers:boolean){
    const beam=this.card('fx_moon_rays',5,.99);
    beam.scale.y=3;
    beam.material.map!.repeat.x=1/6;
    beam.material.depthWrite=false;
    beam.material.alphaTest=.005;
    beam.position.y=.3;
    beam.userData.moonRay=true;
    group.add(beam);
    if(!feathers)return;
    for(let i=0;i<6;i++){
      const feather=this.card('fx_moon_feather',.85,.5);
      feather.material.map!.repeat.x=1/8;
      feather.material.depthWrite=false;
      feather.userData.featherIndex=i;
      group.add(feather);
    }
  }
  private arch(g:THREE.Group,width=5,height=5){for(const x of [-width/2,width/2])this.box(g,x,0,0,1,height,1.5,'#677182');this.box(g,0,height,0,width+1,1,1.5,'#a4abb8');this.box(g,0,height+.2,.8,.5,.5,.1,'#9ff3ec');}
  private tree(g:THREE.Group,scale=1,hollow=false){this.box(g,0,0,0,2*scale,5*scale,1.8*scale,'#6e493a');if(hollow)this.box(g,0,0,scale,1.3*scale,2.5*scale,.2,'#182a28');for(const [x,y,z,w]of [[0,4,0,7],[-2,6,0,5],[2,6,-1,5],[0,8,0,4]])this.box(g,x*scale,y*scale,z*scale,w*scale,2*scale,w*.65*scale,hollow?'#367d7a':'#477d43');}
  private contactShadow(group:THREE.Group,x:number,y:number,z:number,width:number,depth:number){
    let material=this.cardMaterials.get('landmark-contact-shadow');
    if(!material){
      const size=32,pixels=new Uint8Array(size*size*4);
      for(let row=0;row<size;row++)for(let col=0;col<size;col++){
        const index=(row*size+col)*4,r=Math.hypot((col+.5)/16-1,(row+.5)/16-1);
        pixels.set([23,37,26,Math.round(140*Math.max(0,1-r)**1.2)],index);
      }
      const map=new THREE.DataTexture(pixels,size,size);
      map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;
      this.textures.set('landmark-contact-shadow',map);
      material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false});
      this.cardMaterials.set('landmark-contact-shadow',material);
    }
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),material);
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y+.08,z);
    mesh.userData.card=true;group.add(mesh);
  }
  private dressOutskirts(group:THREE.Group,site:HandcraftedSite){
    const layout=LANDMARK_OUTSKIRTS[site.code];
    if(!layout||site.kind==='circle')return;
    const approaches=STORY_ROADS.flatMap(([from,to])=>{
      const other=site.code===from?to:site.code===to?from:null;
      return other?[handcraftedSite(other)]:[];
    });
    // Use loose, staggered groups. Keep the road center and the landmark core open.
    for(let cluster=0;cluster<10;cluster++){
      const angle=cluster*2.399+site.mapIcon*.63;
      const distance=layout.radius*(.66+.115*(cluster%5));
      for(let i=0;i<5;i++){
        const x=site.x+Math.cos(angle)*distance+Math.cos(angle+i*2.4)*i*1.5;
        const z=site.z+Math.sin(angle)*distance+Math.sin(angle+i*2.4)*i*1.5;
        const height=this.field.heightAt(x,z);
        const water=this.field.waterLevelAt(x,z),depth=water-height;
        const nearWater=['lake','waterfall','swamp','temple','bridge','village'].includes(site.kind);
        const index=(cluster+i)%layout.art.length;
        const preferred=layout.art[index];
        let id=preferred;
        if(depth>=-.38&&nearWater){
          if(depth>1.2)continue;
          id=site.kind==='lake'&&depth>.22?'nature_moon_lotus':'nature_reed';
        }else if(depth>=-.08||this.field.slopeAt(x,z)>.95)continue;
        else if(preferred==='nature_moon_lotus'||preferred==='nature_reed'){
          id='nature_fern';
        }
        if(approaches.some(to=>{
          const dx=to.x-site.x,dz=to.z-site.z,length=Math.hypot(dx,dz);
          return (x-site.x)*dx+(z-site.z)*dz>0&&Math.abs((x-site.x)*dz-(z-site.z)*dx)/length<4;
        }))continue;
        if(HANDCRAFTED_SITES.some(other=>other!==site&&Math.hypot(x-other.x,z-other.z)<Math.max(6,other.flatRadius*.5)))continue;
        if(this.game?.structures.some(o=>Math.hypot(x-o.x,z-o.z)<4)||this.game?.house&&Math.hypot(x-this.game.house.x,z-this.game.house.z)<8||this.game?.realm.owned.some(o=>Math.hypot(x-o.x,z-o.z)<8)||this.game?.farm.at(x,z))continue;
        const large=id==='nature_pine'||id==='nature_giant_root_dry';
        if(large&&i!==0)continue;
        const size=large?5.2+(cluster%3)*.7:i===0?3.4:1.2+(i%3)*.38;
        const prop=this.painted(id,size,undefined,!id.startsWith('nature_'));
        if(!prop)continue;
        prop.position.set(x-site.x,(id==='nature_moon_lotus'?water+.045:height)-group.position.y,z-site.z);
        prop.scale.x=(cluster+i)%2?-1:1;
        group.add(prop);
        if(i===0&&depth<0)this.contactShadow(group,prop.position.x,prop.position.y,prop.position.z,size,size*.65);
      }
    }
  }
  private build(s:HandcraftedSite){const g=new THREE.Group();g.name=s.code+' · '+s.name;g.position.set(s.x,this.field.heightAt(s.x,s.z),s.z);const b=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>this.box(g,x,y,z,w,h,d,c);
    switch(s.kind){
      case 'beacon':{
        const ward=this.card('fx_beacon_safezone',1,.5,false);
        ward.geometry.dispose();
        const width=2*BEACON_RADIUS*256/250;
        ward.geometry=new THREE.PlaneGeometry(width,width,48,48);
        ward.geometry.rotateX(-Math.PI/2);
        const vertices=ward.geometry.attributes.position;
        for(let i=0;i<vertices.count;i++){
          const x=s.x+vertices.getX(i),z=s.z+vertices.getZ(i);
          vertices.setY(i,this.field.heightAt(x,z)-g.position.y+.12);
        }
        ward.material.map!.repeat.x=1/8;
        ward.material.alphaTest=.005;
        ward.material.opacity=.35;
        ward.material.depthWrite=false;
        ward.userData.beaconWard=true;
        g.add(ward);
        const altar=this.card('beacon-altar',9.2,.87109375);g.add(altar);const stele=this.card('rune-stele',4.5,.81640625);stele.position.set(-4,0,3);g.add(stele);
        const flame=new THREE.Group();flame.position.set(0,4.5,.06);flame.add(this.card('beacon-flame',4.1,.91015625,false));altar.add(flame);this.flame=flame;break;
      }
      case 'circle': {
        this.addMoonlight(g,false);
        const statue=this.card('lm_seeder_statue',3.8,.945);
        statue.scale.y=1.5;
        statue.position.set(-10,this.field.heightAt(s.x-10,s.z+4)-g.position.y,4);
        const seed=this.card('lm_seeder_statue-glow',3.8,.945,false);
        seed.material.blending=THREE.AdditiveBlending;
        seed.material.opacity=.4;
        seed.material.alphaTest=0;
        seed.material.depthWrite=false;
        seed.position.z=.015;
        seed.renderOrder=1;
        statue.add(seed);
        g.add(statue);
      }
      const ground=(id:string,size:number,lift:number)=>{
        const layer=this.card(id,size,.5,false);
        layer.geometry.rotateX(-Math.PI/2);
        layer.position.y=lift;
        layer.material.depthWrite=false;
        layer.material.alphaTest=.01;
        g.add(layer);return layer;
      };
      ground('council-court-weathered',24,.055);
      // Frame the ruin with groves beyond the ring and understory reaching the paving.
      const groves=[
        {x:-13,z:-12,tree:'nature_oak',size:8.8},
        {x:-5,z:-17,tree:'nature_pine',size:9.2},
        {x:4,z:-17,tree:'nature_oak',size:8.4},
        {x:14,z:-12,tree:'nature_pine',size:9},
        {x:17,z:4,tree:'nature_oak',size:8},
        {x:-18,z:3,tree:'nature_pine',size:7.7}
      ];
      const understory=['nature_fern','nature_moss','nature_blue_bell','nature_cap_mushroom','nature_grass'];
      for(const [index,grove] of groves.entries()){
        const tree=this.painted(grove.tree,grove.size);
        if(tree){
          const y=this.field.heightAt(s.x+grove.x,s.z+grove.z)-g.position.y;
          tree.position.set(grove.x,y,grove.z);
          tree.scale.x=index%2?-1:1;
          g.add(tree);
          this.contactShadow(g,grove.x,y,grove.z,5,3.5);
        }
        for(let i=0;i<11;i++){
          const angle=i*2.399+index*.6,spread=1.1+Math.sqrt(i)*1.12;
          const x=grove.x+Math.cos(angle)*spread,z=grove.z+Math.sin(angle)*spread;
          const plant=this.painted(understory[(i+2*index)%understory.length],1.45+(i%4)*.30);
          if(!plant)continue;
          const y=this.field.heightAt(s.x+x,s.z+z)-g.position.y;
          plant.position.set(x,y,z);
          plant.scale.x=i%2?-1:1;
          g.add(plant);
        }
      }
      // Broken paving fans out from the southwest entrance towards the road.
      for(let row=0;row<8;row++){
        const distance=9+row*1.3;
        for(let column=-2;column<=2;column++){
          if(Math.abs(column)>2-row*.18||(row+column*2)%5===0)continue;
          const x=-distance*.76+column*.78+Math.sin(row*2+column)*.28;
          const z=distance*.65+column*.93;
          const y=this.field.heightAt(s.x+x,s.z+z)-g.position.y;
          b(x,y+.025,z,1.06+Math.sin(row+column)*.23,.04,1.06,['#77786c','#828074','#696f60'][(row+column+2)%3]);
        }
      }
      for(const [id,x,z,size] of [
        ['ruined-wall-low',-11,-7,4.2],['ruined-wall-low',-8,-9,2.5],
        ['nature_moss',-9,-8,1.9],['nature_fern',-12,-6,2.1],
        ['nature_fern',12,4,2.5],['nature_moss',10,5,1.8]
      ] as const){
        const detail=this.painted(id,size,undefined,id==='ruined-wall-low');
        if(!detail)continue;
        detail.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
        g.add(detail);
        if(id==='ruined-wall-low')this.contactShadow(g,x,detail.position.y,z,size,2);
      }
      const mist=ground('council-still-mist',23,.10);
      mist.userData.circleMist=true;
      const shadow=ground('council-shadow',1,.08);
      shadow.material.opacity=.58;
      shadow.userData.circleShadow=true;
      for(let i=0;i<7;i++){
        const pt=MENHIR_POINTS[i],stone=this.painted(['lm_menhir_a','lm_menhir_b','lm_menhir_c'][i%3],4.9+(i%3)*.35);
        if(!stone)continue;
        stone.position.set(pt.x-s.x,0,pt.z-s.z);
        stone.userData.circleStone=i;
        g.add(stone);
        const rune=this.painted('rune_stone_'+MENHIR_RUNES[i],1.2);
        if(rune){
          this.cards.delete(rune);
          rune.position.set(0,1.55,.05);
          rune.material=createLitSpriteMaterial(rune.material.map!,rune.material.userData.spriteNormalMap);
          rune.material.emissiveMap=rune.material.map;
          rune.userData.ownedMaterial=true;
          stone.add(rune);
        }
      }
      const table=this.painted('lm_council_table',7.2);
      if(table)g.add(table);
      for(let i=0;i<3;i++){
        const socket=this.card('council-seal-socket',1.4,.5);
        socket.userData.circleSocket=i;g.add(socket);
        const wisp=this.painted('spirit_wisp',1.2);
        if(wisp){wisp.userData.circleWisp=i;g.add(wisp);}
      }
      break;
      case 'tower':{
        for (const [id,x,z] of [['low',-6,-2],['arch',5,-4]] as const) {
          const wall=this.card('ruined-wall-'+id,4.8,.88);
          wall.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(wall);
        }
        const tower=this.painted('lm_watchtower_ruin',20);
        if(tower){tower.scale.y=1.3;tower.position.z=-3;g.add(tower);}
        for(const [x,z,size] of [[-8,-5,5],[8,-6,5.5],[-10,1,3.8],[9,2,4.2]]){
          const wall=this.card('ruined-wall-low',size,.88);
          wall.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(wall);
        }
        const a=this.painted('lm_armillary',4);if(a){a.position.set(0,0,3);g.add(a);}break;}
      case 'bridge':{const repaired=!!this.game?.story.sideDone.has('side:bridge');g.userData.repaired=repaired;
        for (const side of [-1,1]) {
          const statue=this.card('lm_bridge_guardian',4,.85);
          const atlas=statue.material.map!;
          atlas.repeat.x=1/6;
          statue.scale.x=side;
          statue.userData.bridgeGuardian=true;
          const x=side*2.8,z=side*9.5;
          const base=repaired?0:this.field.preset.waterLevel-.3;
          statue.position.set(x,this.field.heightAt(OLD_BRIDGE.x+x,OLD_BRIDGE.z+z)-base,z);
          g.add(statue);
        }
        if(!repaired){g.position.set(OLD_BRIDGE.x,this.field.preset.waterLevel-.3,OLD_BRIDGE.z);const a=this.painted('lm_bridge_broken',16);if(a)g.add(a);break;}
        // A walkable bridge needs depth-correct geometry at exactly the collision deck height.
        // Its native painted design remains available as the encyclopedia illustration.
        g.position.set(OLD_BRIDGE.x,0,OLD_BRIDGE.z);b(0,1.35,0,4,.35,18,'#a0aaa7');
        for(const x of [-2,2]){b(x,1.7,0,.35,.65,18,'#77868b');b(x,2.35,0,.48,.14,18,'#bec4b4');
          for(const z of [-8.7,-3,3,8.7]){b(x,1.7,z,.65,1.05,.65,'#829197');b(x,2.75,z,.85,.2,.85,'#bec4b4');}
          const face=new THREE.Shape();face.moveTo(-6,-2);face.lineTo(6,-2);face.lineTo(6,1.35);face.lineTo(-6,1.35);face.closePath();
          const opening=new THREE.Path();opening.moveTo(-5.3,-2);for(let i=0;i<=24;i++){const u=-5.3+10.6*i/24,y=1.15-3*(1-Math.sqrt(Math.max(0,1-(u/5.3)**2)));opening.lineTo(u,y);}opening.lineTo(5.3,-2);opening.closePath();face.holes.push(opening);
          const geo=new THREE.ExtrudeGeometry(face,{depth:.35,bevelEnabled:false,steps:1});geo.rotateY(Math.PI/2);let mat=this.materials.get('bridge-arch');if(!mat){mat=new THREE.MeshLambertMaterial({color:'#88989d'});this.materials.set('bridge-arch',mat);}const arch=new THREE.Mesh(geo,mat);arch.position.x=x-.175;arch.userData.chapterGeometry=true;g.add(arch);
        }
        for(let z=-8;z<=8;z+=2)for(const x of [-1,1])b(x,1.7,z,1.94,.025,1.94,(z/2+x)%2?'#afb6ac':'#98a7a6');
        for(let i=0;i<7;i++) b(0,1.73,(i-3)*.52,3.75,.065,.48,i%2?'#a1764c':'#906444');
        for(const x of [-1.55,1.55]){
          b(x,1.8,0,.09,.04,3.6,'#c9b26a');
          b(x,-.65,0,.32,2.36,.36,'#77553c');
        }
        break;}

      case 'hollow':{
        const art=this.painted('lm_spirit_hollow',17);if(art)g.add(art);
        this.contactShadow(g,0,0,0,13,8);
        for(const [id,x,z,size] of [
          ['nature_fern',-4,-1,2.6],['nature_moss',-2,1,2.1],
          ['nature_fern',4,1,2.3],['nature_blue_bell',3,-2,1.5],
          ['nature_moss',2,2,1.7],['nature_blue_bell',-3,2,1.3]
        ] as const){
          const detail=this.painted(id,size);
          if(!detail)continue;
          detail.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(detail);
        }
        break;
      }
      case 'mother':{const awake=!!this.game?.story.completed.has('main:10_heart'),a=this.painted(awake?'lm_mother_tree_awake':'lm_mother_tree_sleep',34);g.userData.awake=awake;if(a)g.add(a);break;}
      case 'gate':case 'moon':{
        const lit=!!this.game&&fullMoonNight(this.game.survival.day,this.game.survival.hour);
        g.userData.moonLit=lit;
        const gate=this.painted(s.kind==='moon'?(lit?'lm_moon_gate':'lm_moon_gate_dormant'):'lm_border_gate',s.kind==='moon'?15:10);
        if(gate)g.add(gate);
        if(s.kind==='moon'&&lit&&gate){
          this.addMoonlight(g,true);
          const sky=this.card('fx_moon_island',15,CHAPTER_ART.lm_moon_gate.foot,false);
          sky.material.map!.repeat.x=1/8;
          sky.material.alphaTest=.01;
          sky.material.depthWrite=false;
          sky.position.z=.035;
          gate.add(sky);
          gate.userData.moonPortal=true;
        }
        break;
      }
      case 'temple':{
        for(const id of ['temple-back','temple-purified','temple-front']){
          const layer=this.card(id,23,.865);
          layer.position.z=id==='temple-front'?-3.8:-5;
          layer.userData.templeState=id;
          if(id==='temple-back'){
            const bubbles=this.card('fx_rot_pool',7,.5,false);
            bubbles.scale.y=.42;
            bubbles.position.set(0,(.865-.65)*23,.025);
            bubbles.material.map!.repeat.x=.25;
            layer.add(bubbles);
          }
          g.add(layer);
        }
        break;
      }
      case 'well':{
        const well=this.painted('lm_whisper_well',8);
        if(well){this.glowStrip(well,'well',6);
          const sparks=this.card('fx_whisper_motes',2,.9,false);
          sparks.scale.y=1.5;
          sparks.position.set(.12,1.25,.03);
          sparks.material.map!.repeat.x=1/6;
          sparks.material.depthWrite=false;sparks.material.alphaTest=.02;
          well.add(sparks);
          const leaf=this.card('well-leaf-rune',6,CHAPTER_ART.lm_whisper_well.foot,false);
          leaf.position.z=.04;
          leaf.material.depthWrite=false;
          leaf.visible=false;
          well.add(leaf);
          well.userData.wellRipple=true;g.add(well);}
        break;
      }
      case 'lake': {
        for(const ghost of [false,true]){
          const points=ghost?MIRROR_POINTS:LAKE_SHORE_STONES;
          const id=ghost?'lm_mirror_stepstone_ghost':'lm_mirror_stepstone_ripples';
          for(const point of points){
            const rock=this.card(id,7,.52);
            rock.material.map!.repeat.x=ghost?.5:.25;
            rock.material.alphaTest=.01;
            rock.material.depthWrite=!ghost;
            if(ghost) rock.material.opacity=.45;
            const floor=Math.max(this.field.heightAt(point.x,point.z),this.field.preset.waterLevel+.15);
            rock.position.set(point.x-s.x,floor-g.position.y,point.z-s.z);
            g.add(rock);
          }
        }
        const altar=this.painted('lm_lake_shrine',10);
        if(altar) {
          for(const id of ['lake-disc-ripple','lake-disc-moon']) {
            const layer=this.card(id,7,.5,false);
            layer.geometry.dispose();
            layer.geometry=altar.geometry.clone();
            layer.material.map!.repeat.x=.25;
            layer.material.alphaTest=0;
            layer.material.depthWrite=false;
            layer.material.blending=THREE.AdditiveBlending;
            layer.position.z=.02;
            layer.renderOrder=1;
            altar.add(layer);
          }
          g.add(altar);
        }
        const lake=this.card('fx_lake_reflection',32,.5,false);
        lake.rotation.x=-Math.PI/2;
        lake.scale.y=.5;
        lake.position.set(-10,this.field.preset.waterLevel-.06-g.position.y,4);
        const surface=lake.material;
        surface.opacity=.35;
        surface.alphaTest=0;
        surface.depthWrite=false;
        surface.color.set('#9fc8e0');
        surface.onBeforeCompile=shader=>{
          shader.uniforms.lakeTime=this.lakeTime;
          shader.uniforms.fullMoon=this.fullMoon;
          shader.fragmentShader='uniform float lakeTime;\nuniform float fullMoon;\n'+shader.fragmentShader;
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
            vec2 uv=vMapUv;
            uv.x+=sin(floor(uv.y*128.)*.17+lakeTime*1.8)*.003;
            vec4 reflection=texture2D(map,uv);
            float lane=1.-smoothstep(.02,.075,abs(uv.y-(.5+.09*sin(uv.x*5.))));
            float glint=.45+.55*abs(sin(floor(uv.x*120.)*.5+lakeTime));
            float bridge=fullMoon*lane*glint*smoothstep(.01,.15,uv.x)*(1.-smoothstep(.85,1.,uv.x));
            diffuseColor.rgb=mix(diffuseColor.rgb*reflection.rgb,vec3(.82,1.,1.),bridge);
            diffuseColor.a*=max(reflection.a,bridge);
          `);
        };
        surface.customProgramCacheKey=()=> 'moon-lake-reflection-v1';
        g.add(lake);
        break;
      }
      case 'mountain':{
        const telescope=this.card('summit-telescope',8,.89);
        g.add(telescope);break;
      }
      case 'camp':{
        const props=[
          ['prop_tent_torn',-3,-2,6.4,4/3,.85],
          ['prop_hide_rack',3,-3,3.7,1,.84],
          ['hunter-scarred-trunk',5,2,3.2,1,.96],
          ['hunter-cold-hearth',0,1,2.7,1.5,.82],
          ['hunter-broken-bow',-1.6,3,1.9,4/3,.83],
        ] as const;
        for(const [id,x,z,width,aspect,foot] of props){
          const prop=this.card(id,width,foot);
          prop.scale.y=1/aspect;
          prop.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(prop);
        }
        const diary=this.painted('journal_page',1.15);
        if(diary){diary.position.set(-2,this.field.heightAt(s.x-2,s.z)-g.position.y,0);g.add(diary);}
        break;
      }
      case 'garden':{
        const bowl=this.card('garden-stone-bowl',2.6,.9);g.add(bowl);
        for(const [i,point] of GARDEN_TREES.entries()){
          const pose=['a','b','c'][i%3];
          const tree=this.painted('lm_petrified_person_'+pose,4);
          if(!tree)continue;
          const glow=this.glowStrip(tree,pose,4);
          glow.visible=!!this.game?.story.petrified.has(i);
          tree.userData.wakeAt=glow.visible?-Infinity:null;
          tree.userData.treeIndex=i;
          const x=point.x-s.x,z=point.z-s.z;
          if(i<5){
            const flowers=this.painted('nature_blue_bell',1.25);
            if(flowers){flowers.position.set(x+.75,this.field.heightAt(point.x+.75,point.z+.7)-g.position.y,z+.7);g.add(flowers);}
          }
          const leaf=this.card('garden-silver-leaf',.55,.5);
          leaf.userData.leafOrbit=i;
          g.add(leaf);
          tree.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(tree);
        }
        break;
      }
      case 'waterfall':{
        // The river remains terrain-owned; the authored spring stone gives the
        // waterfall a readable harvest point without turning water into a prop.
        const spring=this.painted('spirit_water_source',4.8,.92);if(spring){spring.position.set(0,.05,0);g.add(spring);}
        for(const [id,width,aspect,frames] of [
          ['fx_silver_falls',3.5,.25,8],['fx_silver_foam',5,2.5,6],['fx_silver_rainbow',7,2,1]
        ] as const){
          const layer=this.card(id,width,.98);
          layer.scale.y=1/aspect;layer.material.map!.repeat.x=1/frames;
          layer.material.alphaTest=.02;layer.material.depthWrite=false;
          layer.position.set(0,id==='fx_silver_rainbow'?2:.05,id==='fx_silver_falls'?-1.7:-1);
          layer.userData.fallsLayer=id;g.add(layer);
        }
        const cache=this.painted('lm_ley_chest',2.8);
        if(cache){cache.position.set(0,this.field.heightAt(s.x,s.z-4)-g.position.y,-4);cache.userData.fallsChest=true;g.add(cache);}
        break;}
      case 'floating':break; // Static logical surfaces are drawn below, with visual motion only.
      case 'cave':break; // Both entrances use CaveSystem and its persistent world-space IDs.
      case 'meadow': {
        if(s.code==='L04'){
          const place=(mesh:THREE.Mesh,x:number,z:number)=>{
            mesh.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
            g.add(mesh);
          };
          const node=this.painted('nature_lam_crystal_s',1.8);
          if(node)place(node,0,0);
          place(this.card('valley-old-well',4,.91),-14,6);
          for(const [x,z,mirror] of [[7,-12,1],[10,-12,1],[-11,-8,-1],[-11,-11,-1],[12,7,1]]){
            const wall=this.card('valley-field-wall',4,.83);
            wall.scale.x=mirror;
            place(wall,x,z);
          }
          for(let i=0;i<18;i++){
            const angle=i*2.4,r=Math.sqrt(i+.5)*2.8;
            const mote=this.card('valley-dawn-mote',.65,.5);
            mote.material.depthWrite=false;
            mote.material.blending=THREE.AdditiveBlending;
            place(mote,r*Math.cos(angle),r*Math.sin(angle));
            mote.userData.dawn={i,base:mote.position.y};
          }
          break;
        }
        if (s.code !== 'L05') break;
        const swarm=new THREE.Group();
        swarm.position.set(MEADOW_RUNE.x-s.x,this.field.heightAt(MEADOW_RUNE.x,MEADOW_RUNE.z)-g.position.y+.65,MEADOW_RUNE.z-s.z);
        swarm.userData.meadowSwarm=true;
        for(let i=0;i<16;i++){
          const dot=this.card('valley-dawn-mote',.9,.5,false);
          dot.material.depthWrite=false;dot.material.blending=THREE.AdditiveBlending;
          swarm.add(dot);
        }
        g.add(swarm);
        for(let i=0;i<8;i++){
          const butterfly=this.card('meadow-butterfly',.95,.5);
          butterfly.userData.butterfly=i;g.add(butterfly);
        }
        const stone = this.card('lm_broken_waystone',8.2,.89);
        const glimmer = this.card('lm_broken_waystone-glow',8.2,.89,false);
        glimmer.material.blending = THREE.AdditiveBlending;
        glimmer.material.depthWrite = false;
        glimmer.material.alphaTest = 0;
        glimmer.position.z = .012;
        glimmer.renderOrder = stone.renderOrder + 1;
        stone.add(glimmer);
        stone.scale.y = .75;
        g.add(stone);
        const flowerBeds=[[-10,-8],[-14,3],[-6,12],[6,13],[13,6],[11,-8],[1,-13]];
        for(const [bed,[cx,cz]] of flowerBeds.entries())for(let i=0;i<12;i++){
          const angle=i*2.399+bed*.8,radius=.65+Math.sqrt(i)*1.28;
          const x=cx+Math.cos(angle)*radius,z=cz+Math.sin(angle)*radius;
          const kind=bed%2===0&&i%6===0?'nature_rose':'nature_blue_bell';
          const flower=this.painted(kind,1.35+(i%4)*.16);
          if (flower) {
            flower.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
            g.add(flower);
          }
        }
        break;
      }
      // River shape, waterfall, mountain, swamp and hill use terrain rather than decorative steps.
      default:break;
    }
    this.dressOutskirts(g,s);
    return g;
  }
  update(p:{x:number;z:number},dt:number,outside:boolean,ember:boolean,hour:number,camera:THREE.Camera){this.root.visible=outside;if(!outside){setRiverDiversion(null);return;}const swamp=handcraftedSite('L13');
    const mistVisible=!!this.game&&!this.game.story.dream.active&&!this.game.story.events.has('rot')&&Math.hypot(p.x-swamp.x,p.z-swamp.z)<swamp.areaRadius+70;
    if(mistVisible&&!this.rotMist){this.rotMist=new RotMistView(this.field);this.root.add(this.rotMist.root);}
    if(this.rotMist){this.rotMist.root.visible=mistVisible;if(mistVisible)this.rotMist.update(p.x,p.z,dt,this.game!.magic.hasBuff('light'));}
    const zone=damWaterZone(this.game?.chapter.damChoice??null,this.game?.worldGeneration);setRiverDiversion(zone);this.diverted.visible=!!zone;if(zone){this.diverted.position.set(zone.x,this.field.preset.waterLevel-zone.drop,zone.z);this.diverted.scale.set(zone.halfX*2,zone.halfZ*2,1);}this.time+=dt;this.lakeTime.value=this.time;this.fullMoon.value=this.game && fullMoonNight(this.game.survival.day,hour)?1:0;const crystalGlow=this.cardMaterials.get('lm_broken_waystone-glow');if(crystalGlow)crystalGlow.opacity=.12+.08*Math.cos(this.time*Math.PI/3);const daylight=Math.max(0,Math.sin((hour-6)/12*Math.PI));for(const [id,mat]of this.chapterMaterials)mat.emissiveIntensity=['spirit_wisp','lm_root_lantern_on','seed_origin_awake'].includes(id)?.7:.025+daylight*.35;
    for(const s of HANDCRAFTED_SITES){const near=Math.hypot(s.x-p.x,s.z-p.z)<145;let old=this.models.get(s.id);if(s.kind==='bridge' && old?.userData.repaired===false && this.game?.story.sideDone.has('side:bridge')) this.bridgeWakeTime=this.time;if(old&&(s.kind==='mother'&&old.userData.awake!==!!this.game?.story.completed.has('main:10_heart')||s.kind==='bridge'&&old.userData.repaired!==!!this.game?.story.sideDone.has('side:bridge')||s.kind==='moon'&&old.userData.moonLit!==(!!this.game&&fullMoonNight(this.game.survival.day,hour)))){old.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.chapterGeometry)o.geometry.dispose();if(o instanceof THREE.Mesh&&o.userData.card){o.geometry.dispose();this.cards.delete(o);}});old.removeFromParent();this.models.delete(s.id);old=undefined;}if(near&&!old){const g=this.build(s);this.models.set(s.id,g);this.root.add(g);}else if(!near&&old){old.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.chapterGeometry)o.geometry.dispose();if(o instanceof THREE.Mesh&&o.userData.card){o.geometry.dispose();if(o.userData.ownedMaterial)(o.material as THREE.Material).dispose();this.cards.delete(o);}});old.removeFromParent();this.models.delete(s.id);if(s.kind==='beacon')this.flame=null;}}
    const pool=this.textures.get('fx_rot_pool');
    if(pool)pool.offset.x=(Math.floor(this.time*4)%4)/4;
    const discRipple=this.cardMaterials.get('lake-disc-ripple');
    if(discRipple?.map) discRipple.map.offset.x=(Math.floor(this.time*4)%4)/4;
    const discMoon=this.cardMaterials.get('lake-disc-moon');
    if(discMoon) discMoon.visible=this.fullMoon.value===1;
    const seedGlow=this.cardMaterials.get('lm_seeder_statue-glow');
    if(seedGlow)seedGlow.visible=!!this.game && fullMoonNight(this.game.survival.day,hour);
    for(const mesh of this.cards)camera.getWorldQuaternion(mesh.quaternion);
    if(this.game){const game=this.game,puzzles=game.chapter.puzzles;
      
      const needed=new Set<string>();for(const n of game.chapter.resources.nodes){if(Math.hypot(n.x-p.x,n.z-p.z)>85||!game.chapter.resources.available(n,game.survival.day,game.survival.hour))continue;needed.add(n.id);let mesh=this.chapterCards.get(n.id);if(!mesh){mesh=this.painted(n.kind,n.size)??undefined;if(!mesh)continue;this.chapterCards.set(n.id,mesh);this.root.add(mesh);}mesh.position.set(n.x,Math.max(this.field.heightAt(n.x,n.z),this.field.preset.waterLevel+.04),n.z);}
      const place=(key:string,id:string,pt:{x:number;z:number},size:number,y:number,visible=true,foot?:number)=>{if(Math.hypot(pt.x-p.x,pt.z-p.z)>100)return;needed.add(key);let mesh=this.chapterCards.get(key);if(mesh&&mesh.userData.chapterArt!==id){this.cards.delete(mesh);mesh.geometry.dispose();mesh.removeFromParent();this.chapterCards.delete(key);mesh=undefined;}if(!mesh){mesh=id.startsWith('pillar-')?this.card(id,size,.95):this.painted(id,size,foot)??undefined;if(!mesh)return;mesh.userData.chapterArt=id;this.chapterCards.set(key,mesh);this.root.add(mesh);}mesh.visible=visible;mesh.position.set(pt.x,y,pt.z);};
      for(const [i,pt]of FLOATING_POINTS.entries()){const rise=game.chapter.floatingHeight(i),height=this.field.heightAt(pt.x,pt.z);place('float:'+i,['lm_floating_stone_s','lm_floating_stone_m','lm_floating_stone_l'][i%3],pt,4.6,height+(rise===undefined?4:0)+Math.sin(this.time+i)*.08,true,.4);}
      place('resonance','rune_stone_thach',RESONANCE_POINT,2.1,this.field.heightAt(RESONANCE_POINT.x,RESONANCE_POINT.z));
      const summit=FLOATING_POINTS[6];
      place('summit-crystal','nature_lam_crystal_l',{x:summit.x+2,z:summit.z-2},5.2,this.field.heightAt(summit.x+2,summit.z-2));
      const ghostStone=this.cardMaterials.get('lm_mirror_stepstone_ghost');
      if(ghostStone?.map){
        ghostStone.visible=puzzles.mirrorSeen>0;
        ghostStone.map.offset.x=(Math.floor(this.time*2)%2)/2;
      }
      const realStone=this.cardMaterials.get('lm_mirror_stepstone_ripples');
      if(realStone?.map)realStone.map.offset.x=(Math.floor(this.time*4)%4)/4;
      for(const [i,pt]of PURIFY_PILLARS.entries())place('purify:'+i,puzzles.purifyLit[i]?'lm_purify_pillar':puzzles.purifyBurned[i]?'pillar-free':'pillar-bound',pt,4,this.field.heightAt(pt.x,pt.z));
      for(const [i,pt]of ROOT_LAMPS.entries())place('lamp:'+i,puzzles.rootLit[i]?'lm_root_lantern_on':'lm_root_lantern',pt,3,this.field.heightAt(pt.x,pt.z));
      const dam=beaverDamPoint(game.worldGeneration);if(game.chapter.damChoice!=='break')place('beaver:dam','lm_beaver_dam',dam,5,this.field.heightAt(dam.x,dam.z));if(game.story.journalPages.size>=4&&!game.chapter.treasureClaimed)place('diary:chest','lm_ley_chest',{x:-264,z:-256},3,this.field.heightAt(-264,-256));
      for(const fly of FIREFLY_POINTS)if(game.chapter.fireflyAvailable(fly.id))place(fly.id,'firefly',fly,.55,this.field.heightAt(fly.x,fly.z)+1+Math.sin(this.time*2+fly.x)*.25);
      const plant=game.story.plant;if(plant)place('origin:plant',plant.awake?'seed_origin_awake':plant.wateredDays.length>=2?'seed_origin_sapling':'seed_origin_sprout',plant,plant.awake?4:plant.wateredDays.length>=2?2.7:1.5,this.field.heightAt(plant.x,plant.z));
      for(const [id,mesh]of this.chapterCards)if(!needed.has(id)){this.cards.delete(mesh);mesh.geometry.dispose();mesh.removeFromParent();this.chapterCards.delete(id);}
      if(!this.wisp){this.wisp=this.painted('spirit_wisp',1.6);if(this.wisp){
        const trail=this.card('spell-wisp-trail',2.1,.5,false);
        trail.material.map!.repeat.x=1/8;trail.material.alphaTest=.01;
        trail.material.blending=THREE.AdditiveBlending;trail.material.depthWrite=false;
        trail.position.set(-.38,.36,-.04);this.wisp.add(trail);this.root.add(this.wisp);
      }}if(this.wisp){this.wisp.visible=game.story.events.has('knock')&&puzzles.guide<3&&(hour>=19||hour<5);if(this.wisp.visible){
        this.textures.get('spell-wisp-trail')!.offset.x=Math.floor(this.time*8)%8/8;
        const w=WISP_POINTS[puzzles.guide];this.wisp.position.set(w.x,this.field.heightAt(w.x,w.z)+1+Math.sin(this.time*2)*.22,w.z);}}
      const hollow=handcraftedSite('L17'),frame=chapterActorFrame('npc_moc_linh','walk',0,Math.floor(this.time*4)%4);if(Math.hypot(p.x-hollow.x,p.z-hollow.z)<85&&frame){if(!this.actor){const geo=new THREE.PlaneGeometry(2.8,2.8);geo.translate(0,1.15,0);this.actor=new THREE.Mesh(geo,createLitSpriteMaterial(frame.map,frame.normalMap));this.actor.layers.set(SPRITE_LIGHT_LAYER);this.root.add(this.actor);}const mat=this.actor.material as THREE.MeshStandardMaterial;mat.map=frame.map;mat.normalMap=frame.normalMap;mat.userData.spriteNormalMap=frame.normalMap;this.actor.position.set(hollow.x+4,this.field.heightAt(hollow.x+4,hollow.z+6)+Math.sin(this.time*2)*.12,hollow.z+6);camera.getWorldQuaternion(this.actor.quaternion);this.actor.visible=true;}else if(this.actor)this.actor.visible=false;
    }
    if(this.game&&(hour>=19||hour<5)&&Math.hypot(p.x-SPIRIT_DEER.x,p.z-SPIRIT_DEER.z)<85){const frame=chapterActorFrame('spirit_deer',this.game.chapter.researchSeconds>.2?'act':'walk',0,Math.floor(this.time*3)%4);if(frame){if(!this.deer){const geo=new THREE.PlaneGeometry(3.2,3.2);geo.translate(0,1.3,0);const mat=createLitSpriteMaterial(frame.map,frame.normalMap);mat.opacity=.7;this.deer=new THREE.Mesh(geo,mat);this.deer.layers.set(1);this.root.add(this.deer);}const mat=this.deer.material as THREE.MeshStandardMaterial;mat.map=frame.map;mat.normalMap=frame.normalMap;mat.userData.spriteNormalMap=frame.normalMap;const approach=Math.min(.55,this.game.chapter.researchSeconds/3*.55),x=SPIRIT_DEER.x+(p.x-SPIRIT_DEER.x)*approach,z=SPIRIT_DEER.z+(p.z-SPIRIT_DEER.z)*approach;this.deer.position.set(x,this.field.heightAt(x,z),z);camera.getWorldQuaternion(this.deer.quaternion);this.deer.visible=true;}}else if(this.deer)this.deer.visible=false;
    const ghostReady=!!this.game&&this.game.chapter.puzzles.mirrorSeen>0&&(hour>=19||hour<5)&&Math.hypot(p.x+268,p.z+260)<34;const ghostFrame=ghostReady?chapterActorFrame('npc_ghost_watchman','walk',0,Math.floor(this.time*2)%4):null;if(ghostFrame){if(!this.ghost){const geo=new THREE.PlaneGeometry(3.4,3.4);geo.translate(0,1.3,0);const mat=createLitSpriteMaterial(ghostFrame.map,ghostFrame.normalMap);mat.transparent=true;mat.opacity=.68;mat.blending=THREE.AdditiveBlending;mat.depthWrite=false;mat.color.set('#98e9df');mat.emissive.set('#285952');this.ghost=new THREE.Mesh(geo,mat);this.ghost.layers.set(1);this.root.add(this.ghost);}const mat=this.ghost.material as THREE.MeshStandardMaterial;mat.map=ghostFrame.map;mat.normalMap=ghostFrame.normalMap;mat.userData.spriteNormalMap=ghostFrame.normalMap;this.ghost.position.set(-268,this.field.heightAt(-268,-260)+.32+Math.sin(this.time*2)*.16,-260);camera.getWorldQuaternion(this.ghost.quaternion);this.ghost.visible=true;}else if(this.ghost)this.ghost.visible=false;
    if(this.game?.chapter.encounters.defeated.has('roots')&&Math.hypot(p.x,p.z+566)<100){const frame=chapterActorFrame('npc_elder_lau','walk',0,Math.floor(this.time*2)%4);if(frame){if(!this.elder){const g=new THREE.PlaneGeometry(3,3);g.translate(0,1.2,0);this.elder=new THREE.Mesh(g,createLitSpriteMaterial(frame.map,frame.normalMap));this.elder.layers.set(1);this.root.add(this.elder);}this.elder.visible=true;this.elder.position.set(4,this.field.heightAt(4,-556),-556);camera.getWorldQuaternion(this.elder.quaternion);}}else if(this.elder)this.elder.visible=false;
    if(this.flame){
      const quest=this.game?.story.current;
      const target=quest&&handcraftedSite(quest.target);
      const length=target&&Math.hypot(target.x,target.z);
      const basis=camera.matrixWorld.elements;
      const horizontal=target&&length?(target.x*basis[0]+target.z*basis[2])/length:0;
      const vertical=target&&length?(target.x*basis[4]+target.z*basis[6])/length:0;
      this.flame.rotation.z=-horizontal*.28;
      this.flame.scale.y=.95+vertical*.18+beaconPulse(this.game?.survival.elapsed??this.time)*.08;
    }
    this.ley.visible=ember&&(hour>=19||hour<6||!!this.game?.magic.hasBuff('sight'));
    for(const g of this.models.values())for(const m of g.children){if(m.userData.circleStone!==undefined){
        const i=m.userData.circleStone,midnight=hour>=23.5||hour<.5;
        m.position.y=midnight?.3:0;
        const lean=i===1?-.85:i===5?.8:0;
        m.rotateZ(lean+(midnight?.10*Math.sin(this.time*.45+i):0));
        if(midnight)m.rotateY(.22*Math.sin(this.time*.4+i));
        const rune=m.children[0] as THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>|undefined;
        if(rune){
          const lit=MENHIR_ORDER.slice(0,this.game?.chapter.puzzles.circleCursor??0).some(n=>n===i);
          rune.material.emissive.set(lit?'#79e8dd':'#ffffff');
          rune.material.emissiveIntensity=lit?.85:.04;
        }
      }
      if(m.userData.circleShadow){
        const puzzle=this.game?.chapter.puzzles;
        m.visible=hour>=5&&hour<7&&!!puzzle&&!puzzle.solved.has('circle')&&!puzzle.circleReset;
        if(m.visible&&puzzle){
          const step=puzzle.circleCursor,target=MENHIR_POINTS[MENHIR_ORDER[step]];
          const source=step?MENHIR_POINTS[MENHIR_ORDER[step-1]]:g.position;
          const dx=target.x-source.x,dz=target.z-source.z;
          m.position.set((source.x+target.x)/2-g.position.x,.08,(source.z+target.z)/2-g.position.z);
          m.rotation.y=Math.atan2(dx,dz);m.scale.set(2,1,Math.hypot(dx,dz));
        }
      }
      if(m.userData.circleMist)m.visible=hour>=23.5||hour<.5;
      if(m.userData.circleWisp!==undefined){
        m.visible=hour>=23.5||hour<.5;
        if(m.visible){const a=this.time*.32+m.userData.circleWisp*2*Math.PI/3;m.position.set(10*Math.cos(a),1.3+.22*Math.sin(3*a),10*Math.sin(a));}
      }
      if(m.userData.circleSocket!==undefined){
        m.visible=!!this.game?.chapter.puzzles.solved.has('circle');
        if(m.visible){const i=m.userData.circleSocket,a=this.time*.3+i*2*Math.PI/3;m.position.set(1.25*Math.cos(a),2.8+.18*Math.sin(a*2),1.25*Math.sin(a));m.scale.setScalar(this.game?.story.shards.has(i+1)?1.15:.88);}
      }
      if(m.userData.butterfly!==undefined){
        const i=m.userData.butterfly,t=this.time*.8+i*2.4;
        m.visible=hour>=6&&hour<18;
        if(m.visible){
          const x=Math.cos(i*2.4)*8+Math.sin(t)*1.5,z=Math.sin(i*2.4)*8+Math.cos(t*.7);
          m.position.set(x,this.field.heightAt(g.position.x+x,g.position.z+z)-g.position.y+.9+.28*Math.sin(2*t),z);
          m.scale.x=.3+.7*Math.abs(Math.cos(7*t));
        }
      }
      if(m.userData.meadowSwarm){
        m.visible=hour>=19||hour<5;
        if(m.visible){
          camera.getWorldQuaternion(m.quaternion);
          const pattern=MEADOW_SIGNS[((this.game?.survival.day??1)-1)%MEADOW_SIGNS.length];
          const forming=meadowRuneVisible(hour);
          m.children.forEach((dot,i)=>{
            dot.visible=!forming||i<pattern.length;
            if(!dot.visible)return;
            const t=this.time+i*2.4;
            if(forming)dot.position.set(pattern[i].x,pattern[i].y+.06*Math.sin(t*3),0);
            else dot.position.set(Math.sin(i*2.4)*5+.45*Math.sin(t),.55*Math.sin(i*1.5)+.35*Math.cos(t),Math.cos(i*2.4)*2);
            dot.scale.setScalar((forming?1.35:.75)+.2*Math.sin(t*2));
          });
        }
      }
      if(m.userData.dawn){
        m.visible=hour>=5&&hour<6;
        if(m.visible){
          const {i,base}=m.userData.dawn;
          const phase=(this.time*.23+i*.618)%1;
          m.position.y=base+.12+phase*2.4;
          m.scale.setScalar(Math.sin(Math.PI*phase)*Math.sin(Math.PI*(hour-5)));
        }
      }
      if(m.userData.beaconWard){
        m.visible=beaconNight(hour);
        if(m.visible)this.textures.get('fx_beacon_safezone')!.offset.x=(Math.floor(this.time*6)%8)/8;
      }
      if(m.userData.wellRipple){
        this.glowFrame(m.children[0] as THREE.Mesh,Math.floor(this.time*3)%4);
        m.children[1].visible=(hour>=20||hour<4)&&Math.hypot(p.x-g.position.x,p.z-g.position.z)<6;
        m.children[2].visible=!!this.game?.story.completed.has('main:10_heart');
        this.textures.get('fx_whisper_motes')!.offset.x=Math.floor(this.time*4)%6/6;
      }
      if(m.userData.leafOrbit!==undefined){
        const i=m.userData.leafOrbit,pt=GARDEN_TREES[i],t=(this.time*.2+i*.37)%1;
        m.position.set(pt.x-g.position.x+.8*Math.sin(i+t*5),this.field.heightAt(pt.x,pt.z)-g.position.y+.3+t*3.2,pt.z-g.position.z+.6*Math.cos(i+t*6));
        m.scale.setScalar(Math.min(1,t*8,(1-t)*8));
      }
      if(m.userData.treeIndex!==undefined){
        const pt=GARDEN_TREES[m.userData.treeIndex],dx=p.x-pt.x,dz=p.z-pt.z;
        const target=Math.hypot(dx,dz)<12?Math.max(-.18,Math.min(.18,dx*.045)):0;
        m.userData.gaze=THREE.MathUtils.damp(m.userData.gaze??0,target,1.1,dt);
        m.rotateY(m.userData.gaze);
        const glow=m.children[0] as THREE.Mesh;
        glow.visible=!!this.game?.story.petrified.has(m.userData.treeIndex);
        if(glow.visible){
          if(m.userData.wakeAt===null)m.userData.wakeAt=this.time;
          this.glowFrame(glow,Math.min(3,Math.floor((this.time-m.userData.wakeAt)*5)));
        }
      }
      if(m.userData.moonPortal)this.textures.get('fx_moon_island')!.offset.x=Math.floor(this.time*2)%8/8;
      if(m.userData.moonRay){
        m.visible=this.fullMoon.value===1;
        this.textures.get('fx_moon_rays')!.offset.x=Math.floor(this.time*3)%6/6;
      }
      if(m.userData.featherIndex!==undefined){
        const i=m.userData.featherIndex,t=(this.time*.17+i/6)%1;
        m.position.set(Math.cos(i*2.4)*3+Math.sin(t*8+i)*.4,6*(1-t)+.15,Math.sin(i*2.4)*2+.3);
        m.scale.setScalar(Math.min(1,t*10,(1-t)*10));
        this.textures.get('fx_moon_feather')!.offset.x=Math.floor(this.time*5)%8/8;
      }
      if(m.userData.templeState){
        const purified=this.game?.chapter.encounters.defeated.has('rot')??false;
        m.visible=m.userData.templeState==='temple-front' || m.userData.templeState===(purified?'temple-purified':'temple-back');
      }
      if(m.userData.bridgeGuardian){
        const frame=g.userData.repaired?Math.min(5,Math.floor((this.time-this.bridgeWakeTime)*4)):0;
        this.textures.get('lm_bridge_guardian')!.offset.x=frame/6;
      }
      if(m.userData.float!==undefined)m.position.y=m.userData.base+Math.sin(this.time+m.userData.float)*.3;
      if(m.userData.fallsChest)m.visible=reverseFalls(hour)&&!this.game?.chapter.fallsChest;
      if(m.userData.fallsLayer){
        const id=m.userData.fallsLayer,frame=Math.floor(this.time*12);
        if(id==='fx_silver_rainbow')m.visible=hour>=6&&hour<9;
        else if(id==='fx_silver_foam')this.textures.get(id)!.offset.x=(frame%6)/6;
        else{
          const reversed=reverseFalls(hour),mat=this.cardMaterials.get(id)!;
          mat.opacity=THREE.MathUtils.damp(mat.opacity,reversed?.4:1,2,dt);
          this.textures.get(id)!.offset.x=(reversed?7-frame%8:frame%8)/8;
        }
      }}
  }
  colliders():Collider[]{const out:Collider[]=[];for(const s of HANDCRAFTED_SITES){if(s.kind==='circle'){for(const p of MENHIR_POINTS)out.push({...p,radius:.65});out.push({x:s.x,z:s.z,radius:1.1});}if(s.kind==='hollow'||s.kind==='well'||s.kind==='mother')out.push({x:s.x,z:s.z+(s.kind==='hollow'?-1:0),radius:s.kind==='mother'?2.5:s.kind==='hollow'?1.5:1.1});if(s.kind==='waterfall'&&this.game&&!reverseFalls(this.game.survival.hour))for(const x of [-1.2,0,1.2])out.push({x:s.x+x,z:s.z-1.7,radius:.78});if(s.kind==='tower')for(const x of [-2,2])out.push({x:s.x+x,z:s.z-3,radius:1});if((s.kind==='gate'||s.kind==='moon')&&!(s.code==='L16E'&&this.game?.story.completed.has('main:11_second_light')))for(const x of [-2.7,2.7])out.push({x:s.x+x,z:s.z,radius:.6});}if(this.game?.story.sideDone.has('side:bridge'))for(const x of [-2.2,2.2])for(let z=-8.5;z<=8.5;z+=1.2)out.push({x:OLD_BRIDGE.x+x,z:OLD_BRIDGE.z+z,radius:.25});if(this.game)for(const n of this.game.chapter.resources.nodes)if(n.tool==='pick'&&this.game.chapter.resources.available(n,this.game.survival.day,this.game.survival.hour))out.push({x:n.x,z:n.z,radius:n.tier===2?.75:.45});return out.filter(c=>!this.game?.realm.owned.some(h=>Math.hypot(c.x-h.x,c.z-h.z)<7*HOUSES[h.home.tier].scale)&&!(this.game?.house&&Math.hypot(c.x-this.game.house.x,c.z-this.game.house.z)<7*HOUSES[this.game.activeHomestead.tier].scale));}
  dispose(){this.rotMist?.dispose();setRiverDiversion(null);this.diverted.geometry.dispose();this.diverted.material.dispose();this.deer?.geometry.dispose();(this.deer?.material as THREE.Material|undefined)?.dispose();this.ghost?.geometry.dispose();(this.ghost?.material as THREE.Material|undefined)?.dispose();this.root.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.chapterGeometry)o.geometry.dispose();if(o instanceof THREE.Mesh&&o.userData.card){o.geometry.dispose();if(o.userData.ownedMaterial)(o.material as THREE.Material).dispose();}});this.elder?.geometry.dispose();(this.elder?.material as THREE.Material|undefined)?.dispose();this.actor?.geometry.dispose();(this.actor?.material as THREE.Material|undefined)?.dispose();this.root.removeFromParent();this.cube.dispose();for(const m of this.materials.values())m.dispose();for(const m of this.cardMaterials.values())m.dispose();for(const m of this.chapterMaterials.values())m.dispose();for(const t of this.textures.values())t.dispose();this.cards.clear();this.ley.geometry.dispose();(this.ley.material as THREE.Material).dispose();}
}
