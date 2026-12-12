Shader "Fixcel25D/MirrorWater" {Properties{_MainTex("Source reflection",2D)="white"{} _Mode("Ribbon or reflection",Float)=1 _LakeTime("Source time",Float)=0 _FullMoon("Full moon",Float)=0 _DstBlend("Blend",Int)=10}SubShader{Tags{"Queue"="Transparent"}Cull Off ZWrite Off Blend SrcAlpha [_DstBlend] Pass{CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
sampler2D _MainTex;float _Mode,_LakeTime,_FullMoon;
struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float3 world:TEXCOORD1;float4 color:COLOR;};
v vert(appdata_full i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.texcoord.xy;o.world=mul(unity_ObjectToWorld,i.vertex).xyz;o.color=i.color;return o;}
float4 frag(v i):SV_Target{if(_Mode<1.5){float edge=abs(i.uv.y-.5)*2,glow=1-smoothstep(.13,1,edge),core=1-smoothstep(.05,.24,edge),ripple=.65+.35*sin(dot(float2(i.world.x,-i.world.z),float2(.9,-.35))+_LakeTime*2.5);return float4(FixcelDisplayRGB(float3(.82,1,.98)),glow*(.25+.20*ripple)+core*.45);}float2 uv=i.uv;float row=floor(uv.y*128);uv.x+=sin(row*.17+_LakeTime*1.8)*.003+sin(row*.48-_LakeTime*1.1)*.0015;uv.y+=sin(floor(uv.x*256)*.13+_LakeTime*.8)*.0015;float4 c=tex2D(_MainTex,uv);float edgeFade=smoothstep(0,.055,min(min(uv.x,1-uv.x),min(uv.y,1-uv.y)));return float4(FixcelDisplayRGB(GammaToLinearSpace(c.rgb)*i.color.rgb),c.a*i.color.a*edgeFade*lerp(.79,1,_FullMoon));}
ENDCG}}}
