Shader "Fixcel25D/Sky" {Properties {_Top("Top",Color)=(1,1,1,1) _Bottom("Bottom",Color)=(1,1,1,1) _SkyTint("Tint",Color)=(1,1,1,1)} SubShader {Tags {"Queue"="Background"} Cull Front ZWrite Off Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 float4 _Top,_Bottom,_SkyTint;struct a{float4 vertex:POSITION;};struct v{float4 pos:SV_POSITION;float3 color:COLOR;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.color=lerp(_Bottom.rgb,_Top.rgb,saturate((i.vertex.y+20)/220))*_SkyTint.rgb;return o;}float4 frag(v i):SV_Target{return float4(FixcelDisplayRGB(i.color),1);}
 ENDCG}}}
