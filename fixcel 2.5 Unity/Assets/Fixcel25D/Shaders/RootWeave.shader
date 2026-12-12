Shader "Fixcel25D/RootWeave" {
 Properties{_MainTex("Painted root bark",2D)="white"{} _Tint("Preview tint",Color)=(1,1,1,1) _Opacity("Opacity",Float)=1 _ZWrite("Depth",Int)=1}
 SubShader{Tags{"Queue"="Geometry" "RenderType"="Opaque"}Cull Off ZWrite [_ZWrite] Blend SrcAlpha OneMinusSrcAlpha Pass{CGPROGRAM
 #pragma target 3.0
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 #include "DisplayOutput.cginc"
 #include "WeatherAtmosphere.cginc"
 #include "SourceLambert.cginc"
 #include "OutdoorPointLights.cginc"
 sampler2D _MainTex;float _Opacity;float4 _Tint;
 struct a{float4 vertex:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0;};
 struct v{float4 pos:SV_POSITION;float3 normal:TEXCOORD0;float2 uv:TEXCOORD1;float3 world:TEXCOORD2;};
 v vert(a i){v o;o.pos=UnityObjectToClipPos(i.vertex);o.normal=UnityObjectToWorldNormal(i.normal);o.uv=i.uv;o.world=mul(unity_ObjectToWorld,i.vertex).xyz;return o;}
 float4 frag(v i):SV_Target{float3 painted=tex2D(_MainTex,i.uv).rgb,albedo=GammaToLinearSpace(painted),normal=normalize(i.normal);float3 lighting=SourceLambertIrradiance(normal,0)+SourceOutdoorLambert(i.world,normal)+SourceInteriorLambert(i.world,normal);lighting=max(lighting,lerp(float3(.22,.22,.22),float3(.22,.27,.32),_FixcelNight));float sap=saturate((min(painted.g,painted.b)-painted.r)*5);float3 glow=albedo*sap*(.5+.6*_FixcelNight)*(.9+.1*sin(_Time.y*2+i.uv.y*4));return float4(FixcelDisplayRGB(FixcelFogRGB((albedo*lighting+glow)*_Tint.rgb,i.pos.z,1)),_Opacity);}
 ENDCG}}
}
