export interface MythicFxDesign{motes:number;sparkles:number;runes:number;radius:number;height:number;colour:string;period:number;orbit?:number;beam?:number;beamLift?:number;beamColour?:string;smoke?:number;moteRadius?:number;sparkleRadius?:number;runeRadius?:number;moteHeight?:number;sparkleHeight?:number;swirl?:number;sparklePeriod?:number;sparkleSize?:number}
const fx=(motes:number,sparkles:number,runes:number,radius:number,height:number,colour:string,period=4,extra:Partial<MythicFxDesign>={}):MythicFxDesign=>({motes,sparkles,runes,radius,height,colour,period,...extra});
export const MYTHIC_FX:Record<string,MythicFxDesign>={
 L01:fx(24,26,12,12,14,'#eacb82',40,{beam:14,beamLift:5.27,beamColour:'#9ff3ec'}),L02:fx(16,0,0,5,6,'#7fe7e0'),
 L03:fx(16,0,0,42,3,'#a3e5dc',5,{smoke:84}),L04:fx(60,0,0,30,2,'#e8c46a',6),
 L05:fx(60,140,0,50,2,'#6fc3ff',1.7,{moteHeight:6,sparkleHeight:1.2,sparkleRadius:60,sparklePeriod:1/.9,sparkleSize:.12}),L06:fx(26,60,7,17,7,'#79e8dd',30),
 L07:fx(0,40,12,12,18,'#9ff3ec',40,{orbit:36}),L08:fx(60,60,16,38,4,'#c6efff',4,{beam:18}),
 L09:fx(24,0,0,14,2,'#eacb82'),L10:fx(20,0,0,8,8,'#d58b59',6),L11:fx(0,40,0,16,5,'#bfe9ff',4),
 L12:fx(40,0,0,60,7,'#e9f4ff',9),L12b:fx(0,30,0,8,12,'#6fe3f0',8,{beam:12}),L13:fx(30,0,0,60,4,'#a590bc',7),
 L13b:fx(40,0,8,15,18,'#d9c58a',7),L14:fx(0,2,0,8,.6,'#d45e4b',5),
 L15:fx(120,140,16,40,26,'#9ff3b0',2,{moteRadius:24,sparkleRadius:22,sparkleHeight:20,swirl:2.4}),L16N:fx(30,0,0,12,12,'#b49ae2'),
 L16E:fx(30,0,0,12,12,'#d7b568'),L16S:fx(30,0,0,12,12,'#7cbba4'),L16W:fx(30,0,0,12,12,'#dc966b'),
 L17:fx(20,0,0,17,6,'#d9c58a',3),L18:fx(20,0,8,9,4,'#9ff3ec',3,{runeRadius:1.2}),
 L19:fx(50,0,9,22,8,'#cee2d6',4.5,{orbit:40}),L20:fx(40,60,0,24,12,'#c1e6ed',4),
 L21:fx(0,90,12,14,12,'#e9f4ff',40,{beam:22,runeRadius:9})
};
export const MYTHIC_FX_BUDGET=600;
export function mythicFxLod(distance:number){return distance<=60?1:distance<=120?.4:0;}
