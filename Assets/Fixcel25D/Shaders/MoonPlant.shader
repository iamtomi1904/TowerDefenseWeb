Shader "Fixcel25D/MoonPlant" {Properties {_MainTex("Source",2D)="white"{} _GlowTex("Glow",2D)="black"{} _GardenNight("Night",Float)=0} SubShader {Tags {"Queue"="AlphaTest" "RenderType"="TransparentCutout"} Cull Off Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 sampler2D _MainTex,_GlowTex;float _GardenNight;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float2 depleted:TEXCOORD1;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float depleted:TEXCOORD1;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.depleted=i.depleted.x;return o;}
 float4 frag(v i):SV_Target{float4 t=tex2D(_MainTex,i.uv);clip(t.a-.45);if(i.depleted>.5&&i.uv.y>.28)discard;float3 color=GammaToLinearSpace(t.rgb)+GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb)*(.25+_GardenNight*3)*(1-i.depleted);color*=lerp(1,.55,i.depleted);return float4(FixcelDisplayRGB(FixcelFogRGB(color,i.pos.z,1)),t.a);}
 ENDCG}}}
