Shader "Fixcel25D/Stars" {Properties {_StarColor("Source color",Color)=(1,1,1,1) _Opacity("Night",Float)=0 _PixelSize("Source size",Float)=1.5} SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 float4 _StarColor;float _Opacity,_PixelSize;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.pos.xy+=(i.uv*2-1)*_PixelSize/_ScreenParams.xy*o.pos.w;return o;}float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(_StarColor.rgb),_Opacity);}
 ENDCG}}}
