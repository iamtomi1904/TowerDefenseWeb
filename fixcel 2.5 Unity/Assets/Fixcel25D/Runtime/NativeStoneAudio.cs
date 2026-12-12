using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class StoneToneDefinition {public int step;public string waveform;public double hz,volume,duration,endHz,endGain;}
 [Serializable]public sealed class StoneAudioDefinitions {public double masterVolume;public bool enabled;public StoneToneDefinition[] tones;}
 // Web Audio's stone tone uses continuous exponential frequency and gain ramps.
 // The PCM synthesis uses their analytic phase integral; browser oscillator
 // band-limiting is not claimed to be bit-identical to this sampled triangle.
 public sealed class NativeStoneAudio:MonoBehaviour {
  public StoneAudioDefinitions Definitions{get;private set;}AudioSource source;bool enabledSound;
  readonly Dictionary<int,AudioClip> clips=new Dictionary<int,AudioClip>();
  public int ScheduledCount{get;private set;}public int LastStep{get;private set;}=-99;
  public bool Enabled {get=>enabledSound;set{if(enabledSound==value)return;enabledSound=value;if(source){if(value)source.UnPause();else source.Pause();}}}
  public int CachedClipCount=>clips.Count;
  public void Initialize(bool enabled=false){Definitions=Content.Json<StoneAudioDefinitions>("stone-audio.json");enabledSound=enabled;}
  public StoneToneDefinition Definition(int step){var tone=Array.Find(Definitions.tones,t=>t.step==step);return tone??Array.Find(Definitions.tones,t=>t.step==-1);}
  public static float[] Samples(StoneToneDefinition tone,int rate=44100){if(tone==null||rate<1||!double.IsFinite(tone.hz)||!double.IsFinite(tone.volume)||!double.IsFinite(tone.duration)||!double.IsFinite(tone.endHz)||!double.IsFinite(tone.endGain)||tone.hz<=0||tone.endHz<=0||tone.volume<=0||tone.endGain<=0||tone.duration<=0)throw new ArgumentException("Invalid source stone tone");var data=new float[(int)Math.Round(tone.duration*rate)];double frequencyRatio=tone.endHz/tone.hz,log=Math.Log(frequencyRatio);for(int i=0;i<data.Length;i++){double t=(double)i/rate,phase=Math.Abs(log)<1e-12?tone.hz*t:tone.hz*tone.duration/log*(Math.Pow(frequencyRatio,t/tone.duration)-1),triangle=2/Math.PI*Math.Asin(Math.Sin(phase*Math.PI*2)),gain=tone.volume*Math.Pow(tone.endGain/tone.volume,t/tone.duration);data[i]=(float)(triangle*gain);}return data;}
  public AudioClip Clip(int step){var tone=Definition(step);if(clips.TryGetValue(tone.step,out var cached))return cached;var data=Samples(tone);var clip=AudioClip.Create(tone.step<0?"Source stone hum":"Source menhir note "+(tone.step+1),data.Length,1,44100,false);clip.SetData(data,0);clips[tone.step]=clip;return clip;}
  public bool Play(int step){if(!Enabled)return false;if(!source){source=gameObject.AddComponent<AudioSource>();source.playOnAwake=false;source.spatialBlend=0;source.volume=(float)Definitions.masterVolume;}source.PlayOneShot(Clip(step));ScheduledCount++;LastStep=step;return true;}
  void OnDestroy(){if(source)source.Stop();foreach(var clip in clips.Values)RuntimeObjects.Release(clip);clips.Clear();}
 }
}
