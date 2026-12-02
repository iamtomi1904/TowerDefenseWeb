import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

// Original pentatonic arrangements. No third-party music or recordings are used.
const encoder=process.env.FFMPEG_PATH||'ffmpeg';
const dir=new URL('../public/audio/origin/',import.meta.url),temp=await fs.mkdtemp(path.join(os.tmpdir(),'origin-score-'));
const rate=44100,seconds=48,frames=rate*seconds;
const scores={
 'forest-day':{tempo:.75,root:261.63,melody:[0,2,4,2,1,0,3,2,4,3,2,1,0,-1,1,2],pad:.012},
 'forest-night':{tempo:1.5,root:220,melody:[4,2,1,0,-1,0,2,1,3,2,0,-1],pad:.025},
 'ben-lau':{tempo:.6,root:293.66,melody:[0,1,2,4,3,2,1,0,2,3,4,2,3,1,0,-1],pad:.01},
 'ruins':{tempo:2,root:196,melody:[0,-1,3,2,-1,4,2,0],pad:.045},
 'swamp':{tempo:1.5,root:164.81,melody:[0,-1,1,0,3,-1,1,-1],pad:.035},
 'boss-rot':{tempo:.375,root:146.83,melody:[0,0,2,1,0,3,1,0,4,3,2,1,0,1,3,2],pad:.02,boss:true},
 'boss-roots':{tempo:.5,root:196,melody:[0,2,4,3,2,0,1,3,4,2,3,1,0,4,3,2],pad:.03,boss:true},
};
try{
 for(const [name,score]of Object.entries(scores)){
  const samples=[new Float32Array(frames),new Float32Array(frames)],scale=[1,9/8,5/4,3/2,5/3];
  function note(time,pitch,duration,level,pan=0,pluck=false){
   const start=Math.round(time*rate),length=Math.min(Math.round(duration*rate),frames-start),hz=score.root*scale[(pitch%5+5)%5]*2**Math.floor(pitch/5);
   for(let i=0;i<length;i++){
    const t=i/rate,envelope=(1-Math.exp(-t/(pluck?.004:.06)))*Math.exp(-t/(pluck?.35:.8))*Math.min(1,(duration-t)/.15);
    const wave=Math.sin(2*Math.PI*hz*t)+.2*Math.sin(4*Math.PI*hz*t)*Math.exp(-t*4)+.07*Math.sin(6*Math.PI*hz*t);
    const value=wave*envelope*level;
    for(let ch=0;ch<2;ch++){samples[ch][start+i]+=value*(ch===0?1-pan:1+pan)*.65;const echo=start+i+Math.round(rate*(ch===0?.23:.37));if(echo<frames)samples[ch][echo]+=value*.16;}
   }
  }
  for(let beat=0;beat*score.tempo<seconds-2;beat++){
   const pitch=score.melody[beat%score.melody.length];if(pitch<0)continue;
   note(beat*score.tempo,pitch,Math.min(2,score.tempo*2.7),.11,Math.sin(beat*1.7)*.25);
   if(beat%4===0){note(beat*score.tempo,-5,2.2,.07,-.1,true);note(beat*score.tempo+.12,2,1.4,.035,.25,true);}
   if(score.boss&&beat%2===0)note(beat*score.tempo,-10,.24,.2,0,true);
  }
  const wav=Buffer.alloc(44+frames*4);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(frames*4,40);
  for(let i=0;i<frames;i++)for(let ch=0;ch<2;ch++){
   const t=i/rate,pad=Math.sin(2*Math.PI*score.root/2*t)*score.pad*(.7+.3*Math.sin(t*.6+ch*.3));
   const fade=Math.min(1,t/1.2,(seconds-t)/2),value=Math.tanh((samples[ch][i]+pad)*1.2)*fade;
   wav.writeInt16LE(Math.round(value*32760),44+i*4+ch*2);
  }
  const input=path.join(temp,name+'.wav');await fs.writeFile(input,wav);
  const result=spawnSync(encoder,['-hide_banner','-loglevel','error','-y','-i',input,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','44100','-c:a','libvorbis','-q:a','4',fileURLToPath(new URL(name+'.ogg',dir))],{encoding:'utf8',windowsHide:true});
  if(result.status!==0)throw Error(result.stderr||String(result.error));await fs.unlink(input);
 }
 await fs.writeFile(new URL('scores.json',dir),JSON.stringify({source:'Original synthesized pentatonic arrangements',sampleRate:rate,channels:2,normalization:'-16 LUFS, -1.5 dBTP',tracks:Object.keys(scores)},null,2)+'\n');
 console.log('Composed '+Object.keys(scores).length+' original chapter scores.');
}finally{const files=await fs.readdir(temp);for(const file of files)await fs.unlink(path.join(temp,file));await fs.rmdir(temp);}
