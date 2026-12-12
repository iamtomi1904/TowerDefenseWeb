// Generated from terrain-waterfall.ts onBeforeCompile.

   float2 p=floor(poolPoint*8.0)/8.0;float t=_FixcelFallsPhase*.05;
   float radius=length(float2((p.x-2.0)*.78,p.y));
   float crest=1.0-smoothstep(.04,.16,abs(frac(radius*.31-t*.66)-.5));
   float spread=1.0-smoothstep(5.0,30.0,radius);
   float impact=(1.0-smoothstep(2.5,8.5,radius));
   float cells=frac(sin(dot(floor(p*3.0)+floor(t*7.0),float2(12.9898,78.233)))*43758.5453);
   float bubbles=step(.73,cells)*impact;
   float current=step(.90,sin(p.y*3.1+sin(p.x*.28-t*.7)))*(.5+.5*sin(p.x*1.7-t*3.0));
   float foam=clamp(crest*spread*.58+bubbles*.78+current*.18,0.0,1.0);
   diffuseColor.rgb=lerp(diffuseColor.rgb,float3(.86,.97,1.0),foam);
   diffuseColor.a*=clamp(.16+foam*.74,0.0,.88)*(1.0-_FixcelPoolFade*.3);
  