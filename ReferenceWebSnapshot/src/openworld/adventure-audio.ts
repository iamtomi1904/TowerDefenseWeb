import type {BiomeId} from './biome.ts';

export type ChapterScore='forest-day'|'forest-night'|'ben-lau'|'ruins'|'swamp'|'boss-rot'|'boss-roots';
export interface Soundscape {biome:BiomeId;night:boolean;ruin:boolean;score?:ChapterScore;falls?:{distance:number;reverse:boolean};floatingDistance?:number}
/** Quiet synthesized ambience; starts only after the player enables sound. */
export class AdventureAudio {
 enabled=false;private ctx:AudioContext|null=null;private wind:GainNode|null=null;private rain:GainNode|null=null;private steps=0;private master:GainNode|null=null;private volume=.55;music=.18;private melody=0;private note=0;
 private samples = new Map<string, AudioBuffer>();
 private track: AudioBufferSourceNode | null = null;
 private trackGain: GainNode | null = null;
 private airFilter:BiquadFilterNode|null=null;
 private ambience=new Map<'marsh'|'mountain'|'ruin'|'insects',GainNode>();
 private ambientWait=0;
 private ambientNote=0;
 private musicClock=0;
 private trackName='';
 private fadingTracks=new Set<AudioBufferSourceNode>();
 private fallsGain:GainNode|null=null;
 private fallsFilter:BiquadFilterNode|null=null;
 private floatingWait=0;

 private async loadSamples(ctx: AudioContext) {
   await Promise.all(['woodland','whisper','pickup','harvest','craft','build','hurt','forest-day','forest-night','ben-lau','ruins','swamp','boss-rot','boss-roots'].map(async name => {
     try {
       const response = await fetch('/audio/origin/' + name + '.ogg');
       if (!response.ok) return;
       const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
       if(ctx!==this.ctx)return;
       this.samples.set(name,buffer);
       if(name==='whisper'){
         const echo=ctx.createBuffer(buffer.numberOfChannels,buffer.length,buffer.sampleRate);
         for(let ch=0;ch<buffer.numberOfChannels;ch++){
           const channel=buffer.getChannelData(ch).slice();channel.reverse();echo.copyToChannel(channel,ch);
         }
         this.samples.set('rot-whisper',echo);
       }
     } catch { /* Use the synthesized cue when decoding is unavailable. */ }
   }));
 }
 private updateTrack(paused: boolean,dt:number,score:ChapterScore='forest-day') {
   const name=this.samples.has(score)?score:'woodland',buffer = this.samples.get(name);
   const ctx = this.ctx;
   if (!ctx || !buffer || !this.master) return false;
   if (!this.track||name!==this.trackName&&!paused) {
     if(this.track){
       const old=this.track,oldGain=this.trackGain!;
       oldGain.gain.setTargetAtTime(0,ctx.currentTime,.55);old.stop(ctx.currentTime+2.5);
       this.fadingTracks.add(old);old.onended=()=>{old.disconnect();oldGain.disconnect();this.fadingTracks.delete(old);};
     }
     this.trackName=name;
     this.trackGain = ctx.createGain();
     this.trackGain.gain.value = 0;
     this.track = ctx.createBufferSource();
     this.track.buffer = buffer;
     this.track.loop = true;
     this.track.connect(this.trackGain).connect(this.master);
     this.track.start();
     const playing=this.track;
     playing.onended=()=>{playing.disconnect();if(this.track===playing){this.track=null;this.trackGain?.disconnect();this.trackGain=null;}};
   }
   if(!paused)this.musicClock+=dt;
   // A quiet minute between two-minute passages leaves room for the forest.
   const passage=score.startsWith('boss')||this.musicClock%180<120;
   this.trackGain!.gain.setTargetAtTime(paused||!passage ? 0 : this.music, ctx.currentTime, .8);
   return true;
 }
 async setEnabled(value:boolean){
  this.enabled=value;if(!value){await this.ctx?.suspend();return;}
  this.ctx??=new AudioContext();const ctx=this.ctx;if(!this.master){this.master=ctx.createGain();this.master.connect(ctx.destination);}this.master.gain.value=this.volume;await ctx.resume();if(this.wind)return;
  const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);let seed=918273;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;}
  const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
  const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=260;const high=ctx.createBiquadFilter();high.type='highpass';high.frequency.value=1300;
  this.wind=ctx.createGain();this.rain=ctx.createGain();this.wind.gain.value=this.rain.gain.value=0;
  this.airFilter=low;
  source.connect(low).connect(this.wind).connect(this.master!);source.connect(high).connect(this.rain).connect(this.master!);
  const mountain=ctx.createBiquadFilter();mountain.type='bandpass';mountain.frequency.value=520;mountain.Q.value=.6;
  const mountainGain=ctx.createGain();mountainGain.gain.value=0;source.connect(mountain).connect(mountainGain).connect(this.master!);this.ambience.set('mountain',mountainGain);
  this.fallsFilter=ctx.createBiquadFilter();this.fallsFilter.type='bandpass';this.fallsFilter.frequency.value=1800;this.fallsFilter.Q.value=.5;
  this.fallsGain=ctx.createGain();this.fallsGain.gain.value=0;source.connect(this.fallsFilter).connect(this.fallsGain).connect(this.master!);
  for(const id of ['marsh','ruin','insects']as const){const gain=ctx.createGain();gain.gain.value=0;gain.connect(this.master!);this.ambience.set(id,gain);}
  const hum=ctx.createOscillator();hum.type='sine';hum.frequency.value=98;hum.connect(this.ambience.get('ruin')!);hum.start();
  source.start();void this.loadSamples(ctx);
 }
 setVolume(volume:number){this.volume=Math.max(0,Math.min(1,volume));if(this.ctx&&this.master)this.master.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.1);}
 update(dt:number,speed:number,wet:boolean,indoors:boolean,precipitation:boolean,paused:boolean,land?:Soundscape){
  if(!this.ctx||!this.enabled)return;const ctx=this.ctx,gain=paused?0:indoors?.15:1;this.wind?.gain.setTargetAtTime(.035*gain,ctx.currentTime,.3);this.rain?.gain.setTargetAtTime(precipitation?.028*gain:0,ctx.currentTime,.3);
  this.updateAmbience(dt,land,indoors,paused);
  if(!this.updateTrack(paused,dt,land?.score)&&!paused&&this.music>0){this.melody-=dt;if(this.melody<=0){this.melody=4;const notes=[196,246.94,293.66,246.94,220,261.63,329.63,293.66];this.tone(notes[this.note++%notes.length],this.music*.07,2.8);}}if(paused||speed<.5){this.steps=0;return;}this.steps-=dt;if(this.steps<=0){this.steps=speed>5?.26:.4;this.tone(wet?95:145,wet?.045:.022,.045);}
 }
 private updateAmbience(dt:number,land:Soundscape|undefined,indoors:boolean,paused:boolean){
  const ctx=this.ctx;if(!ctx)return;
  const audible=!paused&&!indoors&&!!land;
  const marsh=audible&&land.biome==='wetland',mountain=audible&&(land.biome==='highland'||land.biome==='taiga');
  const ruins=audible&&land.ruin,insects=audible&&land.night&&!mountain;
  for(const [id,gain]of this.ambience){const level=id==='marsh'?(marsh?.055:0):id==='mountain'?(mountain?.06:0):id==='ruin'?(ruins?.018:0):(insects?.025:0);gain.gain.setTargetAtTime(level,ctx.currentTime,.9);}
  this.airFilter?.frequency.setTargetAtTime(mountain?420:260,ctx.currentTime,1.2);
  const falls=audible&&land.falls?Math.max(0,1-land.falls.distance/30):0;
  this.fallsGain?.gain.setTargetAtTime(falls*.16,ctx.currentTime,.35);
  this.fallsFilter?.frequency.setTargetAtTime(land?.falls?.reverse?650:1800,ctx.currentTime,.8);
  if(!audible)return;
  this.floatingWait-=dt;
  if(land.floatingDistance!==undefined&&land.floatingDistance<30&&this.floatingWait<=0){this.floatingWait=5;this.tone(392,.025*(1-land.floatingDistance/30),1.5);}
  this.ambientWait-=dt;if(this.ambientWait>0)return;
  this.ambientWait=marsh?2.4:insects?1.6:4;
  const note=this.ambientNote++;
  if(marsh){this.ambientTone('marsh',105+(note%3)*24,74,.28,0);this.ambientTone('marsh',180,65,.15,.32);}
  if(insects)for(let i=0;i<3;i++)this.ambientTone('insects',4100+(note%4)*170,3900,.065,i*.13);
 }
 private ambientTone(layer:'marsh'|'insects',from:number,to:number,duration:number,delay:number){
  const ctx=this.ctx,bus=this.ambience.get(layer);if(!ctx||!bus)return;
  const voice=ctx.createOscillator(),envelope=ctx.createGain(),time=ctx.currentTime+delay;
  voice.type='sine';voice.frequency.setValueAtTime(from,time);voice.frequency.exponentialRampToValueAtTime(to,time+duration);
  envelope.gain.setValueAtTime(.0001,time);envelope.gain.exponentialRampToValueAtTime(.7,time+.015);envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
  voice.connect(envelope).connect(bus);voice.start(time);voice.stop(time+duration+.01);voice.onended=()=>{voice.disconnect();envelope.disconnect();};
 }
 windNote(beat:number){
   if(!this.enabled||!this.ctx||!this.master)return;
   const ctx=this.ctx,t=ctx.currentTime,o=ctx.createOscillator(),gain=ctx.createGain();
   o.frequency.value=[293.66,349.23,392,349.23,440,523.25][Math.min(5,beat)];
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.055,t+.25);gain.gain.exponentialRampToValueAtTime(.0001,t+.95);
   o.connect(gain).connect(this.master);o.start(t);o.stop(t+1);o.onended=()=>{o.disconnect();gain.disconnect();};
 }
 stoneNote(step:number){if(this.enabled)this.tone([130.81,146.83,164.81,174.61,196,220,246.94][step]??110,.12,.85);}
 bell(i:number){if(this.enabled)this.tone([523.25,659.25,783.99,1046.5][i%4],.09,.55);}
 spell(id:string){
  if(!this.enabled)return;
  const pitch:Record<string,number>={light:659.25,grow:523.25,shield:392,bind:293.66,bolt:880,sight:783.99,gate:1046.5,root_bridge:349.23};
  this.tone(pitch[id]??440,.04,id==='gate'?.8:.35);
 }
 puzzle(){if(this.enabled){this.tone(523.25,.045,.7);this.tone(783.99,.025,1);}}
 omen(kind:'mother'|'moon'){
  if(!this.enabled)return;for(const hz of kind==='mother'?[261.63,329.63,392]:[523.25,783.99])this.tone(hz,.025,kind==='mother'?2.8:1.6);
 }
 impact(kind:string){
   if (!this.enabled || !this.ctx || !this.master) return;
   const sample = this.samples.get(kind);
   if (sample) {
     const player = this.ctx.createBufferSource();
     player.buffer = sample;
     player.connect(this.master);
     player.onended = () => player.disconnect();
     player.start();
     return;
   }
   this.tone(kind==='hurt'?160:kind==='harvest'?290:kind==='craft'?520:kind==='build'?220:kind==='ui'?430:340,.045,.1);}
 private streetBeat=-1;
 streetPerformance(time:number,distance:number,paused:boolean){if(!this.enabled||!this.ctx||paused||distance>28||this.music<=0)return;const phase=time%30,beat=Math.floor(time/.375);if(phase>=24||beat===this.streetBeat)return;this.streetBeat=beat;const melody=[293.66,329.63,392,440,392,329.63,293.66,246.94,261.63,293.66,329.63,392,329.63,293.66,261.63,246.94],gain=(1-distance/28)*this.music;this.tone(melody[beat%melody.length],gain*.18,.3);if(beat%2===0){const ctx=this.ctx,voice=ctx.createOscillator(),envelope=ctx.createGain();voice.type='sine';voice.frequency.value=melody[beat%melody.length];envelope.gain.setValueAtTime(.0001,ctx.currentTime);envelope.gain.exponentialRampToValueAtTime(Math.max(.0002,gain*.065),ctx.currentTime+.06);envelope.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.55);voice.connect(envelope).connect(this.master!);voice.start();voice.stop(ctx.currentTime+.55);voice.onended=()=>{voice.disconnect();envelope.disconnect();};}}
 private tone(hz:number,volume:number,duration:number){if(!this.ctx)return;const ctx=this.ctx,o=ctx.createOscillator(),gain=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(hz,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(hz*.4,ctx.currentTime+duration);gain.gain.setValueAtTime(volume,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);o.connect(gain).connect(this.master!);o.start();o.stop(ctx.currentTime+duration);o.onended=()=>{o.disconnect();gain.disconnect();};}
 dispose(){this.track?.stop();this.track?.disconnect();this.trackGain?.disconnect();for(const track of this.fadingTracks){track.onended=null;track.disconnect();}this.fadingTracks.clear();this.track=null;this.trackGain=null;this.ambience.clear();this.airFilter=this.fallsFilter=null;this.fallsGain=null;this.wind=this.rain=this.master=null;this.samples.clear();void this.ctx?.close();this.ctx=null;}
}
