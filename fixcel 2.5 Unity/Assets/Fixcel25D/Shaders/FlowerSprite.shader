Shader "Fixcel25D/FlowerSprite" {
 Properties { _MainTex("Sprite",2D)="white"{} _GlowTex("Emission",2D)="black"{} _NormalTex("Sprite normal",2D)="bump"{} _HasNormalMap("Normal enabled",Float)=0 _SourceDfg("Source DFG",2D)="white"{} }
 SubShader { Tags {"Queue"="AlphaTest" "RenderType"="TransparentCutout"} Cull Off ZWrite On
  Pass { Tags {"LightMode"="ForwardBase"} CGPROGRAM
   #pragma target 3.0
   #pragma multi_compile_fwdbase
   #pragma vertex vert
   #pragma fragment frag
#pragma multi_compile_fragment __ FIXCEL_LITE
   #include "UnityCG.cginc"
   #include "DisplayOutput.cginc"
   #include "WeatherAtmosphere.cginc"
   #include "SourceStandardLighting.cginc"
 sampler2D _MainTex,_GlowTex,_NormalTex;float _HasNormalMap,_FixcelSpriteTime;
   struct a{float4 vertex:POSITION;float3 normal:NORMAL;float4 tangent:TANGENT;float2 uv:TEXCOORD0;float4 phase:TEXCOORD1;float4 color:COLOR;};
   struct v{float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 phase:TEXCOORD1;float4 color:COLOR;float3 normal:TEXCOORD2;float3 tangent:TEXCOORD3;float3 world:TEXCOORD4;};
   v vert(a i){v o;float3 p=i.vertex.xyz;float tip=saturate(i.uv.y);p.x+=floor(sin(_FixcelSpriteTime*.65+i.phase.x+mul(unity_ObjectToWorld,i.vertex).x*.07)*3.)/3.*.12*tip*tip;o.pos=UnityObjectToClipPos(float4(p,1));o.uv=i.uv;o.phase=i.phase;o.color=i.color;o.normal=UnityObjectToWorldNormal(i.normal);o.tangent=UnityObjectToWorldDir(i.tangent.xyz);o.world=mul(unity_ObjectToWorld,float4(p,1)).xyz;return o;}
   float4 frag(v i,float face:VFACE):SV_Target{float2 sampleUV=i.uv;
    if(i.phase.z>=0){
     float slot=round(i.phase.z);
     float2 cell=float2(fmod(slot,4.),floor(slot/4.));
     sampleUV=(cell+clamp(i.uv,.5/320.,319.5/320.))*.25;
    }
    float4 c=tex2D(_MainTex,sampleUV);clip(c.a-.15);c.rgb*=i.color.rgb;float3 baseNormal=normalize(i.normal)*(face>=0?1:-1);float3 tangent=normalize(i.tangent-baseNormal*dot(baseNormal,i.tangent));float3 bitangent=normalize(cross(baseNormal,tangent))*(-1.);if(_HasNormalMap>.5){float3 mapNormal=tex2D(_NormalTex,i.uv).xyz*2.-1.;baseNormal=normalize(tangent*mapNormal.x+bitangent*mapNormal.y+baseNormal*mapNormal.z);}float3 view=unity_OrthoParams.w>.5?normalize(UNITY_MATRIX_V[2].xyz):normalize(_WorldSpaceCameraPos-i.world);float3 diffuse=GammaToLinearSpace(c.rgb)*lerp(1.,.76,_FixcelNight);float3 lit=SourceStandardLighting(diffuse,1.,0.,baseNormal,view,i.world,0.,1.);float3 glow=GammaToLinearSpace(tex2D(_GlowTex,i.uv).rgb);float petal=max(step(c.g*1.08,c.b),step(c.g*1.15,c.r));float phase=frac(_FixcelSpriteTime/1.7+i.phase.x/6.2831853);float flash=floor(smoothstep(.76,.87,phase)*(1.-smoothstep(.9,1.,phase))*4.+.5)/4.;float glint=step(abs(i.uv.x-.5),.025)*step(abs(i.uv.y-.78),.025);lit+=glow*(.35+_FixcelNight*1.8);lit+=diffuse*petal*.22+float3(.8,1.12,1.4)*flash*i.phase.y*glint*(.35+.65*_FixcelNight);return float4(FixcelDisplayRGB(FixcelFogRGB(max(0,lit),i.pos.z,1)),c.a);}
  ENDCG }
 }
}
