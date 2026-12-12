Shader "Fixcel25D/OutdoorLampPool" {Properties {_MainTex("Original radial light",2D)="white"{} _PoolAlpha("Source alpha",Float)=.117} SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
#include "WeatherAtmosphere.cginc"
sampler2D _MainTex;float _PoolAlpha;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}float4 frag(v i):SV_Target{float4 c=tex2D(_MainTex,i.uv);return float4(FixcelDisplayRGB(FixcelFogRGB(c.rgb,i.pos.z,1)),c.a*_PoolAlpha);}
ENDCG}}}
