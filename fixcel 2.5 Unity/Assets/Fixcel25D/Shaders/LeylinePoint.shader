Shader "Fixcel25D/LeylinePoint" {Properties{_MainTex("Original point texture",2D)="white"{} _PointSize("Source point size",Float)=.64 _DstBlend("Destination blend",Int)=1 _PixelRatio("Source renderer pixel ratio",Float)=1}SubShader{Tags{"Queue"="Transparent"}Cull Off ZWrite Off Blend SrcAlpha [_DstBlend] Pass{CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
sampler2D _MainTex;float _PixelRatio,_PointSize;
struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;};
v vert(appdata_full i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.pos.xy+=(i.texcoord.xy-.5)*max(1,_PointSize*_PixelRatio)*2/_ScreenParams.xy*o.pos.w;o.uv=i.texcoord.xy;o.color=i.color;return o;}
float4 frag(v i):SV_Target{float4 c=tex2D(_MainTex,i.uv);return float4(FixcelDisplayRGB(i.color.rgb),c.a*i.color.a);}
ENDCG}}}
