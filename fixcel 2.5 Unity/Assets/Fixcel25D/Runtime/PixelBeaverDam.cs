using System;using UnityEngine;
namespace Fixcel25D {
 public static class SourceDamWater {
 public static bool Valid(string choice)=>choice=="keep"||choice=="break";
 public static double Z(string choice)=>choice=="keep"?18:38;
 public static double Level(double x,double z,double water,string choice)=>Valid(choice)&&Math.Abs(x-176)<=6&&Math.Abs(z-Z(choice))<=8?water-.7:water;
 }
 public partial class PixelGame {
 NativeBeaverDam damView;
 void InitializeDam(){if(!SourceDamWater.Valid(State.damChoice))State.damChoice=null;Shader.SetGlobalVector("_FixcelRiverDiversion",Vector4.zero);var previous=World.Terrain.WaterModifier;World.Terrain.WaterModifier=(x,z,water)=>SourceDamWater.Level(x,z,previous?.Invoke(x,z,water)??water,State.damChoice);damView=World.gameObject.AddComponent<NativeBeaverDam>();damView.Initialize(this);}
 public bool AtBeaverDam()=>Running&&!OutsideUnavailable&&State.health>0&&WebMath.Hypot(Position.x-176,Position.z-28)<=7;
 public string ChooseBeaverDam(string choice){if(!AtBeaverDam()||!SourceDamWater.Valid(choice))return "Đến cạnh đập hải ly.";if(State.damChoice!=null)return "Bạn đã chọn "+(State.damChoice=="keep"?"giữ đập.":"khơi đập.");State.damChoice=choice;damView.Present();Save();return (choice=="keep"?"Giữ đập, để dòng hạ lưu rút bớt.":"Khơi một khe qua đập, cho nước thượng lưu thoát xuống.")+" Cửa hang lộ ra ở (176, "+SourceDamWater.Z(choice)+").";}
 bool OpenBeaverDam(){if(!AtBeaverDam())return false;motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}
 void DrawBeaverDam(){GUILayout.Label("Đập Hải Ly",title);GUILayout.Label("Một đập gỗ giữ dòng suối. Giữ đập hoặc khơi một khe sẽ làm mực nước ở một phía rút xuống.",label);if(State.damChoice==null){if(GUILayout.Button("Giữ đập"))Say(ChooseBeaverDam("keep"));if(GUILayout.Button("Khơi đập"))Say(ChooseBeaverDam("break"));}else GUILayout.Label(State.damChoice=="keep"?"Bạn đã giữ đập. Nước phía bắc đã rút.":"Bạn đã khơi đập. Nước phía nam đã rút.",label);}
 }
}
