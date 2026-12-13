Shader "Fixcel25D/ExactStandard" {Properties {_BorderSeal("Original border seal",Float)=0 _BorderSealTint("Original seal tint",Color)=(1,1,1,1) _LandmarkGlowEnabled("Original landmark glow",Float)=0 _LandmarkGlowLevels("Source day/night intensity",Vector)=(0,0,0,0) _LandmarkGlowColor("Source emission color",Vector)=(1,1,1,1) _MotherTree("Mother tree actor reveal",Float)=0 _TempleShrine("Temple shrine",Float)=0 _TempleCleanTex("Purified shrine",2D)="white"{} _TempleCleanNormal("Purified normal",2D)="bump"{} _TempleFoam("Temple resin foam",Float)=0 _PurifyUnlit("Unlit purification pillar",Float)=0 _SourceInstancedAnchor("Per-card anchor",Float)=0 _SourceSpriteMotion("Source sprite motion",Float)=0 _SourceFocusDither("Source focus reveal",Float)=0 _FocusAnchor("Original anchor",Vector)=(0,0,0,1) _MainTex("Original",2D)="white"{} _GlowTex("Emission",2D)="black"{} _NormalTex("Source normal",2D)="bump"{} _SourceDfg("Original DFG",2D)="white"{} _Cutoff("Cutoff",Float)=.1 _SourceFog("Fog",Float)=1 _SourceSide("Side",Float)=2 _FillPass("Sprite pass",Float)=0 _ZWrite("Depth",Int)=1 _Roughness("Source roughness",Float)=1 _Metalness("Source metalness",Float)=0 _HasNormalMap("Normal map enabled",Float)=0 _SourceNormalScale("Normal scale",Vector)=(1,1,0,0) _BuildingWindows("Source windows",Float)=0 _BuildingWindowRegionsEnabled("Authored window regions",Float)=0 _BuildingWindowRegionCount("Window region count",Float)=0 _CivicLamp("Source lamp",Float)=0} SubShader {Tags {"Queue"="Geometry"} Cull Off ZWrite [_ZWrite] Pass {Tags {"LightMode"="ForwardBase"} CGPROGRAM
#pragma target 3.0
#pragma multi_compile_fwdbase
#pragma vertex vert
#pragma fragment frag
#pragma multi_compile_fragment __ FIXCEL_LITE
#include "ExactStandardPass.cginc"
ENDCG}} Fallback "VertexLit"}


