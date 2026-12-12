Shader "Hidden/Fixcel25D/WindowRegionProbe" {
 Properties {_MainTex("Source",2D)="white"{} _BuildingWindowRegionsEnabled("Regions",Float)=0 _BuildingWindowRegionCount("Count",Float)=0 _ProbeUv("Sample",Vector)=(.5,.5,0,0)}
 SubShader {Cull Off ZWrite Off ZTest Always Pass {CGPROGRAM
 #pragma target 3.0
 #pragma vertex vert_img
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "../../Shaders/BuildingWindows.cginc"
 sampler2D _MainTex;float2 _ProbeUv;
 float4 frag(v2f_img i):SV_Target{return float4(FixcelWindowEmission(GammaToLinearSpace(tex2D(_MainTex,_ProbeUv).rgb),_ProbeUv,1),1);}
 ENDCG}}
}
