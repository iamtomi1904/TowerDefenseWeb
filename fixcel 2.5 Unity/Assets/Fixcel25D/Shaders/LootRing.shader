Shader "Fixcel25D/LootRing" {SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 struct a{float4 vertex:POSITION;};struct v{float4 pos:SV_POSITION;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);return o;}float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(FixcelFogRGB(GammaToLinearSpace(float3(.925490196,.835294118,.545098039)),i.pos.z,1)),.65);}
 ENDCG}}}
