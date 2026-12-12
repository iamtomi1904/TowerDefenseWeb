Shader "Fixcel25D/LakePlant" {Properties {_MainTex("Source painted plant",2D)="white"{} _GlowTex("Source glow",2D)="black"{} _GlowPower("Glow power",Float)=2.6} SubShader {Tags {"RenderType"="TransparentCutout" "Queue"="AlphaTest"} Cull Off Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 sampler2D _MainTex,_GlowTex;float _GlowPower,_FixcelLakeNight,_FixcelLakePlantTime;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float2 motion:TEXCOORD1;float2 depletion:TEXCOORD2;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float depleted:TEXCOORD1;};
 v vert(a i){v o;i.vertex.y+=sin(_FixcelLakePlantTime*.7+i.motion.x)*.015*i.motion.y;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.depleted=i.depletion.x;return o;}
 float4 frag(v i):SV_Target{float4 t=tex2D(_MainTex,i.uv);clip(t.a-.45);if(i.depleted>.5&&i.uv.y>.28)discard;float3 color=GammaToLinearSpace(t.rgb)*lerp(1.,.55,i.depleted)*lerp(1.,.94,_FixcelLakeNight);color+=GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb)*_FixcelLakeNight*_GlowPower*(1-i.depleted);return float4(FixcelDisplayRGB(FixcelFogRGB(color,i.pos.z,1)),t.a);}
 ENDCG}}}
