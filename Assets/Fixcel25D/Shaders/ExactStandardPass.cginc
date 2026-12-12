float _BorderSeal,_FixcelEastGateOpen,_FixcelStoryTime;float4 _BorderSealTint;
#include "SourceLandmarkGlow.cginc"
#include "UnityCG.cginc"
#include "AutoLight.cginc"
#include "DisplayOutput.cginc"
#include "WeatherAtmosphere.cginc"
#include "BuildingWindows.cginc"
#include "SpriteFocus.cginc"
#include "ForestSpriteMotion.cginc"
#include "SourceStandardLighting.cginc"
sampler2D _TempleCleanTex,_TempleCleanNormal;float _MotherTree;float4 _FixcelGuardianFocus,_FixcelMotherElderFocus;float _TempleShrine;float4 _FixcelRotFocus;float _TempleFoam,_FixcelTemplePurified,_FixcelTempleEffectTime;float _PurifyUnlit;sampler2D _MainTex,_GlowTex,_NormalTex;
#ifdef FIXCEL_MOON_FOUNTAIN
#include "SourceMoonFountain.cginc"
#endif
float _CanalWater,_FixcelStationWaterTime;
float _Cutoff,_SourceFog,_SourceSide,_FillPass,_Roughness,_Metalness,_HasNormalMap,_BuildingWindows,_CivicLamp;float2 _SourceNormalScale;float _SourceInstancedAnchor,_SourceSpriteMotion;
struct a{float4 vertex:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0;float3 emission:TEXCOORD1;float2 normalUV:TEXCOORD2;float4 color:COLOR;float3 sourceAnchor:TEXCOORD3;float2 sourceShape:TEXCOORD4;};
struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float3 emission:TEXCOORD1;float3 normal:TEXCOORD2;float3 world:TEXCOORD3;float2 normalUV:TEXCOORD4;float4 color:COLOR;float3 focusAnchor:TEXCOORD5;SHADOW_COORDS(6)};
v vert(a i){v o;float3 world=mul(unity_ObjectToWorld,i.vertex).xyz;o.focusAnchor=_SourceInstancedAnchor>1.5?mul(unity_ObjectToWorld,float4(0,0,0,1)).xyz:(_SourceInstancedAnchor>.5?i.sourceAnchor:_FocusAnchor.xyz);if(_SourceSpriteMotion>.5){float offset=SourceForestBend(o.focusAnchor.xz*float2(1,-1),i.sourceShape.x,i.sourceShape.y,_FixcelSpriteTime,_FixcelForestWind);world+=UNITY_MATRIX_V[0].xyz*offset;}o.pos=mul(UNITY_MATRIX_VP,float4(world,1));o.uv=i.uv;o.emission=i.emission;o.normal=UnityObjectToWorldNormal(i.normal);o.world=world;o.normalUV=i.normalUV;o.color=i.color;TRANSFER_SHADOW(o);return o;}
#ifdef FIXCEL_HORIZONTAL_DECK
float _DeckHeight;
float4 frag(v i,float face:VFACE,out float depth:SV_Depth):SV_Target{
 float3 direction=-UNITY_MATRIX_V[2].xyz;float3 deck=i.world+direction*((_DeckHeight-i.world.y)/direction.y);float4 deckClip=mul(UNITY_MATRIX_VP,float4(deck,1));depth=saturate(deckClip.z/deckClip.w);
#else
float4 frag(v i,float face:VFACE):SV_Target{
#endif
 float4 tex;
 #ifdef FIXCEL_MOON_FOUNTAIN
 tex=SourceFountainSample(i.uv);
 #else
 if(_TempleFoam>.5){if(_FixcelTemplePurified>.5)discard;i.uv.x+=fmod(floor(_FixcelTempleEffectTime*4),4)/4;}tex=(_TempleShrine>.5&&_FixcelTemplePurified>.5)?tex2D(_TempleCleanTex,i.uv):tex2D(_MainTex,i.uv);
 #endif
float pillarCyan=0;if(_PurifyUnlit>.5){float3 pillarPixel=tex.rgb;pillarCyan=step(pillarPixel.r*1.3,pillarPixel.g)*step(pillarPixel.r*1.2,pillarPixel.b)*step(.25,pillarPixel.g);if(i.uv.y>.78&&pillarCyan>.5)discard;}float alpha=tex.a*i.color.a;if(_CanalWater>.5)alpha*=.68+sin(_FixcelStationWaterTime*1.5)*.05;clip(alpha-max(.001,_Cutoff));SourceFocusClip(i.world,i.pos.xy,i.focusAnchor);if(_MotherTree>.5){float3 vp=mul(UNITY_MATRIX_V,float4(i.world,1)).xyz;float3 gp=mul(UNITY_MATRIX_V,float4(_FixcelGuardianFocus.xyz,1)).xyz,ep=mul(UNITY_MATRIX_V,float4(_FixcelMotherElderFocus.xyz,1)).xyz;float2 dg=(vp.xy-gp.xy-float2(0,1.8))/float2(3.2,3),de=(vp.xy-ep.xy-float2(0,1.2))/float2(1.6,2.1);bool reveal=(_FixcelGuardianFocus.w>.5&&vp.z>gp.z+.05&&dot(dg,dg)<1)||(_FixcelMotherElderFocus.w>.5&&vp.z>ep.z+.05&&dot(de,de)<1);if(reveal&&fmod(floor(i.pos.x)+floor(i.pos.y),3)<2)discard;}if(_TempleShrine>.5&&_FixcelRotFocus.w>.5){float3 vp=mul(UNITY_MATRIX_V,float4(i.world,1)).xyz,bp=mul(UNITY_MATRIX_V,float4(_FixcelRotFocus.xyz,1)).xyz;float2 delta=(vp.xy-bp.xy-float2(0,1.2))/float2(2.55,1.9);if(vp.z>bp.z+.05&&dot(delta,delta)<1&&fmod(floor(i.pos.x)+floor(i.pos.y),3)<2)discard;}float faceDirection=face>=0?1:-1;if(_SourceSide<.5)clip(faceDirection);else if(_SourceSide<1.5)clip(-faceDirection);
 float3 normal=normalize(i.normal);if(_SourceSide>=.5&&_SourceSide<1.5)normal=-normal;else if(_SourceSide>=1.5)normal*=faceDirection;
 float3 view=unity_OrthoParams.w>.5?normalize(UNITY_MATRIX_V[2].xyz):normalize(_WorldSpaceCameraPos-i.world);
 float3 viewNormal=mul((float3x3)UNITY_MATRIX_V,normal);float3 dxy=max(abs(ddx(viewNormal)),abs(ddy(viewNormal)));float roughness=min(1,max(_Roughness,.045)+max(max(dxy.x,dxy.y),dxy.z));
 if(_HasNormalMap>.5){
  float3 eye=mul(UNITY_MATRIX_V,float4(i.world,1)).xyz;float3 q0=ddx(eye),q1=ddy(eye);float2 st0=ddx(i.normalUV),st1=ddy(i.normalUV);
  #if UNITY_UV_STARTS_AT_TOP
  q1*=-_ProjectionParams.x;st1*=-_ProjectionParams.x;
  #endif
  float3 q1perp=cross(q1,viewNormal),q0perp=cross(viewNormal,q0);float3 T=q1perp*st0.x+q0perp*st1.x,B=q1perp*st0.y+q0perp*st1.y;float determinant=max(dot(T,T),dot(B,B));float scale=determinant==0?0:rsqrt(determinant);T*=scale;B*=scale;if(_SourceSide>=1.5){T*=faceDirection;B*=faceDirection;}
  float3 mapNormal=((_TempleShrine>.5&&_FixcelTemplePurified>.5)?tex2D(_TempleCleanNormal,i.normalUV):tex2D(_NormalTex,i.normalUV)).xyz*2-1;mapNormal.xy*=_SourceNormalScale;viewNormal=normalize(T*mapNormal.x+B*mapNormal.y+viewNormal*mapNormal.z);normal=normalize(mul(viewNormal,(float3x3)UNITY_MATRIX_V));
 }
 #ifdef FIXCEL_STANDARD_NORMAL_PROBE
 return float4(mul((float3x3)UNITY_MATRIX_V,normal)*.5+.5,1);
 #endif
 float3 sampled;
 #ifdef FIXCEL_MOON_FOUNTAIN
 sampled=tex.rgb;
 #else
 sampled=GammaToLinearSpace(tex.rgb);
 #endif
 if(_PurifyUnlit>.5)sampled=lerp(sampled,GammaToLinearSpace(float3(.16,.21,.19)),pillarCyan);
 if(_BorderSeal>.5){float region=step(.25,i.uv.x)*step(i.uv.x,.72)*step(.06,i.uv.y)*step(i.uv.y,.73);float seal=region*step(sampled.g*1.12,sampled.r)*step(sampled.g*1.25,sampled.b)*step(.12,sampled.b);if(_BorderSeal>3.5&&_FixcelEastGateOpen>.5){if(seal>.5)discard;}else sampled=lerp(sampled,_BorderSealTint.rgb*(.58+.25*sin(floor(i.uv.y*96)*.24+floor(_FixcelStoryTime*4)*.35)),seal*.7);}
 float3 diffuse=sampled*i.color.rgb;
 float emissionFactor=_CivicLamp>.5?lerp(1.,30.,_FixcelCivicNight):1.;
 #ifdef FIXCEL_MOON_FOUNTAIN
 emissionFactor=lerp(1.,1.1/.6,_FixcelFountainNight);
 #endif
 float3 sourceEmission=SourceLandmarkEmission(i.emission);
 float3 emission=GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb)*sourceEmission*emissionFactor;
 #ifdef FIXCEL_MOON_FOUNTAIN
 emission+=SourceFountainEmission(i.uv,sampled);
 #endif
 emission+=FixcelWindowEmission(sampled,i.uv,_BuildingWindows);
 UNITY_LIGHT_ATTENUATION(sunShadow,i,i.world);
 float3 color=SourceStandardLighting(diffuse,roughness,_Metalness,normal,view,i.world,_FillPass,sunShadow)+emission;
 return float4(FixcelDisplayRGB(FixcelFogRGB(max(0,color),i.pos.z,_SourceFog)),alpha);
}




