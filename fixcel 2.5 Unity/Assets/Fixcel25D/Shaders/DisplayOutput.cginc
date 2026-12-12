#ifndef FIXCEL_DISPLAY_OUTPUT
#define FIXCEL_DISPLAY_OUTPUT
#ifndef FIXCEL_NIGHT_UNIFORM_DEFINED
#define FIXCEL_NIGHT_UNIFORM_DEFINED
float _FixcelNight;
#endif
float _FixcelLinearOutput;
float3 FixcelDisplayRGB(float3 color){color=max(0,color);float night=saturate(_FixcelNight);color=pow(color,lerp(1.,.74,night));return _FixcelLinearOutput>.5?color:LinearToGammaSpace(color);}
#endif
