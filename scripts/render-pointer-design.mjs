import fs from 'node:fs/promises';
import sharp from 'sharp';
import {GamePointer} from '../src/openworld/game-pointer.ts';
// Render the actual code-native pixel rectangles, without a browser, screenshot or fake GPU measurement.
const canvases=[];
globalThis.document={createElement(){const rects=[],canvas={width:0,height:0,getContext(){return {fillStyle:'#000',fillRect(x,y,w,h){rects.push({x,y,w,h,fill:this.fillStyle});}};},toDataURL(){return 'data:image/png;base64,';},rects};canvases.push(canvas);return canvas;}};
const pointer=new GamePointer({style:{}}),states=[['move','Di chuyển'],['pickup','Nhặt đồ'],['harvest','Khai thác'],['attack','Chiến đấu'],['interact','Tương tác'],['build','Xây dựng'],['blocked','Không thể xây'],['water','Mặt nước']],cards=[];
const pixels=rects=>rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"/>`).join('');
for(const [i,[state,label]]of states.entries()){
 pointer.textures(state);const native=canvases.at(-1),ground=canvases.at(-2),x=20+(i%4)*210,y=72+Math.floor(i/4)*210;
 cards.push(`<g transform="translate(${x},${y})"><rect width="196" height="190" rx="4" fill="#243b30"/><path d="M18 114L100 73L178 114L96 156Z" fill="${state==='water'?'#4d8e96':'#688a48'}"/><g transform="translate(54,92) scale(2.8,1.4)" shape-rendering="crispEdges">${pixels(ground.rects)}</g><g transform="translate(65,25) scale(3)" shape-rendering="crispEdges">${pixels(native.rects)}</g><text x="98" y="178" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#f3dfb3">${label}</text></g>`);
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="860" height="520"><rect width="860" height="520" fill="#162a24"/><text x="20" y="32" fill="#f3dfb3" font-family="sans-serif" font-size="22">Con trỏ pixel · Rừng Khởi Nguyên</text><text x="20" y="54" fill="#b2c7b7" font-family="sans-serif" font-size="12">Mẫu thiết kế lấy từ mã con trỏ; không phải ảnh chụp game hoặc kiểm tra GPU.</text>${cards.join('')}</svg>`;
await fs.mkdir('docs/validation-map-update',{recursive:true});await sharp(Buffer.from(svg)).png().toFile('docs/validation-map-update/pointer-design.png');pointer.dispose();console.log('Prepared code-native pointer design preview.');
