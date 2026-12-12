Shader "Fixcel25D/SilverSparkle" {Properties {_PixelSize("Source point size",Float)=4} SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float _PixelSize,_FixcelSilverTime;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float2 seed:TEXCOORD1;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float shine:TEXCOORD1;};v vert(a i){v o;float seed=i.seed.x;o.shine=pow(max(0.,sin(_FixcelSilverTime*1.15+seed)),14.);i.vertex.y+=sin(_FixcelSilverTime*.35+seed)*.08;o.pos=UnityObjectToClipPos(i.vertex);o.pos.xy+=(i.uv*2-1)*_PixelSize/_ScreenParams.xy*o.pos.w;o.uv=i.uv;return o;}
 float4 frag(v i):SV_Target{float2 q=abs(i.uv-.5);float cross=1-step(.12,min(q.x,q.y));float core=1-step(.27,max(q.x,q.y));float a=max(cross*.65,core)*i.shine;clip(a-.04);return float4(.75,.88,1.,a);}
 ENDCG}}}
