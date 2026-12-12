export const MOON_STAR_PATHS=[
  [[7,21],[14,13],[21,18],[30,8],[39,19],[48,14],[57,23]],
  [[32,6],[45,19],[42,32],[32,39],[21,31],[20,20],[32,6],[32,28]],
  [[32,5],[44,18],[44,32],[20,32],[20,18],[32,5],[32,32],[32,39]]
] as const;

export function drawMoonConstellation(index:number,width=192,height=120){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d')!;
  const points=MOON_STAR_PATHS[Math.min(MOON_STAR_PATHS.length-1,Math.max(0,index))];
  ctx.scale(width/64,height/44);
  ctx.strokeStyle='#9cc6da';ctx.lineWidth=.65;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.stroke();
  for(const [x,y] of points){
    ctx.fillStyle='rgba(126,205,234,.35)';ctx.fillRect(x-2,y-2,5,5);
    ctx.fillStyle='#fff0b9';ctx.fillRect(x-1,y-1,3,3);
  }
  return canvas;
}
