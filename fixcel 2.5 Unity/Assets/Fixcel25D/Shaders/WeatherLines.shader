Shader "Fixcel25D/WeatherLines" {Properties {_WeatherColor("Source color",Color)=(1,1,1,1) _Opacity("Source opacity",Float)=.32} SubShader {Tags {"Queue"="Transparent"} ZWrite Off Blend SrcAlpha OneMinusSrcAlpha Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 float4 _WeatherColor;float _Opacity;struct a{float4 vertex:POSITION;};struct v{float4 pos:SV_POSITION;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);return o;}float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(FixcelFogRGB(_WeatherColor.rgb,i.pos.z,1)),_Opacity);}
 ENDCG}}}
