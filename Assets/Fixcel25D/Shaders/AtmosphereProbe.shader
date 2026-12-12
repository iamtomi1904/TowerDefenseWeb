Shader "Hidden/Fixcel25D/AtmosphereProbe" {Properties {_ProbeXZ("XZ",Vector)=(0,0,0,0) _ProbeDepth("Depth",Float)=0} SubShader {Cull Off ZWrite Off ZTest Always Pass {CGPROGRAM
 #pragma vertex vert_img
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "WeatherAtmosphere.cginc"
 float4 _ProbeXZ;float _ProbeDepth;float4 frag(v2f_img i):SV_Target{return float4(FixcelCloudShade(_ProbeXZ.xy),FixcelFogAtDistance(float3(.8,.3,.1),_ProbeDepth,1));}
 ENDCG}}}
