/** The old bridge crosses the river along Z, between two dry banks. */
export const OLD_BRIDGE={x:142,z:-19,halfWidth:2,halfLength:9,deck:1.7} as const;
export const OLD_BRIDGE_APPROACH=3;
export const OLD_BRIDGE_BROKEN_GAP=4.5;
/** Leave masonry and its approaches clear while keeping the two banks planted. */
export function oldBridgeVegetation(x:number,z:number){
 const edge=Math.max(Math.abs(x-OLD_BRIDGE.x)-(OLD_BRIDGE.halfWidth+.55),Math.abs(z-OLD_BRIDGE.z)-(OLD_BRIDGE.halfLength+OLD_BRIDGE_APPROACH));
 const t=Math.max(0,Math.min(1,edge/1.8));return t*t*(3-2*t);
}
export function oldBridgeHeight(x:number,z:number,base:number,repaired:boolean,groundAt?:(x:number,z:number)=>number){
 const along=z-OLD_BRIDGE.z,distance=Math.abs(along);
 if(Math.abs(x-OLD_BRIDGE.x)>OLD_BRIDGE.halfWidth||(!repaired&&distance<OLD_BRIDGE_BROKEN_GAP))return undefined;
 if(distance<=OLD_BRIDGE.halfLength){
   let deck=Math.max(base,OLD_BRIDGE.deck);
   if(groundAt){
     const start=Math.floor(z)-2;
     for(let sample=start;sample<=start+5;sample++){
       deck=Math.max(deck,groundAt(x,sample)-.42*Math.abs(z-sample));
     }
   }
   return deck;
 }
 if(!groundAt||distance>OLD_BRIDGE.halfLength+OLD_BRIDGE_APPROACH)return undefined;
 const end=OLD_BRIDGE.z+Math.sign(along)*OLD_BRIDGE.halfLength;
 const rampStart=Math.max(OLD_BRIDGE.deck,groundAt(x,end));
 const rampEnd=groundAt(x,end+Math.sign(along)*OLD_BRIDGE_APPROACH);
 const t=(distance-OLD_BRIDGE.halfLength)/OLD_BRIDGE_APPROACH;
 return Math.max(base,rampStart+(rampEnd-rampStart)*t);
}
export function onOldBridge(x:number,z:number){
 return Math.abs(x-OLD_BRIDGE.x)<=OLD_BRIDGE.halfWidth&&Math.abs(z-OLD_BRIDGE.z)<=OLD_BRIDGE.halfLength+OLD_BRIDGE_APPROACH;
}

export function nearOldBridgeEnd(x:number,z:number){
 return Math.hypot(x-OLD_BRIDGE.x,Math.abs(z-OLD_BRIDGE.z)-OLD_BRIDGE.halfLength)<=5;
}
