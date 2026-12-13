Shader "Fixcel25D/MoonFountain" {Properties {_SourceInstancedAnchor("Per-card anchor",Float)=0 _SourceSpriteMotion("Source sprite motion",Float)=0 _SourceFocusDither("Source focus reveal",Float)=0 _FocusAnchor("Original anchor",Vector)=(0,0,0,1) _WaterMask("Water mask",2D)="black"{} _MetalMask("Metal mask",2D)="black"{} _MainTex("Original",2D)="white"{} _GlowTex("Emission",2D)="black"{} _NormalTex("Source normal",2D)="bump"{} _SourceDfg("Original DFG",2D)="white"{} _Cutoff("Cutoff",Float)=.1 _SourceFog("Fog",Float)=1 _SourceSide("Side",Float)=2 _FillPass("Sprite pass",Float)=0 _ZWrite("Depth",Int)=1 _Roughness("Source roughness",Float)=1 _Metalness("Source metalness",Float)=0 _HasNormalMap("Normal map enabled",Float)=0 _SourceNormalScale("Normal scale",Vector)=(1,1,0,0) _BuildingWindows("Source windows",Float)=0 _CivicLamp("Source lamp",Float)=0} SubShader {Tags {"Queue"="Geometry"} Cull Off ZWrite [_ZWrite] Pass {CGPROGRAM
#pragma target 3.0
#pragma vertex vert
#pragma fragment frag
#pragma multi_compile_fragment __ FIXCEL_LITE
#define FIXCEL_MOON_FOUNTAIN
#include "ExactStandardPass.cginc"
ENDCG}}}
