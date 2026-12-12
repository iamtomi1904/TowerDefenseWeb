Shader "Fixcel25D/CombatMark" {Properties{_Color("Linear color",Color)=(1,1,1,1) _ZTest("Depth test",Int)=4}SubShader{Tags{"Queue"="Transparent"}Cull Off ZWrite Off ZTest [_ZTest] Blend SrcAlpha OneMinusSrcAlpha Pass{CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 float4 _Color;float4 vert(float4 vertex:POSITION):SV_POSITION{return UnityObjectToClipPos(vertex);}float4 frag():SV_Target{return float4(FixcelDisplayRGB(_Color.rgb),_Color.a);}
 ENDCG}}}
