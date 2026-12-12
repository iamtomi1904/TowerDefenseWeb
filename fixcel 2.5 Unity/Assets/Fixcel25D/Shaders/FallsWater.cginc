// Generated from terrain-waterfall.ts onBeforeCompile.

      float lane=floor(fallsUv.x*_FallsGrid.x);
      float cell=floor((fallsUv.y*_FallsGrid.y-_FixcelFallsPhase)+fmod(lane*5.,17.));
      float fleck=step(.82,frac(sin(lane*28.31+cell*11.7)*43758.54));
      float ribbon=step(.56,frac(lane*.613))*step(1.,fallsUv.y);
      diffuseColor.rgb=lerp(diffuseColor.rgb,float3(.72,.93,.96),min(.8,ribbon*.28+fleck*.44));
      float glint=step(.972,frac(sin(lane*61.17+cell*83.13)*18273.19));
      float twinkle=step(.7,sin(_FixcelFallsPhase*2.2+lane*1.73+cell));
      diffuseColor.rgb += float3(.65,.74,.85)*glint*twinkle;
      float lakeRadius=length((fallsWorld-_SilverLakeBounds.xy)/_SilverLakeBounds.zw);
      float calmLake=1.0-step(1.0,lakeRadius);
      // Static pixel tones describe depth without introducing flowing lake patterns.
      float2 lakeCell=floor(fallsWorld*4.0);
      float lakeGrain=frac(sin(dot(lakeCell,float2(127.1,311.7)))*43758.5453);
      float lakeShelf=step(.64,lakeRadius)*.22+step(.88,lakeRadius)*.35;
      float3 stillWater=lerp(float3(.08,.30,.38),float3(.22,.48,.51),lakeShelf);
      stillWater+=(step(.84,lakeGrain)-step(lakeGrain,.16))*.008;
      // Quiet depth bands and broken silver shoreline reflections, no fast lake current.
      float shore= smoothstep(.79,.99,lakeRadius);
      float shoreLine=step(.92,lakeRadius)*step(lakeRadius,.98)*step(.44,lakeGrain);
      float reflection=step(.965,sin(fallsWorld.y*2.7+sin(fallsWorld.x*.35)))*step(.90,lakeGrain);
      stillWater+=float3(.14,.18,.18)*shore+float3(.20,.23,.22)*shoreLine;
      stillWater+=float3(.17,.20,.21)*reflection;
      float2 currentCell=floor(fallsWorld*8.)/8.;
      float currentLine=step(.94,sin(currentCell.y*4.+sin(currentCell.x*.31)))*step(.62,sin(currentCell.x*.9-_FixcelFallsPhase*.16));
      diffuseColor.rgb=lerp(diffuseColor.rgb,float3(.74,.90,.92),currentLine*.3*(1.-calmLake));
      diffuseColor.rgb=lerp(diffuseColor.rgb,stillWater,calmLake);
      diffuseColor.rgb+=float3(.10,.15,.22)*calmLake*_FixcelLakeNight;
      diffuseColor.a *= lerp(lerp(.91,.29,_FixcelFallsFade),.98,calmLake);
      