Shader "Fixcel25D/LakeInsect" { Properties {_MainTex("Original wing atlas",2D)="white"{} _WingRate("Source frame rate",Float)=7} SubShader { Tags {"Queue"="AlphaTest" "RenderType"="TransparentCutout"} Cull Off Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 sampler2D _MainTex;float _WingRate,_FixcelLakeFlightTime,_FixcelLakeNight;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float2 seed:TEXCOORD1;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float frame:TEXCOORD1;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.frame=fmod(floor(_FixcelLakeFlightTime*_WingRate+i.seed.x),4.);return o;}
 float4 frag(v i):SV_Target{float4 t=tex2D(_MainTex,float2((i.uv.x+i.frame)*.25,i.uv.y));clip(t.a-.4);return float4(FixcelDisplayRGB(FixcelFogRGB(GammaToLinearSpace(t.rgb)*(1+_FixcelLakeNight*.65),i.pos.z,1)),t.a);}
 ENDCG}}}
