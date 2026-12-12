import {Noise2D,smoothstep} from './noise.ts';

/** Continuous world-space surface masks, independent of chunk order and gameplay soil. */
export class LandscapeSurface {
  private noise:Noise2D;
  constructor(seed:number){this.noise=new Noise2D(seed^0x583ad1);}
  sample(x:number,z:number,height:number,waterLevel:number,bank:number){
    const broad=this.noise.fbm(x*0.022+31,z*0.022-17,3)*0.5+0.5;
    const detail=this.noise.fbm(x*0.13,z*0.13,2);
    const wet=(1-smoothstep(0.15,2.4,height-waterLevel))*(1-smoothstep(2,11,bank+detail*1.4));
    const shore=(1-smoothstep(0.8,5,bank+detail*2))*(1-smoothstep(1.5,3.8,height-waterLevel));
    const rock=smoothstep(3.5,10,height)*smoothstep(0.32,0.65,broad+detail*0.1);
    const humus=smoothstep(0.38,0.7,broad)*(1-rock)*(1-shore);
    return {wet,shore,rock,humus,variation:detail*0.025,texture:rock>0.55?'rock':shore>0.45?'shore':'grass'} as const;
  }
}
