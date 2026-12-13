using System;using System.Collections.Generic;using System.Reflection;using UnityEngine;
namespace Fixcel25D.Editor {public static class PointerTravelCheck {
 public static void CheckAndBuild(){
  var nav=new NavWorld{heightAt=(x,z)=>0,waterAt=(x,z)=>-1,blocked=(x,z,r)=>x>45-(r-.38)&&x<47+(r-.38)&&Math.Abs(z)<3+(r-.38),
   explored=(x,z)=>Math.Abs(z)<8,staged=true};
  var travel=new SourcePlayerTravel();
  var pos=new MotionPoint(0,0,0);
  travel.Begin(new MotionPoint(102,0,0));
  bool arrived=false;
  for(int i=0;i<1500;i++){
   var step=travel.Step(.05,0,0,0,pos,"outside",nav,()=>0);
   if(step.failed)throw new Exception("Map route failed");
   if(step.arrived){arrived=true;break;}
   pos.x+=step.x*.2;pos.z+=step.z*.2;
   if(nav.blocked(pos.x,pos.z,.38)||!nav.explored(pos.x,pos.z))throw new Exception("Map route crossed obstacle");
  }
  if(!arrived||pos.x<99)throw new Exception("Long route incomplete");
  travel.Begin(new MotionPoint(0,0,0));
  travel.Step(.05,1,0,0,pos,"outside",nav);
  if(travel.Destination.HasValue)throw new Exception("Manual cancellation");
  nav.explored=(x,z)=>x>94&&Math.Abs(z)<4;
  travel.Begin(new MotionPoint(0,0,0));
  if(!travel.Step(.05,0,0,0,pos,"outside",nav,()=>0).failed)throw new Exception("Fog bypass");
  Debug.Log("FIXCEL_MAP_WALK_PASSED");
  RuntimeSmoke.Run();
  var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
  var exact=g.World.Exact;
  var all=exact.Reference.colliders;
  var localCircles=new List<MotionCircle>();
  int probes=0,totalNearby=0;
  for(int index=0;index<all.Length;index+=Math.Max(1,all.Length/256)){
   var c=all[index];
   var probePosition=new Vector3(c.x+c.radius+.25f,0,c.z);
   localCircles.Clear();
   exact.AppendMovementCircles(probePosition.x,probePosition.z,localCircles);
   int cursor=0;
   bool blocked=false;
   foreach(var item in all){
    float dx=probePosition.x-item.x,dz=probePosition.z-item.z,reach=item.radius+.4f;
    blocked|=dx*dx+dz*dz<reach*reach;
    if(Math.Abs(dx)>item.radius+6||Math.Abs(dz)>item.radius+6)continue;
    while(cursor<localCircles.Count&&(localCircles[cursor].x!=item.x||localCircles[cursor].z!=item.z||localCircles[cursor].radius!=item.radius))cursor++;
    if(cursor++>=localCircles.Count)throw new Exception("Missing local collision "+index);
   }
   if(exact.Blocked(probePosition,.4f)!=blocked)throw new Exception("Collision mismatch "+index);
   probes++;totalNearby+=localCircles.Count;
  }
  Debug.Log($"FIXCEL_COLLISION_PASSED probes={probes} all={all.Length} nearby={totalNearby/Math.Max(1,probes)}");
  var start=g.Position;
  double x=start.x+12,z=start.z;
  g.Discovery.Reveal(start.x,start.z,28);
  if(!g.Discovery.Track(x,z,"Điểm thử")||!g.WalkToTrackedPin())throw new Exception("Map pin unavailable");
  var steer=typeof(PixelGame).GetMethod("SteerClickTravel",BindingFlags.NonPublic|BindingFlags.Instance);
  bool reached=false;
  for(int i=0;i<800;i++){
   var step=(PlayerTravelStep)steer.Invoke(g,new object[]{.05,0d,0d});
   if(step.failed)throw new Exception("Spawn route blocked at "+g.Position+" target "+x+","+z);
   if(step.arrived){reached=true;break;}
   g.StepMovement(.05,step.x,step.z,false,step.jump);
  }
  if(!reached||WebMath.Hypot(g.Position.x-x,g.Position.z-z)>=3)throw new Exception("Spawn walk incomplete "+g.Position);
  Debug.Log("FIXCEL_WORLD_WALK_PASSED "+start+" -> "+g.Position);
  var tree=Array.Find(g.World.Sites,s=>s.code=="L15");
  g.Teleport(tree);
  g.Discovery.Reveal(tree.x,tree.z,32);
  if(!g.Discovery.Track(tree.x,tree.z,tree.name)||!g.WalkToTrackedPin())throw new Exception("Mother Tree destination");
  reached=false;
  for(int i=0;i<800;i++){
   var step=(PlayerTravelStep)steer.Invoke(g,new object[]{.05,0d,0d});
   if(step.failed)throw new Exception("L15 blocked at "+g.Position+" tree "+tree.x+","+tree.z);
   if(step.arrived){reached=true;break;}
   g.StepMovement(.05,step.x,step.z,false,step.jump);
  }
  var gap=WebMath.Hypot(g.Position.x-tree.x,g.Position.z-tree.z);
  if(!reached||gap>=5||gap<2.5+g.Movement.definition.colliderRadius)throw new Exception("L15 stopping distance "+gap);
  Debug.Log("FIXCEL_L15_APPROACH_PASSED gap="+gap);
  var tower=Content.Json<TowerTraversalData>("tower-traversal.json");
  var foot=tower.steps[0];
  g.TeleportTo((float)foot.x+4,(float)foot.z+4);
  g.Discovery.Reveal(tower.x,tower.z,32);
  g.Discovery.Track(tower.x,tower.z,"Tháp Canh Đổ");
  foreach(bool up in new[]{true,false}){
   if(!(up?g.WalkToTrackedPin():g.FollowTowerStairs(false)))throw new Exception("Cannot start tower route "+up+" "+g.Position);
   reached=false;
   for(int i=0;i<600;i++){
    var step=(PlayerTravelStep)steer.Invoke(g,new object[]{.05,0d,0d});
    if(step.failed)break;
    if(step.arrived){reached=true;break;}
    g.StepMovement(.05,step.x,step.z,false,step.jump);
   }
   if(!reached||(up?!g.AtTowerSummit():WebMath.Hypot(g.Position.x-foot.x,g.Position.z-foot.z)>.5))
    throw new Exception("Tower walk failed up="+up+" pos="+g.Position);
   Debug.Log("FIXCEL_TOWER_WALK_PASSED up="+up+" pos="+g.Position);
  }
  foreach(var test in new[]{(16,-8,"roots"),(420,-380,"crystal"),(270,300,"wolf"),(176,18,"keep"),(176,38,"break")}){
   var (cx,cz,kind)=test;
   if(kind=="keep"||kind=="break")g.State.damChoice=kind;
   g.TeleportTo(cx,cz+9);
   g.Discovery.Reveal(cx,cz,30);
   if(!g.Discovery.Track(cx,cz,kind)||!g.WalkToTrackedPin())throw new Exception("Cannot track "+kind);
   reached=false;
   for(int i=0;i<600;i++){
    var step=(PlayerTravelStep)steer.Invoke(g,new object[]{.05,0d,0d});
    if(step.failed)break;
    if(step.arrived){reached=true;break;}
    g.StepMovement(.05,step.x,step.z,false,step.jump);
   }
   if(!reached)throw new Exception("Cave approach failed "+kind+" at "+g.Position);
   typeof(PixelGame).GetMethod("Interact",BindingFlags.NonPublic|BindingFlags.Instance).Invoke(g,null);
   if(!g.InCave||!g.LeaveCrystalCave())throw new Exception("Cave round trip failed "+kind+" at "+g.Position);
   Debug.Log("FIXCEL_CAVE_ROUTE_PASSED "+kind);
  }
  void Visit(double vx,double vz){
   for(int angle=0;angle<16;angle++){
    float px=(float)vx+7*Mathf.Sin(angle*Mathf.PI/8),pz=(float)vz+7*Mathf.Cos(angle*Mathf.PI/8);
    if(g.World.Blocked(new Vector3(px,(float)g.World.Height(px,pz),pz),.75f))continue;
    g.TeleportTo(px,pz);
    break;
   }
   g.Discovery.Reveal(vx,vz,30);
   if(!g.Discovery.Track(vx,vz,"Bến Lau")||!g.WalkToTrackedPin())throw new Exception("Village route");
   for(int i=0;i<800;i++){
    var step=(PlayerTravelStep)steer.Invoke(g,new object[]{.05,0d,0d});
    if(step.failed)break;
    if(step.arrived){
     typeof(PixelGame).GetMethod("Interact",BindingFlags.NonPublic|BindingFlags.Instance).Invoke(g,null);
     return;
    }
    g.StepMovement(.05,step.x,step.z,false,step.jump);
   }
   throw new Exception("Village arrival "+g.Position);
  }
  Visit(-112,-42.787);
  if(!g.Indoors)throw new Exception("House entry "+g.Position);
  g.LeaveInterior();
  g.State.hour=12;
  Visit(-94.5,11.2);
  if(!g.Panel||g.Tab!="Bến Lau")throw new Exception("Shop entry "+g.Position);
  Debug.Log("FIXCEL_VILLAGE_ROUTE_PASSED");
  ProjectSetup.Build();
 }
 public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.PlaceMovement(0,0);var nodes=game.World.Data.resources;var placements=game.World.Data.placements;var a=new ResourceNode{id="chapter:pointer:a",item="wood",kind="nature_grass",tool="hand",space="outside",x=1,z=0,hits=3,count=1,days=1};var b=new ResourceNode{id="chapter:pointer:b",item="wood",kind="nature_grass",tool="hand",space="outside",x=2,z=0,hits=3,count=1,days=1};var far=new ResourceNode{id="chapter:pointer:far",item="wood",kind="nature_grass",tool="hand",space="outside",x=100,z=100,hits=3,count=1,days=1};game.World.Data.resources=new[]{a,b,far};var ps=new List<Placement>(placements);foreach(var n in game.World.Data.resources)ps.Add(new Placement{id=n.id,resource=n.id,kind=n.kind,x=n.x,y=(float)game.World.Terrain.Height(n.x,n.z),z=n.z});game.World.Data.placements=ps.ToArray();game.Held=null;float stamina=game.State.stamina;if(!game.SelectChapterPoint(new MotionPoint(2,0,0)))throw new Exception("Chapter pointed target missing");var states=(Dictionary<string,ResourceState>)typeof(PixelGame).GetField("resources",BindingFlags.NonPublic|BindingFlags.Instance).GetValue(game);if(states.ContainsKey(a.id)||!states.TryGetValue(b.id,out var hit)||hit.hits!=1||game.State.stamina!=stamina-3)throw new Exception("Clicked resource replaced by player-nearest resource");var ray=new Ray(WorldCoordinates.ToUnity(new Vector3(2,40,0)),Vector3.down);if(!game.PickWorldRay(ray,out var picked)||picked.x!=2||picked.z!=0||Math.Abs(picked.y-Math.Max(game.World.Terrain.Height(2,0),game.World.Terrain.Water(2,0)))>1e-8)throw new Exception("Native terrain ray picker");if(!game.SelectChapterPoint(new MotionPoint(100,0,100))||!game.ClickTravelDestination.HasValue)throw new Exception("Far chapter click did not request approach");typeof(PixelGame).GetMethod("SteerClickTravel",BindingFlags.NonPublic|BindingFlags.Instance).Invoke(game,new object[]{.05,.1,0d});if(game.ClickTravelDestination.HasValue)throw new Exception("Manual input did not cancel approach");game.World.Data.resources=nodes;game.World.Data.placements=placements;Debug.Log("FIXCEL_NATIVE_POINTER_TRAVEL_PASSED pointed-not-nearest terrain-ray far-approach manual-cancel");PreviewBuild.Run();}
}}
