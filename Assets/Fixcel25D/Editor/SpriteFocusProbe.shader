Shader "Hidden/Fixcel25D/SpriteFocusProbe" {Properties{_SourceFocusDither("Mode",Float)=1 _FocusAnchor("Anchor",Vector)=(0,0,0,1)}SubShader{Cull Off ZWrite On Pass{CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "../Shaders/SpriteFocus.cginc"
 struct v{float4 pos:SV_POSITION;float3 world:TEXCOORD0;};
 v vert(float4 vertex:POSITION){v o;o.world=mul(unity_ObjectToWorld,vertex).xyz;o.pos=UnityObjectToClipPos(vertex);return o;}
 float4 frag(v i):SV_Target{SourceFocusClip(i.world,i.pos.xy);return 1;}
 ENDCG}}}
