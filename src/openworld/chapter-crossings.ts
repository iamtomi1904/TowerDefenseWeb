/** The old bridge crosses the river along Z, between two dry banks. */
export const OLD_BRIDGE={x:142,z:-19,halfWidth:2,halfLength:9,deck:1.7} as const;
export function oldBridgeHeight(x:number,z:number,base:number,repaired:boolean){
 if(!repaired||Math.abs(x-OLD_BRIDGE.x)>OLD_BRIDGE.halfWidth||Math.abs(z-OLD_BRIDGE.z)>OLD_BRIDGE.halfLength)return undefined;
 return Math.max(base,OLD_BRIDGE.deck);
}
export function onOldBridge(x:number,z:number){return Math.abs(x-OLD_BRIDGE.x)<=OLD_BRIDGE.halfWidth&&Math.abs(z-OLD_BRIDGE.z)<=OLD_BRIDGE.halfLength;}
