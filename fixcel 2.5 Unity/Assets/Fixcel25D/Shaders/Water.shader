Shader "Fixcel25D/Water" {Properties {_LocalWater("Local diverted surface",Float)=0 _MainTex("Original water pattern",2D)="white"{} _SourceDfg("Original DFG",2D)="white"{}} SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off Pass {CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#pragma multi_compile_fragment __ FIXCEL_LITE
#pragma target 3.0
#include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 #include "SourceStandardLighting.cginc"
float _LocalWater;float _FixcelRiverTime;
 sampler2D _MainTex;float4 _FixcelRiverDiversion;
struct a{float4 vertex:POSITION;};struct v{float4 pos:SV_POSITION;float2 world:TEXCOORD0;float3 position:TEXCOORD1;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.position=mul(unity_ObjectToWorld,i.vertex).xyz;o.world=o.position.xz*float2(1,-1);return o;}
float4 frag(v i):SV_Target{float t=_FixcelRiverTime;float2 p=floor(i.world*10)/10;float2 pixels=floor(i.world*12)/12;float3 color=GammaToLinearSpace(float3(.419607843,.662745098,.752941176))*GammaToLinearSpace(tex2D(_MainTex,pixels/7-float2(.012,.025)*t).rgb);if(_LocalWater<.5&&_FixcelRiverDiversion.z>0&&abs(i.world.x-_FixcelRiverDiversion.x)<_FixcelRiverDiversion.z&&abs(i.world.y-_FixcelRiverDiversion.y)<_FixcelRiverDiversion.w)discard;float wave=sin(p.x*2+p.y*.8-t*1.3),crossWave=sin(p.y*1.8-p.x*.4-t*.7);float glint=smoothstep(.91,.995,wave)*smoothstep(.55,.95,crossWave);color=lerp(color,float3(.62,.84,.78),glint*.16);float2 cell=floor(p/9);float seed=frac(sin(dot(cell,float2(12.9898,78.233)))*43758.5453);float2 centre=(cell+.5+float2(seed-.5,frac(seed*7)-.5)*.45)*9;float phase=frac(t*.22+seed);float ring=(1-smoothstep(.035,.13,abs(length(p-centre)-phase*2.6)))*(1-phase)*step(.73,seed);color=lerp(color,float3(.68,.88,.94),ring*.28);color=SourceStandardLighting(color,.2,.1,float3(0,1,0),normalize(_WorldSpaceCameraPos-i.position),i.position,0,1);return float4(FixcelDisplayRGB(FixcelFogRGB(color,i.pos.z,1)),.38);}
ENDCG}}}
