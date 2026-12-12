#ifndef FIXCEL_SOURCE_LANDMARK_GLOW
#define FIXCEL_SOURCE_LANDMARK_GLOW
float _LandmarkGlowEnabled,_FixcelLandmarkNight;float4 _LandmarkGlowLevels,_LandmarkGlowColor;
float3 SourceLandmarkEmission(float3 authored){return _LandmarkGlowEnabled>.5?_LandmarkGlowColor.rgb*lerp(_LandmarkGlowLevels.x,_LandmarkGlowLevels.y,_FixcelLandmarkNight):authored;}
#endif
