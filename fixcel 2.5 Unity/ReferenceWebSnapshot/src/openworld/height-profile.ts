import {Noise2D,smoothstep} from './noise.ts';
export const HEIGHT_PROFILE:readonly (readonly [number,number])[]=[[0,-4],[.22,-2],[.30,0],[.55,3],[.62,5],[.70,11],[1,14]];
export function profileLevel(m:number){for(let i=1;i<HEIGHT_PROFILE.length;i++){const [a,h0]=HEIGHT_PROFILE[i-1],[b,h1]=HEIGHT_PROFILE[i];if(m<=b)return h0+(h1-h0)*smoothstep(a,b,m);}return 14;}
/** Macro noise chooses a plateau; higher-frequency noise only adds local detail. */
export function profiledHeight(noise:Noise2D,x:number,z:number,step=.85){
 const wx=x+noise.sample(x*.006+51,z*.006)*23,wz=z+noise.sample(x*.006,z*.006-39)*23;
 let m=noise.fbm(wx*.0035+31,wz*.0035-17,3)*.5+.5;
 const continental=noise.fbm(x*.0012+91,z*.0012-63,3)*.5+.5,sea=smoothstep(.30,.22,continental)*smoothstep(240,420,Math.hypot(x,z));m=Math.max(0,m-sea*.35);
 return (profileLevel(m)+noise.fbm(x*.035,z*.035,3)*1.2+(m>.6?noise.ridge(wx*.012,wz*.012,3)*2:0))*step;
}
