Shader "Fixcel25D/Sprite" {
 Properties {_HeroReveal("Reveal occluded player",Float)=0 _MainTex("Sprite",2D)="white"{} _GlowTex("Emission",2D)="black"{} _WaterClipEnabled("Clip submerged pixels",Float)=0 _WaterClipHeight("Water plane",Float)=0 }
 SubShader { Tags {"Queue"="AlphaTest" "RenderType"="TransparentCutout"} Cull Off ZWrite On
 Pass { CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 sampler2D _MainTex,_GlowTex;float _WaterClipEnabled,_WaterClipHeight;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float worldY:TEXCOORD1;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.worldY=mul(unity_ObjectToWorld,i.vertex).y;return o;}
 float4 frag(v i):SV_Target{if(_WaterClipEnabled>.5)clip(i.worldY-_WaterClipHeight);float4 c=tex2D(_MainTex,i.uv);clip(c.a-.15);float3 g=tex2D(_GlowTex,i.uv).rgb;c.rgb=c.rgb*lerp(1,.9,_FixcelNight)+g*(.35+_FixcelNight*1.8);c.rgb=FixcelDisplayRGB(FixcelFogRGB(GammaToLinearSpace(c.rgb),i.pos.z,1));return c;}
 ENDCG }
 Pass {
  ZTest Greater ZWrite Off Blend SrcAlpha OneMinusSrcAlpha
  CGPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "UnityCG.cginc"
  #include "DisplayOutput.cginc"
  sampler2D _MainTex;
  float _HeroReveal,_WaterClipEnabled,_WaterClipHeight;
  struct v { float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float worldY:TEXCOORD1; };
  v vert(appdata_base i){
   v o;
   o.pos=_HeroReveal>.5?UnityObjectToClipPos(i.vertex):float4(0,0,0,1);
   o.uv=i.texcoord.xy;
   o.worldY=mul(unity_ObjectToWorld,i.vertex).y;
   return o;
  }
  float4 frag(v i):SV_Target{
   if(_WaterClipEnabled>.5)clip(i.worldY-_WaterClipHeight);
   float4 c=tex2D(_MainTex,i.uv);
   clip(c.a-.15);
   float3 tint=lerp(c.rgb,float3(.42,.87,1),.08);
   return float4(FixcelDisplayRGB(GammaToLinearSpace(tint)),.88);
  }
  ENDCG
 }
 }
}
