Shader "Fixcel25D/ExactTransparent" {Properties {_GardenWake("Garden reveal",Float)=1 _MoonRay("Full moon ray",Float)=0 _DstBlend("Original destination blend",Int)=10 _SourceAtlasFrames("Source atlas frames",Float)=1 _SourceAtlasFps("Source atlas fps",Float)=0 _BeaconWard("Source beacon ward atlas",Float)=0 _TempleFoam("Temple foam",Float)=0 _TempleBubbleIndex("Bubble index",Float)=0 _SourceFocusDither("Source focus mode",Float)=0 _SourceInstancedAnchor("Per-card anchor",Float)=0 _FocusAnchor("Source origin",Vector)=(0,0,0,1) _BuildingWindows("Source windows",Float)=0 _CivicLamp("Source civic lamp",Float)=0 _MainTex("Original",2D)="white"{} _GlowTex("Glow",2D)="black"{} _NormalTex("Normal",2D)="bump"{} _Cutoff("Cutoff",Float)=.1 _SourceFog("Source fog",Float)=1 _ZWrite("Depth",Int)=1} SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite [_ZWrite] Blend SrcAlpha [_DstBlend] Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 #include "BuildingWindows.cginc"
 #include "SpriteFocus.cginc"
 float _GardenWake;float _MoonRay,_FixcelStoryFullMoon;float _SourceAtlasFrames,_SourceAtlasFps;float _BeaconWard,_FixcelStoryTime;float _TempleBubbleIndex;float _TempleFoam,_FixcelTemplePurified,_FixcelTempleEffectTime;float _SourceInstancedAnchor;
 sampler2D _MainTex,_GlowTex,_NormalTex;float _SourceFog,_Cutoff,_BuildingWindows,_CivicLamp;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;float3 emission:TEXCOORD1;float3 sourceAnchor:TEXCOORD3;};
 struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;float3 emission:TEXCOORD1;float3 focusAnchor:TEXCOORD2;float3 world:TEXCOORD3;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.color=i.color;o.emission=i.emission;o.world=mul(unity_ObjectToWorld,i.vertex).xyz;o.focusAnchor=_SourceInstancedAnchor>1.5?mul(unity_ObjectToWorld,float4(0,0,0,1)).xyz:(_SourceInstancedAnchor>.5?i.sourceAnchor:_FocusAnchor.xyz);return o;}
 float4 frag(v i):SV_Target{if(i.uv.y>_GardenWake)discard;if(_MoonRay>.5&&_FixcelStoryFullMoon<.5)discard;if(_BeaconWard>.5)i.uv.x+=fmod(floor(_FixcelStoryTime*6),8)/8;else if(_SourceAtlasFrames>1)i.uv.x+=fmod(floor(_FixcelStoryTime*_SourceAtlasFps),_SourceAtlasFrames)/_SourceAtlasFrames;if(_TempleFoam>.5){if(_FixcelTemplePurified>.5)discard;if(_TempleFoam>1.5){float phase=frac(_FixcelTempleEffectTime*.64+_TempleBubbleIndex*.618);if(phase>=.62)discard;i.uv.x+=floor(phase/.62*6)/6;}else i.uv.x+=fmod(floor(_FixcelTempleEffectTime*4),4)/4;}float4 t=tex2D(_MainTex,i.uv);float alpha=t.a*i.color.a;clip(alpha-max(.001,_Cutoff));SourceFocusClip(i.world,i.pos.xy,i.focusAnchor);float3 glow=GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb)*i.emission;float3 color=GammaToLinearSpace(t.rgb)*i.color.rgb+glow*(_CivicLamp>.5?lerp(1.,30.,_FixcelCivicNight):(1.+_FixcelNight*1.8))+FixcelWindowEmission(GammaToLinearSpace(t.rgb),i.uv,_BuildingWindows);return float4(FixcelDisplayRGB(FixcelFogRGB(max(0,color),i.pos.z,_SourceFog)),alpha);}

ENDCG}}}
