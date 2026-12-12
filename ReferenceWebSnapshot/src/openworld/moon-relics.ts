import {moonGateGardenPlan} from './moon-gate-garden-plan.ts';
const relics=moonGateGardenPlan().filter(p=>['moon-beast','moon-wall','moon-lamp'].includes(p.kind));
export function moonRelicAt(p:{x:number;z:number}){return relics.filter(r=>Math.hypot(r.x-p.x,r.z-p.z)<3.4).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];}
export const MOON_RELIC_TEXT:Record<string,{name:string;text:string}>={
 'moon-beast':{name:'Linh thú Nguyệt sứt vỡ',text:'Sừng và cánh đã gãy một phần, nhưng các nét chạm trăng bạc vẫn sáng trong đá. Đây là tượng cổ: không thể tấn công hay khai thác như sinh vật.'},
 'moon-wall':{name:'Tường phế tích Nguyệt',text:'Những đoạn tường đổ bao lấy sân đá. Chòm sao và ký tự bạc còn sáng trên các khối đá cũ. Chỉ nhặt bụi bạc trên đá rời, không phá tường.'},
 'moon-lamp':{name:'Đèn di tích Nguyệt',text:'Thân đèn đã vỡ; phần Ấn Nguyệt còn lại vẫn tỏa sáng lúc đêm xuống. Ánh sáng dẫn về vòng đá của Người Gieo Hạt, cổng lên Thiên Đảo.'}
};
