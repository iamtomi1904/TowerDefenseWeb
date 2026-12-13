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
  var exposed=new PlacedStation{kind="workbench",uid="sleep-outside"};
  var sheltered=new PlacedStation{kind="workbench",room="test",uid="sleep-inside"};
  var path=new PlacedStation{kind="stone_path",uid="sleep-path"};
  var worn=new PlacedStation{kind="workbench",uid="sleep-worn",condition=11};
  g.Craft.Stations.AddRange(new[]{exposed,sheltered,path,worn});
  g.State.weather="rain";
  Sleep(1,17.75,2);
  if(exposed.condition!=98||exposed.weatherWearDay!=1||worn.condition!=10||sheltered.condition!=100||path.condition!=100)
   throw new Exception("Rain wear during sleep");
  if(g.Settlement.Meals.State.lastDay!=1||g.Settlement.Meals.State.fed!=2)throw new Exception("Skipped dinner");
  int stock=g.Settlement.Stored("wheat_bread");
  Sleep(2,5.5,2);
  if(g.Settlement.Stored("wheat_bread")!=stock)throw new Exception("Duplicate dinner");
  if(exposed.condition!=98)throw new Exception("Premature dawn wear");
  g.State.weather="snow";
  g.TickPublicEconomy(.01);
  g.TickPublicEconomy(.01);
  if(exposed.condition!=96||exposed.weatherWearDay!=2)throw new Exception("Snow wear at dawn");
  Sleep(2,6,3);
  if(exposed.condition!=96||worn.condition!=10)throw new Exception("Duplicate snow wear");
  g.State.weather="clear";
  g.TickPublicEconomy(.01);
  if(exposed.condition!=96)throw new Exception("Clear sky wear");
  Debug.Log("FIXCEL_SLEEP_WEATHER_PASSED");
  if(g.Settlement.Meals.State.lastDay!=2)throw new Exception("Full day rest");
  Debug.Log("FIXCEL_SLEEP_MEALS_PASSED");
  ProjectSetup.Build();
 }
 public static void Run(){TownMealsCheck.Run();RuntimeSmoke.Run();var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();g.TestMode=false;g.Settlement.Level=1;for(int i=0;i<4;i++)g.Settlement.Residents.Add(new SettlementResident{id="meal:"+i,name="Dân "+i});g.Craft.Stations.Add(new PlacedStation{kind="dining_hall"});g.Settlement.SetStock("carrot",4,1);g.Settlement.SetStock("wheat_bread",4,1);g.State.day=1;g.State.hour=18;g.TickSettlementFood(.1);if(g.Settlement.Meals.State.fed!=2||g.Settlement.Meals.State.variety!=2||g.Settlement.Meals.State.happiness!=65||g.Settlement.Stored("carrot")!=3||g.Settlement.Stored("wheat_bread")!=3)throw new Exception("Native dinner stock");g.TickSettlementFood(.1);if(g.Settlement.Stored("carrot")!=3)throw new Exception("Native dinner duplicate");g.Save();var save=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(g.State));g.StartWorld(-1,save,false);if(g.Settlement.Meals.State.happiness!=65||!g.Settlement.Meals.WorkAllowed(2))throw new Exception("Native dinner resume");foreach(var id in SourceTownMeals.Foods)g.Settlement.SetStock(id,0,2);g.State.day=2;g.State.hour=18;g.TickSettlementFood(.1);if(g.Settlement.Meals.State.fed!=0||g.Settlement.Meals.WorkAllowed(3))throw new Exception("Native hungry next day");Debug.Log("TOWN_MEALS_GAME_PASSED stock/once/save/happiness/work-eligibility");}}}
