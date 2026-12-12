Shader "Fixcel25D/GardenMythic" {Properties {_MainTex("Original glyph atlas",2D)="white"{} _Floor("Floor runes",Float)=0 _TimeValue("Source time",Float)=0 _Night("Night",Float)=0 _Awake("Awake",Float)=0} SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 sampler2D _MainTex;float _Floor,_TimeValue,_Night,_Awake;
 struct a {float4 vertex:POSITION;float2 uv:TEXCOORD0;float4 seed:TEXCOORD1;float4 style:TEXCOORD2;float4 color:COLOR;};
 struct v {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 fx:TEXCOORD1;float glyph:TEXCOORD2;float pixels:TEXCOORD3;float3 color:COLOR;};
 v vert(a i){v o;float kind=i.style.x,phase=i.seed.z,clock=_TimeValue/max(.1,i.style.y),cycle=frac(clock+phase);float3 p=float3(i.vertex.x,i.vertex.y,-i.vertex.z);float angle=phase*6.2831853,radius=i.seed.x;
 if(kind<.5){float turn=cycle*6.2831853+angle;p+=float3(cos(angle)*radius+cos(turn)*i.seed.w,cycle*i.seed.y,sin(angle)*radius+sin(turn)*i.seed.w);}
 else if(kind<2.5){angle+=floor(_TimeValue/max(.1,i.style.y)*16)/16*6.2831853;p+=float3(cos(angle)*radius,.12,sin(angle)*radius);}
 else{angle+=_TimeValue*.2+i.seed.w;p+=float3(cos(angle)*radius,i.seed.y+sin(angle*2)*radius*.25,sin(angle)*radius);}
 float pixel=_ScreenParams.y*abs(UNITY_MATRIX_P._m11)*.5;float size=i.style.z;float pixels=ceil(kind>1.5&&kind<2.5?clamp(size*pixel,8,24):clamp(size*pixel,1.5,9));
 if(_Floor>.5){float glyphSize=max(i.style.z,8/max(.1,pixel));float2 local=(i.uv-.5)*glyphSize;float2 q=float2(cos(angle)*local.x+sin(angle)*local.y,-sin(angle)*local.x+cos(angle)*local.y);p+=float3(q.x,0,q.y);}
 o.pos=UnityWorldToClipPos(float3(p.x,p.y,-p.z));float2 screen=(o.pos.xy/o.pos.w*.5+.5)*_ScreenParams.xy;o.pos.xy=((floor(screen)+.5)/_ScreenParams.xy*2-1)*o.pos.w;
 if(_Floor<.5)o.pos.xy+=(i.uv-.5)*pixels*2/_ScreenParams.xy*o.pos.w;
 float period=kind>1.5&&kind<2.5&&i.style.y>10?3:i.style.y;float pulse=floor((.6+.4*sin(_TimeValue*6.2831853/max(.1,period)+angle))*4+.5)/4;if(kind<.5)pulse*=floor(min(1,min(cycle,1-cycle)*8)*3+.5)/3;
 float visibility=i.style.w<0?lerp(1,-i.style.w,_Night):lerp(i.style.w,1,_Night);o.fx=float4(kind,pulse,visibility,cycle);o.color=i.color.rgb*lerp(.4,1,_Awake);o.glyph=floor(i.seed.w+.5);o.pixels=pixels;o.uv=_Floor>.5?float2(i.uv.x,1-i.uv.y):i.uv;return o;}
 float4 frag(v i):SV_Target {float alpha;if(i.fx.x>1.5&&i.fx.x<2.5){if(i.glyph>7.5){float r=length(floor(i.uv*64)/64-.5);alpha=(step(.462,r)-step(.491,r))*i.fx.z*i.fx.y;}else alpha=tex2D(_MainTex,float2((i.uv.x+fmod(i.glyph,8))/8,1-i.uv.y)).a*i.fx.z*i.fx.y;}else{float2 crossPixel=abs(floor(i.uv*i.pixels)-floor(i.pixels*.5));if(i.pixels>2.5&&min(crossPixel.x,crossPixel.y)>.5)discard;alpha=i.fx.z*i.fx.y;}clip(alpha-.02);return float4(FixcelDisplayRGB(i.color*2.1),alpha);}
 ENDCG}}}
