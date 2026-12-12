Shader "Fixcel25D/LootIcon" {Properties {_MainTex("Source icon",2D)="white"{}} SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 sampler2D _MainTex;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}float4 frag(v i):SV_Target{float4 t=tex2D(_MainTex,i.uv);clip(t.a-.25);t.rgb=FixcelDisplayRGB(FixcelFogRGB(GammaToLinearSpace(t.rgb),i.pos.z,1));return t;}
 ENDCG}}}
