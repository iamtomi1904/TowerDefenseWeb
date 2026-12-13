using System;using UnityEngine;
namespace Fixcel25D.Editor{public static class TownMealsGameCheck{public static void CheckAndBuild(){
  RuntimeSmoke.Run();
  var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
  var flags=System.Reflection.BindingFlags.NonPublic|System.Reflection.BindingFlags.Instance;
  var clock=(WorldClock)typeof(PixelGame).GetField("clock",flags).GetValue(g);
  g.Settlement.Level=1;
  for(int i=0;i<4;i++)g.Settlement.Residents.Add(new SettlementResident{id="sleep:"+i,name="Dân "+i});
  g.Settlement.SetStock("wheat_bread",8,1);
  void Sleep(int start,double hour,int dawn){
   clock.SetTime(dawn,6);
   clock.Capture(g.State);
   typeof(PixelGame).GetMethod("AdvanceSleepingVillage",flags).Invoke(g,new object[]{start,hour,dawn});
   if(g.State.day!=dawn||g.State.hour!=6)throw new Exception("Wake time");
  }
  Sleep(1,17.75,2);
  if(g.Settlement.Meals.State.lastDay!=1||g.Settlement.Meals.State.fed!=2)throw new Exception("Skipped dinner");
  int stock=g.Settlement.Stored("wheat_bread");
  Sleep(2,5.5,2);
  if(g.Settlement.Stored("wheat_bread")!=stock)throw new Exception("Duplicate dinner");
  Sleep(2,6,3);
  if(g.Settlement.Meals.State.lastDay!=2)throw new Exception("Full day rest");
  Debug.Log("FIXCEL_SLEEP_MEALS_PASSED");
  ProjectSetup.Build();
 }
 public static void Run(){TownMealsCheck.Run();RuntimeSmoke.Run();var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();g.TestMode=false;g.Settlement.Level=1;for(int i=0;i<4;i++)g.Settlement.Residents.Add(new SettlementResident{id="meal:"+i,name="Dân "+i});g.Craft.Stations.Add(new PlacedStation{kind="dining_hall"});g.Settlement.SetStock("carrot",4,1);g.Settlement.SetStock("wheat_bread",4,1);g.State.day=1;g.State.hour=18;g.TickSettlementFood(.1);if(g.Settlement.Meals.State.fed!=2||g.Settlement.Meals.State.variety!=2||g.Settlement.Meals.State.happiness!=65||g.Settlement.Stored("carrot")!=3||g.Settlement.Stored("wheat_bread")!=3)throw new Exception("Native dinner stock");g.TickSettlementFood(.1);if(g.Settlement.Stored("carrot")!=3)throw new Exception("Native dinner duplicate");g.Save();var save=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(g.State));g.StartWorld(-1,save,false);if(g.Settlement.Meals.State.happiness!=65||!g.Settlement.Meals.WorkAllowed(2))throw new Exception("Native dinner resume");foreach(var id in SourceTownMeals.Foods)g.Settlement.SetStock(id,0,2);g.State.day=2;g.State.hour=18;g.TickSettlementFood(.1);if(g.Settlement.Meals.State.fed!=0||g.Settlement.Meals.WorkAllowed(3))throw new Exception("Native hungry next day");Debug.Log("TOWN_MEALS_GAME_PASSED stock/once/save/happiness/work-eligibility");}}}
