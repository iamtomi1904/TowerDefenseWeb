Shader "Fixcel25D/FountainParticles" {Properties {_PixelSize("GL minimum point size",Float)=1 _Opacity("Source opacity",Float)=.9} SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
#include "WeatherAtmosphere.cginc"
float _PixelSize,_Opacity;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;};struct v{float4 pos:SV_POSITION;float4 color:COLOR;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.pos.xy+=(i.uv*2-1)*_PixelSize/_ScreenParams.xy*o.pos.w;o.color=i.color;return o;}float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(FixcelFogRGB(i.color.rgb,i.pos.z,1)),_Opacity);}
ENDCG}}}
