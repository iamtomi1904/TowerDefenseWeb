Shader "Fixcel25D/CastSigil" {
 Properties {_MainTex("Ancient rune circle",2D)="white"{} _Opacity("Cast opacity",Float)=1 _Frame("Frame",Float)=0 _Frames("Columns",Float)=1 _DstBlend("Glow blend",Int)=1}
 SubShader {Tags{"Queue"="Transparent" "RenderType"="Transparent"} Cull Off ZWrite Off
 CGINCLUDE
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 sampler2D _MainTex;float4 _MainTex_TexelSize;float _Opacity;
 struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
 v vert(appdata_base i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.texcoord.xy;return o;}
 float4 ink(v i):SV_Target{
  float a=0;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)a=max(a,tex2D(_MainTex,i.uv+float2(x,y)*_MainTex_TexelSize.xy).a);
  return float4(FixcelDisplayRGB(GammaToLinearSpace(float3(.035,.12,.16))),a*_Opacity*.85);
 }
 float4 glow(v i):SV_Target{float4 c=tex2D(_MainTex,i.uv);return float4(FixcelDisplayRGB(GammaToLinearSpace(c.rgb)*1.8),c.a*_Opacity);}
 ENDCG
 Pass{Blend SrcAlpha OneMinusSrcAlpha
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment ink
 ENDCG
 }
 Pass{Blend SrcAlpha One
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment glow
 ENDCG
 }
 }
}
