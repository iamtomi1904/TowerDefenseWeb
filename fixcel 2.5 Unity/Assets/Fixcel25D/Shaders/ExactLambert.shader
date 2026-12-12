Shader "Fixcel25D/ExactLambert" {Properties {_LandmarkGlowEnabled("Original landmark glow",Float)=0 _LandmarkGlowLevels("Source day/night intensity",Vector)=(0,0,0,0) _LandmarkGlowColor("Source emission color",Vector)=(1,1,1,1) _MainTex("Original",2D)="white"{} _GlowTex("Emission",2D)="white"{} _Cutoff("Cutoff",Float)=.1 _SourceFog("Fog",Float)=1 _SourceSide("Side",Float)=2 _FillPass("Object pass",Float)=0 _ZWrite("Depth",Int)=1} SubShader {Tags {"Queue"="Geometry"} Cull Off ZWrite [_ZWrite] Pass {Tags {"LightMode"="ForwardBase"} CGPROGRAM
 #pragma target 3.0
 #pragma multi_compile_fwdbase
 #pragma vertex vert
 #pragma fragment frag
 #include "ExactLambertPass.cginc"
 ENDCG}} Fallback "VertexLit"}

