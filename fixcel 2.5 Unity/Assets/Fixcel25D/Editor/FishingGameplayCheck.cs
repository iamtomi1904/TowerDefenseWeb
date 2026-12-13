using System;using System.IO;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class FishingGameplayCheck {
  static bool Bank(PixelGame game,FishAnimal fish,out Vector3 point){foreach(double radius in new[]{10d,11.5,8,6,4,2.5})for(int i=0;i<48;i++){double angle=i*Math.PI/24,x=fish.x+Math.Cos(angle)*radius,z=fish.z+Math.Sin(angle)*radius,y=game.World.Terrain.Height(x,z);if(game.World.Terrain.Water(x,z)-y>.95||game.World.Blocked(new Vector3((float)x,(float)y,(float)z),.4f))continue;bool clear=true;for(int j=1;j<10;j++){double t=j/10d,px=x+(fish.x-x)*t,pz=z+(fish.z-z)*t;if(game.World.Terrain.Height(px,pz)>y+1.4||game.World.Blocked(new Vector3((float)px,(float)y,(float)pz),.12f)){clear=false;break;}}if(clear){point=new Vector3((float)x,(float)y,(float)z);return true;}}point=default;return false;}
  static void Capture(Camera camera){var rt=new RenderTexture(1280,720,24);camera.targetTexture=rt;camera.Render();var previous=RenderTexture.active;RenderTexture.active=rt;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();Directory.CreateDirectory("Docs/Previews");File.WriteAllBytes("Docs/Previews/unity-fishing-bite.png",image.EncodeToPNG());RenderTexture.active=previous;camera.targetTexture=null;rt.Release();UnityEngine.Object.DestroyImmediate(image);UnityEngine.Object.DestroyImmediate(rt);}
  public static void CheckLakeAndBuild(){
   RuntimeSmoke.Run();
   var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
   g.TestMode=false;
   foreach(var slot in new List<InventorySlot>(g.Bag.Slots))if(slot!=null)g.Bag.RemoveUid(slot.uid,slot.count);
   g.Bag.Add("fishing_rod",1);g.Bag.Add("wood_grub",10);g.Held="fishing_rod";
   var habitat=g.FishView.Habitat;
   var pop=g.FishView.Population;
   var lake=SourceFishPopulation.SilverLakeHabitat();
   for(int i=0;i<25;i++)pop.Stream(lake.x-55,lake.z,habitat,g.State.day,12);
   int seen=0;bool cast=false;
   foreach(var fish in new List<FishAnimal>(pop.Animals.Values)){
    if(!fish.id.StartsWith("animal:-703:"))continue;
    seen++;
    double level=g.World.Terrain.Water(fish.x,fish.z);
    if(level<=habitat.waterLevel+1.5||Math.Abs(fish.y-level+1.2)>.001)throw new Exception("Fish depth at lake");
    if(!Bank(g,fish,out var bank))continue;
    g.PlaceMovement(bank.x,bank.z);
    var surface=WorldCoordinates.ToUnity(new Vector3((float)fish.x,(float)level,(float)fish.z));
    var dir=new Vector3(.5f,-1,.5f).normalized;
    var aim=g.FishingAim(new Ray(surface-dir*40,dir));
    g.TryFishingAt(aim);
    if(g.Fishing.Cast==null)continue;
    if(g.Fishing.Cast.target!=fish.id||Math.Abs(g.Fishing.Cast.point.y-level-.05)>.001)throw new Exception("Phao sai độ cao");
    g.World.Refresh(g.Position,true);
    g.World.Follow(g.Position);
    for(int tick=0;tick<200&&g.Fishing.Cast?.phase=="wait";tick++){
     g.StepMovement(.05,0,0,false,false);
     g.UpdateFishingGameplay(.05f);
    }
    if(g.Fishing.Cast?.phase!="bite")continue;
    var before=new HashSet<GroundLootItem>(g.Loot.Model.Items);
    string reel=g.ReelCurrentFishing();
    if(pop.Animals.ContainsKey(fish.id))throw new Exception("Fish not reeled: "+reel);
    foreach(var drop in new List<GroundLootItem>(g.Loot.Model.Items)){
     if(before.Contains(drop)||drop.space!="outside")continue;
     g.Loot.Pickup(g.Position,"outside",drop.id);
     if(!g.Loot.Model.Items.Contains(drop))cast=true;
    }
    if(!cast)throw new Exception("Cannot collect catch at bank: "+reel);
    break;
   }
   if(!cast)throw new Exception("Silver Lake cast failed, residents="+seen);
   Debug.Log("FIXCEL_SILVER_FISHING_PASSED");
   g.TestMode=true;
   ProjectSetup.Build();
  }
  public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.TestMode=false;foreach(var item in new List<InventorySlot>(game.Bag.Slots))if(item!=null)game.Bag.RemoveUid(item.uid,item.count);game.Bag.Add("fishing_rod",1);game.Bag.Add("wood_grub",30);game.Held="fishing_rod";var rod=Array.Find(game.Bag.Slots,s=>s?.item=="fishing_rod");double durability=rod.durability;int caught=0,attempts=0;foreach(string species in new[]{"animal_carp","animal_carp","animal_carp","animal_carp","animal_carp","animal_catfish"}){bool success=false;for(int retry=0;retry<5&&!success;retry++){game.State.day=1+retry*6+caught*30;foreach(var code in new[]{"L08","L09"}){game.Teleport(Array.Find(game.World.Sites,s=>s.code==code));for(int n=0;n<25;n++)game.FishView.Population.Stream(game.Position.x,game.Position.z,game.FishView.Habitat,game.State.day,12);foreach(var fish in new List<FishAnimal>(game.FishView.Population.Animals.Values)){if(fish.species!=species||!Bank(game,fish,out var bank))continue;game.PlaceMovement(bank.x,bank.z);game.World.Refresh(game.Position,true);game.World.Follow(game.Position);string text=game.TryFishingAt(new Vector3((float)fish.x,0,(float)fish.z));if(game.Fishing.Cast==null)continue;attempts++;for(int tick=0;tick<200&&game.Fishing.Cast?.phase=="wait";tick++){game.StepMovement(.05,0,0,false,false);game.UpdateFishingGameplay(.05f);}if(game.Fishing.Cast?.phase!="bite")continue;if(caught==0){game.FishView.Tick(0,game.Position,game.State.day,game.State.hour,true,game.Fishing.Cast);game.Hero.SendMessage("LateUpdate");if(!game.Hero.HeldToolTip.HasValue)throw new Exception("Held fishing rod missing from source hand socket");game.FishView.PresentCast(game.Fishing.Cast,game.Position);Capture(game.World.Camera);}
string reel=game.ReelCurrentFishing();if(!reel.StartsWith("Đã kéo được"))throw new Exception("Valid fish reel failed: "+reel);foreach(var loot in new List<GroundLootItem>(game.Loot.Model.Items)){if(loot.space!="outside")continue;game.PlaceMovement(loot.x,loot.z);game.Loot.Pickup(game.Position,"outside",loot.id);}caught++;success=true;break;}if(success)break;}}if(!success)throw new Exception("No naturally spawned reachable "+species+" after "+attempts+" casts; population="+game.FishView.Population.Animals.Count);}if(game.State.carpCatches!=5||game.State.catfishCatches!=1||rod.durability>=durability||game.Bag.ResourceCount("wood_grub")>=30)throw new Exception("Fishing catch/bait/wear not recorded");var npcs=Content.Json<VillageEndpoints>("village-services-20261125.json").npcs;var fisher=Array.Find(npcs,n=>n.name.StartsWith("Lão Chài"));game.PlaceMovement(fisher.x,fisher.z);game.State.hour=12;game.TryOpenVillageCommerce();string delivery=game.DeliverFishToCurrentNpc();if(!game.StoryProgress.SideDone.Contains("side:fisher")||game.Bag.Count("fishing_rod_good")!=1)throw new Exception("Caught fish did not complete quest: "+delivery);game.Save();game.TestMode=true;File.WriteAllText("Docs/fishing-gameplay-result.json","{\"naturalTerrainPopulation\":true,\"successfulCasts\":"+caught+",\"castAttempts\":"+attempts+",\"baitRodWear\":true,\"lootPickup\":true,\"fisherQuestAndGoodRod\":true,\"scriptedDayAdvancement\":true,\"manualUIVisualAcceptance\":false}");Debug.Log("FISHING_GAMEPLAY_PASSED naturalCatches="+caught+" bait/wear/loot/fisherQuest");}
 }
}
