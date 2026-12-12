Shader "Hidden/Fixcel25D/ForestMotionProbe" {SubShader {Cull Off ZWrite Off ZTest Always Pass {CGPROGRAM
#pragma target 3.0
#pragma vertex vert_img
#pragma fragment frag
#include "UnityCG.cginc"
#include "../Shaders/ForestSpriteMotion.cginc"
float4 _Anchor,_Params;float _Scale;float4 frag(v2f_img i):SV_Target{return float4(SourceForestBend(_Anchor.xy,_Params.x,_Scale,_Params.y,_Params.z),0,0,1);}
ENDCG}}}
