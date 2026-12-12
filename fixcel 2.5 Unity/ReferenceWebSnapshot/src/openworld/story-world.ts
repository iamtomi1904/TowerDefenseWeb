import {MOON_GATE_OPENING} from './moon-gate-opening.ts';
import {ruinGroundNight,ruinGroundTime} from './ruin-ground-glow.ts';
import {MoonGateGarden} from './moon-gate-garden.ts';
import {inMoonGateGarden} from './moon-gate-garden-plan.ts';
import {watchtowerMasonry} from './watchtower-masonry.ts';
import {summitObservatoryModel} from './landmark-25d.ts';
import {silverLakeNightStrength} from './silver-lake-light.ts';
import {SilverLakeView} from './silver-lake-view.ts';
import {detailedCouncilMenhirModel,detailedCouncilTableModel} from './landmark-25d.ts';
import {detailedBrokenWaystoneModel} from './landmark-25d.ts';
import {silverFallsWater,silverFallsPool} from './terrain-waterfall.ts';
import {landmarkSprite,borderGateModel,disposeLandmarkMaterial,beaconSanctuaryModel,beaconRitualEffects,beaconFlameModel,beaconEmberModel,seedBellModel,hollowMushroomLampModel,crystalMirrorModel,blackRootModel,loreSteleModel,bridgeIvyModel,menhirRuneModel,giantRootModel,lamCrystalClusterModel,towerFoundationModel,rootLanternModel,purifyPillarModel,bridgeGuardianModel,petrifiedPersonModel,landmarkEffectTime,landmarkNight,stoneLandmarkModel,naturalSceneryModel,ancientTreeModel,lakeStepstoneModel,batchSceneryBlocks,floatingPlatformModel,campSceneryModel} from './landmark-25d.ts';
import {MythicFx} from './mythic-fx.ts';
import {GATE_COLOURS} from './site-environment.ts';
import {signatureScenery} from './signature-scenery.ts';
import {FlowerFieldView} from './flower-field.ts';
import {chapterResourceArt,chapterResourceHeight,moonLotusBlooming} from './chapter-resources.ts';
import {landmarkScenery,type SceneryPoint} from './landmark-scenery.ts';
import {faceInstancesToCamera} from './billboard.ts';
import {MEADOW_RUNE,MEADOW_SIGNS,meadowRuneVisible} from './meadow-runes.ts';
import {applyHorizontalSpriteDepth} from './sprite-lighting.ts';
import {landmarkGlowIntensity,syncLandmarkLighting} from './landmark-sprite-layers.ts';
import {drawMoonConstellation} from './moon-constellations.ts';
import {nightKey} from './magic.ts';
import {MOON_LAKE_DOCK} from './moon-lake.ts';
import {onTowerSummit,TOWER_CHEST,TOWER_DIARY_CHEST,TOWER_STEPS,TOWER_SUMMIT,TOWER_HEIGHT,TOWER_MODEL_SIZE,TOWER_SIGNAL_HEIGHT,ARMILLARY_CENTER_HEIGHT,ARMILLARY_RINGS} from './watchtower.ts';
import {HOUSES}from './homestead.ts';
import type {Collider}from './props.ts';
import {onFallsBankPath,inSilverLake,onFallsLanding,reverseFalls,SILVER_FALLS,damWaterZone,beaverDamPoint}from './chapter-waterworks.ts';
import {fullMoonNight}from './magic.ts';
import {setRiverDiversion,animateRiverMaterial}from './river-surface.ts';
import {createWaterTexture}from './terrain.ts';
import * as THREE from 'three';
import {BEACON_RADIUS,beaconNight,beaconPulse,HANDCRAFTED_SITES,STORY_ROADS,LEYLINE_ROUTE,handcraftedSite,type HandcraftedSite} from './handcrafted-sites.ts';
import type {TerrainField} from './terrain.ts';
import {focusUniform,focusDepthUniform} from './sprite-lighting.ts';
import {createLitSpriteMaterial,SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {POINT_CLUES} from './chapter-clues.ts';
import {chapterActorFrame,redrawnProp} from './sprite-assets.ts';
import {SPIRIT_DEER,FIREFLY_POINTS,MENHIR_POINTS,WISP_POINTS,ROOT_LAMPS,PURIFY_PILLARS,LAKE_SHORE_STONES,MIRROR_POINTS,RESONANCE_POINT,FLOATING_POINTS} from './chapter-gameplay.ts';
import {MENHIR_ORDER,MENHIR_RUNES} from './puzzles.ts';
import {RotMistView} from './rot-mist-view.ts';
import {LeylineGlow} from './leyline-glow.ts';
import {GARDEN_TREES} from './petrified-garden.ts';
import {OLD_BRIDGE,OLD_BRIDGE_APPROACH,OLD_BRIDGE_BROKEN_GAP,oldBridgeHeight} from './chapter-crossings.ts';
import type {AdventureSession} from './adventure-session.ts';

/** Authored chapter sprites streamed independently of procedural vegetation. */
export class StoryWorld {
  private flowers:FlowerFieldView;private mythic:MythicFx;
  private carriedEmber:THREE.Mesh|undefined;
  private bellStruck=[-Infinity,-Infinity,-Infinity,-Infinity];
  ringHollowBell(index:number){if(index>=0&&index<4)this.bellStruck[index]=performance.now()/1000;}
  get reviewStats(){return {flowers:this.flowers.stats,mythic:this.mythic.stats};}
  readonly root=new THREE.Group();private models=new Map<string,THREE.Group>();private time=0;
  private materials=new Map<string,THREE.MeshLambertMaterial>();private cube=new THREE.BoxGeometry(1,1,1);
  private sceneryBatches=new Set<THREE.InstancedMesh>();private sceneryRotation=new THREE.Quaternion();
  private cards=new Set<THREE.Mesh>();private textures=new Map<string,THREE.Texture>();private cardMaterials=new Map<string,THREE.MeshBasicMaterial>();
  private readonly lakeTime={value:0};
  private readonly fullMoon={value:0};
  private readonly templeDrain={value:0};
  private rotMist:RotMistView|null=null;
  private bridgeWakeTime = -Infinity;
  private ley:THREE.LineSegments;private flame:THREE.Group|null=null;
  private readonly leyGlow:LeylineGlow;
  private guideTrail:THREE.Group|null=null;
  private originMotes:THREE.Group|null=null;
  private moonGarden:MoonGateGarden;private silverLake:SilverLakeView;private chapterCards=new Map<string,THREE.Mesh>();private chapterMaterials=new Map<string,THREE.MeshStandardMaterial>();private deer:THREE.Mesh|null=null;private ghost:THREE.Mesh|null=null;private diverted:THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>;private wisp:THREE.Mesh|null=null;private elder:THREE.Mesh|null=null;
  constructor(private field:TerrainField,private game?:AdventureSession){
    const lunarReady=(kind:string,x:number,z:number)=>!game||game.chapter.resources.plantReady(kind,x,z,game.survival.day,game.survival.hour);this.moonGarden=new MoonGateGarden(field,lunarReady);this.root.add(this.moonGarden.root);this.silverLake=new SilverLakeView(field,lunarReady);this.root.add(this.silverLake.root);this.mythic=new MythicFx(field,()=>game?.realm.houses.values()??[],()=>[...this.models.values()].flatMap(g=>g.children.filter(m=>m.userData.visualBob).map(m=>({x:g.position.x+m.position.x,y:g.position.y+m.userData.visualBob.base,z:g.position.z+m.position.z,phase:m.userData.visualBob.phase}))));this.root.add(this.mythic.root);
    this.flowers=new FlowerFieldView(field,(x,z)=>!!(game?.structures.some(o=>Math.hypot(x-o.x,z-o.z)<3)||game?.house&&Math.hypot(x-game.house.x,z-game.house.z)<7||game?.realm.owned.some(h=>Math.hypot(x-h.x,z-h.z)<7)),()=>({damChoice:game?.chapter.damChoice??null,generation:game?.worldGeneration??(field.preset.generationVersion===1?1:2)}));this.root.add(this.flowers.root);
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
    this.leyGlow=new LeylineGlow(field);
    this.ley.add(this.leyGlow.mesh);
  }
  private box(g:THREE.Group,x:number,y:number,z:number,w:number,h:number,d:number,color:string){let mat=this.materials.get(color);if(!mat){mat=new THREE.MeshLambertMaterial({color});this.materials.set(color,mat);}const mesh=new THREE.Mesh(this.cube,mat);mesh.position.set(x,y+h/2,z);mesh.scale.set(w,h,d);g.add(mesh);return mesh;}
  private rotBubble(size:number){
    const key='rot-bubble';
    let material=this.cardMaterials.get(key);
    if(!material){
      const canvas=document.createElement('canvas');
      canvas.width=32*6;canvas.height=32;
      const ctx=canvas.getContext('2d')!;
      for(let frame=0;frame<6;frame++){
        const offset=frame*32;
        for(let y=0;y<32;y++)for(let x=0;x<32;x++){
          const dx=x-15.5,dy=y-23;
          if(frame<3){
            const radius=4+frame*2;
            const bulb=Math.hypot(dx,(dy+frame*2)*1.28);
            if(bulb>=radius||y>24)continue;
            ctx.fillStyle=bulb>radius-1.5?'#30223c':dx<-.8&&dy<-1?'#604271':'#201827';
          }else{
            const age=frame-3;
            const ring=Math.hypot(dx,(dy-1)*2.2);
            const spray=[[-6-age*2,17-age*3],[1,14-age*3],[7+age*2,19-age*3]];
            if(spray.some(([a,b])=>Math.abs(dx-a)+Math.abs(y-b)<=1.2))ctx.fillStyle='#b27eba';
            else if(Math.abs(ring-(8+age*2))<1.4)ctx.fillStyle=age===0?'#775282':'#493551';
            else if(Math.hypot(dx+age,y-13+age*3)<4+age)ctx.fillStyle='rgba(117,76,137,.37)';
            else continue;
          }
          ctx.fillRect(offset+x,y,1,1);
        }
      }
      const map=new THREE.CanvasTexture(canvas);
      map.colorSpace=THREE.SRGBColorSpace;
      map.magFilter=map.minFilter=THREE.NearestFilter;
      map.generateMipmaps=false;
      material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false});
      this.textures.set(key,map);
      this.cardMaterials.set(key,material);
    }
    const geo=new THREE.PlaneGeometry(size,size);
    geo.translate(0,size*(24/32-.5),0);
    const bubble=new THREE.Mesh(geo,material);
    bubble.userData.card=true;
    this.cards.add(bubble);
    return bubble;
  }
  private wispTrail(){
    const trail=new THREE.Group();
    trail.visible=false;
    for(let i=0;i<5;i++)trail.add(this.card('valley-dawn-mote',.4,.5));
    return trail;
  }
  private wispOrbit(wisp:THREE.Object3D,trail:THREE.Group,x:number,y:number,z:number,radius:number,angle:number,speed:number){
    wisp.position.set(x+radius*Math.cos(angle),y+.22*Math.sin(angle*3),z+radius*Math.sin(angle));
    trail.children.forEach((mote,i)=>{
      const past=angle-(i+1)*speed*.14;
      mote.position.set(x+radius*Math.cos(past),y+.22*Math.sin(past*3)+.32,z+radius*Math.sin(past));
      const frame=(Math.floor(this.time*10)+i)%5;
      mote.scale.setScalar((1-i*.15)*[.56,.78,1,.8,.64][frame]);
    });
  }
  private risingMotes(count:number,size:number){
    const group=new THREE.Group();
    group.visible=false;
    for(let i=0;i<count;i++){
      const mote=this.card('valley-dawn-mote',size,.5);
      mote.material=mote.material.clone();
      mote.material.blending=THREE.AdditiveBlending;
      mote.material.depthWrite=false;
      mote.material.alphaTest=.01;
      mote.userData.ownedMaterial=true;
      group.add(mote);
    }
    return group;
  }
  private animateRisingMotes(group:THREE.Group,radius:number,height:number,speed:number){
    group.children.forEach((child,i)=>{
      const mote=child as THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>;
      const age=(Math.floor(this.time*10)/10*speed+i*.618)%1;
      const angle=i*2.399+age*1.6,spread=radius*(.2+.8*((i*.381)%1));
      mote.position.set(spread*Math.cos(angle),.2+age*height,spread*Math.sin(angle));
      const glow=Math.sin(Math.PI*age);
      mote.scale.setScalar(.4+.62*glow);
      mote.material.opacity=.9*glow;
    });
  }
  private painted(id:string,size:number,footOverride?:number,localArt=false){const art=localArt?{world:'/openworld-art/v39/'+id+'.png',foot:.88,width:192,height:192}:(ORIGIN_LIFE_ART[id]??(CHAPTER_ART as Record<string,{world?:string;foot:number;width?:number;height?:number}>)[id]);if(!art?.world){
      const frame=redrawnProp(id);if(!frame)return null;
      let material=this.chapterMaterials.get(id);
      if(!material){material=createLitSpriteMaterial(frame.map,frame.normalMap);this.chapterMaterials.set(id,material);}
      const geo=new THREE.PlaneGeometry(size,size);geo.translate(0,size*.44,0);
      const card=new THREE.Mesh(geo,material);card.layers.set(SPRITE_LIGHT_LAYER);card.userData.card=true;this.cards.add(card);return card;
    }let mat=this.chapterMaterials.get(id);if(!mat){const load=(url:string,data=false)=>{const t=new THREE.TextureLoader().load(url,texture=>{if(localArt&&url===art.world){const image=texture.image as {width:number;height:number};mat?.userData.spritePixelGrid?.set(image.width,image.height);}});t.colorSpace=data?THREE.NoColorSpace:THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;this.textures.set(url,t);return t;};mat=createLitSpriteMaterial(load(art.world),load(art.world.replace('.png','-normal.png'),true));mat.userData.spritePixelGrid=new THREE.Vector2(art.width??192,art.height??192);if(ORIGIN_LIFE_ART[id]?!!ORIGIN_LIFE_ART[id].glow:Object.hasOwn(CHAPTER_ART,id)){mat.emissive.set('#ffffff');mat.emissiveMap=load(ORIGIN_LIFE_ART[id]?.glow??art.world.replace('.png','-glow.png'));}this.chapterMaterials.set(id,mat);}const h=size*(art.height??192)/(art.width??192),geo=new THREE.PlaneGeometry(size,h);geo.translate(0,h*((footOverride??art.foot)-.5),0);const mesh=new THREE.Mesh(geo,mat);mesh.layers.set(SPRITE_LIGHT_LAYER);mesh.userData.card=true;this.cards.add(mesh);return mesh;}
  private card(id:string,size:number,foot:number,faceCamera=true){let mat=this.cardMaterials.get(id);if(!mat){const map=new THREE.TextureLoader().load('/openworld-art/v39/'+id+'.png');map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;this.textures.set(id,map);mat=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.3,side:THREE.DoubleSide});
      mat.onBeforeCompile=shader=>{shader.uniforms.storyFocus=focusUniform;shader.uniforms.storyFocusDepth=focusDepthUniform;shader.vertexShader='varying float storyAnchorDepth;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nstoryAnchorDepth=-(modelViewMatrix*vec4(0.0,0.0,0.0,1.0)).z;');shader.fragmentShader='uniform vec4 storyFocus;\nuniform float storyFocusDepth;\nvarying float storyAnchorDepth;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
        vec2 delta=(gl_FragCoord.xy-storyFocus.xy)/storyFocus.zw;
        if(storyAnchorDepth<storyFocusDepth&&dot(delta,delta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;
      `);};mat.customProgramCacheKey=()=> 'chapter-one-card-dither-v1';this.cardMaterials.set(id,mat);}const geo=new THREE.PlaneGeometry(size,size);geo.translate(0,size*(foot-.5),0);const mesh=new THREE.Mesh(geo,mat);mesh.userData.card=true;if(faceCamera)this.cards.add(mesh);return mesh;}
  private addMoonlight(group:THREE.Group,feathers:boolean){
    const beam=this.card('fx_moon_rays',5,.99);
    beam.scale.y=3;
    beam.material.map!.repeat.x=1/6;
    beam.material.depthWrite=false;
    beam.material.alphaTest=.005;beam.material.opacity=.18;beam.material.blending=THREE.AdditiveBlending;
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
  private wardRing(x:number,z:number,y:number,radius:number){
    const ward=this.card('fx_beacon_safezone',1,.5,false);
    const width=2*radius*256/250,subdivisions=Math.max(8,Math.ceil(radius*1.9));
    ward.geometry.dispose();
    ward.geometry=new THREE.PlaneGeometry(width,width,subdivisions,subdivisions);
    ward.geometry.rotateX(-Math.PI/2);
    const vertices=ward.geometry.attributes.position;
    for(let i=0;i<vertices.count;i++)vertices.setY(i,this.field.heightAt(x+vertices.getX(i),z+vertices.getZ(i))-y+.12);
    ward.material.map!.repeat.x=1/8;
    ward.material.alphaTest=.005;
    ward.material.opacity=.35;
    ward.material.depthWrite=false;
    return ward;
  }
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
    const points=landmarkScenery(site,this.field.seed,{
      heightAt:(x,z)=>this.field.groundHeightAt(x,z),waterLevelAt:(x,z)=>this.field.waterLevelAt(x,z),slopeAt:(x,z)=>this.field.slopeAt(x,z),biomeAt:(x,z)=>this.field.biomeAt(x,z),
      occupied:(x,z)=>inSilverLake(x,z,1.65)||inMoonGateGarden(x,z,1.2)||onFallsBankPath(x,z)||!!(this.game?.structures.some(o=>Math.hypot(x-o.x,z-o.z)<4)||this.game?.house&&Math.hypot(x-this.game.house.x,z-this.game.house.z)<8||this.game?.realm.owned.some(o=>Math.hypot(x-o.x,z-o.z)<8)||this.game?.farm.at(x,z))
    });
    const families=new Map<string,SceneryPoint[]>();
    for(const point of points){const list=families.get(point.art)??[];list.push(point);families.set(point.art,list);}
    const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();
    const batch=(id:string,points:SceneryPoint[],lotus?:string)=>{
      const template=this.painted(id,1,undefined,!id.startsWith('nature_'));if(!template)return;
      this.cards.delete(template);
      const mesh=new THREE.InstancedMesh(template.geometry,template.material,points.length);
      mesh.layers.mask=template.layers.mask;mesh.userData.card=true;mesh.userData.sceneryBatch=true;mesh.userData.moonLotus=lotus;mesh.name=site.code+' scenery '+id;
      for(const [i,p]of points.entries()){
        position.set(p.x-site.x,p.y-group.position.y,p.z-site.z);scale.set(p.mirror?-p.size:p.size,p.size,p.size);
        mesh.setMatrixAt(i,matrix.compose(position,rotation,scale));
      }
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();this.sceneryBatches.add(mesh);group.add(mesh);
    };
    for(const [id,placements]of families){batch(id,placements,id==='nature_moon_lotus'?'bloom':undefined);if(id==='nature_moon_lotus')batch('nature_moon_lotus_bud',placements,'bud');}
    for(const [i,p]of points.entries())if(i%8===0&&!p.water)this.contactShadow(group,p.x-site.x,p.y-group.position.y,p.z-site.z,p.size,p.size*.65);
  }
  private signatureVolume(art:string,size:number):THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial|THREE.MeshLambertMaterial>|null{
    if(art.startsWith('nature_giant_root'))return giantRootModel(size,art.endsWith('_arch'));
    if(art==='nature_black_root')return blackRootModel(size);
    if(art.startsWith('nature_lam_crystal_'))return lamCrystalClusterModel(size,art.endsWith('_s')?'s':art.endsWith('_m')?'m':'l');
    if(art==='lm_root_lantern')return rootLanternModel(size*.7);
    if(art.startsWith('lm_floating_stone_')){
      const variant=art.endsWith('_s')?0:art.endsWith('_m')?1:2;
      const mesh=floatingPlatformModel(variant);mesh.scale.setScalar(size/2.48);return mesh;
    }
    if(art==='lm_crystal_mirror')return crystalMirrorModel(size);
    if(art==='garden-stone-bowl')return stoneLandmarkModel('bowl',size);
    if(art==='valley-old-well')return stoneLandmarkModel('old-well',size);
    if(art==='ruined-wall-low'||art==='valley-field-wall')return stoneLandmarkModel('wall',size);
    if(art==='ruined-wall-arch')return stoneLandmarkModel('wall-arch',size);
    if(/^lm_menhir_[abc]$/.test(art)){
      const fallen=art.endsWith('_c'),stone=stoneLandmarkModel(fallen?'fallen-menhir':'menhir',size);
      if(!fallen)stone.geometry.rotateZ(art.endsWith('_b')?-Math.PI/42:.10);
      const rune=menhirRuneModel('mam',size*.25);
      if(fallen){rune.rotation.x=-Math.PI/2;rune.position.set(size*.11,size*.29+.025,size*.012);}
      else rune.position.set(size*.02,size*.43,size*.177);
      stone.add(rune);
      if(!fallen&&!stone.userData.landmark25d){const back=rune.clone();back.geometry=rune.geometry.clone();back.rotation.y=Math.PI;back.position.z=-size*.177;back.userData={card:true};stone.add(back);}
      return stone;
    }
    if(art==='nature_granite'||art==='nature_boulder'){
      const visual=size>8?art+'_hero':art;
      const part=naturalSceneryModel(visual,visual,size);
      if(part){const mesh=new THREE.Mesh(part.geometry,part.material);mesh.userData={card:true,ownedMaterial:true};mesh.castShadow=mesh.receiveShadow=true;return mesh;}
    }
    return campSceneryModel(art,size);
  }
  private signatureProps(group:THREE.Group,site:HandcraftedSite){
   for(const p of signatureScenery(site,this.field,(x,z)=>inSilverLake(x,z,1.65)||inMoonGateGarden(x,z,1.2)||onFallsBankPath(x,z)||!!(this.game?.realm.owned.some(h=>Math.hypot(x-h.x,z-h.z)<8)||this.game?.house&&Math.hypot(x-this.game.house.x,z-this.game.house.z)<8||this.game?.structures.some(h=>Math.hypot(x-h.x,z-h.z)<3)||this.game?.farm.at(x,z)))){
    const i=p.index,y=p.y;
    const mesh=this.signatureVolume(p.art,p.size)??(p.local?this.card(p.art,p.size,.88):this.painted(p.art,p.size));if(!mesh)continue;
    mesh.position.set(p.x,y-group.position.y,p.z);mesh.name=site.code+' signature '+i;
    if(p.wind){
     const art=ORIGIN_LIFE_ART[p.art],height=p.size*art.height/art.width;
     mesh.geometry.dispose();mesh.geometry=new THREE.PlaneGeometry(p.size,height,16,16);mesh.geometry.translate(0,height*(art.foot-.5),0);
     const mat=mesh.material.clone(),compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();mesh.material=mat;mesh.userData.ownedMaterial=true;
     mat.onBeforeCompile=(shader,renderer)=>{compile.call(mat,shader,renderer);shader.uniforms.signatureTime=this.lakeTime;shader.uniforms.signaturePhase={value:i*.91};shader.vertexShader='uniform float signatureTime,signaturePhase;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float sway=floor(sin(signatureTime*1.5+signaturePhase)*3.+.5)/3.;
      float cloth=${p.wind==='banner'?'step(.41,uv.x)*step(.5,uv.y)':'step(.23,uv.x)*(1.-step(.8,uv.x))*step(.32,uv.y)*(1.-step(.73,uv.y))'};
      transformed.x+=sway*cloth*.13;
     `);if(p.wind==='banner'){shader.uniforms.signatureTint={value:new THREE.Color(p.tint??'#ffffff')};shader.fragmentShader='uniform vec3 signatureTint;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n #ifdef USE_MAP\n diffuseColor.rgb*=mix(vec3(1.),signatureTint,step(.41,vMapUv.x)*step(.5,vMapUv.y));\n #endif');}};mat.customProgramCacheKey=()=>key+':signature-wind-'+p.wind;
    }
    if(p.bob){mesh.userData.visualBob={base:mesh.position.y+3,phase:i*.91,period:4+i%3};this.contactShadow(group,p.x,y-group.position.y,p.z,p.size,p.size*.6);}
    if(p.art==='lm_root_lantern'){
      if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=1;
      const flame=mesh.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;
      if(flame){flame.visible=true;flame.material.opacity=.5;mesh.userData.signatureLamp=i;}
    }
    group.add(mesh);
   }
  }
  private build(s:HandcraftedSite){const g=new THREE.Group();g.name=s.code+' · '+s.name;g.position.set(s.x,s.kind==='tower'?this.field.groundHeightAt(s.x,s.z):this.field.heightAt(s.x,s.z),s.z);const b=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>this.box(g,x,y,z,w,h,d,c);
    switch(s.kind){
      case 'beacon':{
        // Authored painted altar replaces the procedural shell.
        const ward=this.wardRing(s.x,s.z,g.position.y,BEACON_RADIUS);
        ward.userData.beaconWard=true;
        g.add(ward);
        const altar=stoneLandmarkModel('beacon',8.3,'#5e8180');g.add(altar);const stele=loreSteleModel(4.5);stele.position.set(-4,0,3);g.add(stele);
        const flame=new THREE.Group();flame.position.set(0,8.3*.55,0);flame.add(beaconFlameModel(4.1));const firelight=new THREE.PointLight('#9ff3ec',6,14,2);firelight.position.y=.9;flame.add(firelight);altar.add(flame);this.flame=flame;break;
      }
      case 'circle': {
        this.addMoonlight(g,false);
        const statue=stoneLandmarkModel('seeder',5.7);
        statue.rotation.z=-Math.PI/9;statue.rotation.y=-Math.PI*3/4;
        statue.position.set(-10,this.field.heightAt(s.x-10,s.z+4)-g.position.y,4);
        const seed=landmarkSprite('origin_seed',.9);
        seed.position.set(0,2.96,.74);
        seed.userData.seederSeed=true;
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
        {x:-18,z:3,tree:'nature_pine',size:7.7},
        {x:14,z:18,tree:'nature_oak',size:8.6},
        {x:-7,z:23,tree:'nature_pine',size:8.3}
      ];
      const understory=['nature_fern','nature_moss','nature_blue_bell','nature_cap_mushroom','nature_grass'];
      for(const [index,grove] of groves.entries()){
        const part=naturalSceneryModel(grove.tree,grove.tree,grove.size);
        const tree=part?new THREE.Mesh(part.geometry,part.material):null;
        if(tree)tree.userData={card:true,ownedMaterial:true};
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
        const fallen=i===1||i===5,size=4.9+(i%3)*.35;
        const pt=MENHIR_POINTS[i],stone=detailedCouncilMenhirModel(size,fallen);
        if(!stone)continue;
        stone.position.set(pt.x-s.x,0,pt.z-s.z);
        stone.userData.circleStone=i;
        g.add(stone);
        const rune=menhirRuneModel(MENHIR_RUNES[i],1.4,i===5);
        if(rune){
          this.cards.delete(rune);
          if(fallen)rune.rotation.x=stone.userData.runeRotationX;
          rune.position.fromArray(stone.userData.runePosition);
          rune.userData.ownedMaterial=true;
          stone.add(rune);
          if(!fallen&&!stone.userData.landmark25d){const back=rune.clone();back.geometry=rune.geometry.clone();back.rotation.y=Math.PI;back.position.z=stone.userData.runeBackZ;back.userData={card:true};stone.add(back);}
        }
      }
      const table=detailedCouncilTableModel(7.2);
      if(table){table.userData.councilTable=true;g.add(table);}
      for(let i=0;i<7;i++){
        const angle=i*Math.PI*2/7,socket=new THREE.Mesh(new THREE.CircleGeometry(.11,8),new THREE.MeshBasicMaterial({color:'#2a3240',transparent:true,opacity:.6,depthWrite:false}));
        socket.userData={card:true,ownedMaterial:true,elementSocket:i};socket.rotation.x=-Math.PI/2;socket.position.set(Math.cos(angle)*2.16,1.84,Math.sin(angle)*2.16);g.add(socket);
      }
      for(let i=0;i<3;i++){
        const socket=landmarkSprite('seal_shard_'+(i+1),.72);
        socket.userData.circleSocket=i;
        socket.castShadow=true;g.add(socket);
        const wisp=this.painted('spirit_wisp',1.2);
        if(wisp){
          const trail=this.wispTrail();
          wisp.userData.circleWisp=i;
          wisp.userData.wispTrail=trail;
          g.add(wisp,trail);
        }
      }
      break;
      case 'tower':{
        for (const [id,x,z] of [['low',-6,-2],['arch',5,-4]] as const) {
          const wall=stoneLandmarkModel(id==='arch'?'arch':'wall',4.8);
          wall.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(wall);
        }
        const tower=stoneLandmarkModel('tower',TOWER_MODEL_SIZE,'#798d90');
        if(tower){tower.position.z=0;g.add(tower);}
        for(const step of TOWER_STEPS){
          const x=step.x-s.x,z=step.z-s.z,thickness=step.summit?.24:.18;
          const slab=watchtowerMasonry(step.width,step.depth,thickness);
          slab.position.set(x,step.rise-thickness,z);slab.rotation.y=step.angle;g.add(slab);
          if(!step.summit&&step.rise>.5&&TOWER_STEPS.indexOf(step)%4===0){const support=watchtowerMasonry(.7,1.15,Math.max(.2,step.rise-thickness));support.position.set(x,0,z);support.rotation.y=step.angle;g.add(support);}
        }
        for(const [x,z,size] of [[-8,-5,5],[8,-6,5.5],[-10,1,3.8],[9,2,4.2]]){
          const wall=stoneLandmarkModel(x<0?'wall-arch':'wall',size);
          wall.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(wall);
        }
        for(const [x,z]of [[-9,4],[9,1],[-5,-8]]){
          const relic=detailedBrokenWaystoneModel(3.6),y=this.field.groundHeightAt(s.x+x,s.z+z)-g.position.y;relic.position.set(x,y,z);relic.userData.towerRelic=true;
          const lamp=new THREE.PointLight('#a6f0ed',0,18,2);lamp.position.set(x,y+2.2,z);lamp.layers.enable(1);lamp.castShadow=false;g.add(lamp);relic.userData.towerRelicLight=lamp;g.add(relic);
          const halo=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShaderMaterial({uniforms:{night:landmarkNight},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 haloUv;void main(){haloUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 haloUv;uniform float night;void main(){float r=length((haloUv-.5)*2.);gl_FragColor=vec4(.45,.88,.92,pow(max(0.,1.-r),2.)*night*.3);}'}));halo.rotation.x=-Math.PI/2;halo.position.set(x,y+.06,z);halo.layers.set(1);halo.userData={card:true,ownedMaterial:true};g.add(halo);
        }
        // The painted armillary already contains its carved pedestal; the summit has a masonry tread.
        const crystal=this.painted('lm_armillary',3.6)!;
        crystal.position.y=TOWER_HEIGHT+.4;crystal.userData.armillaryCrystal=true;g.add(crystal);
        // Three separate painted direction indicators retain puzzle feedback without rotating a 3D model.
        for(let i=0;i<3;i++){
          const marker=this.painted(['rune_stone_thuy','rune_stone_phong','rune_stone_re'][i],.65)!;
          marker.userData.armillaryIndicator=i;marker.position.y=ARMILLARY_CENTER_HEIGHT;g.add(marker);
        }
        const chest=this.painted('lm_ley_chest',2.6);
        const dx=TOWER_CHEST.x-s.x,dz=TOWER_CHEST.z-s.z;
        if(chest){chest.position.set(dx,this.field.heightAt(TOWER_CHEST.x,TOWER_CHEST.z)-g.position.y,dz);chest.userData.towerCache=true;g.add(chest);}
        const diaryChest=this.painted('lm_ley_chest',2.1);
        if(diaryChest){
          const {x,z}=TOWER_DIARY_CHEST;
          diaryChest.position.set(x-s.x,this.field.groundHeightAt(x,z)-g.position.y,z-s.z);
          diaryChest.userData.towerDiaryCache=true;
          diaryChest.visible=false;
          g.add(diaryChest);
        }
        const beam=new THREE.Mesh(new THREE.CylinderGeometry(.14,.27,1,8),new THREE.MeshBasicMaterial({color:'#9ff3ec',transparent:true,opacity:.53,depthWrite:false}));
        const top=crystal.position.clone(),end=new THREE.Vector3(dx,this.field.groundHeightAt(TOWER_CHEST.x,TOWER_CHEST.z)-g.position.y+.6,dz),axis=top.clone().sub(end);
        beam.position.copy(top).add(end).multiplyScalar(.5);beam.scale.y=axis.length();
        beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
        beam.userData.towerCache=true;beam.userData.card=true;beam.userData.ownedMaterial=true;g.add(beam);
        const beamMotes=new THREE.Group();
        beamMotes.userData.towerCache=true;
        beamMotes.userData.towerBeamPath={top,end};
        for(let i=0;i<9;i++)this.box(beamMotes,0,0,0,.075,.075,.075,'#e8ffff');
        g.add(beamMotes);
        const impact=new THREE.Mesh(new THREE.RingGeometry(.17,.27,12),new THREE.MeshBasicMaterial({
          color:'#9ff3ec',transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
        }));
        impact.position.copy(end);
        impact.position.y-=.55;
        impact.rotation.x=-Math.PI/2;
        impact.userData={towerCache:true,towerBeamImpact:true,card:true,ownedMaterial:true};
        g.add(impact);
        const signalBase={x:0,y:TOWER_SIGNAL_HEIGHT,z:-3.0};
        const signalPlinth=towerFoundationModel(1.8,1.6,.25);signalPlinth.position.set(signalBase.x,signalBase.y-.25,signalBase.z);g.add(signalPlinth);
        const pyre=campSceneryModel('tower-signal-pyre',1.8)!;
        pyre.position.set(signalBase.x,signalBase.y,signalBase.z);g.add(pyre);
        const signal=this.card('beacon-flame',2.1,.91);
        signal.material=signal.material.clone();signal.userData.ownedMaterial=true;
        signal.material.onBeforeCompile=shader=>{
          shader.uniforms.towerSignalTime=landmarkEffectTime;
          shader.vertexShader='uniform float towerSignalTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n float phase=floor(towerSignalTime*8.0)/8.0;float lift=position.y+.19;transformed.y=lift*(1.0+.05*sin(phase*5.0))-.19;transformed.x+=lift*.025*sin(phase*7.0);');
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
            '#include <map_fragment>\n float flameLight=dot(sampledDiffuseColor.rgb,vec3(.2126,.7152,.0722));vec3 orange=mix(vec3(.254,.023,.007),vec3(.875,.133,.023),step(.12,flameLight));orange=mix(orange,vec3(1.,.434,.117),step(.42,flameLight));orange=mix(orange,vec3(1.,.871,.527),step(.78,flameLight));diffuseColor.rgb=orange;');
        };
        signal.material.customProgramCacheKey=()=> 'tower-orange-signal-v1';
        signal.position.set(signalBase.x,signalBase.y+.30,signalBase.z);signal.userData.towerSignal=true;g.add(signal);
        break;}
      case 'bridge':{
        const repaired=!!this.game?.story.sideDone.has('side:bridge');g.userData.repaired=repaired;
        g.position.set(OLD_BRIDGE.x,OLD_BRIDGE.deck,OLD_BRIDGE.z);
        const bridge=this.painted(repaired?'lm_bridge_old':'lm_bridge_broken',20,.5);if(bridge){if(!bridge.material.userData.horizontalDeck){applyHorizontalSpriteDepth(bridge.material,OLD_BRIDGE.deck);bridge.material.userData.horizontalDeck=true;}g.add(bridge);}
        for(const side of [-1,1]){const statue=bridgeGuardianModel(4);statue.position.set(side*2.8,this.field.heightAt(OLD_BRIDGE.x+side*2.8,OLD_BRIDGE.z+side*9.5)-g.position.y,side*9.5);g.add(statue);}
        break;
      }
      case 'hollow':{
        const hollowTrunk=ancientTreeModel(17,true);hollowTrunk.rotation.y=Math.PI;g.add(hollowTrunk);
        this.contactShadow(g,0,0,0,13,8);
        for(const [i,x] of [-3.6,-1.35,1.35,3.6].entries()){
          const height=3.7+.35*(i%2),shell=seedBellModel(i);shell.position.set(x,height+.75,-2.25);g.add(shell);
          const note=new THREE.Group();note.userData={hollowBellNote:i,baseY:height+.20};note.visible=false;
          const mat=new THREE.MeshBasicMaterial({color:'#9ff3ec',transparent:true,opacity:1,depthWrite:false});
          // One planar pixel silhouette, rather than sphere/box parts.
          const pixels=['......##....','......####..','......#####.','......##.###','......##..##','......##....','......##....','......##....','......##....','......##....','..######....','.#######....','########....','#######.....','.#####......'];
          const vertices:number[]=[];
          for(let row=0;row<pixels.length;row++)for(let col=0;col<pixels[row].length;col++)if(pixels[row][col]==='#'){
            const x=(col-5)*.025,y=(pixels.length-row)*.025,d=.025;
            vertices.push(x,y,0,x+d,y,0,x+d,y+d,0,x,y,0,x+d,y+d,0,x,y+d,0);
          }
          const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
          const glyph=new THREE.Mesh(geometry,mat);glyph.userData={card:true,ownedMaterial:true};note.add(glyph);
          note.position.set(x+.38,height+.20,-2.35);g.add(note);
        }
        for(const [x,y,z]of [[-3.6,3.25,-1.1],[3.6,3.25,-1.1],[-2.1,5.4,.6],[2.1,5.4,.6]]){
          const lantern=hollowMushroomLampModel();lantern.position.set(x,y,z);g.add(lantern);
        }
        const frame=chapterActorFrame('npc_moc_linh','walk',0,0);
        for(let i=0;frame&&i<6;i++){
          const size=i===0?2.9:2.15,geo=new THREE.PlaneGeometry(size,size);
          geo.translate(0,size*(54/64-.5),0);
          const resident=new THREE.Mesh(geo,createLitSpriteMaterial(frame.map,frame.normalMap));
          resident.layers.set(SPRITE_LIGHT_LAYER);resident.userData.card=true;resident.userData.ownedMaterial=true;
          resident.userData.hollowResident=i;g.add(resident);this.cards.add(resident);
        }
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
      case 'mother':{
        const awake=!!this.game?.story.completed.has('main:10_heart');
        g.userData.awake=awake;
        g.add(ancientTreeModel(34,false,awake));
        for(const [x,z,arch]of [[-13,-7,true],[13,-8,true],[-9,10,false],[10,12,false]] as const){
          const root=giantRootModel(arch?9:8,arch);
          if(root){root.position.set(x,this.field.groundHeightAt(s.x+x,s.z+z)-g.position.y,z);root.scale.x=x<0?-1:1;g.add(root);}
        }
        for(let i=0;i<28;i++){
          const leaf=this.card(i%3===0?'valley-dawn-mote':'garden-silver-leaf',i%3===0?.55:.72,.5);
          leaf.material.depthWrite=false;leaf.userData.motherDrift=i;g.add(leaf);
        }
        const motes=this.risingMotes(24,.72);
        motes.userData.motherAwakeningMotes=true;
        g.add(motes);
        const guardianRoots=new THREE.Group();
        guardianRoots.userData.guardianRoots=true;
        guardianRoots.visible=false;
        const rootMaterial=new THREE.MeshLambertMaterial({color:'#7d8570'});
        for(let i=0;i<4;i++){
          const angle=i*Math.PI/2+.48;
          const path=[[6.2,0,.02],[4.4,.18,.3],[2.65,.48,.55],[1.9,.87,1.65],[1.08,1.16,3.3]]
            .map(([r,turn,rise])=>{
              const x=Math.cos(angle+turn)*r,z=Math.sin(angle+turn)*r;
              return new THREE.Vector3(x,this.field.groundHeightAt(s.x+x,s.z+z)-g.position.y+rise,z);
            });
          const root=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),14,.31+i%2*.09,5),rootMaterial);
          root.userData={card:true,ownedMaterial:i===0};
          guardianRoots.add(root);
        }
        g.add(guardianRoots);
        break;}
      case 'gate':case 'moon':{
        const lit=!!this.game&&fullMoonNight(this.game.survival.day,this.game.survival.hour);
        g.userData.moonLit=lit;
        g.userData.gateSealed=!(s.code==='L16E'&&this.game?.story.completed.has('main:11_second_light'));
        const gate=s.kind==='moon'?landmarkSprite('moon-gate-sanctuary',13):borderGateModel(10,g.userData.gateSealed,s.code==='L16N'?'#b7e7f3':s.code==='L16S'?'#e9ad67':s.code==='L16W'?'#bc9bdf':'#8de4d9');
        if(s.kind==='moon'){this.cards.add(gate);gate.userData.moonGateRune=true;gate.userData.moonGateAwake=lit;}
        g.add(gate);
        if(s.kind==='moon'&&lit&&gate){
          this.addMoonlight(g,true);
          const sky=this.card('fx_moon_island',15,CHAPTER_ART.lm_moon_gate.foot,false);
          sky.material.map!.repeat.x=1/8;
          const portalMaterial=new THREE.MeshBasicMaterial({map:sky.material.map,color:'#0e1a3a',side:THREE.DoubleSide});
          const openingMask=new THREE.TextureLoader().load('/openworld-art/silver-lake/moon-gate-opening.png?v=moon-sanctuary-2');openingMask.minFilter=openingMask.magFilter=THREE.NearestFilter;openingMask.generateMipmaps=false;this.textures.set('moon-gate-opening-mask',openingMask);
          portalMaterial.onBeforeCompile=shader=>{
            shader.uniforms.openingMask={value:openingMask};
            shader.uniforms.portalTime=landmarkEffectTime;
            shader.fragmentShader='uniform float portalTime;uniform sampler2D openingMask;\n'+shader.fragmentShader;
            shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
              vec2 openingUv=vec2(fract(vMapUv.x*8.),vMapUv.y);
              if(texture2D(openingMask,openingUv).a<.5)discard;
              vec4 celestial=texture2D(map,vMapUv);
              diffuseColor.rgb=mix(diffuseColor.rgb,celestial.rgb,celestial.a);
              vec2 p=floor(vec2(fract(vMapUv.x*8.0),vMapUv.y)*192.0)/192.0;
              float frame=mod(floor(portalTime*2.0),8.0);
              float reveal=step(3.0,frame)*(1.0-step(6.0,frame));
              float across=abs(p.x-.54)/.13;
              float top=.51+floor(sin(floor(p.x*60.0)*2.7)*2.0)/192.0;
              float bottom=.39+.10*across;
              float island=reveal*step(across,1.0)*step(bottom,p.y)*step(p.y,top);
              vec3 islandTone=mix(vec3(.042,.069,.141),vec3(.082,.118,.205),step(top-.009,p.y));
              diffuseColor.rgb=mix(diffuseColor.rgb,islandTone,island);
              float falls=reveal*step(abs(p.x-.58),.003)*step(.34,p.y)*step(p.y,.512);
              float streak=step(.22,fract(p.y*43.0+frame*.25));
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.84,.93),falls*streak);
            `);
          };
          portalMaterial.customProgramCacheKey=()=> 'moon-sky-exact-opening-v3';
          const portalSky=new THREE.Mesh(gate.geometry.clone(),portalMaterial);
          portalSky.position.set(0,0,-.015);portalSky.userData={card:true,ownedMaterial:true};gate.add(portalSky);
          // The sky and island share a depth surface, so either viewing side sees both.
          sky.geometry.dispose();this.cards.delete(sky);
          gate.userData.moonPortal=true;
          for(let index=0;index<3;index++){
            const key='moon-constellation:'+index;
            let texture=this.textures.get(key);
            if(!texture){
              texture=new THREE.CanvasTexture(drawMoonConstellation(index,128,88));
              texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;
              this.textures.set(key,texture);
            }
            const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.82,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
            const stars=new THREE.Mesh(new THREE.PlaneGeometry(13*MOON_GATE_OPENING.width*.72,16.25*MOON_GATE_OPENING.height*.60),material);
            stars.position.set((MOON_GATE_OPENING.x-.5)*13,(MOON_GATE_OPENING.y-.06)*16.25,.025);
            stars.renderOrder=2;
            stars.userData.card=true;stars.userData.ownedMaterial=true;stars.userData.moonStars=index;
            stars.visible=false;gate.add(stars);
            const rear=stars.clone();rear.geometry=stars.geometry.clone();rear.position.z=-.035;
            rear.userData={...stars.userData,ownedMaterial:false};gate.add(rear);
          }
        }
        break;
      }
      case 'swamp':{
        for(let i=0;i<32;i++){
          const angle=i*2.399,radius=12+Math.sqrt(i)*11;
          const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
          const ground=this.field.groundHeightAt(s.x+x,s.z+z),water=this.field.waterLevelAt(s.x+x,s.z+z);
          if(ground>water+.15||ground<water-2.4)continue;
          const bubble=this.rotBubble(1.45+(i%3)*.38);
          bubble.position.set(x,water-g.position.y+.1,z);
          bubble.userData.rotBubble=i;g.add(bubble);
        }
        break;
      }
      case 'temple':{
        g.add(this.painted(this.game?.chapter.puzzles.solved.has('purify')?'lm_sunken_shrine_clean':'lm_sunken_shrine',24)!);
        g.userData.templeClean=!!this.game?.chapter.puzzles.solved.has('purify');
        const dark=new THREE.Color('#1A1420'),clear=new THREE.Color('#488D98');
        for(const [x,z,rx,rz] of [[0,-2.8,5.2,3.7]]){
          const floor=this.field.heightAt(s.x+x,s.z+z)-g.position.y;
          const pool=new THREE.Mesh(new THREE.CircleGeometry(1,12),new THREE.MeshStandardMaterial({
            color:dark,roughness:.46,opacity:.82,transparent:true,depthWrite:false,
          }));
          const poolMaterial=pool.material as THREE.MeshStandardMaterial;
          poolMaterial.customProgramCacheKey=()=> 'temple-resin-veins-v1';
          poolMaterial.onBeforeCompile=shader=>{
            shader.uniforms.resinTime=landmarkEffectTime;
            shader.uniforms.resinDrain=this.templeDrain;
            shader.vertexShader='varying vec2 resinUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n resinUv=uv;');
            shader.fragmentShader='varying vec2 resinUv;\n uniform float resinTime,resinDrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',
              '#include <color_fragment>\n vec2 cell=floor(resinUv*96.0)/96.0; float branch=abs(sin(cell.x*27.0+sin(cell.y*19.0)*2.2)); float vein=1.0-step(0.075,branch); float ripple=0.75+0.25*sin(length(cell-0.5)*42.0-resinTime*1.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.102,0.042,0.147),vein*ripple*(1.0-resinDrain));');
          };
          pool.rotation.x=-Math.PI/2;
          pool.scale.set(rx,rz,1);
          pool.position.set(x,floor+.085,z);
          pool.userData={card:true,ownedMaterial:true,templePool:{floor,dark,clear}};
          g.add(pool);
          const foam=this.card('fx_rot_pool',Math.min(rx,rz)*1.4,.5);
          foam.position.set(x,floor+.68,z);
          foam.material.map!.repeat.x=.25;
          foam.material.depthWrite=false;
          foam.userData.templeFoam=true;
          g.add(foam);
          for(let i=0;i<3;i++){
            const bubble=this.rotBubble(1.35);
            bubble.position.set(x+(i-1)*2.2,floor+.12,z+(i%2?1.1:-.7));
            bubble.userData.templeResinBubble=i;g.add(bubble);
          }
        }
        break;
      }
      case 'well':{
        const well=stoneLandmarkModel('well',5.2);
        g.add(well);
        const starPositions:number[]=[],starIndices:number[]=[],starColors:number[]=[];
        for(let i=0;i<12;i++){
          const angle=i*2.39996,r=.92*Math.sqrt((i+.5)/12),x=Math.cos(angle)*r,z=Math.sin(angle)*r,half=i%3===0?.027:.018,base=starPositions.length/3;
          for(const [dx,dz]of [[-half,-half],[half,-half],[half,half],[-half,half]])starPositions.push(x+dx,2.25+(z+dz)*.42,.035);
          const color=new THREE.Color(i%3===0?'#ffffff':'#9ff3ec');
          for(let corner=0;corner<4;corner++)starColors.push(color.r,color.g,color.b);
          starIndices.push(base,base+2,base+1,base,base+3,base+2);
        }
        const starsGeometry=new THREE.BufferGeometry();starsGeometry.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));starsGeometry.setIndex(starIndices);starsGeometry.setAttribute('color',new THREE.Float32BufferAttribute(starColors,3));
        const stars=new THREE.Mesh(starsGeometry,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.7,depthWrite:false}));
        stars.userData={card:true,ownedMaterial:true,wellStars:true};well.add(stars);
        const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.59,18),new THREE.MeshBasicMaterial({
          color:'#a2deca',opacity:.45,transparent:true,depthWrite:false,
        }));
        ring.geometry.scale(1,.42,1);
        ring.position.set(0,2.25,.04);
        ring.userData={card:true,ownedMaterial:true,wellWaterRing:true};
        well.add(ring);
        const sparks=this.card('fx_whisper_motes',2,.9);
        sparks.position.set(0,1,0);
        sparks.material.map!.repeat.x=1/6;
        sparks.material.depthWrite=false;
        sparks.material.alphaTest=.02;
        sparks.userData.wellSparks=true;
        g.add(sparks);
        const leaf=this.card('well-leaf-rune',3,.5);
        leaf.position.y=1.5;
        leaf.material.depthWrite=false;
        leaf.userData.wellRune=true;
        g.add(leaf);
        break;
      }
      case 'lake': {
        if(s.code==='L22')break; // Habitat owns Silver Lake; never reuse Moon Lake shrine/dock.

        const dock=MOON_LAKE_DOCK,deck=dock.deck-g.position.y;
        const wood=['#a5845f','#876a50','#b48e63'];
        for(let i=0;i<20;i++){
          const x=dock.x-dock.halfLength+(i+.5)*.5-s.x;
          b(x,deck-.18,dock.z-s.z,.475,.18,dock.halfWidth*2,wood[i%3]);
        }
        for(const x of [dock.x-4.6,dock.x,dock.x+4.6])for(const side of [-1,1]){
          const z=dock.z+side*(dock.halfWidth-.15);
          const floor=this.field.groundHeightAt(x,z)-g.position.y;
          b(x-s.x,floor,z-s.z,.23,Math.max(.3,deck+.3-floor),.23,'#63513a');
        }
        for(const [x,z] of [[-174,83],[-170,83],[-173,77],[-170,76],[-176,84]]){
          const y=this.field.groundHeightAt(x,z),depth=this.field.waterLevelAt(x,z)-y;
          if(depth<-.35||depth>1.45)continue;
          const reeds=this.card('ben-lau-river-reeds',2.9,.88);
          reeds.position.set(x-s.x,y-g.position.y,z-s.z);g.add(reeds);
        }
        for(const ghost of [false,true]){
          const points=ghost?MIRROR_POINTS:LAKE_SHORE_STONES;
          for(const point of points){
            const stone=lakeStepstoneModel(2.7,ghost);
            stone.userData.lakeGhostStone=ghost;
            stone.visible=!ghost;
            const floor=Math.max(this.field.heightAt(point.x,point.z),this.field.waterLevelAt(point.x,point.z)+.15);
            stone.position.set(point.x-s.x,floor-g.position.y,point.z-s.z);
            g.add(stone);
          }
        }
        const nextStone=new THREE.Mesh(new THREE.RingGeometry(1.82,2,32),new THREE.MeshBasicMaterial({
          color:'#9ff3ec',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
        }));
        nextStone.rotation.x=-Math.PI/2;
        nextStone.visible=false;
        nextStone.userData={lakeNextStone:true,card:true,ownedMaterial:true};
        g.add(nextStone);
        const altar=stoneLandmarkModel('mirror',6.3,'#759caf');
        g.add(altar);
        for(const id of ['lake-disc-ripple','lake-disc-moon']){
          const layer=this.card(id,4.1,.5,false);
          layer.rotation.x=-Math.PI*2/3;
          layer.position.set(0,6.3*(.40+.029*Math.cos(-Math.PI/6)),6.3*.029*Math.sin(-Math.PI/6));
          layer.material.map!.repeat.x=.25;
          layer.material.alphaTest=0;
          layer.material.depthWrite=false;
          layer.material.blending=THREE.AdditiveBlending;
          layer.renderOrder=1;
          altar.add(layer);
        }
        // Put the reflected light on the same route as the four puzzle stones.
        const route=[s,...MIRROR_POINTS];
        const lightMaterial=new THREE.ShaderMaterial({
          transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
          uniforms:{time:this.lakeTime},
          vertexShader:`
            varying vec2 ribbonUv;
            varying vec2 waterPosition;
            void main(){
              ribbonUv=uv;
              vec4 world=modelMatrix*vec4(position,1.);
              waterPosition=world.xz;
              gl_Position=projectionMatrix*viewMatrix*world;
            }`,
          fragmentShader:`
            uniform float time;
            varying vec2 ribbonUv;
            varying vec2 waterPosition;
            void main(){
              float edge=abs(ribbonUv.y-.5)*2.;
              float glow=1.-smoothstep(.13,1.,edge);
              float core=1.-smoothstep(.05,.24,edge);
              float ripple=.65+.35*sin(dot(waterPosition,vec2(.9,-.35))+time*2.5);
              gl_FragColor=vec4(vec3(.82,1.,.98),glow*(.25+.20*ripple)+core*.45);
              #include <colorspace_fragment>
            }`
        });
        for(let i=1;i<route.length;i++){
          const a=route[i-1],end=route[i],dx=end.x-a.x,dz=end.z-a.z;
          const ribbon=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx,dz)+.2,.85),lightMaterial);
          ribbon.geometry.rotateX(-Math.PI/2);ribbon.rotation.y=-Math.atan2(dz,dx);
          const x=(a.x+end.x)/2,z=(a.z+end.z)/2;
          ribbon.position.set(x-s.x,this.field.waterLevelAt(x,z)+.035-g.position.y,z-s.z);
          ribbon.userData.lakeMoonBridge=true;ribbon.userData.card=true;ribbon.userData.ownedMaterial=i===1;
          ribbon.visible=false;g.add(ribbon);
        }
        const lake=this.card('fx_lake_reflection',32,.5,false);
        lake.rotation.x=-Math.PI/2;
        lake.scale.y=.5;
        lake.position.set(-10,this.field.waterLevelAt(s.x-10,s.z+4)-.06-g.position.y,4);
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
            float row=floor(uv.y*128.);
            uv.x+=sin(row*.17+lakeTime*1.8)*.003+sin(row*.48-lakeTime*1.1)*.0015;
            uv.y+=sin(floor(uv.x*256.)*.13+lakeTime*.8)*.0015;
            vec4 reflection=texture2D(map,uv);
            diffuseColor.rgb*=reflection.rgb;
            float edgeFade=smoothstep(0.,.055,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
            diffuseColor.a*=reflection.a*edgeFade*mix(.79,1.,fullMoon);
          `);
        };
        surface.customProgramCacheKey=()=> 'moon-lake-reflection-v3';
        g.add(lake);
        break;
      }
      case 'mountain':{
        g.add(summitObservatoryModel());break;
      }
      case 'camp':{
        const props=[
          ['prop_tent_torn',-5.6,-3.6,9.8,4/3,.85],
          ['prop_hide_rack',3.6,-3.4,3.8,1,.84],
          ['hunter-scarred-trunk',5,2,3.2,1,.96],
          ['hunter-cold-hearth',0,1,2.7,1.5,.82],
          ['hunter-broken-bow',-1.6,3,1.9,4/3,.83],
        ] as const;
        for(const [id,x,z,width,aspect,foot] of props){
          const model=campSceneryModel(id,width);
          const prop=model??this.card(id,width,foot);
          if(!model)prop.scale.y=1/aspect;
          prop.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          g.add(prop);
        }
        const ashMark=this.card('hunter-ash-mark',1.35,.5);
        ashMark.position.set(5,this.field.heightAt(s.x+5,s.z+2)-g.position.y+1.4,2.13);
        ashMark.userData.hunterAsh=true;g.add(ashMark);
        for(const [id,x,z,size] of [['bone_charm',-2.35,-.7,1.1],['red_sand_pouch',-2.9,.15,1.25]] as const){
          const keepsake=this.painted(id,size);
          if(!keepsake)continue;
          keepsake.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
          keepsake.userData.hunterKeepsake=true;g.add(keepsake);
        }
        const diary=this.painted('journal_page',1.15);
        if(diary){diary.position.set(-2,this.field.heightAt(s.x-2,s.z)-g.position.y,0);diary.userData.hunterKeepsake=true;g.add(diary);}
        break;
      }
      case 'garden':{
        const bowl=stoneLandmarkModel('bowl',2.6);g.add(bowl);
        const memoryLight=this.card('valley-dawn-mote',1.25,.5);
        memoryLight.userData.gardenMemoryLight=true;g.add(memoryLight);
        for(const [i,point] of GARDEN_TREES.entries()){
          const pose=['a','b','c'][i%3];
          const tree=petrifiedPersonModel(pose,4);
          if(!tree)continue;
          const glow=tree.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;
          glow.userData.ownedMaterial=true;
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
        const exposedFloor=(x:number,z:number)=>Math.max(
          this.field.groundHeightAt(s.x+x,s.z+z),this.field.waterLevelAt(s.x+x,s.z+z)+.15,
        )-g.position.y;
        const lip=SILVER_FALLS.lipX-s.x;
        const foot=this.field.waterLevelAt(SILVER_FALLS.lipX+.05,s.z)-g.position.y;
        const drop=this.field.waterLevelAt(SILVER_FALLS.lipX-.05,s.z)-g.position.y-foot;
        const water=silverFallsWater(this.field);
        water.position.y=-g.position.y;
        water.userData.fallsWater.fading.value=reverseFalls(this.game?.survival.hour??12)?1:0;
        g.add(water);
        const pool=silverFallsPool(this.field);pool.position.y=-g.position.y;g.add(pool);
        for(const side of [-1,1])for(const offset of [-3,4]){
          const x=lip+offset,z=side*(SILVER_FALLS.halfWidth+2.2);
          const size=offset<0?2.8:2.2;
          const part=naturalSceneryModel('nature_granite','nature_granite',size);
          if(!part)continue;
          const rock=new THREE.Mesh(part.geometry,part.material);
          (rock.material as THREE.MeshStandardMaterial).roughness=.32;
          rock.position.set(x,this.field.groundHeightAt(s.x+x,s.z+z)-g.position.y,z);
          rock.rotation.y=side*.43;
          rock.castShadow=rock.receiveShadow=true;
          rock.userData={card:true,ownedMaterial:true};
          g.add(rock);
          const moss=this.painted('nature_moss',size*.65);
          if(moss){moss.position.set(x-size*.35,exposedFloor(x-size*.35,z+.4),z+.4);g.add(moss);}

        }
        const foam=this.card('fx_silver_foam',SILVER_FALLS.halfWidth*2+.4,.5,false);
        foam.scale.y=.32;foam.material.map!.repeat.x=1/6;
        foam.material.alphaTest=.04;foam.material.depthWrite=false;
        foam.rotation.x=-Math.PI/2;foam.rotation.z=Math.PI/2;
        foam.position.set(lip+.55,foot+.042,0);foam.renderOrder=3;
        foam.userData.fallsLayer='fx_silver_foam';g.add(foam);
        const rainbow=this.card('fx_silver_rainbow',SILVER_FALLS.halfWidth*2,.5);
        rainbow.scale.y=.46;rainbow.material.opacity=.3;rainbow.material.depthWrite=false;
        rainbow.position.set(lip+.4,foot+drop*.72,0);
        rainbow.userData.fallsLayer='fx_silver_rainbow';g.add(rainbow);
        for(let z=-5;z<=1;z++)for(const x of [-1.5,-.5,.5,1.5]){
          const slab=b(x,exposedFloor(x,z)-.09,z,.96,.095,.96,(z+x+.5)%2?'#637b76':'#778980');
          slab.userData.fallsFloor=true;
          slab.userData.fallsLanding=onFallsLanding(s.x+x,s.z+z);
          slab.visible=false;
        }
        const pillar=this.card('lm_waystone_base',3.8,.88);
        pillar.position.set(1.25,exposedFloor(1.25,-4.6),-4.6);
        pillar.userData.fallsWaystone=true;g.add(pillar);
        for(let i=0;i<6;i++){
          const mote=this.card('valley-dawn-mote',.55,.5);
          mote.material.depthWrite=false;mote.material.blending=THREE.AdditiveBlending;
          mote.userData.fallsMote=i;mote.userData.fallsBase=foot;mote.userData.fallsHeight=drop;mote.userData.fallsLip=lip;g.add(mote);
        }
        const cache=this.painted('lm_ley_chest',2.8);
        if(cache){cache.position.set(0,exposedFloor(0,-4),-4);cache.userData.fallsChest=true;g.add(cache);}
        break;}
      case 'hill':{
        this.addMoonlight(g,false);
        for(const [x,z,angle] of [[-5,2,.3],[6,2,-.5],[10,-1,.8],[8,4,-.3]]){
          const floor=this.field.heightAt(s.x+x,s.z+z)-g.position.y;
          for(const offset of [-.24,.24]){
            const fragment=b(x+offset,floor+.025,z,.16,.07,.78,'#d5c6a2');
            fragment.rotation.y=angle+offset;
            b(x+offset,floor+.024,z+.35,.25,.095,.19,'#ac9d7e');
          }
        }
        const rock=naturalSceneryModel('nature_granite','nature_granite',6.2)!;
        const arch=new THREE.Mesh(rock.geometry,rock.material);
        arch.castShadow=arch.receiveShadow=true;arch.userData={card:true,ownedMaterial:true};
        arch.position.set(11.9,this.field.heightAt(s.x+11.9,s.z-1.6)-g.position.y,-1.6);g.add(arch);
        break;
      }
      case 'floating':{
        const summit=FLOATING_POINTS.at(-1)!;
        const crystal=lamCrystalClusterModel(6.2);
        if(crystal){
          const x=summit.x+2.5,z=summit.z-2;
          crystal.position.set(x-s.x,this.field.groundHeightAt(x,z)-g.position.y,z-s.z);
          g.add(crystal);
        }
        for(const [x,z,lean] of [[-11,7,-.25],[9,-8,.28],[13,6,.36],[-8,-7,-.3]]){
          const volume=naturalSceneryModel('nature_pine','nature_pine',7.2);
          if(!volume)continue;
          const tree=new THREE.Mesh(volume.geometry,volume.material);tree.userData={card:true,ownedMaterial:true};
          tree.position.set(x,this.field.groundHeightAt(s.x+x,s.z+z)-g.position.y,z);
          tree.userData.groveLean=lean;g.add(tree);
        }
        for(let i=0;i<18;i++){
          const mote=this.card('valley-dawn-mote',.52,.5);
          mote.userData.groveMote=i;g.add(mote);
        }
        break;
      }
      case 'cave':break; // Both entrances use CaveSystem and its persistent world-space IDs.
      case 'meadow': {
        if(s.code==='L04'){
          const place=(mesh:THREE.Mesh,x:number,z:number)=>{
            mesh.position.set(x,this.field.heightAt(s.x+x,s.z+z)-g.position.y,z);
            g.add(mesh);
          };
          const node=lamCrystalClusterModel(1.8,'s');
          if(node)place(node,0,0);
          place(stoneLandmarkModel('old-well',4),-14,6);
          for(const [x,z,mirror] of [[7,-12,1],[10,-12,1],[-11,-8,-1],[-11,-11,-1],[12,7,1]]){
            const wall=stoneLandmarkModel('wall',4);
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
        g.add(detailedBrokenWaystoneModel(8.2));
        // Dense cosmetic flowers are instanced by FlowerFieldView.
        break;
      }
      // River shape, waterfall, mountain, swamp and hill use terrain rather than decorative steps.
      default:break;
    }
    g.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.landmark25d)this.cards.add(o);});
    batchSceneryBlocks(g,this.cube);
    this.signatureProps(g,s);this.dressOutskirts(g,s);
    return g;
  }
  private releaseSite(site:HandcraftedSite,group:THREE.Group){
    group.traverse(object=>{
      if(!(object instanceof THREE.Mesh))return;
      if(object.userData.chapterGeometry||object.userData.card)object.geometry.dispose();
      if(object instanceof THREE.InstancedMesh&&object.userData.solidSceneryBatch)object.dispose();
      if(object instanceof THREE.InstancedMesh&&object.userData.sceneryBatch){
        this.sceneryBatches.delete(object);
        object.dispose();
      }
      if(object.userData.card){
        if(object.userData.ownedMaterial)disposeLandmarkMaterial(object.material);
        this.cards.delete(object);
      }
    });
    group.removeFromParent();
    this.models.delete(site.id);
    if(site.kind==='beacon')this.flame=null;
  }

  private streamSites(p:{x:number;z:number},hour:number){
    let next:{site:HandcraftedSite;distance:number;old?:THREE.Group}|undefined;
    let eviction:{site:HandcraftedSite;distance:number;group:THREE.Group}|undefined;
    const awakened=!!this.game?.story.completed.has('main:10_heart');
    const bridge=!!this.game?.story.sideDone.has('side:bridge');
    const moon=!!this.game&&fullMoonNight(this.game.survival.day,hour);
    for(const site of HANDCRAFTED_SITES){
      const distance=Math.hypot(site.x-p.x,site.z-p.z);
      const preload=Math.max(145,(site.fadeRadius??60)+90);
      const old=this.models.get(site.id);
      if(distance>preload+28&&old){
        if(!eviction||distance>eviction.distance)eviction={site,distance,group:old};
        continue;
      }
      if(distance>=preload)continue;
      const refresh=old&&(
        site.kind==='mother'&&old.userData.awake!==awakened||
        site.kind==='temple'&&old.userData.templeClean!==!!this.game?.chapter.puzzles.solved.has('purify')||
        site.kind==='moon'&&old.userData.moonLit!==moon||
        site.code==='L16E'&&old.userData.gateSealed===!!this.game?.story.completed.has('main:11_second_light')||
        site.kind==='bridge'&&old.userData.repaired!==bridge);
      if((!old||refresh)&&(!next||distance<next.distance))next={site,distance,old};
    }
    // Bound the number of full-site scene graph changes in a render tick.
    if(next){
      const {site,old}=next;
      if(old){
        if(site.kind==='bridge'&&bridge)this.bridgeWakeTime=this.time;
        this.releaseSite(site,old);
      }
      const group=this.build(site);
      this.models.set(site.id,group);
      this.root.add(group);
    }else if(eviction)this.releaseSite(eviction.site,eviction.group);
  }

  update(p:{x:number;y:number;z:number},dt:number,outside:boolean,ember:boolean,hour:number,camera:THREE.Camera,playerSpeed=0){this.root.visible=outside;if(!outside){setRiverDiversion(null);return;}this.silverLake.update(dt,p,camera,hour);this.moonGarden.update(dt,p,camera,hour);const swamp=handcraftedSite('L13');
    const mistVisible=!!this.game&&!this.game.story.dream.active&&!this.game.story.events.has('rot')&&Math.hypot(p.x-swamp.x,p.z-swamp.z)<swamp.areaRadius+70;
    if(mistVisible&&!this.rotMist){this.rotMist=new RotMistView(this.field);this.root.add(this.rotMist.root);}
    if(this.rotMist){this.rotMist.root.visible=mistVisible;if(mistVisible)this.rotMist.update(p.x,p.z,dt,this.game!.magic.hasBuff('light'));}
    const zone=damWaterZone(this.game?.chapter.damChoice??null,this.game?.worldGeneration);setRiverDiversion(zone);this.diverted.visible=!!zone;if(zone){this.diverted.position.set(zone.x,this.field.preset.waterLevel-zone.drop,zone.z);this.diverted.scale.set(zone.halfX*2,zone.halfZ*2,1);}this.time+=dt;landmarkEffectTime.value=this.time;this.flowers.update(dt,p,camera,this.time,1-Math.max(0,Math.sin((hour-6)/12*Math.PI)),moonLotusBlooming(hour));this.mythic.update(dt,p,camera,{night:1-Math.max(0,Math.sin((hour-6)/12*Math.PI)),fullMoon:!!this.game&&fullMoonNight(this.game.survival.day,hour),awake:!!this.game?.story.completed.has('main:10_heart'),purified:!!this.game?.chapter.puzzles.solved.has('purify'),bridge:!!this.game?.story.sideDone.has('side:bridge'),armillary:this.game?.chapter.puzzles.armillary??[0,0,0],hour,gardenAwake:(this.game?.story.petrified.size??0)>=5});this.lakeTime.value=this.time;this.fullMoon.value=this.game && fullMoonNight(this.game.survival.day,hour)?1:0;const crystalGlow=this.cardMaterials.get('lm_broken_waystone-glow');if(crystalGlow)crystalGlow.opacity=.12+.08*Math.cos(this.time*Math.PI/3);const daylight=Math.max(0,Math.sin((hour-6)/12*Math.PI));landmarkNight.value=1-daylight;ruinGroundNight.value=silverLakeNightStrength(hour);ruinGroundTime.value=this.time;for(const [id,mat]of this.chapterMaterials)mat.emissiveIntensity=landmarkGlowIntensity(id,daylight)*(id.startsWith('lm_mother_tree')?.55+.45*Math.round((.5+.5*Math.sin(this.time*Math.PI))*3)/3:1);
    this.streamSites(p,hour);
    const pool=this.textures.get('fx_rot_pool');
    if(pool)pool.offset.x=(Math.floor(this.time*4)%4)/4;
    this.templeDrain.value=this.game?.chapter.puzzles.solved.has('purify')?Math.min(1,this.templeDrain.value+dt/.85):0;
    const discRipple=this.cardMaterials.get('lake-disc-ripple');
    if(discRipple?.map) discRipple.map.offset.x=(Math.floor(this.time*4)%4)/4;
    const discMoon=this.cardMaterials.get('lake-disc-moon');
    if(discMoon) discMoon.visible=this.fullMoon.value===1;
    const seedGlow=this.cardMaterials.get('lm_seeder_statue-glow');
    if(seedGlow)seedGlow.visible=!!this.game && fullMoonNight(this.game.survival.day,hour);
    camera.getWorldQuaternion(this.sceneryRotation);
    for(const mesh of this.cards){
      if(!mesh.quaternion.equals(this.sceneryRotation))mesh.quaternion.copy(this.sceneryRotation);
    }
    for(const mesh of this.sceneryBatches)faceInstancesToCamera(mesh,this.sceneryRotation);
    if(this.game){const game=this.game,puzzles=game.chapter.puzzles;
      
      const needed=new Set<string>();for(const n of game.chapter.resources.nodes){if(n.kind==='spirit_water_source'||n.id.startsWith('chapter:lunar:')&&n.item!=='moon_relic_dust')continue;const crystal=n.kind.startsWith('nature_lam_crystal_'),available=game.chapter.resources.visible(n,game.survival.day,game.survival.hour);if(Math.hypot(n.x-p.x,n.z-p.z)>85||!crystal&&!available)continue;needed.add(n.id);const artId=crystal&&!available?n.kind+'_depleted':chapterResourceArt(n,game.survival.hour);let mesh=this.chapterCards.get(n.id);if(mesh&&mesh.userData.resourceArt!==artId){if(mesh.userData.ownedMaterial)(mesh.material as THREE.Material).dispose();mesh.geometry.dispose();this.cards.delete(mesh);mesh.removeFromParent();this.chapterCards.delete(n.id);mesh=undefined;}if(!mesh){const part=artId==='moon-relic-fragment'?landmarkSprite(artId,n.size):naturalSceneryModel(artId,artId,n.size);mesh=part?new THREE.Mesh(part.geometry,part.material):this.painted(artId,n.size)??undefined;if(!mesh)continue;if(part){mesh.userData={card:true,ownedMaterial:true};this.cards.add(mesh);}mesh.userData.resourceArt=artId;this.chapterCards.set(n.id,mesh);this.root.add(mesh);}mesh.position.set(n.x,chapterResourceHeight(n,this.field),n.z);}
      for(const clue of POINT_CLUES){if(Math.hypot(clue.x-p.x,clue.z-p.z)>85)continue;const key='clue:'+clue.id;needed.add(key);let mesh=this.chapterCards.get(key);if(!mesh){mesh=this.painted(clue.art,clue.size)??undefined;if(!mesh)continue;this.chapterCards.set(key,mesh);this.root.add(mesh);}mesh.position.set(clue.x,this.field.groundHeightAt(clue.x,clue.z),clue.z);}
      const place=(key:string,id:string,pt:{x:number;z:number},size:number,heightOffset=0)=>{if(Math.hypot(pt.x-p.x,pt.z-p.z)>100)return;needed.add(key);let mesh=this.chapterCards.get(key);if(mesh&&mesh.userData.chapterArt!==id){this.cards.delete(mesh);mesh.geometry.dispose();mesh.removeFromParent();this.chapterCards.delete(key);mesh=undefined;}if(!mesh){mesh=id.startsWith('pillar-')?this.card(id,size,.95):this.painted(id,size)??undefined;if(!mesh)return;mesh.userData.chapterArt=id;this.chapterCards.set(key,mesh);this.root.add(mesh);}mesh.position.set(pt.x,this.field.heightAt(pt.x,pt.z)+heightOffset,pt.z);};
      for(const [i,pt]of FLOATING_POINTS.entries()){
        if(Math.hypot(pt.x-p.x,pt.z-p.z)>100)continue;
        const key='float:'+i;
        needed.add(key);
        let mesh=this.chapterCards.get(key);
        if(!mesh){
          mesh=floatingPlatformModel(i%3);
          mesh.userData.deckHeight=applyHorizontalSpriteDepth(mesh.material as THREE.MeshStandardMaterial,0);
          this.chapterCards.set(key,mesh);
          this.root.add(mesh);
        }
        const landingHeight=game.chapter.floatingHeight(i);
        const height=this.field.groundHeightAt(pt.x,pt.z);
        const idleHeight=3+.5*Math.sin(this.time*Math.PI*2/(4+i%3)+i);
        mesh.position.set(pt.x,height+(landingHeight??idleHeight),pt.z);
        mesh.userData.deckHeight.value=mesh.position.y;
      }
      place('resonance','rune_stone_thach',RESONANCE_POINT,2.1);
      for(const [i,pt]of PURIFY_PILLARS.entries()){
        if(Math.hypot(pt.x-p.x,pt.z-p.z)>100)continue;
        const key='purify:'+i,state=puzzles.purifyLit[i]?'lit':puzzles.purifyBurned[i]?'free':'bound';needed.add(key);
        let mesh=this.chapterCards.get(key);
        if(mesh&&mesh.userData.purifyState!==state){mesh.traverse(part=>{if(part instanceof THREE.Mesh){part.geometry.dispose();disposeLandmarkMaterial(part.material);}});mesh.removeFromParent();this.chapterCards.delete(key);mesh=undefined;}
        if(!mesh){mesh=purifyPillarModel(4,state);this.chapterCards.set(key,mesh);this.root.add(mesh);}
        mesh.position.set(pt.x,this.field.heightAt(pt.x,pt.z),pt.z);
      }
      for(const [i,pt] of ROOT_LAMPS.entries()){
        const key='lamp:'+i;
        if(Math.hypot(pt.x-p.x,pt.z-p.z)>100)continue;
        needed.add(key);let lamp=this.chapterCards.get(key);
        if(!lamp){lamp=rootLanternModel();this.chapterCards.set(key,lamp);this.root.add(lamp);}
        lamp.position.set(pt.x,this.field.heightAt(pt.x,pt.z),pt.z);
        const status=game.chapter.rootLampStatus;
        const charge=puzzles.rootLit[i]?1:status.index===i?1-(status.remaining??3)/3:0;
        const step=Math.floor(Math.min(1,Math.max(0,charge))*3)/3;
        if(lamp.morphTargetInfluences)lamp.morphTargetInfluences[0]=step;
        const flame=lamp.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
        flame.visible=step>0;flame.material.opacity=step;
        flame.scale.setScalar(1);
        flame.material.emissiveIntensity=(.65+.55*step)*(1+.07*Math.sin(Math.floor(this.time*6)));
        // Painted lantern light stays aligned with its base sprite.
      }
      const dam=beaverDamPoint(game.worldGeneration);if(game.chapter.damChoice!=='break')place('beaver:dam','lm_beaver_dam',dam,5);
      for(const fly of FIREFLY_POINTS)if(game.chapter.fireflyAvailable(fly.id))place(fly.id,'firefly',fly,.55,1+Math.sin(this.time*2+fly.x)*.25);
      const plant=game.story.plant;if(plant)place('origin:plant',plant.awake?'seed_origin_awake':plant.wateredDays.length>=2?'seed_origin_sapling':'seed_origin_sprout',plant,plant.awake?4:plant.wateredDays.length>=2?2.7:1.5);
      const originAwake=!!plant?.awake&&needed.has('origin:plant')&&!game.caveActive;
      if(originAwake&&!this.originMotes){
        this.originMotes=this.risingMotes(8,.32);
        this.root.add(this.originMotes);
      }
      if(this.originMotes){
        this.originMotes.visible=originAwake;
        if(originAwake){
          this.originMotes.position.set(plant.x,this.field.heightAt(plant.x,plant.z),plant.z);
          this.animateRisingMotes(this.originMotes,1.65,4,.7);
        }
      }
      if(beaconNight(hour)){
        const addWard=(key:string,point:{x:number;z:number},radius:number)=>{
          if(Math.hypot(point.x-p.x,point.z-p.z)>70)return;
          needed.add(key);
          if(this.chapterCards.has(key))return;
          const y=this.field.heightAt(point.x,point.z);
          const ward=this.wardRing(point.x,point.z,y,radius);
          ward.position.set(point.x,y,point.z);
          this.chapterCards.set(key,ward);this.root.add(ward);
        };
        for(const pillar of game.structures)if(pillar.kind==='rune_pillar')addWard('ward:pillar:'+pillar.id,pillar,6);
        for(const [id,stone] of game.waystones.activated)addWard('ward:stone:'+id,stone,2);
      }
      for(const [id,mesh]of this.chapterCards)if(!needed.has(id)){mesh.traverse(part=>{if(!(part instanceof THREE.Mesh))return;this.cards.delete(part);if(part.userData.ownedMaterial)(part.material as THREE.Material).dispose();part.geometry.dispose();});mesh.removeFromParent();this.chapterCards.delete(id);}
      const target=WISP_POINTS[puzzles.guide];
      const showGuide=!!target&&!game.caveActive&&game.story.events.has('knock')&&(hour>=19||hour<5);
      if(showGuide&&!this.wisp){
        this.wisp=this.painted('spirit_wisp',1.6);
        if(this.wisp){
          this.guideTrail=this.wispTrail();
          this.root.add(this.wisp,this.guideTrail);
        }
      }
      if(this.wisp&&this.guideTrail){
        this.wisp.visible=this.guideTrail.visible=showGuide;
        if(showGuide)this.wispOrbit(this.wisp,this.guideTrail,target.x,this.field.heightAt(target.x,target.z)+1,target.z,.85,this.time*2.2,2.2);
      }

    }
    if(this.game&&(hour>=19||hour<5)&&Math.hypot(p.x-SPIRIT_DEER.x,p.z-SPIRIT_DEER.z)<85){const frame=chapterActorFrame('spirit_deer',this.game.chapter.researchSeconds>.2?'act':'walk',0,Math.floor(this.time*3)%4);if(frame){if(!this.deer){const geo=new THREE.PlaneGeometry(3.2,3.2);geo.translate(0,1.3,0);const mat=createLitSpriteMaterial(frame.map,frame.normalMap);mat.opacity=.7;this.deer=new THREE.Mesh(geo,mat);this.deer.layers.set(1);this.root.add(this.deer);}const mat=this.deer.material as THREE.MeshStandardMaterial;mat.map=frame.map;mat.normalMap=frame.normalMap;mat.userData.spriteNormalMap=frame.normalMap;const approach=Math.min(.55,this.game.chapter.researchSeconds/3*.55),x=SPIRIT_DEER.x+(p.x-SPIRIT_DEER.x)*approach,z=SPIRIT_DEER.z+(p.z-SPIRIT_DEER.z)*approach;this.deer.position.set(x,this.field.heightAt(x,z),z);camera.getWorldQuaternion(this.deer.quaternion);this.deer.visible=true;}}else if(this.deer)this.deer.visible=false;
    const summitY=this.field.groundHeightAt(TOWER_SUMMIT.x,TOWER_SUMMIT.z)+TOWER_HEIGHT;const ghostReady=!!this.game&&!this.game.caveActive&&(hour>=19||hour<5)&&onTowerSummit(p,this.field.groundHeightAt(TOWER_SUMMIT.x,TOWER_SUMMIT.z));const ghostFrame=ghostReady?chapterActorFrame('npc_ghost_watchman','walk',0,Math.floor(this.time*2)%4):null;if(ghostFrame){if(!this.ghost){const geo=new THREE.PlaneGeometry(3.4,3.4);geo.translate(0,1.3,0);const mat=createLitSpriteMaterial(ghostFrame.map,ghostFrame.normalMap);mat.transparent=true;mat.opacity=.68;mat.blending=THREE.AdditiveBlending;mat.depthWrite=false;mat.color.set('#98e9df');mat.emissive.set('#285952');this.ghost=new THREE.Mesh(geo,mat);this.ghost.layers.set(1);this.root.add(this.ghost);}const mat=this.ghost.material as THREE.MeshStandardMaterial;mat.map=ghostFrame.map;mat.normalMap=ghostFrame.normalMap;mat.userData.spriteNormalMap=ghostFrame.normalMap;this.ghost.position.set(TOWER_SUMMIT.x-.9,summitY+.32+Math.sin(this.time*2)*.16,TOWER_SUMMIT.z-.95);camera.getWorldQuaternion(this.ghost.quaternion);this.ghost.visible=true;}else if(this.ghost)this.ghost.visible=false;
    if(this.game?.chapter.encounters.defeated.has('roots')&&Math.hypot(p.x,p.z+566)<100){const frame=chapterActorFrame('npc_elder_lau_keeper','walk',0,Math.floor(this.time*2)%4);if(frame){if(!this.elder){const g=new THREE.PlaneGeometry(3,3);g.translate(0,3*(54/64-.5),0);const material=createLitSpriteMaterial(frame.map,frame.normalMap);material.emissiveMap=frame.glowMap??null;material.emissive.set(frame.glowMap?'#9ff3ec':'#000000');material.emissiveIntensity=.65;this.elder=new THREE.Mesh(g,material);this.elder.layers.set(1);this.root.add(this.elder);}this.elder.visible=true;this.elder.position.set(4,this.field.heightAt(4,-556),-556);camera.getWorldQuaternion(this.elder.quaternion);}}else if(this.elder)this.elder.visible=false;
    if(ember&&!this.carriedEmber){this.carriedEmber=beaconEmberModel();this.root.add(this.carriedEmber);}
    if(this.carriedEmber){
      this.carriedEmber.visible=ember;
      const basis=camera.matrixWorld.elements;
      this.carriedEmber.position.set(p.x+basis[0]*.28+basis[8]*.16,p.y+.82,p.z+basis[2]*.28+basis[10]*.16);
      this.carriedEmber.rotation.z=.06*Math.sin(this.time*3)*Math.min(1,playerSpeed);
    }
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
    const wardAtlas=this.textures.get('fx_beacon_safezone');
    if(wardAtlas)wardAtlas.offset.x=(Math.floor(this.time*6)%8)/8;
    const awakening=!!this.game?.chapter.forestAwakening;
    this.ley.visible=awakening||ember&&(hour>=19||hour<6||!!this.game?.magic.hasBuff('sight'));
    if(this.ley.visible)this.leyGlow.update(this.time,awakening);
    (this.ley.material as THREE.LineBasicMaterial).opacity=awakening?.97:.65;
    for(const g of this.models.values())for(const m of g.children){if(m.userData.visualBob)m.position.y=m.userData.visualBob.base+Math.sin(this.time*Math.PI*2/(m.userData.visualBob.period??5)+m.userData.visualBob.phase)*.5;if(m.userData.signatureLamp!==undefined){const flame=m.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;flame.material.opacity=(.12+.65*(1-daylight))*(.8+.2*Math.sin(this.time*2+m.userData.signatureLamp));}if(m.userData.signaturePulse!==undefined)(m as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>).material.emissiveIntensity=(.12+.38*(1-daylight))*Math.round((.6+.4*Math.sin(this.time*Math.PI*2*m.userData.signatureHz+m.userData.signaturePulse))*3)/3;if(m.userData.moonLotus)m.visible=m.userData.moonLotus===(moonLotusBlooming(hour)?'bloom':'bud');if(m.userData.lakeMoonBridge){
        m.visible=this.fullMoon.value===1;
      }
      if(m.userData.lakeGhostStone)m.visible=(this.game?.chapter.puzzles.mirrorSeen??0)>0;
      if(m.userData.lakeNextStone){
        const puzzle=this.game?.chapter.puzzles;
        const next=puzzle&&puzzle.mirrorSeen>0&&!puzzle.solved.has('mirror')?MIRROR_POINTS[puzzle.mirrorStep]:undefined;
        m.visible=!!next;
        if(next){
          m.position.set(next.x-g.position.x,this.field.heightAt(next.x,next.z)-g.position.y+.055,next.z-g.position.z);
          (m as THREE.Mesh<THREE.RingGeometry,THREE.MeshBasicMaterial>).material.opacity=.47+.16*Math.sin(this.time*5);
        }
      }
      if(m.userData.hunterKeepsake)m.visible=!this.game?.chapter.hunterTrail;
      if(m.userData.groveLean!==undefined)m.rotation.z=m.userData.groveLean;
      if(m.userData.groveMote!==undefined){
        const i=m.userData.groveMote,t=(this.time*.21+i*.618)%1,angle=i*2.399+t*1.6;
        const summit=FLOATING_POINTS.at(-1)!;
        const x=summit.x+2.5+Math.cos(angle)*(1.5+t*1.8),z=summit.z-2+Math.sin(angle)*(1.3+t*1.2);
        m.position.set(x-g.position.x,this.field.groundHeightAt(x,z)-g.position.y+.6+t*6,z-g.position.z);
        m.scale.setScalar(Math.sin(t*Math.PI)*(this.game?.chapter.puzzles.resonanceLeft?1.3:.8));
      }
      if(m.userData.hollowResident!==undefined||m.userData.hollowHide!==undefined){
        const i=m.userData.hollowResident??m.userData.hollowHide;
        const phase=this.time*.46+i*1.047,angle=i*1.047;
        const x=Math.cos(angle)*(6+(i%2)*2)+Math.sin(phase)*1.05;
        const z=Math.sin(angle)*(6+(i%2)*2)+Math.cos(phase)*.8;
        const wx=g.position.x+x,wz=g.position.z+z;
        const night=hour>=19||hour<5,hidden=i>0&&night&&playerSpeed>5.4&&Math.hypot(wx-p.x,wz-p.z)<4.5;
        const hiding=THREE.MathUtils.clamp((m.userData.hiding??0)+(hidden?dt:-dt)/.35,0,1);m.userData.hiding=hiding;
        m.visible=night;
        if(m.visible){
          const held=hiding>0?(m.userData.hideLocation??={x,z}):{x,z};if(hiding===0)delete m.userData.hideLocation;
          m.position.set(held.x,this.field.heightAt(g.position.x+held.x,g.position.z+held.z)-g.position.y,held.z);
          if(m.userData.hollowResident!==undefined){
            const frame=hiding>0?chapterActorFrame('npc_moc_linh_hide','walk',0,Math.min(3,Math.floor(hiding*4))):chapterActorFrame(i===0?'npc_moc_linh_elder':'npc_moc_linh',Math.sin(phase)>.48?'act':'walk',i%3,Math.floor(this.time*4+i)%4);
            const material=(m as THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>).material;
            if(frame){material.map=frame.map;material.normalMap=frame.normalMap;material.userData.spriteNormalMap=frame.normalMap;const glow=frame.glowMap??null;if(material.emissiveMap!==glow){material.emissiveMap=glow;material.needsUpdate=true;}material.emissive.set(glow?'#fff8d8':'#000000');material.emissiveIntensity=night?1:.2;}
          }
        }
      }
      if(m.userData.borderVeil){
        m.visible=m.userData.borderVeil!=='L16E'||!this.game?.story.completed.has('main:11_second_light');
        (m as THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>).material.opacity=.60;
      }
      if(m.userData.motherDrift!==undefined){
        const i=m.userData.motherDrift,phase=(this.time*.042+i*.618)%1,angle=i*2.399;
        const radius=4+Math.sqrt(i)*5,x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
        m.visible=Math.hypot(p.x-g.position.x,p.z-g.position.z)<45;
        if(m.visible){
          const ground=this.field.groundHeightAt(g.position.x+x,g.position.z+z)-g.position.y;
          m.position.set(x+.6*Math.sin(phase*6+i),ground+.3+8*(i%3===0?phase:1-phase),z);
          m.scale.setScalar(Math.sin(Math.PI*phase)*(awakening?1.38:1));
          m.rotateZ(Math.sin(phase*5+i)*.65);
        }
      }
      if(m.userData.motherAwakeningMotes){
        m.visible=awakening;
        if(m.visible)this.animateRisingMotes(m as THREE.Group,10,15,.44);
      }
      if(m.userData.guardianRoots){
        const progress=this.game?.chapter.encounters.guardianReturnProgress??0;
        const growth=THREE.MathUtils.smoothstep(progress,.34,1);
        m.visible=growth>0;
        m.scale.set(.42+growth*.58,.16+growth*.84,.42+growth*.58);
      }
      if(m.userData.towerCache)m.visible=!!this.game?.chapter.puzzles.solved.has('armillary')&&!this.game?.realm.quests.has('tower:cache');
      if(m.visible&&m.userData.towerBeamPath){
        const {top,end}=m.userData.towerBeamPath;
        m.children.forEach((mote,i)=>mote.position.lerpVectors(top,end,(this.time*1.8+i/9)%1));
      }
      if(m.visible&&m.userData.towerBeamImpact){
        const frame=Math.floor(this.time*12)%6;
        m.scale.setScalar(.65+frame*.35);
        (m as THREE.Mesh<THREE.RingGeometry,THREE.MeshBasicMaterial>).material.opacity=(6-frame)/7;
      }
      if(m.userData.towerDiaryCache)m.visible=(this.game?.story.journalPages.size??0)>=4&&!this.game?.chapter.treasureClaimed;
      if(m.userData.towerSignal)m.visible=!!this.game?.realm.quests.has('tower:signal');
      if(m.userData.armillaryIndicator!==undefined){
        const i=m.userData.armillaryIndicator,direction=this.game?.chapter.puzzles.armillary[i]??0,angle=-direction*Math.PI/4,radius=1.1+i*.25;
        const marker=m as THREE.Mesh;marker.position.x=Math.sin(angle)*radius;marker.position.z=Math.cos(angle)*radius;marker.position.y=ARMILLARY_CENTER_HEIGHT+i*.28;
      }
      if(m.userData.armillaryRing!==undefined){
        const direction=this.game?.chapter.puzzles.armillary[m.userData.armillaryRing]??0;
        const angle=-direction*Math.PI/4;
        const delta=THREE.MathUtils.euclideanModulo(angle-m.rotation.y+Math.PI,2*Math.PI)-Math.PI;
        m.rotation.y+=delta*(dt>0?1-Math.exp(-14*dt):1);
      }
      if(m.userData.armillaryCrystal){
        const material=(m as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>).material;
        material.emissiveIntensity=this.game?.chapter.puzzles.solved.has('armillary')?1:.18;
      }
      if(m.userData.circleStone!==undefined){
        const i=m.userData.circleStone,midnight=hour>=23.5||hour<.5;
        m.position.y=midnight?.3:0;
        const lean=i===1||i===5?0:i===2?-.10:0;
        m.rotation.set(0,midnight?.22*Math.sin(this.time*.4+i):0,lean+(midnight?.10*Math.sin(this.time*.45+i):0));
        const rune=m.children[0] as THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>|undefined;
        if(rune){
          const lit=MENHIR_ORDER.slice(0,this.game?.chapter.puzzles.circleCursor??0).some(n=>n===i);
          rune.material.emissive.set(lit?'#79e8dd':'#ffffff');
          const pulse=Math.round((.5+.5*Math.sin(this.time*Math.PI*2/3+i*.71))*3)/3;
          rune.material.emissiveIntensity=(lit?.85:.3+.7*(1-daylight))*(.4+.6*pulse);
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
        const trail=m.userData.wispTrail as THREE.Group;
        m.visible=trail.visible=hour>=23.5||hour<.5;
        if(m.visible)this.wispOrbit(m,trail,0,1.3,0,10,this.time*.32+m.userData.circleWisp*2*Math.PI/3,.32);
      }
      if(m.userData.councilTable){
        const material=(m as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>).material;
        const finished=!!this.game?.story.completed.has('main:11_second_light');
        const solved=!!this.game?.chapter.puzzles.solved.has('circle');
        const shards=this.game?.story.shards.size??0;
        material.emissiveIntensity=finished?0:solved?.15+Math.min(3,shards)*.18:0;
      }
      if(m.userData.circleSocket!==undefined){
        const i=m.userData.circleSocket;
        m.visible=!!this.game?.chapter.puzzles.solved.has('circle')&&!!this.game?.story.shards.has(i+1)
          &&!this.game?.story.completed.has('main:11_second_light');
        if(m.visible){
          const angle=i*2*Math.PI/3;
          m.position.set(.72*Math.cos(angle),2.10,.72*Math.sin(angle));
          m.rotation.y=angle;
        }
      }
      if(m.userData.elementSocket!==undefined){
        const lit=m.userData.elementSocket===0&&this.game?.story.completed.has('main:11_second_light'),material=(m as THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>).material;
        material.color.set(lit?'#b5ef85':'#57665b');material.opacity=lit?.85+.12*Math.sin(this.time*2):.6;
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

      }
      if(m.userData.hollowLamp)((m as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity=hour>=19||hour<5?1:.2;
      if(m.userData.hollowBell!==undefined){
        const age=performance.now()/1000-this.bellStruck[m.userData.hollowBell];
        m.rotation.z=age<.9?[-.22,0,.22][Math.floor(age*10)%3]*(1-age/.9):0;
      }
      if(m.userData.hollowBellNote!==undefined){
        const age=this.time-this.bellStruck[m.userData.hollowBellNote],frame=Math.min(3,Math.floor(age*4));m.visible=age<1;
        if(m.visible){m.position.y=m.userData.baseY+frame*.20;camera.getWorldQuaternion(m.quaternion);((m.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity=1-frame*.22;}
      }
      if(m.userData.seederSeed)((m as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity=this.fullMoon.value*.4;
      if(m.userData.beaconStele)((m as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity=ember?.65:.08;
      if(m.userData.wellFrame){
        ((m as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity=this.game?.story.completed.has('main:10_heart')?.7:0;
      }
      if(m.userData.wellStars){m.rotation.z=Math.floor(this.time*4)*.02;((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity=.30+.40*(1-daylight);}
      if(m.userData.wellWaterRing){
        const frame=Math.floor(this.time*2)%4,pulse=frame/4;
        m.visible=true;
        m.scale.setScalar(.35+pulse*1.4);
        ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity=(.25+.27*(1-daylight))*(1-pulse);
      }
      if(m.userData.wellSparks){
        m.visible=(hour>=20||hour<4)&&Math.hypot(p.x-g.position.x,p.z-g.position.z)<6;
        this.textures.get('fx_whisper_motes')!.offset.x=Math.floor(this.time*4)%6/6;
      }
      if(m.userData.wellRune)m.visible=!!this.game?.story.completed.has('main:10_heart');
      if(m.userData.gardenMemoryLight){
        m.visible=(this.game?.story.petrified.size??0)>=5;
        if(m.visible){
          m.position.y=.85+Math.sin(this.time*1.8)*.15;
          m.scale.setScalar(.86+.12*Math.sin(this.time*3));
        }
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
        m.rotation.y=m.userData.gaze;
        const glow=m.children[0] as THREE.Mesh;
        glow.visible=!!this.game?.story.petrified.has(m.userData.treeIndex);
        if(glow.visible){
          if(m.userData.wakeAt===null)m.userData.wakeAt=this.time;
          glow.userData.gardenWake.value=Math.min(3,Math.floor((this.time-m.userData.wakeAt)*4))/3;
          const pulse=.5+.5*Math.sin(this.time*Math.PI*2/(3.5+m.userData.treeIndex*.25)+m.userData.treeIndex*.71);
          (glow.material as THREE.MeshBasicMaterial).opacity=(.25+.75*Math.round(pulse*3)/3)*((this.game?.story.petrified.size??0)>=5?1:.4);
        }
      }
      if(m.userData.moonFrame){
        for(const child of m.children){
          if(child.userData.lunarEtching)((child as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity=hour>=19||hour<5?.6:0;
          if(child.userData.lunarHalo)child.visible=this.fullMoon.value===1;
        }
      }
      if(m.userData.moonPortal){
        this.textures.get('fx_moon_island')!.offset.x=Math.floor(this.time*2)%8/8;
        const days=this.game?.story.constellationDays,current=nightKey(this.game?.survival.day??1,hour);
        const recorded=days?[...days].indexOf(current):-1;
        const index=recorded>=0?recorded:Math.min(days?.size??0,2);
        for(const child of m.children)if(child.userData.moonStars!==undefined)child.visible=child.userData.moonStars===index;
      }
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
      if(m.userData.templeFoam)m.visible=!this.game?.chapter.puzzles.solved.has('purify');
      if(m.userData.templeSurface){
        const clean=!!this.game?.chapter.puzzles.solved.has('purify');
        for(const detail of m.children){
          if(detail.userData.templeCorruption)detail.visible=!clean;
          if(detail.userData.templeWaterRune){const mat=(detail as THREE.Mesh).material as THREE.MeshStandardMaterial;mat.color.set(clean?'#ffffff':'#344944');mat.emissiveIntensity=clean?.7:0;}
        }
      }
      if(m.userData.templeCorruption)m.visible=!this.game?.chapter.puzzles.solved.has('purify');
      if(m.userData.templeWaterRune){const mat=(m as THREE.Mesh).material as THREE.MeshStandardMaterial;const clean=!!this.game?.chapter.puzzles.solved.has('purify');mat.color.set(clean?'#ffffff':'#344944');mat.emissiveIntensity=clean?.7:0;}
      if(m.userData.templePool){
        const {floor,dark,clear}=m.userData.templePool;
        const drained=this.templeDrain.value;
        const bossDefeated=this.game?.chapter.encounters.defeated.has('rot')??false;
        const material=(m as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>).material;
        m.visible=drained<1||bossDefeated;
        m.position.y=floor+.035+(bossDefeated?.055:.05*(1-drained));
        material.color.copy(bossDefeated?clear:dark);
        material.opacity=bossDefeated?.58:.82*(1-drained);
      }
      if(m.userData.bridgeGuardian){
        const frame=g.userData.repaired?Math.min(5,Math.floor((this.time-this.bridgeWakeTime)*4)):0;
        const head=m.userData.guardianHead as THREE.Mesh;
        head.rotation.x=[0,0,-.08,.20,.08,0][frame];
        const guardianSize=m.userData.guardianSize as number;
        head.position.y=guardianSize*(.44+[0,0,2,-4,0,0][frame]/192);
        const dust=m.userData.guardianDust as THREE.Group;
        dust.visible=frame===2||frame===3;
        if(dust.visible){
          const elapsed=this.time-this.bridgeWakeTime-.5;
          dust.position.y=dust.userData.base-elapsed*dust.userData.fall;
        }
        for(const eye of head.children){
          if(eye.userData.guardianEye){
            const glow=[0,1,1,1,.65,.3][frame];
            ((eye as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set('#273c3a').lerp(new THREE.Color('#9ff3ec'),glow);
          }
        }
      }
      if(m.userData.float!==undefined)m.position.y=m.userData.base+Math.sin(this.time+m.userData.float)*.3;
      if(m.userData.rotBubble!==undefined||m.userData.templeResinBubble!==undefined){
        const temple=m.userData.templeResinBubble!==undefined;
        const index=temple?m.userData.templeResinBubble:m.userData.rotBubble;
        const phase=(this.time*.64+index*.618)%1;
        const cleaned=temple?this.game?.chapter.puzzles.solved.has('purify'):this.game?.story.events.has('rot');
        m.visible=!cleaned&&phase<.62;
        if(m.visible){
          const frame=Math.floor(phase/.62*6);
          if(m.userData.bubbleFrame!==frame){
            const uv=(m as THREE.Mesh<THREE.PlaneGeometry>).geometry.attributes.uv;
            for(let i=0;i<4;i++)uv.setX(i,(frame+i%2)/6);
            uv.needsUpdate=true;
            m.userData.bubbleFrame=frame;
          }
        }
      }
      if(m.userData.fallsWaystone)m.visible=reverseFalls(hour)&&!this.game?.waystones.activated.has(SILVER_FALLS.waystoneId);
      if(m.userData.fallsFloor)m.visible=reverseFalls(hour)||m.userData.fallsLanding&&!!this.game?.waystones.activated.has(SILVER_FALLS.waystoneId);
      if(m.userData.fallsMote!==undefined){
        m.visible=reverseFalls(hour);
        if(m.visible){
          const i=m.userData.fallsMote,t=(this.time*.75+i/6)%1;
          m.position.set(m.userData.fallsLip+.14+.22*Math.sin(t*3+i),m.userData.fallsBase+t*m.userData.fallsHeight,(i/5-.5)*SILVER_FALLS.halfWidth*1.8);
          m.scale.setScalar(.25+.75*Math.sin(t*Math.PI));
        }
      }
      if(m.userData.moonGateRune){const material=(m as THREE.Mesh).material as THREE.MeshStandardMaterial;material.emissive.set('#c7e6ff');material.emissiveIntensity=(m.userData.moonGateAwake?2.8:.8)+landmarkNight.value*2.2;}
      if(m.userData.towerRelic){const mat=(m as THREE.Mesh).material as THREE.MeshStandardMaterial;mat.emissive.set('#9be7ed');mat.emissiveIntensity=.15+landmarkNight.value*2.3;if(m.userData.towerRelicLight)m.userData.towerRelicLight.intensity=landmarkNight.value*45;}
      if(m.userData.fallsChest)m.visible=reverseFalls(hour)&&!this.game?.chapter.fallsChest;
      if(m.userData.fallsWater){
        const {phase,fading,night}=m.userData.fallsWater,reversed=reverseFalls(hour);if(night)night.value=silverLakeNightStrength(hour);
        phase.value=THREE.MathUtils.euclideanModulo(phase.value+(reversed?-1:1)*dt*20,1024);
        fading.value=THREE.MathUtils.clamp(fading.value+(reversed?1:-1)*dt/2.5,0,1);
      }
      if(m.userData.fallsLayer==='fx_silver_rainbow')m.visible=hour>=6&&hour<9;
      if(m.userData.fallsLayer==='fx_silver_foam'){
        this.textures.get('fx_silver_foam')!.offset.x=(Math.floor(this.time*12)%6)/6;
        this.cardMaterials.get('fx_silver_foam')!.opacity=reverseFalls(hour)?.3:.86;
      }}
    // State animation must not rotate a painted silhouette away from the fixed camera.
    const parentRotation=new THREE.Quaternion();
    this.root.updateMatrixWorld(true);
    this.root.traverse(object=>{if(!object.userData.landmark25d&&!(object instanceof THREE.Mesh&&object.geometry.userData.landmark25d))return;if(object.parent)object.parent.getWorldQuaternion(parentRotation);else parentRotation.identity();object.quaternion.copy(parentRotation.invert()).multiply(this.sceneryRotation);if(object instanceof THREE.Mesh)syncLandmarkLighting(object,daylight);});
  }
  colliders():Collider[]{const out:Collider[]=[...this.silverLake.colliders(),...this.moonGarden.colliders()];for(const s of HANDCRAFTED_SITES){if(s.kind==='circle'){for(const [i,p]of MENHIR_POINTS.entries()){out.push({...p,radius:.65});if(i===1||i===5)for(const offset of [-1.2,1.2])out.push({x:p.x+offset,z:p.z,radius:.65});}out.push({x:s.x,z:s.z,radius:1.1});}if(s.kind==='hollow'||s.kind==='well'||s.kind==='mother')out.push({x:s.x,z:s.z+(s.kind==='hollow'?-1:0),radius:s.kind==='mother'?2.5:s.kind==='hollow'?1.5:1.54});if(s.kind==='waterfall'&&this.game&&!reverseFalls(this.game.survival.hour))for(const x of [-1.2,0,1.2])out.push({x:s.x+x,z:s.z-1.7,radius:.78});if(s.kind==='tower')for(const x of [-2,2])out.push({x:s.x+x,z:s.z-3,radius:1});if((s.kind==='gate'||s.kind==='moon')&&!(s.code==='L16E'&&this.game?.story.completed.has('main:11_second_light')))for(const side of [-1,1])out.push({x:s.x+side*(s.kind==='moon'?5.1:2.7),z:s.z,radius:s.kind==='moon'?.68:.6});}if(this.game?.story.sideDone.has('side:bridge'))for(const x of [-2.2,2.2])for(let z=-11.7;z<=11.7;z+=.8)out.push({x:OLD_BRIDGE.x+x,z:OLD_BRIDGE.z+z,radius:.25});if(this.game)for(const n of this.game.chapter.resources.nodes)if((n.tool==='pick'||n.kind==='nature_dead_tree_swamp')&&this.game.chapter.resources.available(n,this.game.survival.day,this.game.survival.hour))out.push({x:n.x,z:n.z,radius:n.tier===2?.75:.45});return out.filter(c=>!this.game?.realm.owned.some(h=>Math.hypot(c.x-h.x,c.z-h.z)<7*HOUSES[h.home.tier].scale)&&!(this.game?.house&&Math.hypot(c.x-this.game.house.x,c.z-this.game.house.z)<7*HOUSES[this.game.activeHomestead.tier].scale));}
  dispose(){this.moonGarden.dispose();this.silverLake.dispose();this.mythic.dispose();this.flowers.dispose();this.rotMist?.dispose();this.leyGlow.dispose();setRiverDiversion(null);this.diverted.geometry.dispose();this.diverted.material.dispose();this.deer?.geometry.dispose();(this.deer?.material as THREE.Material|undefined)?.dispose();this.ghost?.geometry.dispose();(this.ghost?.material as THREE.Material|undefined)?.dispose();this.root.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.chapterGeometry)o.geometry.dispose();if(o instanceof THREE.InstancedMesh&&o.userData.solidSceneryBatch)o.dispose();if(o instanceof THREE.InstancedMesh&&o.userData.sceneryBatch){this.sceneryBatches.delete(o);o.dispose();}if(o instanceof THREE.Mesh&&o.userData.card){o.geometry.dispose();if(o.userData.ownedMaterial)disposeLandmarkMaterial(o.material);}});this.elder?.geometry.dispose();(this.elder?.material as THREE.Material|undefined)?.dispose();this.root.removeFromParent();this.cube.dispose();for(const m of this.materials.values())m.dispose();for(const m of this.cardMaterials.values())m.dispose();for(const m of this.chapterMaterials.values())m.dispose();for(const t of this.textures.values())t.dispose();this.cards.clear();this.ley.geometry.dispose();(this.ley.material as THREE.Material).dispose();}
}
