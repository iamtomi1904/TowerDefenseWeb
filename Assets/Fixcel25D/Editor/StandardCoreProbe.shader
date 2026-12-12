Shader "Hidden/Fixcel25D/StandardCoreProbe" {Properties {_SourceDfg("DFG",2D)="white"{}} SubShader {Cull Off ZWrite Off ZTest Always Pass {CGPROGRAM
#pragma target 3.0
#pragma vertex vert_img
#pragma fragment frag
#include "UnityCG.cginc"
#include "../Shaders/SourceStandardLighting.cginc"
float4 _ProbeBase,_ProbeNormal,_ProbeView,_ProbeDirection,_ProbeLight,_ProbeAmbient;float _ProbeRoughness,_ProbeMetalness;
float4 frag(v2f_img i):SV_Target{PhysicalMaterial material=SourceStandardMaterial(_ProbeBase.xyz,_ProbeRoughness,_ProbeMetalness,_ProbeNormal.xyz,_ProbeView.xyz);float3 result=SourceStandardSingleLight(material,_ProbeNormal.xyz,_ProbeView.xyz,_ProbeDirection.xyz,_ProbeLight.xyz)+SourceStandardIndirect(material,_ProbeNormal.xyz,_ProbeView.xyz,_ProbeAmbient.xyz);return float4(result,1);}
ENDCG}}}
