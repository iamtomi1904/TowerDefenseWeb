import fs from 'node:fs/promises';import path from 'node:path';import {root,load} from './web-export-runtime.mjs';
const {AdventureAudio}=await load('adventure-audio');
const captures=[],audio=new AdventureAudio();let now=12.5;
const ctx={get currentTime(){return now;},createOscillator(){const event={step:currentStep,waveform:'',frequency:[],gain:[],start:null,stop:null};captures.push(event);return {set type(value){event.waveform=value},frequency:{setValueAtTime(value,time){event.frequency.push({value,time})},exponentialRampToValueAtTime(value,time){event.frequency.push({value,time})}},connect(){return {connect(){}}},start(time){event.start=time??now},stop(time){event.stop=time},disconnect(){}};},createGain(){const event=captures.at(-1);return {gain:{setValueAtTime(value,time){event.gain.push({value,time})},exponentialRampToValueAtTime(value,time){event.gain.push({value,time})}},disconnect(){}};}};
let currentStep=-1;audio.ctx=ctx;audio.master={};const defaultEnabled=audio.enabled,masterVolume=audio.volume;
audio.stoneNote(0);if(captures.length)throw Error('Source disabled audio dispatched a cue');audio.enabled=true;
for(const step of [-2,-1,0,1,2,3,4,5,6,7]){currentStep=step;audio.stoneNote(step);}
const tones=captures.filter(c=>c.step>=-1&&c.step<=6).map(c=>({step:c.step,waveform:c.waveform,hz:c.frequency[0].value,volume:c.gain[0].value,duration:c.stop-now,endHz:c.frequency[1].value,endGain:c.gain[1].value}));
const definitions={enabled:defaultEnabled,masterVolume,tones};
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/stone-audio.json'),JSON.stringify(definitions));
await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/stone-audio-reference.json'),JSON.stringify({defaultEnabled,masterVolume,captures}));console.log('STONE_AUDIO_EXPORTED',tones.length,'tones',captures.length,'source captures');
