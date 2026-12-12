Shader "Fixcel25D/ActionParticle"{SubShader{Tags{"Queue"="Transparent"}Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha Pass{CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
struct v{float4 pos:SV_POSITION;float4 color:COLOR;};v vert(appdata_full i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.color=i.color;return o;}float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(i.color.rgb),.9);}
ENDCG}}}
