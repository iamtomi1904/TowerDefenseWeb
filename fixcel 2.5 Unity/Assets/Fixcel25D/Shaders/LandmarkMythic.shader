Shader "Fixcel25D/LandmarkMythic" {Properties {_DstBlend("Original destination blend",Int)=1 _MainTex("Original glyph atlas",2D)="white"{} _Floor("Floor runes",Float)=0 _TimeValue("Source time",Float)=0 _Night("Night",Float)=0 _Awake("Awake",Float)=0} SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha [_DstBlend] Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 sampler2D _MainTex;float _Floor,_TimeValue,_Night,_Awake;
 struct a {float4 vertex:POSITION;float2 uv:TEXCOORD0;float4 seed:TEXCOORD1;float4 style:TEXCOORD2;float4 color:COLOR;};
 struct v {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 fx:TEXCOORD1;float glyph:TEXCOORD2;float pixels:TEXCOORD3;float3 color:COLOR;};
 v vert(a i){v o;float kind=i.style.x,phase=i.seed.z,clock=_TimeValue/max(.1,i.style.y),cycle=frac(clock+phase);float3 p=float3(i.vertex.x,i.vertex.y,-i.vertex.z);float angle=phase*6.2831853,radius=i.seed.x;
 if(kind<.5){float turn=cycle*6.2831853+angle;p+=float3(cos(angle)*radius+cos(turn)*i.seed.w,cycle*i.seed.y,sin(angle)*radius+sin(turn)*i.seed.w);}
 else if(kind<1.5){float stepSeed=floor(clock+phase)+phase*1000;p+=float3(cos(angle)*radius+(frac(sin(stepSeed*91.3458)*47453.5453)-.5)*1.1,.85+frac(sin((stepSeed+9)*91.3458)*47453.5453)*i.seed.y,sin(angle)*radius+(frac(sin((stepSeed+4)*91.3458)*47453.5453)-.5)*1.1);}
 else if(kind<2.5){angle+=floor(_TimeValue/max(.1,i.style.y)*16)/16*6.2831853;p+=float3(cos(angle)*radius,.12,sin(angle)*radius);}
 else if(kind<3.5){p+=float3(sin(angle+cycle*2)*cycle*.8,cycle*6,cos(angle+cycle)*cycle*.6);}
 else if(kind<4.5){angle+=_TimeValue*.2+i.seed.w;p+=float3(cos(angle)*radius,i.seed.y+sin(angle*2)*radius*.25,sin(angle)*radius);}
 else if(kind<5.5){p+=float3(cos(angle)*radius,(1-cycle)*i.seed.y,sin(angle)*radius);}
 else if(kind<6.5){p+=float3((cycle-.5)*radius*2,i.seed.y*phase,sin(angle)*radius*.3);}
 else{angle+=_TimeValue*.55;float3 star=float3(cos(angle)*radius,-sin(angle)*radius*sin(i.seed.y),sin(angle)*radius*cos(i.seed.y));p+=float3(star.x*cos(i.seed.w)+star.z*sin(i.seed.w),star.y,-star.x*sin(i.seed.w)+star.z*cos(i.seed.w));}
 float pixel=_ScreenParams.y*abs(UNITY_MATRIX_P._m11)*.5;float size=i.style.z;if(kind>2.5&&kind<3.5)size*=.5+cycle*2;float pixels=ceil(kind>1.5&&kind<2.5?clamp(size*pixel,8,24):clamp(size*pixel,1.5,kind>2.5&&kind<3.5?32:9));
 if(_Floor>.5){float glyphSize=max(i.style.z,8/max(.1,pixel));float2 local=(i.uv-.5)*glyphSize;float2 q=float2(cos(angle)*local.x+sin(angle)*local.y,-sin(angle)*local.x+cos(angle)*local.y);p+=float3(q.x,0,q.y);}
 o.pos=UnityWorldToClipPos(float3(p.x,p.y,-p.z));float2 screen=(o.pos.xy/o.pos.w*.5+.5)*_ScreenParams.xy;o.pos.xy=((floor(screen)+.5)/_ScreenParams.xy*2-1)*o.pos.w;
 if(_Floor<.5)o.pos.xy+=(i.uv-.5)*pixels*2/_ScreenParams.xy*o.pos.w;
 float period=kind>1.5&&kind<2.5&&i.style.y>10?3:i.style.y;float pulse=floor((.6+.4*sin(_TimeValue*6.2831853/max(.1,period)+angle))*4+.5)/4;if(kind>.5&&kind<1.5)pulse=floor(sin(cycle*3.14159265)*4+.5)/4;if(kind<.5)pulse*=floor(min(1,min(cycle,1-cycle)*8)*3+.5)/3;
 float visibility=i.style.w<0?lerp(1,-i.style.w,_Night):lerp(i.style.w,1,_Night);if(kind>2.5&&kind<3.5)visibility=(1-cycle)*.3;o.fx=float4(kind,pulse,visibility,cycle);o.color=i.color.rgb*lerp(.4,1,_Awake);o.glyph=floor(i.seed.w+.5);o.pixels=pixels;o.uv=_Floor>.5?float2(i.uv.x,1-i.uv.y):i.uv;return o;}
 float4 frag(v i):SV_Target {float alpha;if(i.fx.x>1.5&&i.fx.x<2.5){if(i.glyph>7.5){float r=length(floor(i.uv*64)/64-.5);alpha=(step(.462,r)-step(.491,r))*i.fx.z*i.fx.y;}else alpha=tex2D(_MainTex,float2((i.uv.x+fmod(i.glyph,8))/8,1-i.uv.y)).a*i.fx.z*i.fx.y;}else if(i.fx.x>2.5&&i.fx.x<3.5){float2 p=abs(floor(i.uv*7)-3);alpha=(1-smoothstep(1,3.5,length(p)))*i.fx.z;}else{float2 crossPixel=abs(floor(i.uv*i.pixels)-floor(i.pixels*.5));if(i.pixels>2.5&&min(crossPixel.x,crossPixel.y)>.5)discard;alpha=i.fx.z*i.fx.y;}clip(alpha-.02);return float4(FixcelDisplayRGB(i.color*(i.fx.x>2.5&&i.fx.x<3.5?1:2.1)),alpha);}
 ENDCG}}}
