Shader "Fixcel25D/SwimRing" {
 Properties {_Color("Original ring color",Color)=(.658,.896,.791,.8)}
 SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
 Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 float4 _Color;struct v{float4 pos:SV_POSITION;};
 v vert(float4 position:POSITION){v o;o.pos=UnityObjectToClipPos(position);return o;}
 float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(FixcelFogRGB(_Color.rgb,i.pos.z,1)),_Color.a);}
 ENDCG}}
}
