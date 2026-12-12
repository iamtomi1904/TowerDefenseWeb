#ifndef FIXCEL_SOURCE_LAMBERT
#define FIXCEL_SOURCE_LAMBERT
float3 _FixcelSunDirection,_FixcelSunColor,_FixcelHemiSky,_FixcelHemiGround,_FixcelFillColor;float _FixcelSunIntensity,_FixcelHemiIntensity,_FixcelFillIntensity;
float3 SourceLambertIrradianceShadow(float3 normal,float fill,float sunShadow){float3 direct=lerp(_FixcelSunColor*_FixcelSunIntensity,_FixcelFillColor*_FixcelFillIntensity,fill);float3 hemi=lerp(_FixcelHemiGround,_FixcelHemiSky,normal.y*.5+.5)*_FixcelHemiIntensity;float visibility=lerp(1,saturate(sunShadow),1-step(.5,fill));return (hemi+saturate(dot(normal,_FixcelSunDirection))*direct*visibility)*.3183098861837907;}
float3 SourceLambertIrradiance(float3 normal,float fill){return SourceLambertIrradianceShadow(normal,fill,1);}
#endif
