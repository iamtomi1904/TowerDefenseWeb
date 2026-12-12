/** Pixel commands shared by the world signs and the art contact sheet. No fonts/emoji. */
export const BUILDING_SIGN_LABELS={hospital:'Trạm chữa bệnh',church:'Nhà thờ',barracks:'Đồn quân',mayor:'Tòa thị trưởng',market:'Chợ',weapons:'Tiệm vũ khí',goods:'Tiệm tạp hóa',tools:'Tiệm dụng cụ',seeds:'Tiệm hạt giống',restaurant:'Nhà hàng',guild:'Hội thám hiểm'} as const;
export type BuildingSignKind=keyof typeof BUILDING_SIGN_LABELS;
export type SignPixel={x:number;y:number;w:number;h:number;color:string};
export function buildingSignPixels(kind:BuildingSignKind):SignPixel[]{
 const out:SignPixel[]=[],r=(x:number,y:number,w:number,h:number,color:string)=>out.push({x,y,w,h,color});
 const line=(x:number,y:number,x2:number,y2:number,c:string,width=1)=>{const n=Math.max(Math.abs(x2-x),Math.abs(y2-y));for(let i=0;i<=n;i++)r(Math.round(x+(x2-x)*i/(n||1)),Math.round(y+(y2-y)*i/(n||1)),width,width,c);};
 const disc=(cx:number,cy:number,rad:number,c:string)=>{for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++)if(x*x+y*y<=rad*rad)r(cx+x,cy+y,1,1,c);};
 const gold='#d8b667',light='#f1dfac',ink='#34382c',green='#6d965a',steel='#b7cbd0',wood='#825430',dark='#453323';
 // Timber bracket, two iron suspension links, chamfered carved board.
 r(3,0,5,17,dark);r(4,1,2,14,wood);r(7,3,51,4,dark);r(8,3,49,1,gold);
 for(const x of [19,47]){r(x,6,3,12,'#444940');r(x+1,7,1,10,'#a3a494');}
 r(10,19,44,45,dark);r(7,23,50,37,dark);r(11,21,42,41,wood);r(9,24,46,35,wood);
 r(13,24,38,35,gold);r(15,26,34,31,'#e5d2a0');r(16,27,32,29,'#eeddaf');
 r(12,61,40,1,'#a47944');for(const x of [11,51])for(const y of [24,57]){r(x,y,2,2,'#302a24');r(x,y,1,1,gold);}
 // All symbols occupy the same 30 x 27 inset; deliberately avoid contemporary signage.
 if(kind==='hospital'){
  line(20,43,43,43,ink,2);for(let y=45;y<52;y++)r(21+(y-45)/2|0,y,23-(y-45),1,ink);r(24,45,16,4,steel);r(28,52,10,2,gold);
  line(34,43,43,33,wood,3);line(28,42,25,33,green,2);line(25,36,20,32,green,3);line(26,38,31,32,green,3);
 }else if(kind==='church'){
  disc(32,40,12,gold);disc(37,36,10,'#eeddaf');r(40,29,2,7,steel);r(38,31,6,2,steel);r(23,53,19,2,ink);
 }else if(kind==='barracks'){
  for(let y=29;y<=50;y++){const w=y<41?23:23-(y-41)*2;r(32-(w>>1),y,w,1,ink);if(w>4)r(34-(w>>1),y+1,w-4,1,'#577888');}r(30,32,4,17,gold);r(24,37,16,3,gold);
 }else if(kind==='mayor'){
  r(20,31,23,17,wood);r(22,30,19,16,light);r(20,29,23,3,gold);r(25,35,12,1,ink);r(25,39,9,1,ink);disc(38,47,5,'#94524b');r(35,50,3,5,'#94524b');r(40,50,2,5,'#94524b');disc(38,46,2,gold);
 }else if(kind==='market'){
  line(20,39,23,52,wood,2);line(44,39,41,52,wood,2);r(22,40,22,12,wood);for(let x=24;x<=40;x+=4)r(x,41,1,10,gold);r(20,38,25,3,ink);line(25,37,30,29,ink,2);line(39,37,34,29,ink,2);disc(26,36,3,green);disc(34,36,3,'#c2984a');
 }else if(kind==='weapons'){
  line(23,52,42,30,ink,4);line(24,50,43,28,steel,2);line(23,44,31,51,gold,2);line(22,51,20,54,wood,3);
 }else if(kind==='goods'){
  r(21,35,23,18,ink);r(23,37,19,14,wood);r(22,32,21,5,gold);r(30,33,4,19,gold);r(29,41,6,5,ink);r(31,42,2,3,light);
 }else if(kind==='tools'){
  line(23,52,39,32,wood,3);line(23,29,44,39,steel,3);line(23,30,20,36,steel,2);line(44,39,45,44,steel,2);
 }else if(kind==='seeds'){
  r(22,42,22,11,wood);r(24,44,18,7,gold);line(33,43,33,30,ink,2);line(31,37,24,31,green,4);line(34,34,41,29,green,4);r(25,30,3,1,light);r(37,29,3,1,light);
 }else if(kind==='restaurant'){
  disc(32,41,10,ink);disc(32,41,8,light);disc(32,41,5,gold);line(18,30,18,53,steel,2);for(const x of [15,18,21])r(x,30,1,9,steel);line(45,30,45,53,steel,2);r(43,31,2,10,steel);
 }else if(kind==='guild'){
  disc(32,41,12,ink);disc(32,41,10,gold);disc(32,41,8,light);line(32,30,32,52,ink);line(21,41,43,41,ink);line(27,46,37,35,'#507e81',3);r(31,39,3,3,ink);
 }
 return out;
}
export function buildingSignFor(kind:string):BuildingSignKind|undefined{return ({herbal_clinic:'hospital',church:'church',barracks:'barracks',town_hall:'mayor',village_market:'market',weapon_shop:'weapons',general_shop:'goods',tool_shop:'tools',seed_shop:'seeds',dining_hall:'restaurant',adventurer_guild:'guild'} as Record<string,BuildingSignKind>)[kind];}
