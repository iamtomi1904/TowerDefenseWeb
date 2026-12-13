using System;using UnityEngine;
namespace Fixcel25D.Editor{public static class LeyBalanceCheck{public static void CheckAndBuild(){
  Run();
  for(int day=1;day<=24;day++)for(int minute=0;minute<1440;minute+=15){
   float hour=minute/60f;
   int evening=SourceLunarHarvest.NextFullWindow(day,hour);
   bool open=evening<day||evening==day&&hour>=22;
   bool allowed=LunarRules.Block("moon_willow_sap",day,hour,"",true,4,false,20)==null;
   if(open!=allowed||evening<day-1||evening>day+6||!LunarRules.FullMoon(evening,22))throw new Exception($"Moon calendar {day} {hour}");
  }
  Debug.Log("FIXCEL_CALENDAR_PASSED");
  ProjectSetup.Build();
 }
 public static void Run(){var b=new SourceLeyBalance();if(b.Value!=50)throw new Exception("Default");b.Change(-.3);var copy=new SourceLeyBalance();copy.Restore(b.Snapshot());if(Math.Abs(copy.Value-49.7)>.000001)throw new Exception("Restore");b.Change(double.NaN);b.Change(double.PositiveInfinity);if(Math.Abs(b.Value-49.7)>.000001)throw new Exception("Nonfinite");b.Change(-1000);if(b.Value!=0)throw new Exception("Lower clamp");b.Change(1000);if(b.Value!=100)throw new Exception("Upper clamp");b.Restore(null);b.AdvanceDays(4,2,1,1,11);if(b.Value!=41)throw new Exception("Day drift");int paid=0;for(int i=0;i<3;i++)if(!b.Offer(4,()=>{paid++;return true;}))throw new Exception("Offering");if(b.Offer(4,()=>{paid++;return true;})||paid!=3||b.Value!=47)throw new Exception("Offering daily cap");if(!b.Offer(5,()=>true)||b.Value!=49)throw new Exception("Offering reset");if(LunarRules.Block("moon_willow_sap",7,23,"",true,4,false,19)==null||LunarRules.Block("moon_willow_sap",7,23,"",true,4,false,20)!=null)throw new Exception("Lunar balance gate");Debug.Log("LEY_BALANCE_PASSED defaults/save/clamp/day/offering/lunar");}}}
