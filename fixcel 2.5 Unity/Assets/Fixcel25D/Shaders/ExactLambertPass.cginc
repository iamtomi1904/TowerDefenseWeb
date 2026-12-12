#include "SourceLandmarkGlow.cginc"
#include "UnityCG.cginc"
#include "AutoLight.cginc"
#include "DisplayOutput.cginc"
#include "WeatherAtmosphere.cginc"
#include "SourceLambert.cginc"
#include "OutdoorPointLights.cginc"
sampler2D _MainTex,_GlowTex;float _Cutoff,_SourceFog,_SourceSide,_FillPass;
struct a{float4 vertex:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0;float4 color:COLOR;float3 emission:TEXCOORD1;};
struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;float3 emission:TEXCOORD1;float3 normal:TEXCOORD2;float3 world:TEXCOORD3;SHADOW_COORDS(4)};
v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.color=i.color;o.emission=i.emission;o.normal=UnityObjectToWorldNormal(i.normal);o.world=mul(unity_ObjectToWorld,i.vertex).xyz;TRANSFER_SHADOW(o);return o;}
float4 frag(v i):SV_Target{float4 tex=tex2D(_MainTex,i.uv);float alpha=tex.a*i.color.a;clip(alpha-max(.001,_Cutoff));float3 normal=normalize(i.normal);float3 view=unity_OrthoParams.w>.5?normalize(UNITY_MATRIX_V[2].xyz):normalize(_WorldSpaceCameraPos-i.world);float facing=dot(normal,view);if(_SourceSide<.5)clip(facing);else if(_SourceSide<1.5){clip(-facing);normal=-normal;}else if(facing<0)normal=-normal;float3 diffuse=GammaToLinearSpace(tex.rgb)*i.color.rgb;float3 emission=GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb)*SourceLandmarkEmission(i.emission);UNITY_LIGHT_ATTENUATION(sunShadow,i,i.world);float3 color=diffuse*(SourceLambertIrradianceShadow(normal,_FillPass,sunShadow)+SourceOutdoorLambert(i.world,normal,_FillPass)+SourceInteriorLambert(i.world,normal))+emission;return float4(FixcelDisplayRGB(FixcelFogRGB(color,i.pos.z,_SourceFog)),alpha);}


