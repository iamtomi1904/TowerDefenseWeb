#ifndef FIXCEL_OUTDOOR_POINT_LIGHTS
#define FIXCEL_OUTDOOR_POINT_LIGHTS
float _FixcelBeaconLightActive;float4 _FixcelBeaconLightPosition,_FixcelBeaconLightColor;
float _FixcelLakeFillActive;float4 _FixcelLakeFillPosition,_FixcelLakeFillColor;
int _FixcelTowerRelicPointCount;float4 _FixcelTowerRelicPointPosition[3],_FixcelTowerRelicPointColor[3];
int _FixcelOutdoorPointCount;float4 _FixcelOutdoorPointPosition[3],_FixcelOutdoorPointColor[3];
int _FixcelStationPointCount;float4 _FixcelStationPointPosition[8],_FixcelStationPointColor[8];
float _FixcelSpellLightActive;float4 _FixcelSpellLightPosition,_FixcelSpellLightColor;
float SourcePointAttenuation(float distance,float cutoff,float decay){
 [branch] if(cutoff>0 && distance>=cutoff)return 0.;
 float falloff=1./max(decay==2.?distance*distance:pow(distance,decay),.01);if(cutoff>0){float d=distance/cutoff;float window=saturate(1.-d*d*d*d);falloff*=window*window;}return falloff;}
float _FixcelInteriorPointCount;
float4 _FixcelInteriorPointPosition[8],_FixcelInteriorPointColor[8];
float3 SourceInteriorLambert(float3 world,float3 normal){float3 result=0;[unroll]for(int j=0;j<8;j++){if(j>=_FixcelInteriorPointCount)break;float3 delta=_FixcelInteriorPointPosition[j].xyz-world;float d=length(delta);result+=saturate(dot(normal,delta/max(d,1e-10)))*_FixcelInteriorPointColor[j].rgb*SourcePointAttenuation(d,_FixcelInteriorPointPosition[j].w,_FixcelInteriorPointColor[j].w);}return result*.3183098861837907;}
float3 SourceOutdoorLambert(float3 world,float3 normal,float fill){float3 irradiance=0;[unroll]for(int i=0;i<3;i++){if(i>=_FixcelOutdoorPointCount)break;float3 delta=_FixcelOutdoorPointPosition[i].xyz-world;float distance=length(delta);float3 direction=delta/max(distance,1e-10);irradiance+=saturate(dot(normal,direction))*_FixcelOutdoorPointColor[i].rgb*SourcePointAttenuation(distance,_FixcelOutdoorPointPosition[i].w,_FixcelOutdoorPointColor[i].w);}if(_FixcelLakeFillActive>.5){float3 delta=_FixcelLakeFillPosition.xyz-world;float d=length(delta);irradiance+=saturate(dot(normal,delta/max(d,1e-10)))*_FixcelLakeFillColor.rgb*SourcePointAttenuation(d,_FixcelLakeFillPosition.w,_FixcelLakeFillColor.w); }if(_FixcelSpellLightActive>.5){float3 delta=_FixcelSpellLightPosition.xyz-world;float d=length(delta);irradiance+=saturate(dot(normal,delta/max(d,1e-10)))*_FixcelSpellLightColor.rgb*SourcePointAttenuation(d,_FixcelSpellLightPosition.w,_FixcelSpellLightColor.w);}[unroll]for(int k=0;k<8;k++){if(k>=_FixcelStationPointCount)break;float3 delta=_FixcelStationPointPosition[k].xyz-world;float d=length(delta);irradiance+=saturate(dot(normal,delta/max(d,1e-10)))*_FixcelStationPointColor[k].rgb*SourcePointAttenuation(d,_FixcelStationPointPosition[k].w,_FixcelStationPointColor[k].w);}if(_FixcelBeaconLightActive>.5&&fill<.5){float3 delta=_FixcelBeaconLightPosition.xyz-world;float d=length(delta);irradiance+=saturate(dot(normal,delta/max(d,1e-10)))*_FixcelBeaconLightColor.rgb*SourcePointAttenuation(d,_FixcelBeaconLightPosition.w,_FixcelBeaconLightColor.w);}[unroll]for(int r=0;r<3;r++){if(r>=_FixcelTowerRelicPointCount)break;float3 delta=_FixcelTowerRelicPointPosition[r].xyz-world;float d=length(delta);irradiance+=saturate(dot(normal,delta/max(d,1e-10)))*_FixcelTowerRelicPointColor[r].rgb*SourcePointAttenuation(d,_FixcelTowerRelicPointPosition[r].w,_FixcelTowerRelicPointColor[r].w);}return irradiance*.3183098861837907;}
float3 SourceOutdoorLambert(float3 world,float3 normal){return SourceOutdoorLambert(world,normal,0);}
#endif


