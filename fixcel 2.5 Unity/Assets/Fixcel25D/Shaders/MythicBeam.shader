Shader "Fixcel25D/MythicBeam" {Properties {_TimeValue("Source time",Float)=0 _Night("Night",Float)=0 _Sweep("Sweep",Float)=0 _Colour("Original colour",Color)=(1,1,1,1)} SubShader {Tags {"Queue"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha One Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 float _TimeValue,_Night,_Sweep;float4 _Colour;struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;return o;}
 float4 frag(v i):SV_Target{float edge=1-abs(i.uv.x*2-1);if(_Sweep>.5)edge=1-min(1,abs(i.uv.x-(.15+.7*(.5-.5*cos(_TimeValue*.785398))))*7);float alpha=floor(edge*4)/4*(1-i.uv.y)*.23*_Night;float breath=floor((.75+.25*sin(_TimeValue*.157))*3+.5)/3;return float4(FixcelDisplayRGB(_Colour.rgb*2.1),alpha*breath);}
 ENDCG}}}
