Shader "Hidden/Fixcel25D/PixelPost" {
 Properties {_MainTex("Source",2D)="black"{} _GlowTex("Glow",2D)="black"{} _Bloom("Bloom",Float)=.24 _Memory("Memory",Float)=0 _GrainFrame("Frame",Float)=0 _NightExposure("Night exposure",Float)=0}
 SubShader {Cull Off ZWrite Off ZTest Always
 Pass {CGPROGRAM
 #pragma vertex vert_img
 #pragma fragment frag
 #include "UnityCG.cginc"
 sampler2D _MainTex;float4 _MainTex_TexelSize;
 float4 frag(v2f_img i):SV_Target{float3 glow=0;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float3 p=tex2D(_MainTex,i.uv+float2(x,y)*2.5*_MainTex_TexelSize.xy).rgb;float peak=max(p.r,max(p.g,p.b));glow+=p*max(0,peak-1.1)/max(1,peak);}return float4(glow/9,1);}
 ENDCG}
 Pass {CGPROGRAM
 #pragma vertex vert_img
 #pragma fragment frag
 #include "UnityCG.cginc"
 sampler2D _MainTex,_GlowTex;float _Bloom,_Memory,_GrainFrame,_NightExposure;
 float3 ACES(float3 c){c*=1.12/.6;c=float3(dot(float3(.59719,.35458,.04823),c),dot(float3(.076,.90834,.01566),c),dot(float3(.0284,.13383,.83777),c));c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);c=float3(dot(float3(1.60475,-.53108,-.07367),c),dot(float3(-.10208,1.10813,-.00605),c),dot(float3(-.00327,-.07276,1.07602),c));return saturate(c);}
 float3 SRGB(float3 c){return lerp(c*12.92,1.055*pow(max(c,0),1/2.4)-.055,step(.0031308,c));}
 float4 frag(v2f_img i):SV_Target{float3 color=tex2D(_MainTex,i.uv).rgb;if(_Bloom>0)color+=tex2D(_GlowTex,i.uv).rgb*_Bloom;color*=lerp(1.,1.75,saturate(_NightExposure));
 if(_Memory>0){float gray=dot(color,float3(.2126,.7152,.0722));float edge=smoothstep(.31,.69,length(i.uv-.5));float2 pixel=floor(i.pos.xy);float grain=frac(sin(dot(pixel,float2(12.9898,78.233))+_GrainFrame*2.37)*43758.5453)-.5;float3 tint=GammaToLinearSpace(float3(.949019608,.878431373,.721568627));color=lerp(color,gray*tint,.6)*(1-.3*edge)+grain*.028;}
 return float4(SRGB(ACES(max(0,color))),1);}
 ENDCG}
 }}
