Shader "Fixcel25D/LakeMoonlight" {Properties {_Shaft("Source shaft mode",Float)=0} SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float _Shaft,_FixcelLakeNight,_FixcelMoonTime;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}
 float4 frag(v i):SV_Target{if(_Shaft>.5){float center=.5+(i.uv.y-.5)*.2;float side=1-smoothstep(.04,.5,abs(i.uv.x-center));float end=smoothstep(0.,.14,i.uv.y)*(1-smoothstep(.78,1.,i.uv.y));float streak=.82+.18*sin(i.uv.x*34+_FixcelMoonTime*.16);return float4(.64,.76,1.,side*side*end*streak*_FixcelLakeNight*.10);}float r=length((i.uv-.5)*2);return float4(.53,.69,1.,(1-smoothstep(.08,1.,r))*_FixcelLakeNight*.16);}
 ENDCG}}}
