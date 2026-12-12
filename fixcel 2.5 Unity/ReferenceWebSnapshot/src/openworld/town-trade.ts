import {createRng} from './noise.ts';
import {hash32} from './site-sampler.ts';
import {ringAt} from './difficulty.ts';
import type {ResourceId} from './homestead.ts';
export function townOffers(town:string,x:number,z:number){
 let hash=0;for(const ch of town)hash=Math.imul(hash,31)+ch.charCodeAt(0);const rng=createRng(hash32(20261125,Math.round(x),Math.round(z),hash));
 const stock:[ResourceId,number][]=[['wood',1],['stone',1],['fiber',1],['branch',1],['plank',3],['cooked_mushroom',8],['clay',2],['charcoal',4]];
 if(ringAt(x,z).id>=2)stock.push(['ore',5],['coal',3],['copper_ore',5],['tin_ore',5]);if(ringAt(x,z).id>=3)stock.push(['ingot',12],['copper_ingot',11],['tin_ingot',11]);
 const order=stock.map((v,i)=>({i,r:rng()})).sort((a,b)=>a.r-b.r).map(v=>v.i);
 return stock.map(([id,price],i)=>({id,buy:Math.ceil(price*10*(order.slice(0,3).includes(i)?.7:1)),sell:Math.floor(price*5*(order.slice(3,5).includes(i)?1.3:1)),special:order.slice(0,3).includes(i)?'Đặc sản · giá bán rẻ hơn 30%':order.slice(3,5).includes(i)?'Thu mua giá cao hơn 30%':''}));
}
