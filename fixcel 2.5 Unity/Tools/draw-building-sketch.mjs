import fs from 'node:fs';import {createRequire} from 'node:module';const req=createRequire('D:/New world/TowerDefenseWeb/package.json'),sharp=req('sharp');
const out='D:/New world/fixcel 2.5 Unity/Docs/ArtReview';const P=(x,y,z)=>[600+(z-x)*60,1100-(x+z)*30-y*85];const parts=[];
const polygon=(pts,fill,stroke='#38291d',width=4)=>parts.push('<polygon points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round"/>');
const line=(pts,color='#604326',w=4)=>parts.push('<polyline points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>');
polygon([[0,0,0],[6,0,0],[6,4,0],[0,4,0]],'#c9b38b');polygon([[0,0,0],[0,0,8],[0,4,8],[0,4,0]],'#e1cda5');polygon([[0,4,0],[0,4,8],[0,6.5,4]],'#eedbb4');
for(const face of ['left','right']){const point=(t,y)=>face==='left'?[t,y,0]:[0,y,t];const len=face==='left'?6:8;polygon([point(0,0),point(len,0),point(len,.5),point(0,.5)],'#807c6d');for(let j=0;j<=2;j++){let y=j*.25;line([point(0,y),point(len,y)],'#494b40',3);for(let t=j%2*.6;t<len;t+=1.2)line([point(t,y),point(t,Math.min(.5,y+.25))],'#494b40',3);}for(const y of [.55,3.9])line([point(0,y),point(len,y)],'#6c4323',14);for(let t=0;t<=len;t+=2)line([point(t,.5),point(t,4)],'#684022',14);}
polygon([[0,.5,4.3],[0,.5,6.7],[0,2.7,6.7],[0,3.0,5.5],[0,2.7,4.3]],'#644226');for(let z=4.5;z<6.7;z+=.3)line([[0,.5,z],[0,2.7,z]],'#9d713c',3);line([[0,1,4.4],[0,1,6.6]],'#31342b',8);line([[0,2.2,4.4],[0,2.2,6.6]],'#31342b',8);
for(const z of [1.3,2.7,7.3]){polygon([[0,1.4,z-.45],[0,1.4,z+.45],[0,2.6,z+.45],[0,2.6,z-.45]],'#e7b64f');line([[0,1.4,z],[0,2.6,z]],'#5b4428',7);line([[0,2,z-.45],[0,2,z+.45]],'#5b4428',7);}
line([[0,4,0],[0,6.5,4],[0,4,8]],'#80552c',18);line([[0,4,4],[0,6.5,4]],'#80552c',13);
polygon([[0,3,4.1],[0,3,5.2],[0,4.2,5.2],[0,4.2,4.1]],'#8f322e');line([[0,3.2,4.2],[0,4.1,5.1]],'#e2e2d0',8);line([[0,4.1,4.2],[0,3.2,5.1]],'#e2e2d0',8);
line([[.6,1.0,0],[5.4,1.0,0]],'#72502d',13);line([[.6,2.8,0],[5.4,2.8,0]],'#72502d',13);
for(let x=1;x<5.4;x+=.85){line([[x,1,0],[x,2.6,0]],'#bdc2b5',10);line([[x-.18,1.8,0],[x+.18,1.8,0]],'#b38a43',8);}
polygon([[-.3,3.82,-.3],[6.3,3.82,-.3],[6.3,6.65,4],[ -.3,6.65,4]],'#4e6538');
for(let z=-.3;z<4;z+=.43){const y=4+.625*z;line([[-.3,y,z],[6.3,y,z]],'#233b27',6);let row=Math.round(z/.43);for(let x=-.3+(row%2)*.5;x<=6.3;x+=1)line([[x,y,z],[x,Math.min(6.5,y+.269),Math.min(4,z+.43)]],'#86964f',3);}
line([[-.3,6.65,4],[6.3,6.65,4]],'#ad8351',13);
polygon([[4.3,5.1,1],[5.3,5.1,1],[5.3,7,1],[4.3,7,1]],'#c8b38b');polygon([[4.3,5.1,1],[4.3,5.1,2],[4.3,7,2],[4.3,7,1]],'#ebd8b2');polygon([[4.3,7,1],[5.3,7,1],[5.3,7,2],[4.3,7,2]],'#51442e');
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1280"><rect width="1280" height="1280" fill="white"/>'+parts.join('')+'</svg>';fs.writeFileSync(out+'/weapon-shop-projection-sketch.svg',svg);await sharp(Buffer.from(svg)).png().toFile(out+'/weapon-shop-projection-sketch.png');fs.writeFileSync(out+'/weapon-shop-projection-sketch.json',JSON.stringify({canvas:[1280,1280],left:P(6,0,0),corner:P(0,0,0),right:P(0,0,8),width:6,depth:8,pixelsPerWorldUnit:60/Math.sqrt(.5),imageHeight:1280*Math.sqrt(.5)/60}));
