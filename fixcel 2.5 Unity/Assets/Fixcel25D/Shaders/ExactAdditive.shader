Shader "Fixcel25D/ExactAdditive" {Properties {_SourceFocusDither("Source focus mode",Float)=0 _SourceInstancedAnchor("Per-card anchor",Float)=0 _FocusAnchor("Source origin",Vector)=(0,0,0,1) _BuildingWindows("Source windows",Float)=0 _CivicLamp("Source civic lamp",Float)=0 _MainTex("Original",2D)="white"{} _GlowTex("Glow",2D)="black"{} _NormalTex("Normal",2D)="bump"{} _Cutoff("Cutoff",Float)=.1 _SourceFog("Source fog",Float)=1 _ZWrite("Depth",Int)=1} SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite [_ZWrite] Blend SrcAlpha One Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 #include "BuildingWindows.cginc"
 #include "SpriteFocus.cginc"
 float _SourceInstancedAnchor;
 sampler2D _MainTex,_GlowTex,_NormalTex;float _SourceFog,_Cutoff,_BuildingWindows,_CivicLamp;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;float3 emission:TEXCOORD1;float3 sourceAnchor:TEXCOORD3;};
 struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;float3 emission:TEXCOORD1;float3 focusAnchor:TEXCOORD2;float3 world:TEXCOORD3;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.color=i.color;o.emission=i.emission;o.world=mul(unity_ObjectToWorld,i.vertex).xyz;o.focusAnchor=_SourceInstancedAnchor>1.5?mul(unity_ObjectToWorld,float4(0,0,0,1)).xyz:(_SourceInstancedAnchor>.5?i.sourceAnchor:_FocusAnchor.xyz);return o;}
 float4 frag(v i):SV_Target{float4 t=tex2D(_MainTex,i.uv);float alpha=t.a*i.color.a;clip(alpha-max(.001,_Cutoff));SourceFocusClip(i.world,i.pos.xy,i.focusAnchor);float3 glow=GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb)*i.emission;float3 color=GammaToLinearSpace(t.rgb)*i.color.rgb*lerp(1.,.52,_FixcelNight)+glow*(_CivicLamp>.5?lerp(1.,30.,_FixcelCivicNight):(1.+_FixcelNight*1.8))+FixcelWindowEmission(GammaToLinearSpace(t.rgb),i.uv,_BuildingWindows);return float4(FixcelDisplayRGB(FixcelFogRGB(max(0,color),i.pos.z,_SourceFog)),alpha);}

ENDCG}}}
