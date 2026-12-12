#ifndef FIXCEL_BUILDING_WINDOWS
#define FIXCEL_BUILDING_WINDOWS
float _FixcelBuildingWindows,_FixcelCivicNight;
float _BuildingWindowRegionsEnabled,_BuildingWindowRegionCount;
float4 _BuildingWindowRegions[32];
float3 FixcelWindowEmission(float3 linearColor,float2 uv,float enabled){
 if(enabled<.5||_FixcelBuildingWindows<.5)return 0;
 if(_BuildingWindowRegionsEnabled>.5){
  float2 paper=float2(uv.x,1-uv.y);float inside=0;
  for(int i=0;i<32;i++){if(i>=_BuildingWindowRegionCount)break;float4 r=_BuildingWindowRegions[i];inside=max(inside,step(r.x,paper.x)*step(r.y,paper.y)*step(paper.x,r.z)*step(paper.y,r.w));}
  if(inside<.5)return 0;
 }else if(uv.y>=.48)return 0;
 float pane=step(.52,linearColor.r)*step(.28,linearColor.g)*step(linearColor.b*2.4,linearColor.g)*step(linearColor.r*.45,linearColor.g)*(1-step(.22,linearColor.b));
 return float3(1,.62,.18)*pane*2.3;
}
#endif
