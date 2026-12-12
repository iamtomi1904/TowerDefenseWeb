Shader "Fixcel25D/ForestShadow" {
 Properties {_MainTex("Original silhouette",2D)="white"{}}
 SubShader {Tags {"Queue"="Transparent-1" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha Offset -1,-1
 Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 sampler2D _MainTex;float2 _FixcelShadowSlope;float3 _FixcelShadowFocus;float _FixcelShadowOpacity;
 struct a {float4 vertex:POSITION;float2 uv:TEXCOORD0;float3 anchor:TEXCOORD1;};
 struct v {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
 v vert(a i){v o;float3 card=mul(unity_ObjectToWorld,i.vertex).xyz;float3 anchor=mul(unity_ObjectToWorld,float4(i.anchor,1)).xyz;float h=card.y-anchor.y;
 float3 projected=float3(card.x-_FixcelShadowSlope.x*h,anchor.y+.045,card.z+_FixcelShadowSlope.y*h);o.pos=mul(UNITY_MATRIX_VP,float4(projected,1));o.uv=i.uv;
 float2 delta=anchor.xz-_FixcelShadowFocus.xz;if(dot(delta,delta)>2304.)o.pos=float4(2,2,2,1);return o;}
 fixed4 frag(v i):SV_Target{float alpha=tex2D(_MainTex,i.uv).a*_FixcelShadowOpacity;clip(alpha-.05);return fixed4(0,0,0,alpha);}
 ENDCG}}
}
