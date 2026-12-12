using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 NativeRootLamps rootLampView;public SourceRootLamps RootLamps{get;private set;}
 void InitializeRootLamps(){RootLamps=new SourceRootLamps();RootLamps.Restore(State.rootLamps);rootLampView=World.gameObject.AddComponent<NativeRootLamps>();rootLampView.Initialize(this);}
 public void TickRootLamps(double dt){if(RootLamps==null)return;var result=RootLamps.Tick(dt,Position.x,Position.z,!OutsideUnavailable&&State.health>0,Magic.HasBuff("light"),StoryProgress.Completed.Contains("main:09_dream"));if(result?.accepted==true){if(result.solved!=null)AddUnlock(ref State.chapterUnlocks.solvedPuzzles,"roots");Say(result.message);Save();}if(!OutsideUnavailable&&WebMath.Hypot(Position.x,Position.z+558)>40)RootLamps.Reset();}
 void DrawRootLampStatus(){if(Panel||OutsideUnavailable||RootLamps==null||RootLamps.Index<0)return;GUI.Box(new Rect(Screen.width/2-225,200,450,38),"Đèn Rễ "+(RootLamps.Index+1)+" · "+RootLamps.Remaining.ToString("0.0")+" giây · "+RootLamps.Count+"/3");}
}}
