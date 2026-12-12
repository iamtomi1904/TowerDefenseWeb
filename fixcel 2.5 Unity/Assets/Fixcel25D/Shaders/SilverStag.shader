Shader "Fixcel25D/SilverStag" {Properties {_MainTex("Original stag atlas",2D)="white"{} _GlowTex("Original markings",2D)="black"{} _Atlas("Atlas frame",Vector)=(0,0,.25,.16666667) _GlowPower("Source emission",Float)=.2} SubShader {Tags {"Queue"="AlphaTest" "RenderType"="TransparentCutout"} Cull Off Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 sampler2D _MainTex,_GlowTex;float4 _Atlas;float _GlowPower;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv*_Atlas.zw+_Atlas.xy;return o;}float4 frag(v i):SV_Target{float4 t=tex2D(_MainTex,i.uv);clip(t.a-.5);float3 glow=GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb)*GammaToLinearSpace(float3(.7725490196,.9098039216,1.))*_GlowPower;return float4(FixcelDisplayRGB(FixcelFogRGB(GammaToLinearSpace(t.rgb)*lerp(1.,.76,_FixcelNight)+glow,i.pos.z,1)),t.a);}
 ENDCG}}}
