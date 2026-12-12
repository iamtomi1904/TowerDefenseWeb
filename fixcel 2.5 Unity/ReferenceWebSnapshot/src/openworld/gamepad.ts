export interface PadInput {x:number;z:number;sprint:boolean;pressed:number[];released:number[];held:number[];connected:boolean;look:number}
/** Radial dead zone avoids drift; button edges avoid toggling menus every frame. */
export class GamepadInput {
 private previous=new Set<number>();
 sample(pad:Pick<Gamepad,'axes'|'buttons'>|null):PadInput{
  if(!pad){this.previous.clear();return {x:0,z:0,sprint:false,pressed:[],released:[],held:[],connected:false,look:0};}
  const x=pad.axes[0]??0,y=pad.axes[1]??0,d=Math.hypot(x,y),factor=d>.18?Math.min(1,(d-.18)/.82)/d:0;
  const down=new Set<number>();pad.buttons.forEach((b,i)=>{if(b.pressed)down.add(i);});const pressed=[...down].filter(i=>!this.previous.has(i)),released=[...this.previous].filter(i=>!down.has(i));this.previous=down;
  return {x:factor?-x*factor:0,z:factor?-y*factor:0,sprint:down.has(10),pressed,released,held:[...down],connected:true,look:Math.abs(pad.axes[2]??0)>.25?pad.axes[2]:0};
 }
}
