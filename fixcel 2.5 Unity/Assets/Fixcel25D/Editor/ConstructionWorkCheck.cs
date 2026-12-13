using System;using UnityEngine;
namespace Fixcel25D.Editor {public static class ConstructionWorkCheck {
 public static void Run(){Check();PreviewBuild.Run();}
 public static void CheckAndBuild(){Check();ProjectSetup.Build();}
 static void Check(){RuntimeSmoke.Run();var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var context=g.ConstructionWorld();var footprint=SourceBuildingFootprints.Get("stone_path",0);ConstructionBox box=null;
  for(int x=-100;x<=100&&box==null;x+=4)for(int z=-100;z<=100;z+=4){var candidate=new ConstructionBox{kind="stone_path",x=x,y=g.World.Terrain.Height(x,z),z=z,width=footprint.width,depth=footprint.depth};if(SourceConstructionPlacement.Available(candidate,context)){box=candidate;break;}}
  var bridgeContext=new ConstructionPlacementContext{height=(x,z)=>x>=2?1:0,water=(x,z)=>.5,blocked=(x,z,r)=>false};var bridgeBox=new ConstructionBox{kind="wood_bridge",x=0,y=1,z=0,width=2,depth=2};if(!SourceConstructionPlacement.Available(bridgeBox,bridgeContext,"project:bridge"))throw new Exception("Supported bridge over water refused");bridgeContext.height=(x,z)=>0;if(SourceConstructionPlacement.Available(bridgeBox,bridgeContext,"project:bridge"))throw new Exception("Unsupported bridge accepted");if(box==null)throw new Exception("No source-valid construction fixture ground");var p=g.Construction.Place("stone_path",new MotionPoint(box.x,box.y,box.z));g.PlaceMovement(p.x,p.z);
  if(g.ProjectAt(new MotionPoint(p.x,p.y,p.z))!=p||g.ProjectAt(new MotionPoint(p.x,p.y+1,p.z))!=null)throw new Exception("Construction focus");
  if(g.WorkConstruction(p.id,.1)!="Góp đủ vật liệu cho giai đoạn này trước.")throw new Exception("Work material gate");
  foreach(var cost in g.Construction.Definition(p.kind).cost)g.Bag.Add(cost.id,cost.count);
  for(int phase=0;phase<p.phases.Length;phase++){g.ContributeConstruction(p.id);for(int step=0;step<31&&p.phase==phase;step++){string text=g.WorkConstruction(p.id,10);if(text.Length>0&&text!="Công trình đã hoàn thành.")throw new Exception(text);}if(p.phase!=phase+1)throw new Exception("Source phase work did not advance");}
  string key="structure-project-"+p.id.Substring(8);var station=g.Craft.Stations.Find(s=>s.uid==key);if(station==null||station.id!=key||station.kind!="stone_path"||g.Construction.Projects.Contains(p))throw new Exception("Construction completion state");
  var a=new PlacedStation{uid="test-a",kind="forge",x=station.x+1,y=station.y,z=station.z};
  var b=new PlacedStation{uid="test-b",kind="forge",x=station.x+3,y=station.y,z=station.z};
  g.Craft.Stations.Add(a);g.Craft.Stations.Add(b);
  var target=g.StationAt(new MotionPoint(b.x,b.y,b.z));
  if(target!=b)throw new Exception("Station under pointer");
  var data=Content.Json<StationFuelDefinitions>("station-fuel.json");
  g.Bag.Add(data.fuels[0].id,1);
  g.Craft.LoadFuelAt(g.Position,data.fuels[0].id,true,data,target.uid);
  if(a.fuel!=0||b.fuel!=data.fuels[0].seconds)throw new Exception("Wrong furnace");
  var catalog=new ItemCatalog();
  var bag=new PixelInventory(catalog);
  var queue=new PixelCrafting(bag);
  a.item=b.item=Array.Find(catalog.Data.items,i=>i.stationId=="forge").id;
  queue.Stations.Add(a);queue.Stations.Add(b);
  var recipe=Array.Find(catalog.Data.recipes,r=>r.station=="forge"&&catalog.Rules.Gear(r.id)==null&&
   !Array.Exists(catalog.Requirements.entries,e=>e.id==r.id&&e.requires?.Length>0));
  foreach(var part in recipe.cost)bag.Add(part.id,3*part.count);
  for(int i=0;i<2;i++){
   string result=queue.Queue(recipe.id,g.Position,PixelCrafting.BaseOption(recipe),b);
   if(queue.Jobs.Count!=i+1||queue.Jobs[i].station!=b.uid)throw new Exception("Directed batch "+result);
  }
  if(queue.Near("forge",g.Position)!=a)throw new Exception("Automatic load balancing");
  var state=new WorldSave();queue.Capture(state);
  var resumed=new PixelCrafting(bag);
  resumed.Restore(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(state)));
  if(resumed.Jobs.Count!=2||resumed.Jobs.Exists(j=>j.station!=b.uid||j.x!=b.x))throw new Exception("Station binding lost");
  b.unavailable=true;
  int stock=bag.Count(recipe.cost[0].id);
  queue.Queue(recipe.id,g.Position,PixelCrafting.BaseOption(recipe),b);
  if(queue.Jobs.Count!=2||bag.Count(recipe.cost[0].id)!=stock)throw new Exception("Order silently rerouted");
  b.unavailable=false;
  Debug.Log("FIXCEL_TARGET_CRAFT_PASSED");
  g.Craft.Stations.Remove(a);g.Craft.Stations.Remove(b);
  Debug.Log("FIXCEL_SELECTED_FURNACE_PASSED");
  var save=new WorldSave{stations=new[]{station}};var round=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(save));var craft=new PixelCrafting(g.Bag);craft.Restore(round);if(craft.Stations.Count!=1||craft.Stations[0].uid!=key)throw new Exception("Completed structure reload");
  var bad=JsonUtility.FromJson<PlacedStation>(JsonUtility.ToJson(station));bad.kind="unknown-structure";craft.Restore(new WorldSave{stations=new[]{bad}});if(craft.Stations.Count!=0)throw new Exception("Unknown completed structure accepted");
  if(g.WorkConstruction(p.id,.1)!="Đến gần công trình ngoài trời.")throw new Exception("Duplicate completion gate");
  Debug.Log("FIXCEL_NATIVE_CONSTRUCTION_WORK_PASSED materials capped-work phases completion original-render reload unknown-rejection duplicate-gate");
 }
}}

