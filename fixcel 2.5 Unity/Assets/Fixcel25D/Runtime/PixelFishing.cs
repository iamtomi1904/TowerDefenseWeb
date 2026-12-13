using System;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  public SourceFishing Fishing{get;private set;}public NativeFishView FishView{get;private set;}
  InventorySlot HeldFishingRod(){if(Held!="fishing_rod"&&Held!="fishing_rod_good")return null;return Array.Find(Bag.Slots,s=>s?.item==Held&&Bag.IsGear(s)&&s.durability>0);}
  public string TryFishingAt(Vector3 point){var rod=HeldFishingRod();if(rod==null)return null;if(State.health<=0||OutsideUnavailable)return "Chỉ câu từ bờ hoặc chỗ nước cạn ngoài trời.";if(Fishing.Cast!=null)return Fishing.Cast.phase=="bite"?ReelCurrentFishing():"Đợi phao chìm rồi bấm R hoặc Kéo cần.";double water=World.Terrain.Water(Position.x,Position.z);if(Movement.isSwimming||water-World.Terrain.Height(Position.x,Position.z)>.95)return "Đứng trên bờ hoặc nước cạn để thả câu.";FishAnimal target=null;double nearest=4;foreach(var fish in FishView.Population.Animals.Values){if(!SourceFishPopulation.Fish(fish.species))continue;double toPoint=WebMath.Hypot(fish.x-point.x,fish.z-point.z),distance=WebMath.Hypot(fish.x-Position.x,fish.z-Position.z);if(toPoint<nearest&&distance>=2&&distance<=12){nearest=toPoint;target=fish;}}if(target==null)return "Bấm vùng nước gần cá đang bơi, cách bạn 2–12 bước.";if(State.stamina<3)return "Chưa đủ thể lực để thả câu.";for(int i=1;i<10;i++){double t=i/10d,x=Position.x+(target.x-Position.x)*t,z=Position.z+(target.z-Position.z)*t;if(World.Terrain.Height(x,z)>Position.y+1.4||World.Blocked(new Vector3((float)x,Position.y,(float)z),.12f))return "Dây câu bị chắn bởi cây hoặc vách; chọn chỗ thoáng.";}string bait=Bag.ResourceCount("wood_grub")>0?"wood_grub":"grass_seed";if(!Bag.Pay(new[]{new Ingredient{id=bait,count=1}}))return "Cần mồi: 1 ấu trùng gỗ hoặc 1 hạt cỏ.";State.stamina-=3;Fishing.Start(State.seed,target.id,rod.uid,new FishingPoint{x=Position.x,y=Position.y,z=Position.z},new FishingPoint{x=target.x,y=World.Terrain.Water(target.x,target.z)+.05,z=target.z},rod.item=="fishing_rod_good"?1.25:1);Save();Movement.BeginAction("fish_cast",new NavPoint(target.x,target.z));PresentMovement();return "Đã thả câu · giữ yên, chờ phao chìm rồi R để kéo trong 2 giây.";}
  Rect FishingControlsRect=>new Rect(Screen.width/2-190,Screen.height-180,380,85);
  bool FishingControlsUnderPointer()=>Fishing?.Cast!=null&&FishingControlsRect.Contains(new Vector2(Input.mousePosition.x,Screen.height-Input.mousePosition.y));
  public Vector3 FishingAim(Ray ray){
   // Intersect the cursor ray at each nearby fish's own water surface.
   Vector3 aim=Position+Vector3.right*30;
   float best=16;
   foreach(var fish in FishView.Population.Animals.Values){if(!SourceFishPopulation.Fish(fish.species))continue;
    double range=WebMath.Hypot(fish.x-Position.x,fish.z-Position.z);
    if(range<2||range>12)continue;
    float level=(float)World.Terrain.Water(fish.x,fish.z);
    if(!new Plane(Vector3.up,-level).Raycast(ray,out float distance))continue;
    var point=WorldCoordinates.ToWeb(ray.GetPoint(distance));
    float dx=point.x-(float)fish.x,dz=point.z-(float)fish.z,d2=dx*dx+dz*dz;
    if(d2<best){best=d2;aim=new Vector3((float)fish.x,level,(float)fish.z);}
   }
   return aim;
  }
  bool HandleFishingClick(){if(HeldFishingRod()==null)return false;var ray=World.Camera.ScreenPointToRay(Input.mousePosition);Say(TryFishingAt(FishingAim(ray)));return true;}
  void WearFishingRod(string uid){var rod=Bag.Find(uid);if(rod!=null&&(rod.item=="fishing_rod"||rod.item=="fishing_rod_good"))Bag.Wear(uid,1);}
  public string CancelCurrentFishing(){if(Fishing.Cast!=null)WearFishingRod(Fishing.Cast.weapon);Fishing.Cancel();FishView.PresentCast(null,Position);Save();return "Đã thu dây · mồi đã dùng.";}
  public string ReelCurrentFishing(){var cast=Fishing.Cast;if(cast==null)return "Chưa thả câu.";if(cast.phase!="bite")return "Cá chưa cắn câu · chờ phao chìm.";if(WebMath.Hypot(Position.x-cast.origin.x,Position.z-cast.origin.z)>1.2||HeldFishingRod()?.uid!=cast.weapon){WearFishingRod(cast.weapon);Fishing.Cancel();return "Đã rời chỗ hoặc đổi cần · cá thoát.";}WearFishingRod(cast.weapon);string id=Fishing.Reel();FishView.PresentCast(null,Position);if(!FishView.Population.Animals.TryGetValue(id,out var fish))return "Cá đã bơi đi.";var drops=FishView.Population.Catch(id,State.day);if(drops==null)return "Cá đã bơi đi.";RecordStoryFishCatch(fish.species);Loot.Model.Spawn(drops,Position.x,Math.Max(Position.y,World.Terrain.Water(Position.x,Position.z)-.4),Position.z,"outside");Save();return "Đã kéo được "+FishView.Population.Definition(fish.species).name+" · vật phẩm rơi cạnh bạn · R để nhặt.";}
  public void UpdateFishingGameplay(float dt){if(Fishing.Cast!=null){Movement.facingAngle=Math.Atan2(Fishing.Cast.point.x-Position.x,Fishing.Cast.point.z-Position.z);Movement.usingTool=true;PresentMovement();}FishView.Tick(dt,Position,State.day,State.hour,!Indoors,Fishing.Cast);var cast=Fishing.Cast;if(cast==null)return;bool valid=!OutsideUnavailable&&State.health>0&&!Movement.isSwimming&&WebMath.Hypot(Position.x-cast.origin.x,Position.z-cast.origin.z)<=1.2&&HeldFishingRod()?.uid==cast.weapon&&FishView.Population.Animals.TryGetValue(cast.target,out var fish)&&WebMath.Hypot(fish.x-cast.point.x,fish.z-cast.point.z)<6;string result=Fishing.Step(dt,valid);FishView.PresentCast(Fishing.Cast,Position);if(result=="escaped")WearFishingRod(cast.weapon);if(result!=null)Say(result=="bite"?"Cá cắn câu! R hoặc Kéo cần ngay.":"Cá đã thoát · mồi đã dùng.");}
  void DrawFishingControls(){if(Panel||Fishing?.Cast==null)return;GUILayout.BeginArea(FishingControlsRect,GUI.skin.box);GUILayout.Label(Fishing.Cast.phase=="bite"?"Cá cắn câu! Kéo ngay.":"Đợi phao chìm · giữ yên");GUILayout.BeginHorizontal();if(GUILayout.Button("Kéo cần · R"))Say(ReelCurrentFishing());if(GUILayout.Button("Thu dây"))Say(CancelCurrentFishing());GUILayout.EndHorizontal();GUILayout.EndArea();}
 }
}
