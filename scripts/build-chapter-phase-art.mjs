import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

const directory = fileURLToPath(new URL('../public/openworld-art/v40/actors/', import.meta.url));
const phases = [
  {id:'boss_slime_king_rot', phase:2, glow:[221,165,76], width:.86, height:1.13},
  {id:'boss_slime_king_rot', phase:3, glow:[250,105,119], width:1.14, height:.84},
  {id:'boss_root_guardian', phase:2, glow:[181,237,99], width:1.12, height:1.10}
];

for (const design of phases) {
  for (const normal of [false,true]) {
    const suffix = normal ? '-normal' : '';
    const {data,info} = await sharp(directory+design.id+suffix+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const size = info.width/4;
    const output = Buffer.alloc(data.length);
    for(let row=0;row<6;row++)for(let column=0;column<4;column++){
      const pulse=[0,.06,.11,.03][column]*(row>=3?1.5:1);
      const sx=design.width+(design.phase===3?pulse:-pulse);
      const sy=design.height+(design.phase===3?-pulse:pulse);
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const u=Math.round((x-size*.5)/sx+size*.5);
        const v=Math.round((y-size*.91)/sy+size*.91);
        if(u<0||u>=size||v<0||v>=size)continue;
        const from=((row*size+v)*info.width+column*size+u)*4;
        const to=((row*size+y)*info.width+column*size+x)*4;
        data.copy(output,to,from,from+4);
        if(normal||!data[from+3])continue;
        const seam=Math.abs((u+2*v+column*2+row*7)%23-11);
        const glow=data[from+1]>60&&seam<2?.56+pulse:.07+pulse*.5;
        for(let channel=0;channel<3;channel++)output[to+channel]=Math.round(data[from+channel]*(1-glow)+design.glow[channel]*glow);
      }
    }
    await sharp(output,{raw:{width:info.width,height:info.height,channels:4}})
      .png().toFile(directory+design.id+'-phase-'+design.phase+suffix+'.png');
  }
}
