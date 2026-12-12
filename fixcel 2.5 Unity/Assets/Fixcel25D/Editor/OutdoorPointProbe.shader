Shader "Hidden/Fixcel25D/OutdoorPointProbe" {SubShader {Cull Off ZWrite Off ZTest Always Pass {CGPROGRAM
#pragma target 3.0
#pragma vertex vert_img
#pragma fragment frag
#include "UnityCG.cginc"
#include "../Shaders/OutdoorPointLights.cginc"
float4 _ProbeWorld,_ProbeNormal;float4 frag(v2f_img i):SV_Target{return float4(SourceOutdoorLambert(_ProbeWorld.xyz,_ProbeNormal.xyz),1);}
ENDCG}}}
