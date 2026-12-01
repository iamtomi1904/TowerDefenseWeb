/** Quiet synthesized ambience; starts only after the player enables sound. */
export class AdventureAudio {
 enabled=false;private ctx:AudioContext|null=null;private wind:GainNode|null=null;private rain:GainNode|null=null;private steps=0;private master:GainNode|null=null;private volume=.55;music=.18;private melody=0;private note=0;
 private samples = new Map<string, AudioBuffer>();
 private track: AudioBufferSourceNode | null = null;
 private trackGain: GainNode | null = null;

 private async loadSamples(ctx: AudioContext) {
   await Promise.all(['woodland','whisper','pickup','harvest','craft','build','hurt'].map(async name => {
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
 private updateTrack(paused: boolean) {
   const buffer = this.samples.get('woodland');
   const ctx = this.ctx;
   if (!ctx || !buffer || !this.master) return false;
   if (!this.track) {
     this.trackGain = ctx.createGain();
     this.trackGain.gain.value = 0;
     this.track = ctx.createBufferSource();
     this.track.buffer = buffer;
     this.track.loop = true;
     this.track.connect(this.trackGain).connect(this.master);
     this.track.start();
   }
   this.trackGain!.gain.setTargetAtTime(paused ? 0 : this.music, ctx.currentTime, .18);
   return true;
 }
 async setEnabled(value:boolean){
  this.enabled=value;if(!value){await this.ctx?.suspend();return;}
  this.ctx??=new AudioContext();const ctx=this.ctx;if(!this.master){this.master=ctx.createGain();this.master.connect(ctx.destination);}this.master.gain.value=this.volume;await ctx.resume();if(this.wind)return;
  const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);let seed=918273;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;}
  const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
  const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=260;const high=ctx.createBiquadFilter();high.type='highpass';high.frequency.value=1300;
  this.wind=ctx.createGain();this.rain=ctx.createGain();this.wind.gain.value=this.rain.gain.value=0;
  source.connect(low).connect(this.wind).connect(this.master!);source.connect(high).connect(this.rain).connect(this.master!);source.start();void this.loadSamples(ctx);
 }
 setVolume(volume:number){this.volume=Math.max(0,Math.min(1,volume));if(this.ctx&&this.master)this.master.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.1);}
 update(dt:number,speed:number,wet:boolean,indoors:boolean,precipitation:boolean,paused:boolean){
  if(!this.ctx||!this.enabled)return;const ctx=this.ctx,gain=paused?0:indoors?.15:1;this.wind?.gain.setTargetAtTime(.035*gain,ctx.currentTime,.3);this.rain?.gain.setTargetAtTime(precipitation?.028*gain:0,ctx.currentTime,.3);
  if(!this.updateTrack(paused)&&!paused&&this.music>0){this.melody-=dt;if(this.melody<=0){this.melody=4;const notes=[196,246.94,293.66,246.94,220,261.63,329.63,293.66];this.tone(notes[this.note++%notes.length],this.music*.07,2.8);}}if(paused||speed<.5){this.steps=0;return;}this.steps-=dt;if(this.steps<=0){this.steps=speed>5?.26:.4;this.tone(wet?95:145,wet?.045:.022,.045);}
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
 private tone(hz:number,volume:number,duration:number){if(!this.ctx)return;const ctx=this.ctx,o=ctx.createOscillator(),gain=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(hz,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(hz*.4,ctx.currentTime+duration);gain.gain.setValueAtTime(volume,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);o.connect(gain).connect(this.master!);o.start();o.stop(ctx.currentTime+duration);o.onended=()=>{o.disconnect();gain.disconnect();};}
 dispose(){this.track?.stop();this.track?.disconnect();this.trackGain?.disconnect();this.samples.clear();void this.ctx?.close();this.ctx=null;}
}
