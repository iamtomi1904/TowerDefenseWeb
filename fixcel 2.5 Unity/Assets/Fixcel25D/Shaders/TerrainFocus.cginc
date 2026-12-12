#ifndef FIXCEL_TERRAIN_FOCUS
#define FIXCEL_TERRAIN_FOCUS
// terrain-materials.ts terrainFocus + sprite-lighting.ts updateSpriteFocus.
// Screen radii 1.05/1.4 world units, min 8/12 pixels; keep terrain outside
// the small foreground ellipse fully opaque.
float4 _FixcelFocusHero;
void SourceTerrainFocusClip(float3 world,float2 pixel){
 if(_FixcelFocusHero.w<.5||unity_OrthoParams.w<.5)return;
 float3 view=mul(UNITY_MATRIX_V,float4(world,1)).xyz;
 float3 hero=mul(UNITY_MATRIX_V,float4(_FixcelFocusHero.xyz,1)).xyz;
 float units=2./max(.000001,abs(UNITY_MATRIX_P._m11)*_ScreenParams.y);
 float2 radius=max(float2(1.05,1.4),float2(8,12)*units);
 float2 delta=(view.xy-hero.xy-float2(0,1.15))/radius;
 #if UNITY_UV_STARTS_AT_TOP
 if(_ProjectionParams.x>0)pixel.y=_ScreenParams.y-pixel.y;
 #endif
 if(view.z>hero.z+.7&&dot(delta,delta)<1&&fmod(floor(pixel.x)+floor(pixel.y),3)<2)discard;
}
#endif
