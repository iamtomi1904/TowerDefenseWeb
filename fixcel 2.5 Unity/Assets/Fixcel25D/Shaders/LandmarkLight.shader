Shader "Fixcel25D/LandmarkLight" {
 Properties {_EffectKind("Source effect",Float)=0}
 SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One
 Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float _EffectKind,_FixcelLakeNight,_FixcelLandmarkNight;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}
 float4 frag(v i):SV_Target{
  if(_EffectKind<.5){float side=1-smoothstep(.02,.5,abs(i.uv.x-.5));float tip=smoothstep(0,.12,i.uv.y)*(1-smoothstep(.8,1,i.uv.y));return float4(.65,.78,1,side*side*tip*_FixcelLakeNight*.22);}
  float r=length((i.uv-.5)*2);float halo=pow(max(0,1-r),2);
  if(_EffectKind<1.5)return float4(.55,.75,1,halo*(.035+_FixcelLakeNight*.42));
  return float4(.45,.88,.92,halo*_FixcelLandmarkNight*.3);
 }
 ENDCG}}
}
