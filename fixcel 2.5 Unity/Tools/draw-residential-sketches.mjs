import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),req=createRequire(path.join(root,'../TowerDefenseWeb/package.json')),sharp=req('sharp');
const families=[{id:'house_hut',w:6.8,d:4.76,h:2.8,peak:5.4,chimney:5.8,stone:false,roof:'#cda340'},{id:'house_stone_house',w:11.56,d:8.092,h:5.8,peak:9.8,chimney:10.5,stone:true,roof:'#526d7b'}];
for(const family of families)for(let view=0;view<4;view++){
 const W=view%2?family.d:family.w,D=view%2?family.w:family.d,s=1060/(W+D),origin=110+W*s,base=1120,H=family.h,peak=family.peak,front=view<2,face=view%2?'right':'left';
 const span=face==='left'?W:D,run=face==='left'?D:W;if(peak-H<=span*.5*Math.tan(Math.PI/6))throw Error('Far roof visibility requires an explicit extra face');
 const P=(x,y,z)=>[origin+(z-x)*s,base-(x+z)*s*.5-y*s*Math.sqrt(1.5)];let parts=[];
 const poly=(pts,fill,stroke='#463628',w=4)=>parts.push('<polygon points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>');
 const line=(pts,color='#715035',w=4)=>parts.push('<polyline points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>');
 const F=(t,y)=>face==='left'?[t,y,0]:[0,y,t];poly([[0,0,0],[W,0,0],[W,H,0],[0,H,0]],family.stone?'#b4b2a3':'#d5bc8b');poly([[0,0,0],[0,0,D],[0,H,D],[0,H,0]],family.stone?'#d3cdbc':'#e4cd9e');poly([F(0,H),F(span,H),F(span/2,peak)],family.stone?'#d4cbb3':'#dbc495');
 for(const which of ['left','right']){
  const len=which==='left'?W:D,Q=(t,y)=>which==='left'?[t,y,0]:[0,y,t];
  poly([Q(0,0),Q(len,0),Q(len,.45),Q(0,.45)],'#8f8b7c');
  const masonryHeight=family.stone?H:.45;
  for(let r=0;r<masonryHeight/.3;r++){const y=r*.3;line([Q(0,y),Q(len,y)],'#807e70',2);for(let t=r%2*.65;t<len;t+=1.3)line([Q(t,y),Q(t,Math.min(masonryHeight,y+.3))],'#807e70',2);}
  for(const y of [.45,...(family.stone?[H/2]:[]),H-.06])line([Q(0,y),Q(len,y)],'#765033',13);
  for(let t=0;t<=len+.01;t+=len/3)line([Q(t,.45),Q(t,H)],'#765033',12);
  const win=(t,y=1,ww=1,hh=1.2)=>{poly([Q(t-ww/2,y),Q(t+ww/2,y),Q(t+ww/2,y+hh),Q(t-ww/2,y+hh)],'#e8b958');line([Q(t,y),Q(t,y+hh)],'#655035',6);line([Q(t-ww/2,y+hh/2),Q(t+ww/2,y+hh/2)],'#655035',6);};
  if(which===face&&front){const t=len/2,dh=family.stone?2.55:2.15;poly([Q(t-.6,.45),Q(t+.6,.45),Q(t+.6,dh),Q(t+.3,dh+.25),Q(t-.3,dh+.25),Q(t-.6,dh)],'#8c6136');for(let u=t-.5;u<t+.6;u+=.25)line([Q(u,.45),Q(u,dh)],'#ad7e49',3);
   if(family.stone){win(len*.22);win(len*.78);for(const u of [t-.95,t+.95])poly([Q(u-.1,1.5),Q(u+.1,1.5),Q(u+.1,2),Q(u-.1,2)],'#f1c65f');}
  }else if(which===face&&!front&&!family.stone){for(let y=.6;y<H;y+=.35)line([Q(.15,y),Q(len-.15,y)],'#a27c4c',3);line([Q(.25,.6),Q(len-.25,H-.2)],'#815735',10);}
  else{win(len*.3);if(family.stone)win(len*.7);}
  if(family.stone){win(len*.3,H/2+.6);win(len*.7,H/2+.6);}
 }
 line([F(0,H),F(span/2,peak),F(span,H)],'#8a603b',16);line([F(span/2,H),F(span/2,peak)],'#8a603b',10);
 if(family.stone){poly([F(span/2-.65,H+.55),F(span/2+.65,H+.55),F(span/2+.65,H+1.65),F(span/2-.65,H+1.65)],'#ecc260');line([F(span/2,H+.55),F(span/2,H+1.65)],'#6c5135',6);}
 else{line([F(span*.2,H),F(span*.5,peak-.15),F(span*.8,H)],'#875e35',8);}
 const V=(t,y,r)=>face==='left'?[t,y,r]:[r,y,t],roofY=t=>H+(peak-H)*t/(span/2),R=(t,r)=>V(t,roofY(t),r);
 poly([R(-.22,-.22),R(-.22,run+.22),R(span/2,run+.22),R(span/2,-.22)],family.roof);
 for(let t=-.22;t<span/2;t+=family.stone?.45:.3){line([R(t,-.22),R(t,run+.22)],family.stone?'#304653':'#a67b2f',family.stone?5:3);for(let r=-.22;r<run+.22;r+=family.stone?1.15:.22)line([R(t,r),R(Math.min(span/2,t+(family.stone?.45:.27)),r)],family.stone?'#83979e':'#e6c264',family.stone?3:2);}
 line([R(span/2,-.22),R(span/2,run+.22)],family.stone?'#6c7d82':'#aa813f',12);
 if(family.stone)for(const r of [run*.28,run*.72]){let t=span*.17,y=roofY(t);poly([V(t,y,r-.6),V(t,y,r+.6),V(t,y+1,r+.6),V(t,y+1.5,r),V(t,y+1,r-.6)],'#b9a17a');poly([V(t,y+.15,r-.42),V(t,y+.15,r+.42),V(t,y+.9,r+.42),V(t,y+.9,r-.42)],'#f3c05a');line([V(t,y+.15,r),V(t,y+.9,r)],'#6a5135',5);poly([V(t,y+1,r-.7),V(t,y+1.5,r),V(t+.9,y+1.8,r),V(t+.9,y+1.3,r-.7)],'#617988');poly([V(t,y+1.5,r),V(t,y+1,r+.7),V(t+.9,y+1.3,r+.7),V(t+.9,y+1.8,r)],'#435d6c');}
 const near=family.stone?.35:.2,cx=face==='left'?W*near:W*.65,cz=face==='left'?D*.65:D*near,cy=roofY(span*near),top=family.chimney;
 poly([[cx,cy,cz],[cx+.75,cy,cz],[cx+.75,top,cz],[cx,top,cz]],'#b7aa8d');poly([[cx,cy,cz],[cx,cy,cz+.75],[cx,top,cz+.75],[cx,top,cz]],'#ded1b3');poly([[cx,top,cz],[cx+.75,top,cz],[cx+.75,top,cz+.75],[cx,top,cz+.75]],'#50483a');
 const suffix=['','_r1','_r3','_r2'][view],name=family.id+suffix,out=path.join(root,'Docs/ArtReview/residential',family.id);fs.mkdirSync(out,{recursive:true});
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1280"><rect width="1280" height="1280" fill="white"/>'+parts.join('')+'</svg>';
 fs.writeFileSync(path.join(out,name+'-sketch.svg'),svg);await sharp(Buffer.from(svg)).png().toFile(path.join(out,name+'-sketch.png'));fs.writeFileSync(path.join(out,name+'-sketch.json'),JSON.stringify({view,name,family:family.id,width:W,depth:D,canvas:[1280,1280],left:P(W,0,0),corner:P(0,0,0),right:P(0,0,D),front,gableFace:face,...(view===1?{mirrorX:true,mirrorOf:family.id}:view===3&&family.stone?{mirrorX:true,mirrorOf:family.id+'_r3'}:{})},null,2));
}
console.log('RESIDENTIAL_SKETCHES_SAVED 8');
