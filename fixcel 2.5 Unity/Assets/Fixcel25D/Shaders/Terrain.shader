Shader "Fixcel25D/Terrain" {
 Properties {_MainTex("Pixel atlas",2D)="white"{} _ChapterAtlas("Original chapter atlas",2D)="white"{} _CliffTex("Cliff",2D)="white"{} _StoneTex("Original stone",2D)="white"{} _SourceDfg("Original DFG",2D)="white"{}}
 SubShader {Tags {"RenderType"="Opaque"} Pass {Tags {"LightMode"="ForwardBase"} CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
#pragma multi_compile_fragment __ FIXCEL_LITE
 #pragma target 3.0
 #pragma multi_compile_fwdbase
 #include "UnityCG.cginc"
 #include "AutoLight.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 #include "SourceStandardLighting.cginc"
 #include "TerrainFocus.cginc"
 sampler2D _MainTex,_ChapterAtlas,_CliffTex,_StoneTex;float _FixcelLakeNight,_FixcelStoryTime;
 #include "ChapterGround.cginc"
 struct a{float4 vertex:POSITION;float3 normal:NORMAL;float4 color:COLOR;float2 uv:TEXCOORD0;float2 meta:TEXCOORD1;float3 tint:TEXCOORD2;float4 mask:TEXCOORD3;};
 struct v{float4 pos:SV_POSITION;float4 color:COLOR;float2 uv:TEXCOORD0;float2 meta:TEXCOORD1;float3 tint:TEXCOORD2;float4 mask:TEXCOORD3;float3 world:TEXCOORD4;float3 normal:TEXCOORD5;SHADOW_COORDS(6)};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.color=i.color;o.uv=i.uv;o.meta=i.meta;o.tint=i.tint;o.mask=i.mask;o.world=mul(unity_ObjectToWorld,i.vertex).xyz;o.normal=UnityObjectToWorldNormal(i.normal);TRANSFER_SHADOW(o);return o;}
 float4 frag(v i):SV_Target{
 if(i.mask.w<1.5)SourceTerrainFocusClip(i.world,i.pos.xy);
 float3 emission=0,color=i.color.rgb;float roughness=.92,metalness=.02;
 if(i.mask.w>1.5){color*=GammaToLinearSpace(tex2D(_StoneTex,i.uv).rgb);roughness=.88;metalness=0;}
 else if(i.mask.w>.5){color=ChapterGroundColor(color,i.uv,i.mask.xy,i.meta.x*8.+i.meta.y,i.mask.z,i.tint,i.world.xz*float2(1,-1),emission);}
 else{
  // terrain-materials.ts shadeForestCliffs, including the warm stone emission.
  float3 texel=GammaToLinearSpace(tex2D(_CliffTex,i.uv).rgb);
  color*=texel;roughness=.94;
  float3 stonePixel=floor(i.world*float3(1,1,-1)*9.)/9.;
  float stonePatch=.5+.5*sin(stonePixel.x*1.8+sin(stonePixel.z*2.1)+stonePixel.y*3.5);
  float moss=(1.-smoothstep(.02,.38,i.mask.x))*smoothstep(.43,.82,stonePatch);
  color*=lerp(.68,1.03,1.-i.mask.x)*lerp(.98,1.02,stonePatch);
  color=lerp(color,color*float3(.72,1.18,.62),moss*.25);
  emission=GammaToLinearSpace(float3(136.,118.,94.)/255.)*.42*texel;
  emission*=lerp(float3(1,1,1),i.color.rgb,.25)*lerp(.87,1.07,stonePatch);
  emission=lerp(emission,emission*float3(.72,1.18,.62),moss*.25);
 }
 if(i.mask.w<1.5)color*=FixcelCloudShade(i.world.xz*float2(1,-1));
 UNITY_LIGHT_ATTENUATION(sunShadow,i,i.world);
 color=SourceStandardLighting(color,roughness,metalness,normalize(i.normal),normalize(_WorldSpaceCameraPos-i.world),i.world,0,sunShadow)+emission;
 return float4(FixcelDisplayRGB(FixcelFogRGB(max(0,color),i.pos.z,1)),1);
 }
 ENDCG}}
 Fallback "VertexLit"
}
