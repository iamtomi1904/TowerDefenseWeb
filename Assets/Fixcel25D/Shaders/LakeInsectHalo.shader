Shader "Fixcel25D/LakeInsectHalo" {SubShader {Tags {"Queue"="Transparent" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float _FixcelLakeNight;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}float4 frag(v i):SV_Target{float r=length((i.uv-.5)*2);return float4(.72,.82,1.,pow(max(0.,1.-r),2.)*_FixcelLakeNight*.28);}
 ENDCG}}}
