#ifndef FIXCEL_WEATHER_ATMOSPHERE
#define FIXCEL_WEATHER_ATMOSPHERE
float _FixcelFogActive,_FixcelFogNear,_FixcelFogFar,_FixcelCloudTime,_FixcelCloudCoverage;float3 _FixcelFogColor;
float FixcelCloudShade(float2 world){float2 p=world*.027+float2(_FixcelCloudTime*.009,_FixcelCloudTime*.004);float shade=sin(p.x+sin(p.y*.7))*sin(p.y*.85+cos(p.x*.6));return 1-smoothstep(.12,.72,shade)*_FixcelCloudCoverage*.15;}
float3 FixcelFogAtDistance(float3 color,float depth,float enabled){return lerp(color,_FixcelFogColor,smoothstep(_FixcelFogNear,_FixcelFogFar,depth)*enabled*_FixcelFogActive);}
float3 FixcelFogRGB(float3 color,float depth,float enabled){float distance=LinearEyeDepth(depth);if(unity_OrthoParams.w>.5){
 #if defined(UNITY_REVERSED_Z)
 depth=1-depth;
 #endif
 distance=lerp(_ProjectionParams.y,_ProjectionParams.z,depth);}
 return FixcelFogAtDistance(color,distance,enabled);}
#endif
