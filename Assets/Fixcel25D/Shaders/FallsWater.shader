Shader "Fixcel25D/FallsWater" {Properties {_FallsGrid("Source detail grid",Vector)=(128,80,0,0) _SilverLakeBounds("Source lake ellipse",Vector)=(224,-236,34,26)} SubShader {Tags {"Queue"="Transparent+2" "RenderType"="Transparent"} Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha Pass {CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #pragma target 3.0
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 float2 _FallsGrid;float4 _SilverLakeBounds;float _FixcelFallsPhase,_FixcelFallsFade,_FixcelPoolFade,_FixcelLakeNight;
 struct a{float4 vertex:POSITION;float2 uv:TEXCOORD0;float4 color:COLOR;};struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float2 world:TEXCOORD1;float4 color:COLOR;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.uv=i.uv;o.world=mul(unity_ObjectToWorld,i.vertex).xz*float2(1,-1);o.color=i.color;return o;}
 float4 frag(v i):SV_Target{float4 diffuseColor=i.color;float2 fallsUv=i.uv,fallsWorld=i.world;
 #include "FallsWater.cginc"
 return float4(FixcelDisplayRGB(FixcelFogRGB(max(0,diffuseColor.rgb),i.pos.z,1)),diffuseColor.a);}
 ENDCG}}}
