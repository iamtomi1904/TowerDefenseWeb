#ifndef FIXCEL_FOREST_SPRITE_MOTION
#define FIXCEL_FOREST_SPRITE_MOTION
float _FixcelSpriteTime,_FixcelForestWind;
float SourceForestBend(float2 anchor,float localY,float scaleX,float time,float wind){float phase=anchor.x*.73+anchor.y*.37;float gust=.65+.35*sin(time*.8-anchor.x*.045-anchor.y*.035);return (sin(time*1.5-anchor.x*.045-anchor.y*.035)*.008*gust+sin(time*3.1+phase)*.002)*min(localY*localY,12.)*wind*scaleX;}
#endif
