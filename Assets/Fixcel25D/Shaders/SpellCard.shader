Shader "Fixcel25D/SpellCard" {Properties{_MainTex("Original strip",2D)="white"{} _Tint("Tint",Color)=(1,1,1,1) _Frame("Frame",Float)=0 _Frames("Strip columns",Float)=6 _Opacity("Source opacity",Float)=1 _DstBlend("Destination blend",Int)=10}SubShader{Tags{"Queue"="Transparent" "RenderType"="Transparent"}Cull Off ZWrite Off Blend SrcAlpha [_DstBlend] Pass{CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 float4 _Tint;sampler2D _MainTex;float _Frame,_Frames,_Opacity;
 struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
 v vert(appdata_base i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=float2((i.texcoord.x+_Frame)/_Frames,i.texcoord.y);return o;}
 float4 frag(v i):SV_Target{float4 c=tex2D(_MainTex,i.uv);return float4(FixcelDisplayRGB(GammaToLinearSpace(c.rgb*_Tint.rgb)),c.a*_Opacity*_Tint.a);}
 ENDCG}}}
