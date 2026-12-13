using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 SourcePlayerTravel playerTravel=new SourcePlayerTravel();public MotionPoint? ClickTravelDestination=>playerTravel?.Destination;NavWorld travelNav;string travelAction="ground";readonly List<MotionCircle> travelPlaced=new List<MotionCircle>();
 public bool PickWorldRay(Ray ray,out MotionPoint point){var origin=WorldCoordinates.ToWeb(ray.origin);var direction=WorldCoordinates.ToWeb(ray.direction);return SourceTerrainPicking.Pick(new MotionPoint(origin.x,origin.y,origin.z),new MotionPoint(direction.x,direction.y,direction.z),World.Terrain.Settings.tileSize,movementSurface.height,movementSurface.water,!Indoors,out point);}
 bool PointerTerrain(out MotionPoint point)=>PickWorldRay(World.Camera.ScreenPointToRay(Input.mousePosition),out point);
 public void BeginClickTravel(MotionPoint point,string action="ground"){playerTravel.Begin(point);travelAction=action;travelNav=TravelWorld();}
 void CancelClickTravel()=>playerTravel?.Cancel();
 readonly Dictionary<(int,int),List<MotionCircle>> travelBuckets=new();
 static int TravelCell(double value)=>(int)Math.Floor(value/4);
 void RefreshTravelObstacles(){
  travelBuckets.Clear();
  travelPlaced.Clear();
  if(OutsideUnavailable)return;
  AppendPlacedPillarColliders(travelPlaced);
  var pos=Movement.position;
  AppendStoryWorldColliders(travelPlaced,pos.x,pos.z,66);
  if(landmarkView!=null)foreach(var site in landmarkView.Sites)
   travelPlaced.Add(new MotionCircle{x=site.x,z=site.z,radius=site.kind=="well"?1.4:.85});
  foreach(var c in travelPlaced){
   // Include the largest navigation clearance in neighbouring cell lookups.
   double extent=c.radius+1;
   for(int x=TravelCell(c.x-extent);x<=TravelCell(c.x+extent);x++)
    for(int z=TravelCell(c.z-extent);z<=TravelCell(c.z+extent);z++){
     if(!travelBuckets.TryGetValue((x,z),out var list))travelBuckets[(x,z)]=list=new List<MotionCircle>();
     list.Add(c);
    }
  }
 }
 NavWorld TravelWorld()=>new NavWorld{refreshObstacles=RefreshTravelObstacles,heightAt=movementSurface.height,waterAt=movementSurface.water,waterLevel=movementSurface.forest?World.Terrain.Settings.waterLevel:-100,blocked=(x,z,r)=>{if(!OutsideUnavailable){if(World.Blocked(new Vector3((float)x,0,(float)z),(float)r))return true;if(travelBuckets.TryGetValue((TravelCell(x),TravelCell(z)),out var local))foreach(var c in local)if(WebMath.Hypot(c.x-x,c.z-z)<r+c.radius)return true;}else if(InCave){foreach(var c in ActiveVaultWalls())if(WebMath.Hypot(c.x-x,c.z-z)<r+c.radius)return true;}else if(Indoors){foreach(var c in Interior.Colliders)if(WebMath.Hypot(c.x-x,c.z-z)<r+c.radius)return true;}return false;}};
 PlayerTravelStep SteerClickTravel(double dt,double x,double z){if(WalkingTower&&(OutsideUnavailable||State.health<=0))CancelClickTravel();
 if(WalkingToPin&&(OutsideUnavailable||State.health<=0||Discovery.Target==null||
    Discovery.Target.x!=trackedPinX||Discovery.Target.z!=trackedPinZ))CancelClickTravel();
 var result=playerTravel.Step(dt,x,z,Math.PI/4,Movement.position,CurrentLootSpace,travelNav);if(result.failed)Say("Chưa tìm được lối đến đó. Chọn điểm ở phía lối đi hoặc gần hơn.");if(result.arrived){
 if(travelAction=="tower-entry"){
  result.arrived=false;
  if(!FollowTowerStairs(true)){result.failed=true;Say("Đến gần bậc đầu tiên của tháp.");}
  return result;
 }
 if(travelAction=="tower-up"||travelAction=="tower-down"){
  Say(travelAction=="tower-down"?"Đã xuống chân tháp.":AtTowerSummit()?"Đã lên đỉnh tháp · E để xem Thiên Cầu.":"Đã tới bậc cuối.");
  return result;
 }
 if(travelAction=="map-pin"){var door=DoorForPin(Discovery.Target);Say(AtDoor(door)?"E / G · Vào "+DoorName(door):"Đã đến gần "+Discovery.Target.label+".");return result;}
 if(InDream){Say("Đã đến nơi · nhấn G để tương tác.");return result;}if(InCave&&travelAction=="survey")Say(WebMath.Hypot(Position.x-CrystalCave.Layout.entry.x,Position.z-CrystalCave.Layout.entry.z)<=4?"Đã tới cửa hang · nhấn E để ra ngoài.":"Đã tới ô đã chọn.");else if(InCave)SelectCavePoint(result.target,true);else if(travelAction=="farm")Say(UseGarden(result.target.x,result.target.z));else if(SelectNpcPoint(result.target,true)){}else if(!SelectLootPoint(result.target,true)&&!SelectArrivalCombat(result.target)&&!SelectSessionPoint(result.target))SelectNaturePoint(result.target);}return result;}
 public ResourceNode ChapterTarget(double x,double z)=>OutsideUnavailable?null:SourceResourceTarget.Chapter(World.Data.resources,x,z,n=>n.space=="outside"&&ResourceAvailable(n),World.Terrain.Height,World.Terrain.Water);
 public bool SelectChapterPoint(MotionPoint point,bool arrived=false){var node=ChapterTarget(point.x,point.z);if(node==null)return false;if(WebMath.Hypot(node.x-Position.x,node.z-Position.z)>3.8){if(!arrived)BeginClickTravel(point,"chapter");return true;}CancelClickTravel();var placement=Array.Find(World.Data.placements,p=>p.resource==node.id);if(placement!=null)HarvestChapterNode(node,placement);return true;}
 bool TryChapterResourcePointer()=>!OutsideUnavailable&&PointerTerrain(out var point)&&SelectChapterPoint(point);
 public bool SelectNaturePoint(MotionPoint point){if(OutsideUnavailable)return false;var target=SourceResourceTarget.Nature(World.Forest.Props.Values,point.x,point.z,Movement.position,p=>World.Forest.HarvestRadius(p.id),World.Terrain.Height,World.Hidden.Contains);if(target==null)return false;CancelClickTravel();Harvest(target);return true;}
 bool TryNatureResourcePointer()=>!OutsideUnavailable&&PointerTerrain(out var point)&&SelectNaturePoint(point);
 IEnumerable<Placement> SessionResources(){foreach(var p in World.Data.placements)if(!string.IsNullOrEmpty(p.resource)&&NatureHarvest.Profile(p.resource)!=null&&!Array.Exists(World.Data.resources,n=>n.id==p.resource))yield return p;}
 public bool SelectSessionPoint(MotionPoint point){if(OutsideUnavailable)return false;var target=SourceResourceTarget.Session(SessionResources(),point.x,point.z,Movement.position,World.Hidden.Contains);if(target==null)return false;CancelClickTravel();Harvest(target);return true;}
 bool TrySessionResourcePointer()=>!OutsideUnavailable&&PointerTerrain(out var point)&&SelectSessionPoint(point);
 void ClickGround(){if(!PointerTerrain(out var point))return;if(WebMath.Hypot(point.x-Position.x,point.z-Position.z)>2.7){bool found=false;foreach(var p in SessionResources())if(!World.Hidden.Contains(p.id)&&WebMath.Hypot(p.x-point.x,p.z-point.z)<2.1){point=new MotionPoint(p.x,p.y,p.z);found=true;break;}if(!found)foreach(var m in StoneCircle.Ambushes)if(m.hp>0&&WebMath.Hypot(m.x-point.x,m.z-point.z)<2.1){point=new MotionPoint(m.x,m.y,m.z);break;}BeginClickTravel(point);}}
 }}




