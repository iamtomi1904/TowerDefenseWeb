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
#if UNITY_EDITOR
 public void PrimeDamRegion(){
  Discovery.Reveal(176,28,40);
  MapRegion(0,0);
  var tile=mapTiles["0,0"];
  tile.cursor=512;
  for(int i=0;i<tile.cursor;i++)if((tile.mask[i>>3]&(1<<(i&7)))!=0)
   tile.raster[i]=SourceMapRaster.Sample(i,0,0,World.Terrain,mapConfig);
  UploadMapTile(tile);
 }
 public void CheckDamRegion(){
  var tile=mapTiles["0,0"];
  for(int i=0;i<tile.cursor;i++){
   if((tile.mask[i>>3]&(1<<(i&7)))==0)continue;
   if(!tile.raster[i].Equals(SourceMapRaster.Sample(i,0,0,World.Terrain,mapConfig)))
    throw new Exception("Stale river sample "+i);
  }
 }
#endif
 void RefreshDamMap(double center){
  foreach(var tile in mapTiles.Values){
   if(tile.rx!=0||tile.rz!=0)continue;
   bool dirty=false;
   for(int row=0;row<6;row++){
    if(Math.Abs(row*8+4-center)>8)continue;
    for(int col=21;col<=22;col++){
     int i=row*64+col;
     if(i>=tile.cursor||(tile.mask[i>>3]&(1<<(i&7)))==0)continue;
     tile.raster[i]=SourceMapRaster.Sample(i,tile.rx,tile.rz,World.Terrain,mapConfig);
     dirty=true;
    }
   }
   if(dirty)UploadMapTile(tile);
  }
 }
 public bool AtBeaverDam()=>Running&&!OutsideUnavailable&&State.health>0&&WebMath.Hypot(Position.x-176,Position.z-28)<=7;
 public string ChooseBeaverDam(string choice){if(!AtBeaverDam()||!SourceDamWater.Valid(choice))return "Đến cạnh đập hải ly.";if(State.damChoice!=null)return "Bạn đã chọn "+(State.damChoice=="keep"?"giữ đập.":"khơi đập.");State.damChoice=choice;
  double center=SourceDamWater.Z(choice);
  World.RefreshRiverTerrain(176,center,6,8);
  RefreshDamMap(center);
  damView.Present();Save();return (choice=="keep"?"Giữ đập, để dòng hạ lưu rút bớt.":"Khơi một khe qua đập, cho nước thượng lưu thoát xuống.")+" Cửa hang lộ ra ở (176, "+SourceDamWater.Z(choice)+").";}
 bool OpenBeaverDam(){if(!AtBeaverDam())return false;motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}
 void DrawBeaverDam(){GUILayout.Label("Đập Hải Ly",title);GUILayout.Label("Một đập gỗ giữ dòng suối. Giữ đập hoặc khơi một khe sẽ làm mực nước ở một phía rút xuống.",label);if(State.damChoice==null){if(GUILayout.Button("Giữ đập"))Say(ChooseBeaverDam("keep"));if(GUILayout.Button("Khơi đập"))Say(ChooseBeaverDam("break"));}else GUILayout.Label(State.damChoice=="keep"?"Bạn đã giữ đập. Nước phía bắc đã rút.":"Bạn đã khơi đập. Nước phía nam đã rút.",label);}
 }
}
