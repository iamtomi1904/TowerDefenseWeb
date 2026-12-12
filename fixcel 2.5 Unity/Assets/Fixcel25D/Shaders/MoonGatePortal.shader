Shader "Fixcel25D/MoonGatePortal" {
 Properties {_MainTex("Original celestial atlas",2D)="white"{} _OpeningMask("Original opening mask",2D)="white"{} _Tint("Original linear tint",Vector)=(0,0,0,1)}
 SubShader {Tags {"Queue"="Geometry"} Cull Off ZWrite On Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 sampler2D _MainTex,_OpeningMask;float4 _Tint;float _FixcelMoonGateTime;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}
 float4 frag(v i):SV_Target{
  float frame=fmod(floor(_FixcelMoonGateTime*2),8);float2 uv=i.uv;uv.x+=frame/8;
  float2 openingUv=float2(frac(uv.x*8),uv.y);clip(tex2D(_OpeningMask,openingUv).a-.5);
  float4 celestial=tex2D(_MainTex,uv);float3 color=lerp(_Tint.rgb,GammaToLinearSpace(celestial.rgb),celestial.a);
  float2 p=floor(openingUv*192)/192;float reveal=step(3,frame)*(1-step(6,frame));float across=abs(p.x-.54)/.13;
  float top=.51+floor(sin(floor(p.x*60)*2.7)*2)/192;float bottom=.39+.10*across;
  float island=reveal*step(across,1)*step(bottom,p.y)*step(p.y,top);
  float3 islandTone=lerp(float3(.042,.069,.141),float3(.082,.118,.205),step(top-.009,p.y));color=lerp(color,islandTone,island);
  float falls=reveal*step(abs(p.x-.58),.003)*step(.34,p.y)*step(p.y,.512);float streak=step(.22,frac(p.y*43+frame*.25));color=lerp(color,float3(.69,.84,.93),falls*streak);
  return float4(FixcelDisplayRGB(FixcelFogRGB(color,i.pos.z,1)),1);
 }
 ENDCG}}
}
