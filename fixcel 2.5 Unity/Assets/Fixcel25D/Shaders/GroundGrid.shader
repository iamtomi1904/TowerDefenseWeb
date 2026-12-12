Shader "Fixcel25D/GroundGrid" {
 SubShader { Tags { "Queue"="Transparent+10" "RenderType"="Transparent" }
 Pass { ZTest LEqual ZWrite Off Cull Off Blend SrcAlpha OneMinusSrcAlpha
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 struct v {float4 position:SV_POSITION;float4 color:COLOR;};
 v vert(float4 position:POSITION,float4 color:COLOR){v o;o.position=UnityObjectToClipPos(position);o.color=color;return o;}
 float4 frag(v i):SV_Target{return i.color;}
 ENDCG
 } }
}
