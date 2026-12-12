import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),sharp=createRequire(path.join(root,'../TowerDefenseWeb/package.json'))('sharp'),out=path.join(root,'Docs/ArtReview/civic/village_council');fs.mkdirSync(out,{recursive:true});
for(let view=0;view<4;view++){
const W=view%2?10:12,D=view%2?12:10,S=1060/(W+D),O=110+W*S,H=7.1,R=9.05,front=view<2,face=view%2?'right':'left',parts=[];
const P=(x,y,z)=>[O+(z-x)*S,1120-(x+z)*S*.5-y*S*Math.sqrt(1.5)];
const poly=(pts,fill,w=3)=>parts.push('<polygon points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="'+fill+'" stroke="#49392b" stroke-width="'+w+'" stroke-linejoin="round"/>');
const line=(pts,color='#715137',w=4)=>parts.push('<polyline points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>');
for(const side of ['left','right']){const len=side==='left'?W:D,Q=(t,y)=>side==='left'?[t,y,0]:[0,y,t];poly([Q(0,0),Q(len,0),Q(len,H),Q(0,H)],'#d0bd98');poly([Q(0,0),Q(len,0),Q(len,.55),Q(0,.55)],'#9c9989');
for(let y=0;y<.55;y+=.2){line([Q(0,y),Q(len,y)],'#6c6a60',2);for(let t=0;t<len;t+=1)line([Q(t,y),Q(t,y+.2)],'#6c6a60',2);}
for(const y of [.55,2.7,4.9,H])line([Q(0,y),Q(len,y)],'#755032',14);
for(let t=0;t<=len+.01;t+=len/4)line([Q(t,.55),Q(t,H)],'#755032',11);
for(let floor=0;floor<3;floor++)for(let i=0;i<4;i++){const t=len*(i+.5)/4,y=.95+floor*2.2;if(front&&side===face&&floor===0&&(i===1||i===2))continue;poly([Q(t-.4,y),Q(t+.4,y),Q(t+.4,y+1.1),Q(t+.2,y+1.35),Q(t-.2,y+1.35),Q(t-.4,y+1.1)],'#e3b34d');line([Q(t,y),Q(t,y+1.3)],'#67492e',5);line([Q(t-.4,y+.6),Q(t+.4,y+.6)],'#67492e',5);}
if(side===face&&front){const t=len/2;poly([Q(t-1,.55),Q(t+1,.55),Q(t+1,2.15),Q(t+.65,2.5),Q(t-.65,2.5),Q(t-1,2.15)],'#865c38');line([Q(t,.55),Q(t,2.45)],'#4f3c28',5);for(const u of [t-1.4,t+1.4]){poly([Q(u-.12,1.4),Q(u+.12,1.4),Q(u+.12,2),Q(u-.12,2)],'#e1b653');poly([Q(u-.45,3),Q(u+.45,3),Q(u+.45,4.6),Q(u-.45,4.6)],'#2f6843');}}
}
const a=[-.15,H,-.15],b=[W+.15,H,-.15],c=[-.15,H,D+.15],ra=[2.4,R,2.4],rb=[W-2.4,R,2.4],rc=[2.4,R,D-2.4];poly([a,b,rb,ra],'#5c713d');poly([a,ra,rc,c],'#6e8447');poly([ra,rb,[W-2.4,R,D-2.4],rc],'#788c4c');
for(let k=0;k<6;k++){const t=k/6,y=H+(R-H)*t,x=-.15+2.55*t,z=x;line([[x,y,z],[W-x,y,z]],'#354b2e',4);line([[x,y,z],[x,y,D-z]],'#354b2e',4);}
const F=(t,y)=>face==='left'?[t,y,-.18]:[-.18,y,t],len=face==='left'?W:D;
poly([F(len/2-2,H-.08),F(len/2+2,H-.08),F(len/2,R+.8)],'#d9c6a1');line([F(len/2-2,H),F(len/2,R+.8),F(len/2+2,H)],'#815434',12);line([F(len/2,H),F(len/2,R+.7)],'#815434',9);
if(front){const t=len/2;poly([F(t-.55,5.25),F(t+.55,5.25),F(t+.55,6.4),F(t,6.7),F(t-.55,6.4)],'#d6aa44');line([F(t-.38,5.8),F(t+.38,5.8)],'#87622e',5);}else{poly([F(len/2-.38,H+.2),F(len/2+.38,H+.2),F(len/2+.38,H+1),F(len/2-.38,H+1)],'#e1b352');}
const cx=W/2,cz=D/2;for(const y of [R,R+1.55])poly([[cx-.75,y,cz-.75],[cx+.75,y,cz-.75],[cx+.75,y,cz+.75],[cx-.75,y,cz+.75]],'#b6a682');for(const x of [cx-.62,cx+.62])for(const z of [cz-.62,cz+.62])line([[x,R,z],[x,R+1.55,z]],'#785231',9);poly([[cx-.95,R+1.6,cz-.95],[cx+.95,R+1.6,cz-.95],[cx,R+2.6,cz]],'#5c7540');poly([[cx-.95,R+1.6,cz-.95],[cx,R+2.6,cz],[cx-.95,R+1.6,cz+.95]],'#70864b');line([[cx,R+2.6,cz],[cx,R+2.9,cz]],'#d8b356',7);
const suffix=['','_r1','_r3','_r2'][view],name='village_council'+suffix;const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1280"><rect width="1280" height="1280" fill="white"/>'+parts.join('')+'</svg>';fs.writeFileSync(path.join(out,name+'-sketch.svg'),svg);await sharp(Buffer.from(svg)).png().toFile(path.join(out,name+'-sketch.png'));fs.writeFileSync(path.join(out,name+'-sketch.json'),JSON.stringify({view,name,width:W,depth:D,left:P(W,0,0),corner:P(0,0,0),right:P(0,0,D),front,gableFace:face,...(view%2?{mirrorX:true,mirrorOf:'village_council'+(front?'':'_r3')}:{})},null,2));
}
console.log('CIVIC_COUNCIL_GUIDES_SAVED 4');