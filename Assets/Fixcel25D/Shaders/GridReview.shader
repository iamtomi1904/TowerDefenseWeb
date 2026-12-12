Shader "Fixcel25D/GridReview" {
 Properties { _Color("Color", Color)=(1,1,1,1) }
 SubShader { Tags { "Queue"="Overlay" "RenderType"="Transparent" }
 Pass { ZTest Always ZWrite Off Cull Off Blend SrcAlpha OneMinusSrcAlpha
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float4 _Color;
 float4 vert(float4 vertex:POSITION):SV_POSITION { return UnityObjectToClipPos(vertex); }
 float4 frag():SV_Target { return _Color; }
 ENDCG
 } }
}
