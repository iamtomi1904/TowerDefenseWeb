Shader "Fixcel25D/LakePetal" {SubShader {Tags {"RenderType"="Opaque"} Cull Off Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 struct a{float4 vertex:POSITION;};struct v{float4 pos:SV_POSITION;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);return o;}float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(FixcelFogRGB(GammaToLinearSpace(float3(.9450980392,.9333333333,.9607843137)),i.pos.z,1)),1);}
 ENDCG}}}
