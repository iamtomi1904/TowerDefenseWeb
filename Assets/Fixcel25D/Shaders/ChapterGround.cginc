// Ported from terrain-materials.ts: original family blending, silver petals and runic worn stone.
float glmod(float x,float d){return x-d*floor(x/d);}
float4 SampleMain(float2 uv){float4 c=tex2D(_MainTex,uv);c.rgb=GammaToLinearSpace(c.rgb);return c;}
float3 ChapterGroundColor(float3 baseColor,float2 vSurfaceUV,float2 vSurfaceMix,float vSurfaceTile,float vSurfaceBlend,float3 vSurfaceTint,float2 vSurfaceWorld,out float3 emission){
float4 diffuseColor=float4(baseColor,1);float ruinGroundNight=_FixcelLakeNight,ruinGroundTime=_FixcelStoryTime;
      float3 ruinRadiance=float3(0.,0.,0.);
      
        float2 localUV=clamp(vSurfaceUV,float2(0.015625,0.015625),float2(0.984375,0.984375))*0.25;
        float surfaceIndex=floor(vSurfaceTile+0.5);
        float tile=glmod(surfaceIndex,8.0);
        float family=floor(surfaceIndex/8.0);
        float column=glmod(tile,4.0);
        float4 grassTex=SampleMain(localUV+float2(column,floor(tile/4.0))*0.25);
        float4 soilTex=SampleMain(localUV+float2(column,2.0)*0.25);
        float4 rockTex=SampleMain(localUV+float2(column,3.0)*0.25);
        float4 sampledDiffuseColor=lerp(grassTex,soilTex,clamp(vSurfaceMix.x,0.0,1.0));
        sampledDiffuseColor=lerp(sampledDiffuseColor,rockTex,clamp(vSurfaceMix.y,0.0,1.0));
        float edge=min(min(vSurfaceUV.x,1.0-vSurfaceUV.x),min(vSurfaceUV.y,1.0-vSurfaceUV.y));
        float grid=1.0-smoothstep(0.012,0.028,edge);
        sampledDiffuseColor.rgb*=lerp(1.0,0.83,grid);
        diffuseColor*=sampledDiffuseColor;
        if(family>0.0){
          float2 tileUV=(clamp(vSurfaceUV,float2(.016,.016),float2(.984,.984))+float2(column,8.0-(family==9.0?2.0:family==8.0?4.0:family)))*float2(.25,.125);
          float3 chapterColor=GammaToLinearSpace(tex2D(_ChapterAtlas,tileUV).rgb)*vSurfaceTint;
          float ruinKeep=1.0;
          if(family==9.0){
            // Each monument has an authored court, rather than a generic stone field.
            float2 court=float2(0.,0.);float courtRadius=1000.,courtKind=0.;
            {float2 d=vSurfaceWorld-float2(-268.0,-260.0);float r=length(d/float2(24.0,22.0));if(r<courtRadius){courtRadius=r;court=d;courtKind=0.0;}}
{float2 d=vSurfaceWorld-float2(380.0,-360.0);float r=length(d/float2(18.0,16.0));if(r<courtRadius){courtRadius=r;court=d;courtKind=1.0;}}
{float2 d=vSurfaceWorld-float2(142.0,-19.0);float r=length(d/float2(9.0,23.0));if(r<courtRadius){courtRadius=r;court=d;courtKind=2.0;}}
{float2 d=vSurfaceWorld-float2(-200.0,-420.0);float r=length(d/float2(28.0,25.0));if(r<courtRadius){courtRadius=r;court=d;courtKind=3.0;}}
            float2 stoneCell=floor(court/4.2),p=frac(court/4.2);
            float seed=glmod(glmod(stoneCell.x,251.)*37.+glmod(stoneCell.y,251.)*101.+glmod(stoneCell.x*stoneCell.y,251.)*13.,251.)/251.;
            float turn=floor(seed*13.0);if(glmod(turn,2.0)>0.5)p=p.yx;if(glmod(turn,4.0)>1.5)p.x=1.-p.x;
            // Displaced exterior fragments; preserve the old grid in the inner foundation.
            float outer=step(.65,courtRadius);
            p+=outer*float2(sin(seed*43.),cos(seed*31.))*.075;
            p=floor(p*64.)/64.;
            float portion=seed<.57?1.:seed<.81?.5:seed<.97?1./3.:0.;
            if(courtRadius<.36)portion=seed<.86?1.:.5;
            float chip=sin(floor(p.y*13.)*2.17+seed*19.)*.024;
            float stoneEdge=min(min(p.x-.035,p.y-.035),min(portion-.035-p.x-chip,.965-p.y));
            float slab=step(0.,stoneEdge);
            float grain=frac(sin(dot(floor(vSurfaceWorld*9.),float2(12.9,78.2)))*43758.54);
            float stain=.5+.5*sin(p.x*5.+sin(p.y*7.+seed*9.));
            float3 stone=lerp(float3(.43,.46,.45),float3(.65,.67,.62),seed*.42+stain*.35);
            // Light worn lip and recessed broken edge make every surviving piece legible.
            float lip=(1.-step(.042,stoneEdge))*slab;
            stone=lerp(stone,float3(.75,.75,.66),lip*.55);
            stone=lerp(stone,float3(.66,.69,.72),step(2.5,courtKind)*.38);
            // A restrained moss-green cast belongs to the stone, not just its joints.
            stone=lerp(stone,stone*float3(.88,1.02,.84),.32);
            stone*=.98+grain*.025;
            float crackLine=abs(p.y-(.22+p.x*.52+sin(floor(p.x*18.)*.91+seed*11.)*.028));
            float branch=abs(p.x-(.67-p.y*.24));
            float crack=(1.-step(.014,crackLine))*step(.24,seed);
            crack=max(crack,(1.-step(.012,branch))*step(.57,p.y)*step(.64,seed));
            stone=lerp(stone,float3(.20,.24,.23),crack*.8);
            // Fragments of an old inset border and diamond carving, rubbed away in places.
            float2 inset=abs(p-.5);
            float border=1.-step(.013,abs(max(inset.x,inset.y)-.32));
            float diamond=1.-step(.016,abs(inset.x+inset.y-.21));
            float worn=step(.23,grain)*step(.7,seed)*step(.52,portion);
            // One readable old glyph on EVERY surviving slab, including half/third pieces.
            // Fit its strokes to the remaining stone instead of cutting the entire glyph away.
            float2 glyph=float2((p.x-.5*portion)/max(.12,portion-.12),(p.y-.5)/.8);
            float glyphKind=glmod(floor(seed*31.),6.);
            float stem=(1.-step(.027,abs(glyph.x)))*step(abs(glyph.y),.30);
            float crown=(1.-step(.025,abs(abs(glyph.x)+abs(glyph.y-.12)-.19)))*step(-.04,glyph.y);
            float crossbar=(1.-step(.025,abs(glyph.y+.08)))*step(abs(glyph.x),.20);
            float fork=(1.-step(.027,abs(abs(glyph.x)-(glyph.y+.25)*.64)))*step(-.25,glyph.y)*step(glyph.y,.13);
            float eye=(1.-step(.025,abs(abs(glyph.x)+abs(glyph.y)-.24)));
            float runic=stem;
            if(glyphKind<1.)runic=max(stem,crown);
            else if(glyphKind<2.)runic=max(stem,crossbar);
            else if(glyphKind<3.)runic=max(stem,fork);
            else if(glyphKind<4.)runic=max(eye,crossbar);
            else if(glyphKind<5.)runic=max(crown,fork);
            else runic=max(stem,max(crown,crossbar));
            runic*=step(abs(glyph.x),.33)*step(abs(glyph.y),.34)*slab*(1.-crack);
            stone=lerp(stone,float3(.29,.35,.34),max(border,diamond)*worn*.64);
            float pit=step(.975,grain)*step(.06,stoneEdge);
            stone=lerp(stone,float3(.30,.33,.30),pit*.55);
            // Old mortar and tiny rubble remain visible in missing halves/thirds.
            float3 mortar=lerp(float3(.24,.27,.25),float3(.36,.38,.33),stain);
            float rubble=step(.84,grain)*step(.08,p.x)*step(.08,p.y);
            mortar=lerp(mortar,float3(.49,.51,.45),rubble*.65);
            chapterColor=lerp(mortar,stone,slab);
            float moss=(1.-smoothstep(.0,.11,max(0.,stoneEdge)))*step(.43,stain)*step(.35,grain);
            chapterColor=lerp(chapterColor,float3(.28,.35,.23),moss*.48);
            // Broken concentric foundations, compass rays and moon crescents are sized
            // for the whole landmark, so the former architecture reads from a distance.
            float2 design=floor(court*12.)/12.;
            float ringRadius=length(design),azimuth=atan2(design.y,design.x);
            float band=1.-step(.48,abs(ringRadius-15.));
            float innerBand=1.-step(.30,abs(ringRadius-10.8));
            float sectors=step(.16,frac(azimuth*1.2732395+seed*.035));
            float carving=max(band,innerBand)*sectors;
            float ringLip=(1.-step(.10,abs(ringRadius-15.48)))*sectors;
            if(courtKind<.5){
              float square=max(abs(design.x),abs(design.y));
              carving=max(1.-step(.35,abs(square-14.)),1.-step(.22,abs(square-9.8)));
              ringLip=1.-step(.10,abs(square-14.35));
            }
            if(courtKind>1.5&&courtKind<2.5){
              carving=(1.-step(.30,abs(abs(design.x)-6.1)))*step(abs(design.y),20.);
              ringLip=(1.-step(.10,abs(abs(design.x)-6.45)))*step(abs(design.y),20.);
            }
            if(courtKind>.5&&courtKind<1.5){
              float rays=1.-step(.022,abs(sin(azimuth*4.)));
              carving=max(carving,rays*step(5.,ringRadius)*step(ringRadius,12.));
            }
            if(courtKind>2.5){
              float2 moon=float2(glmod(design.x+3.5,7.)-3.5,abs(design.y)-12.8);
              float crescent=(1.-step(1.1,length(moon)))*step(.92,length(moon-float2(.48,.18)));
              carving=max(carving,crescent*step(abs(design.y),14.5)*step(10.,abs(design.y)));
            }
            float surviving=slab*(1.-crack)*step(.08,grain);
            chapterColor=lerp(chapterColor,float3(.22,.29,.29),carving*surviving*.78);
            chapterColor=lerp(chapterColor,float3(.77,.76,.66),ringLip*surviving*.7);
            // Emission is confined to surviving carved stone, never dirt or fractures.
            float smallRune=max(border,diamond)*worn*.45;
            float runeMask=max(max(carving,smallRune)*surviving,runic);
            chapterColor=lerp(chapterColor,float3(.16,.25,.23),runic*.85);
            float3 runeColor=lerp(float3(.24,.82,.90),float3(.63,.72,1.),step(2.5,courtKind));
            float pulse=.94+.06*sin(ruinGroundTime*.65+courtKind*1.7);
            ruinRadiance=runeColor*runeMask*(.35+ruinGroundNight*2.2)*pulse;
            chapterColor=lerp(chapterColor,runeColor,runeMask*.55);

          }
          if(family==8.0){
            float grain=clamp(dot(chapterColor,float3(.299,.587,.114))*1.7,0.0,1.0);chapterColor=lerp(float3(.67,.72,.80),float3(.91,.94,.97),grain);
            // Static fallen petals are painted into the terrain itself: zero extra meshes.
            float2 petalCell=floor(vSurfaceWorld*3.2),q=frac(vSurfaceWorld*3.2)-.5;
            float seed=frac(sin(dot(petalCell,float2(127.1,311.7)))*43758.5453),angle=seed*6.2831853;
            q=float2(cos(angle)*q.x+sin(angle)*q.y,-sin(angle)*q.x+cos(angle)*q.y);
            float radius=length((vSurfaceWorld-float2(224.,-236.))/float2(34.,26.));
            float belt=smoothstep(.98,1.12,radius)*(1.-smoothstep(1.58,1.82,radius));
            float cluster=.5+.5*sin(petalCell.x*.23+sin(petalCell.y*.19)*2.);
            float present=step(seed,(.34+cluster*.32)*belt);
            float shape=dot(q/float2(.29,.145),q/float2(.29,.145));
            float petal=present*(1.-step(1.,shape));
            float3 petalColor=lerp(float3(.72,.63,.80),float3(.98,.94,1.),step(.26,seed));
            petalColor*=lerp(.78,1.,1.-step(.72,shape));
            chapterColor=lerp(chapterColor,petalColor,petal);
          }
          if(family==5.0)chapterColor=lerp(float3(.82,.9,.96),chapterColor,.18);
          float2 ditherPixel=floor(vSurfaceWorld*8.0);
          float threshold=frac(sin(dot(ditherPixel,float2(12.9898,78.233)))*43758.5453);
          float coverage=step(threshold,vSurfaceBlend);
          ruinRadiance*=coverage;
          diffuseColor.rgb=lerp(diffuseColor.rgb,chapterColor*(family==9.0?1.0:lerp(.86,1.0,1.0-grid)),coverage*ruinKeep*(family==9.0?1.0:family==8.0?1.0:family==5.0?1.0:family==6.0?.66:family==4.0?.67:.84));
        }
      
emission=ruinRadiance;return diffuseColor.rgb;
}
