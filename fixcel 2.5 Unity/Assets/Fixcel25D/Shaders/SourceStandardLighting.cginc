#ifndef FIXCEL_SOURCE_STANDARD_LIGHTING
#define FIXCEL_SOURCE_STANDARD_LIGHTING
#include "SourceStandardCore.cginc"
#include "SourceLambert.cginc"
#include "OutdoorPointLights.cginc"
sampler2D _SourceDfg;

PhysicalMaterial SourceStandardMaterial(float3 diffuse,float roughness,float metalness,float3 normal,float3 view){
 PhysicalMaterial material=(PhysicalMaterial)0;
 material.diffuseColor=diffuse;material.diffuseContribution=diffuse*(1-metalness);material.metalness=metalness;material.roughness=clamp(roughness,.045,1);material.specularColor=float3(.04,.04,.04);material.specularColorBlended=lerp(material.specularColor,diffuse,metalness);material.specularF90=1;
 #ifndef FIXCEL_LITE
 material.dfg=tex2D(_SourceDfg,float2(material.roughness,saturate(dot(normal,view)))).rg;
 float EssMs=material.dfg.x+material.dfg.y;material.multiScatteringCompensation=1+material.specularColorBlended*(1/EssMs-1);
 #endif
 return material;
}
float3 SourceStandardSingleLight(PhysicalMaterial material,float3 normal,float3 view,float3 direction,float3 color){
 #ifdef FIXCEL_LITE
  return lerp(material.diffuseContribution,material.diffuseColor,.8)*color*(.318309886*saturate(dot(normal,direction)));
 #else
 ReflectedLight reflected=(ReflectedLight)0;IncidentLight light;light.direction=direction;light.color=color;light.visible=true;RE_Direct_Physical(light,0,normal,view,normal,material,reflected);return reflected.directDiffuse+reflected.directSpecular;
 #endif
}
float3 SourceStandardIndirect(PhysicalMaterial material,float3 normal,float3 view,float3 irradiance){
 ReflectedLight reflected=(ReflectedLight)0;RE_IndirectDiffuse_Physical(irradiance,0,normal,view,normal,material,reflected);return reflected.indirectDiffuse;
}
float3 SourceStandardLighting(float3 diffuse,float roughness,float metalness,float3 normal,float3 view,float3 world,float fill,float sunShadow){
 PhysicalMaterial material=SourceStandardMaterial(diffuse,roughness,metalness,normal,view);
 float3 color=SourceStandardSingleLight(material,normal,view,_FixcelSunDirection,lerp(_FixcelSunColor*_FixcelSunIntensity,_FixcelFillColor*_FixcelFillIntensity,fill))*lerp(1,saturate(sunShadow),1-step(.5,fill));
 float3 hemi=lerp(_FixcelHemiGround,_FixcelHemiSky,normal.y*.5+.5)*_FixcelHemiIntensity;color+=SourceStandardIndirect(material,normal,view,hemi);
 // Uniform branch avoids evaluating local light arrays in unlit areas.
 [branch] if(_FixcelOutdoorPointCount>0 || _FixcelLakeFillActive>.5 || _FixcelInteriorPointCount>0 ||
             _FixcelStationPointCount>0 || _FixcelSpellLightActive>.5 || _FixcelBeaconLightActive>.5 ||
             _FixcelTowerRelicPointCount>0){
 [unroll]for(int i=0;i<3;i++){if(i>=_FixcelOutdoorPointCount)break;float3 delta=_FixcelOutdoorPointPosition[i].xyz-world;float d=length(delta);float3 lightColor=_FixcelOutdoorPointColor[i].rgb*SourcePointAttenuation(d,_FixcelOutdoorPointPosition[i].w,_FixcelOutdoorPointColor[i].w);color+=SourceStandardSingleLight(material,normal,view,delta/max(d,1e-10),lightColor);}
 if(_FixcelLakeFillActive>.5){float3 delta=_FixcelLakeFillPosition.xyz-world;float d=length(delta);float3 lightColor=_FixcelLakeFillColor.rgb*SourcePointAttenuation(d,_FixcelLakeFillPosition.w,_FixcelLakeFillColor.w);color+=SourceStandardSingleLight(material,normal,view,delta/max(d,1e-10),lightColor);}
 [unroll]for(int j=0;j<8;j++){if(j>=_FixcelInteriorPointCount)break;float3 delta=_FixcelInteriorPointPosition[j].xyz-world;float d=length(delta);float3 lightColor=_FixcelInteriorPointColor[j].rgb*SourcePointAttenuation(d,_FixcelInteriorPointPosition[j].w,_FixcelInteriorPointColor[j].w);color+=SourceStandardSingleLight(material,normal,view,delta/max(d,1e-10),lightColor);}
 [unroll]for(int k=0;k<8;k++){if(k>=_FixcelStationPointCount)break;float3 delta=_FixcelStationPointPosition[k].xyz-world;float d=length(delta);float3 lightColor=_FixcelStationPointColor[k].rgb*SourcePointAttenuation(d,_FixcelStationPointPosition[k].w,_FixcelStationPointColor[k].w);color+=SourceStandardSingleLight(material,normal,view,delta/max(d,1e-10),lightColor);}
 if(_FixcelSpellLightActive>.5){float3 delta=_FixcelSpellLightPosition.xyz-world;float d=length(delta);float3 lightColor=_FixcelSpellLightColor.rgb*SourcePointAttenuation(d,_FixcelSpellLightPosition.w,_FixcelSpellLightColor.w);color+=SourceStandardSingleLight(material,normal,view,delta/max(d,1e-10),lightColor);}
 if(_FixcelBeaconLightActive>.5&&fill<.5){float3 delta=_FixcelBeaconLightPosition.xyz-world;float d=length(delta);float3 lightColor=_FixcelBeaconLightColor.rgb*SourcePointAttenuation(d,_FixcelBeaconLightPosition.w,_FixcelBeaconLightColor.w);color+=SourceStandardSingleLight(material,normal,view,delta/max(d,1e-10),lightColor);}
 [unroll]for(int r=0;r<3;r++){if(r>=_FixcelTowerRelicPointCount)break;float3 delta=_FixcelTowerRelicPointPosition[r].xyz-world;float d=length(delta);float3 lightColor=_FixcelTowerRelicPointColor[r].rgb*SourcePointAttenuation(d,_FixcelTowerRelicPointPosition[r].w,_FixcelTowerRelicPointColor[r].w);color+=SourceStandardSingleLight(material,normal,view,delta/max(d,1e-10),lightColor);}
 }
 // Stylized moonlight fill: retain color readability without washing out authored emissive landmarks.
 color+=material.diffuseContribution*(saturate(_FixcelNight)*.68);
 return color;
}
#endif


