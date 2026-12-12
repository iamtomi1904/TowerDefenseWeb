#ifndef FIXCEL_SPRITE_FOCUS
#define FIXCEL_SPRITE_FOCUS
float _SourceFocusDither;float4 _FocusAnchor,_FixcelFocusHero;int _FixcelVillageFocusCount;float4 _FixcelVillageFocus[12];
void SourceFocusClip(float3 world,float2 pixel,float3 anchorWorld){
 if(_SourceFocusDither<.5)return;float3 view=mul(UNITY_MATRIX_V,float4(world,1)).xyz;bool reveal=false;
 [unroll]for(int i=0;i<12;i++){if(i>=_FixcelVillageFocusCount||_SourceFocusDither>1.5)break;float3 person=_FixcelVillageFocus[i].xyz;float2 delta=(view.xy-person.xy)/float2(.85,1.25);if(view.z>person.z+.15&&dot(delta,delta)<1)reveal=true;}
 if(_FixcelFocusHero.w>.5&&unity_OrthoParams.w>.5){float3 hero=mul(UNITY_MATRIX_V,float4(_FixcelFocusHero.xyz,1)).xyz;float anchor=mul(UNITY_MATRIX_V,float4(anchorWorld,1)).z;float units=2*unity_OrthoParams.y/_ScreenParams.y;float2 radius=max(float2(1.05,1.4),float2(8,12)*units);float2 delta=(view.xy-hero.xy-float2(0,1.15))/radius;if(anchor>hero.z+.1&&dot(delta,delta)<1)reveal=true;}
 #if UNITY_UV_STARTS_AT_TOP
 if(_ProjectionParams.x>0)pixel.y=_ScreenParams.y-pixel.y;
 #endif
 if(reveal&&fmod(floor(pixel.x)+floor(pixel.y),3)<2)discard;
}
void SourceFocusClip(float3 world,float2 pixel){SourceFocusClip(world,pixel,_FocusAnchor.xyz);}
#endif
