import type {TerrainField} from './terrain.ts';

export interface VillageDock {
  x:number; z:number; dx:number; dz:number; deck:number; length:number; approach:number;
}
export const DOCK_HALF_WIDTH=1.65;

/** Find the first navigable shoreline facing out from the actual saved town. */
export function findVillageDock(field:TerrainField,town:{x:number;z:number;radius:number}):VillageDock|null{
  const water=field.preset.waterLevel;
  for(let r=Math.ceil(town.radius);r<=140;r+=2){
    for(let i=0;i<40;i++){
      const angle=i*Math.PI/20,dx=Math.cos(angle),dz=Math.sin(angle);
      const tipX=town.x+r*dx,tipZ=town.z+r*dz;
      const channel=field.watercourseAt(tipX,tipZ);
      if(!channel.width||channel.distance>channel.width+.5||field.heightAt(tipX,tipZ)>water-.12)continue;
      for(let length=5;length<=10;length++){
        const x=tipX-length*dx,z=tipZ-length*dz,bank=field.heightAt(x,z);
        if(bank<water+.1||bank>water+2)continue;
        const deck=bank+.14;
        let accessible=true;
        for(let t=1;t<length;t++){
          if(field.heightAt(x+t*dx,z+t*dz)>deck){accessible=false;break;}
        }
        if(!accessible)continue;
        let prev=bank;
        for(let t=1;t<=r-length-town.radius+3;t++){
          const y=field.heightAt(x-t*dx,z-t*dz);
          if(y<=water||Math.abs(y-prev)>1.05){accessible=false;break;}
          prev=y;
        }
        if(accessible)return {x,z,dx,dz,deck,length,approach:Math.max(0,r-length-town.radius+3)};
      }
    }
  }
  return null;
}
export function dockContains(d:VillageDock,x:number,z:number,approach=false){
  const rx=x-d.x,rz=z-d.z,t=rx*d.dx+rz*d.dz;
  return t>=(approach?-d.approach:0)&&t<=d.length+(approach?5:0)&&Math.abs(rx*d.dz-rz*d.dx)<=DOCK_HALF_WIDTH+(approach?5:0);
}
