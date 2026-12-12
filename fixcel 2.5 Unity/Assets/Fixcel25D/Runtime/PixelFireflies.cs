using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class CaughtFirefly {public int index,night;}
 public partial class PixelGame {
  NativeFireflies fireflyView;
  public static Vector2 FireflyPoint(int i){double r=5+Math.Sqrt(i)*3;return new Vector2((float)(116+Math.Sin(i*2.399)*r),(float)(80+Math.Cos(i*2.399)*r));}
  public bool FireflyAvailable(int i){if(i<0||i>=12||!(State.hour>=19||State.hour<5)||State.weather!="clear")return false;int key=Math.Max(0,State.day-(State.hour<6?1:0));foreach(var caught in State.caughtFireflies??Array.Empty<CaughtFirefly>())if(caught.index==i&&caught.night>=key)return false;return true;}
  public int NearbyFirefly(){if(!Running||OutsideUnavailable||State.health<=0)return -1;for(int i=0;i<12;i++){var p=FireflyPoint(i);if(WebMath.Hypot(Position.x-p.x,Position.z-p.y)<2.8&&FireflyAvailable(i))return i;}return -1;}
  public bool CatchFirefly(){int index=NearbyFirefly();if(index<0)return false;if(Bag.Count("glass_bottle")<=0){Say("Cần chế tạo lọ thủy tinh để bắt đom đóm.");return true;}int key=Math.Max(0,State.day-(State.hour<6?1:0));var caught=new System.Collections.Generic.List<CaughtFirefly>(State.caughtFireflies??Array.Empty<CaughtFirefly>());caught.RemoveAll(c=>c.index==index);caught.Add(new CaughtFirefly{index=index,night=key});State.caughtFireflies=caught.ToArray();Loot.Model.Spawn(new[]{new Ingredient{id="firefly",count=1}},Position.x,Position.y,Position.z,"outside");State.fireflies=Math.Min(10,State.fireflies+1);if(State.fireflies>=10)CompleteStorySide("side:fireflies");fireflyView?.Present(World.Exact.RealmArtTime);Save();Say("Đã bắt đom đóm · "+State.fireflies+"/10 · R để nhặt. Đủ mười con mở bản vẽ đèn lọ.");return true;}
  void DrawFireflyPrompt(){if(Panel||OutsideUnavailable||State.health<=0||NearbyFirefly()<0)return;string action=Bag.Count("glass_bottle")>0?"E/G · Bắt đom đóm":"Cần lọ thủy tinh để bắt đom đóm";GUI.Box(new Rect(Screen.width/2-190,Screen.height-151,380,30),action+" · "+State.fireflies+"/10");}
 }
}
