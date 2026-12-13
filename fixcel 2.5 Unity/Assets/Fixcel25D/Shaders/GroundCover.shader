Shader "Fixcel25D/GroundCover" {Properties {_SourceDfg("Original DFG",2D)="white"{}} SubShader { Tags {"RenderType"="Opaque"} Cull Off Pass { CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
#pragma multi_compile_fragment __ FIXCEL_LITE
 #pragma target 3.0
 #pragma multi_compile_fwdbase
 #include "UnityCG.cginc"
 #include "AutoLight.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 #include "SourceStandardLighting.cginc"
 float2 _FixcelCoverFocus;
 float _FixcelForestWind,_FixcelSpriteTime;
 struct a{float4 vertex:POSITION;float3 normal:NORMAL;float4 color:COLOR;float2 motion:TEXCOORD0;};
 struct v{float4 pos:SV_POSITION;float4 color:COLOR;float3 world:TEXCOORD0;float3 normal:TEXCOORD1;SHADOW_COORDS(2)};
 v vert(a i){v o;float2 anchor=i.vertex.xz*float2(1,-1);float phase=anchor.x*.045+anchor.y*.035,t=_FixcelSpriteTime;float gust=.65+.35*sin(t*.8-phase);float sway=(sin(t*1.5-phase)*.8*gust+sin(t*3.1+anchor.x*.73+anchor.y*.37)*.2)*.06*i.motion.x*_FixcelForestWind;float2 away=anchor-_FixcelCoverFocus;float distanceToPlayer=length(away);float proximity=1-smoothstep(.15,.85,distanceToPlayer);float pressure=proximity*.08*i.motion.x;i.vertex.y-=i.motion.y*proximity*.28;i.vertex.x+=sway;float2 displacement=away/max(distanceToPlayer,.01)*pressure;i.vertex.xz+=displacement*float2(1,-1);o.pos=UnityObjectToClipPos(i.vertex);o.color=i.color;o.world=mul(unity_ObjectToWorld,i.vertex).xyz;o.normal=UnityObjectToWorldNormal(i.normal);TRANSFER_SHADOW(o);return o;}
 float4 frag(v i,float face:VFACE):SV_Target{float3 normal=normalize(i.normal)*(face>=0?1:-1);UNITY_LIGHT_ATTENUATION(sunShadow,i,i.world);float3 color=SourceStandardLighting(i.color.rgb,1,0,normal,normalize(_WorldSpaceCameraPos-i.world),i.world,0,sunShadow)+GammaToLinearSpace(float3(.20392157,.27058824,.10196078))*.14;return float4(FixcelDisplayRGB(FixcelFogRGB(max(0,color),i.pos.z,1)),1);}
 ENDCG }} Fallback "VertexLit"}
