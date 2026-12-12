Shader "Hidden/Fixcel25D/LambertProbe" {Properties {_ProbeNormal("Normal",Vector)=(0,1,0,0) _FillPass("Fill",Float)=0} SubShader {Cull Off ZTest Always ZWrite Off Pass {CGPROGRAM
 #pragma vertex vert_img
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "SourceLambert.cginc"
 float4 _ProbeNormal;float _FillPass;float4 frag(v2f_img i):SV_Target{return float4(SourceLambertIrradiance(normalize(_ProbeNormal.xyz),_FillPass),1);}
 ENDCG}}}
