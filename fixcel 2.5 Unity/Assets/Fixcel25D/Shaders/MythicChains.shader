Shader "Fixcel25D/MythicChains" {Properties {_TimeValue("Source time",Float)=0} SubShader {Tags {"Queue"="Transparent"} ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 float _TimeValue;struct a{float4 vertex:POSITION;float2 chain:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float length:TEXCOORD0;};v vert(a i){v o;float4 p=i.vertex;p.y+=sin(_TimeValue*.65+i.chain.x)*.8;o.pos=UnityObjectToClipPos(p);o.length=i.chain.y;return o;}
 float4 frag(v i):SV_Target{float pulse=frac(i.length/18-_TimeValue/4);float light=floor((.3+.7*step(.75,pulse))*4)/4;return float4(FixcelDisplayRGB(float3(.68,.9,1)*1.55),light*.55);}
 ENDCG}}}
