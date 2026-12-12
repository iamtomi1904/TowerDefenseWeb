#ifndef FIXCEL_SOURCE_MOON_FOUNTAIN
#define FIXCEL_SOURCE_MOON_FOUNTAIN
sampler2D _WaterMask,_MetalMask;float _FixcelFountainTime,_FixcelFountainNight;
float4 SourceFountainSample(float2 artUV){
 float4 sampled=tex2D(_MainTex,artUV);sampled.rgb=GammaToLinearSpace(sampled.rgb);
 float goldMask=tex2D(_MetalMask,artUV).r;float2 goldPixel=floor(artUV*384.);float goldTick=floor(_FixcelFountainTime*10.);
 float goldSweep=pow(max(0.,1.-abs(frac((goldPixel.x+goldPixel.y*.65)/170.-goldTick/70.)-.5)*2.),18.);
 float goldGlint=step(.985,frac(sin(dot(goldPixel,float2(12.9898,78.233)))*43758.5453))*pow(max(0.,sin(goldTick*.2+goldPixel.x)),12.);
 sampled.rgb+=goldMask*float3(1.,.76,.28)*(goldSweep*.38+goldGlint*.55);
 float waterMask=tex2D(_WaterMask,artUV).r;if(waterMask>.5){float tick=floor(_FixcelFountainTime*12.);float2 flowUV=artUV+float2(fmod(tick,5.),fmod(tick*2.,7.))/384.;if(tex2D(_WaterMask,flowUV).r>.5)sampled.rgb=GammaToLinearSpace(tex2D(_MainTex,flowUV).rgb);float ripple=step(.78,frac(length((artUV-float2(.5,.29))*float2(1.,2.))*42.-_FixcelFountainTime*1.4));sampled.rgb=lerp(sampled.rgb,float3(.58,.93,1.),ripple*.42);}
 return sampled;
}
float3 SourceFountainEmission(float2 artUV,float3 sampled){
 float waterMask=tex2D(_WaterMask,artUV).r;float moonFlow=step(.75,frac(artUV.y*130.+artUV.x*38.-_FixcelFountainTime*2.4));
 return waterMask*(float3(.03,.28,.4)*(.15+_FixcelFountainNight*.6)+float3(.15,.5,.6)*moonFlow*(.1+_FixcelFountainNight*.2))+sampled*_FixcelFountainNight*.2;
}
#endif
