Shader "Fixcel25D/TowerSignal" {Properties {_MainTex("Source flame",2D)="white"{}} SubShader {Tags {"Queue"="AlphaTest" "RenderType"="TransparentCutout"} Cull Off ZWrite Off Pass {CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
#include "WeatherAtmosphere.cginc"
sampler2D _MainTex;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}float4 frag(v i):SV_Target{float4 t=tex2D(_MainTex,i.uv);clip(t.a-.3);float light=dot(GammaToLinearSpace(t.rgb),float3(.2126,.7152,.0722));float3 color=lerp(float3(.254,.023,.007),float3(.875,.133,.023),step(.12,light));color=lerp(color,float3(1,.434,.117),step(.42,light));color=lerp(color,float3(1,.871,.527),step(.78,light));return float4(FixcelDisplayRGB(FixcelFogRGB(color,i.pos.z,1)),t.a);}
ENDCG}}}
