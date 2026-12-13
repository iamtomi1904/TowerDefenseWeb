using System;using UnityEngine;
namespace Fixcel25D.Editor {public static class FarmingCheck {
 public static void CheckAndBuild(){
  RuntimeSmoke.Run();
  var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
  var states=new System.Collections.Generic.Dictionary<string,ResourceState>();
  var fields=new CrystalFields(new[]{
   new ResourceNode{id="test",item="lam_crystal_shard",space="outside",x=-12,z=-12},
   new ResourceNode{id="cave",item="lam_crystal",space="cave",x=0,z=-12}});
  if(!fields.Near(0,-12,states,1,12)||fields.Near(.01,-12,states,1,12))
   throw new Exception("Crystal influence boundary");
  states["test"]=new ResourceState{id="test",chapterTime=true,readyDay=3};
  if(fields.Near(-12,-12,states,2,23)||!fields.Near(-12,-12,states,3,1))
   throw new Exception("Crystal respawn");
  var nodes=g.World.Data.resources;
  var index=new CrystalFields(nodes);
  int checks=0;
  foreach(var n in nodes){
   if(n.space!="outside"||(n.item!="lam_crystal"&&n.item!="lam_crystal_shard"))continue;
   foreach(double offset in new[]{0d,12d,-12.01,30d}){
    double x=n.x+offset,z=n.z;
    bool expected=Array.Exists(nodes,r=>r.space=="outside"&&(r.item=="lam_crystal"||r.item=="lam_crystal_shard")&&
     Math.Sqrt((r.x-x)*(r.x-x)+(r.z-z)*(r.z-z))<=12&&SourceChapterResourceTime.Available(r,null,1,12));
    if(expected!=index.Near(x,z,states,1,12))throw new Exception("Crystal proximity "+n.id);
    checks++;
   }
   if(checks>=200)break;
  }
  Debug.Log("FIXCEL_CRYSTAL_FIELDS_PASSED samples="+checks+" nodes="+nodes.Length);
  var pos=g.Position;
  var a=g.Farm.Prepare(pos.x,pos.y,pos.z);
  var b=g.Farm.Prepare(pos.x+2,pos.y,pos.z);
  a.water=0;b.water=.2;
  g.Bag.Add("clean_water",2);
  g.Bag.Add("compost",2);
  int water=g.Bag.Count("clean_water"),compost=g.Bag.Count("compost");
  g.TendPlot(b.x,b.z,"water");
  g.TendPlot(b.x,b.z,"water");
  if(a.water!=0||b.water!=1||g.Bag.Count("clean_water")!=water-1)throw new Exception("Targeted water");
  a.owner="village";
  g.TendPlot(a.x,a.z,"water");
  g.TendPlot(a.x,a.z,"compost");
  if(a.water!=0||a.fertilized||g.Bag.Count("clean_water")!=water-1||g.Bag.Count("compost")!=compost)throw new Exception("Village ownership");
  g.TendPlot(b.x,b.z,"compost");
  g.TendPlot(b.x,b.z,"compost");
  if(!b.fertilized||g.Bag.Count("compost")!=compost-1)throw new Exception("Targeted compost");
  b.seed="carrot_seed";b.growth=.5;b.frozen=true;
  if(!g.PlotAdvice(b).Contains("Đóng băng"))throw new Exception("Frozen plot");
  b.frozen=false;b.shadeBlocked=true;
  if(!g.PlotAdvice(b).Contains("bóng cây"))throw new Exception("Shade plot");
  b.shadeBlocked=false;b.water=.15;
  if(!g.PlotAdvice(b).Contains("Đất khô"))throw new Exception("Dry plot");
  b.growth=1;
  if(!g.PlotAdvice(b).Contains("Đã chín"))throw new Exception("Ripe plot");
  var site=new ConstructionProject{id="test",kind="large_barn",rotation=1,x=pos.x,y=pos.y,z=pos.z,
   phases=new[]{new ConstructionPhase{items=new[]{new Ingredient{id="wood",count=4}}}},
   delivered=new[]{new Ingredient{id="wood",count=1}}};
  g.Construction.Projects.Add(site);
  var point=new MotionPoint(pos.x,pos.y,pos.z);
  string info=g.InspectWork(point,out _,out float progress);
  if(info==null||!info.Contains("1/4")||progress!=.25f)throw new Exception("Construction materials "+info);
  g.Construction.Projects.Remove(site);
  var pen=new RanchPenState{id="test-pen",kind="large_barn",x=pos.x,y=pos.y,z=pos.z,manure=2};
  g.PrivateRanch.Pens.Add(pen);
  info=g.InspectWork(point,out _,out _);
  if(info==null||!info.Contains("2 phân chuồng"))throw new Exception("Pen inspection");
  point.y+=2;
  if(g.InspectWork(point,out _,out _)!=null)throw new Exception("Work on wrong elevation");
  g.PrivateRanch.Pens.Remove(pen);
  Debug.Log("FIXCEL_WORK_INSPECTION_PASSED");
  Debug.Log("FIXCEL_TARGET_FARM_PASSED");
  ProjectSetup.Build();
 }
 public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var position=game.Position;var p=game.Farm.Prepare(position.x+1,position.y,position.z+1);if(p==null)throw new Exception("Native farm cell");foreach(var crop in Content.Json<FarmingDefinitions>("farming.json").crops){p.seed=null;if(!game.Farm.Plant(p,crop.id,cost=>true))throw new Exception("Native farm plant");foreach(var growth in new[]{0,.1,.5,1.0}){p.growth=growth;game.GetComponentInChildren<NativeFarmView>();game.World.GetComponent<NativeFarmView>().Present();}var drops=game.Farm.Harvest(p,game.State.seed);if(drops==null||drops.Length==0)throw new Exception("Native farm harvest");}p.seed=null;game.World.GetComponent<NativeFarmView>().Present();p.seed="carrot_seed";p.growth=1;string text=game.FarmAction(p.x,p.z);if(!text.StartsWith("Đã thu hoạch")||p.seed!=null||p.growth!=0)throw new Exception("Native farm interaction");game.State.growPlots=new[]{p};var resumed=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(game.State));var farm=new SourceFarming(Content.Json<FarmingDefinitions>("farming.json"));farm.Restore(resumed.growPlots);if(farm.Plots.Count!=1||farm.At(p.x,p.z).cycle!=p.cycle)throw new Exception("Native farm world save");Debug.Log("FIXCEL_NATIVE_FARM_PASSED 49-source-visuals harvest ground-loot world-save");PreviewBuild.Run();}
}}
