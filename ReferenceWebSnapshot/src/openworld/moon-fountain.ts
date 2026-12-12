import * as THREE from 'three';
/** One small particle draw for flowing water and moonlight; no extra point lights. */
export function moonFountainEffects(x:number,y:number,z:number){
 const count=64,geometry=new THREE.BufferGeometry(),positions=new Float32Array(count*3),colors=new Float32Array(count*3),root=new THREE.Group();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 const material=new THREE.PointsMaterial({size:.12,vertexColors:true,transparent:true,opacity:.95,toneMapped:false,depthWrite:false,blending:THREE.AdditiveBlending}),points=new THREE.Points(geometry,material);points.frustumCulled=false;root.add(points);root.position.set(x,y,z);
 root.userData.updateMoonFountain=(time:number,hour=12)=>{const night=hour<6||hour>=18;material.size=night?.15:.12;material.opacity=night?1:.9;for(let i=0;i<count;i++){let px:number,py:number,pz:number,light:number;if(i<40){const t=(time*.7+(i%10)/10)%1,a=Math.floor(i/10)*Math.PI/2;px=Math.cos(a)*(1.4+t*1.7);pz=Math.sin(a)*(1.4+t*1.7);py=2.3+Math.sin(t*Math.PI)*.7-t*1.1;light=.55;}else{const a=i*2.399+time*.12,r=1+((i*17)%23)/15;px=Math.cos(a)*r;pz=Math.sin(a)*r*.5;py=3.2+((i*7)%19)/4+Math.sin(time*.6+i)*.12;light=.2+.8*Math.pow(Math.max(0,Math.sin(time*1.5+i*2.3)),5);}positions.set([px,py,pz],i*3);colors.set([light*.65*(night?2.4:1),light*.94*(night?2.4:1),light*(night?2.4:1)],i*3);}geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;};
 return root;
}

/** Animate only the baked water mask. Statue, carved stone and crescent UVs remain fixed. */
export function setupMoonFountainMaterial(material:THREE.MeshStandardMaterial){
 const time={value:0},night={value:0},mask=new THREE.TextureLoader().load('/openworld-art/farm-buildings/village_moon_fountain-water-mask.png');mask.magFilter=mask.minFilter=THREE.NearestFilter;mask.generateMipmaps=false;mask.colorSpace=THREE.NoColorSpace;
 const metal=new THREE.TextureLoader().load('/openworld-art/farm-buildings/village_moon_fountain-metal-mask.png');metal.magFilter=metal.minFilter=THREE.NearestFilter;metal.generateMipmaps=false;metal.colorSpace=THREE.NoColorSpace;
 const compile=material.onBeforeCompile,cacheKey=material.customProgramCacheKey.bind(material);material.userData.moonWaterTime=time;material.userData.moonNight=night;material.userData.ownedFenceTextures=[...(material.userData.ownedFenceTextures??[]),mask,metal];
 material.onBeforeCompile=(shader,renderer)=>{compile.call(material,shader,renderer);shader.uniforms.moonWaterTime=time;shader.uniforms.moonNight=night;shader.uniforms.moonWaterMask={value:mask};shader.uniforms.moonMetalMask={value:metal};shader.fragmentShader='uniform float moonNight;uniform float moonWaterTime;uniform sampler2D moonWaterMask;uniform sampler2D moonMetalMask;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('vec4 sampledDiffuseColor=texture2D(map,artUV);',   'vec4 sampledDiffuseColor=texture2D(map,artUV);\n'+
   'float goldMask=texture2D(moonMetalMask,artUV).r;vec2 goldPixel=floor(artUV*384.);float goldTick=floor(moonWaterTime*10.);float goldSweep=pow(max(0.,1.-abs(fract((goldPixel.x+goldPixel.y*.65)/170.-goldTick/70.)-.5)*2.),18.);float goldGlint=step(.985,fract(sin(dot(goldPixel,vec2(12.9898,78.233)))*43758.5453))*pow(max(0.,sin(goldTick*.2+goldPixel.x)),12.);sampledDiffuseColor.rgb+=goldMask*vec3(1.,.76,.28)*(goldSweep*.38+goldGlint*.55);\n'+
   'float waterMask=texture2D(moonWaterMask,artUV).r;\n'+
   'if(waterMask>.5){float tick=floor(moonWaterTime*12.);vec2 flowUV=artUV+vec2(mod(tick,5.),mod(tick*2.,7.))/384.;if(texture2D(moonWaterMask,flowUV).r>.5)sampledDiffuseColor.rgb=texture2D(map,flowUV).rgb;float ripple=step(.78,fract(length((artUV-vec2(.5,.29))*vec2(1.,2.))*42.-moonWaterTime*1.4));sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,vec3(.58,.93,1.),ripple*.42);}');
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   #ifdef USE_MAP
    float moonWater=texture2D(moonWaterMask,artUV).r;
    float moonFlow=step(.75,fract(artUV.y*130.+artUV.x*38.-moonWaterTime*2.4));
    totalEmissiveRadiance+=moonWater*(vec3(.03,.28,.4)*(.15+moonNight*.6)+vec3(.15,.5,.6)*moonFlow*(.1+moonNight*.2));
    totalEmissiveRadiance+=sampledDiffuseColor.rgb*moonNight*.2;
   #endif`);};
 material.customProgramCacheKey=()=>cacheKey()+'-moon-water-gold-v3';material.needsUpdate=true;
}
