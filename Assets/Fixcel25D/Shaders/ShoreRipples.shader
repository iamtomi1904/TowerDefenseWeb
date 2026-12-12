Shader "Fixcel25D/ShoreRipples" { SubShader {Tags {"Queue"="Transparent+2" "RenderType"="Transparent"} Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off Pass {CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
#include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
float _FixcelRiverTime;
struct a{float4 vertex:POSITION;};struct v{float4 pos:SV_POSITION;float2 world:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.world=i.vertex.xz*float2(1,-1);return o;}
float4 frag(v i):SV_Target{float t=_FixcelRiverTime;float broken=.5+.5*sin(i.world.x*3.4+i.world.y*2.6-t*1.1);return float4(FixcelDisplayRGB(FixcelFogRGB(GammaToLinearSpace(float3(.725490196,.882352941,.8)),i.pos.z,1)),.22*smoothstep(.28,.62,broken)*(.55+.45*sin(t*1.5+i.world.x*.3)));}
ENDCG}}}
