Shader "Fixcel25D/QuestBook" {Properties {_MainTex("Source luminous book",2D)="white"{}} SubShader {Tags {"Queue"="Transparent+4" "RenderType"="Transparent"} Cull Off ZWrite Off ZTest Always Blend SrcAlpha OneMinusSrcAlpha Pass {CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
#include "WeatherAtmosphere.cginc"
sampler2D _MainTex;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}float4 frag(v i):SV_Target{float4 c=tex2D(_MainTex,i.uv);clip(c.a-.3);return float4(FixcelDisplayRGB(FixcelFogRGB(c.rgb*float3(1.4,1.4,1.2),i.pos.z,1)),c.a);}
ENDCG}}}
