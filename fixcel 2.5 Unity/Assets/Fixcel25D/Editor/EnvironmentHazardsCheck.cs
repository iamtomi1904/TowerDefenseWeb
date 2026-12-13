using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class EnvironmentHazardsCheck {
  [Serializable]sealed class FogStep {public double dt,before,afterStamina,hp,poison,exposure,warning;public string deathReason;}
  [Serializable]sealed class Trace {public string mode;public double start,energy;public FogStep[] steps;}
  [Serializable]sealed class Water {public double hp,thirst,y,height,afterHp,afterThirst,poison;public bool indoors;public string message;}
  [Serializable]sealed class Fixture {public Trace[] fog;public Water[] water;}
  static void Require(bool b,string message){if(!b)throw new Exception(message);}
  public static void CheckAndBuild(){Run();ProjectSetup.Build();}
  public static void Run(){
   var cliff=new ConsumableContext{hp=50,thirst=50};
   SourceRawWater.Drink(cliff,false,0,10,0,(x,z)=>x>0?10:0,(x,z)=>x>0?11:-1);
   Require(cliff.thirst==50&&cliff.hp==50&&cliff.poison==0,"Cannot drink from bottom of cliff");var f=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/environment-hazards-reference.json"));int steps=0;foreach(var trace in f.fog){var model=new SourceRotFog{Exposure=trace.start};var state=new FogHazardState{hp=25,stamina=trace.energy};foreach(var s in trace.steps){state.stamina=Math.Min(100,state.stamina+.8);bool outside=trace.mode!="inside",inside=trace.mode!="cleared"&&trace.mode!="away",protectedFog=trace.mode=="protected";model.Apply(s.dt,s.before,state,outside,inside,protectedFog);double warning=model.Warning(outside,state.hp>0,inside,protectedFog);Require(Math.Abs(state.stamina-s.afterStamina)<1e-9&&Math.Abs(state.hp-s.hp)<1e-9&&Math.Abs(state.poison-s.poison)<1e-9&&Math.Abs(model.Exposure-s.exposure)<1e-9&&Math.Abs(warning-s.warning)<1e-9&&state.deathReason==s.deathReason,"Source fog pressure differs "+steps);steps++;}}
   foreach(var sample in f.water){var context=new ConsumableContext{hp=sample.hp,thirst=sample.thirst,poison=110};string result=SourceRawWater.Drink(context,sample.indoors,10,sample.y,10,(x,z)=>0,(x,z)=>sample.height);Require(result==sample.message&&context.hp==sample.afterHp&&context.thirst==sample.afterThirst&&context.poison==sample.poison,"Source raw-water boundary/message differs");}
   RuntimeSmoke.Run();var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();g.TestMode=false;var swamp=Array.Find(g.World.Sites,s=>s.code=="L13");bool found=false;for(int z=-50;z<=50&&!found;z+=5)for(int x=-50;x<=50&&!found;x+=5){double px=swamp.x+x,pz=swamp.z+z;if(g.World.Terrain.Height(px,pz)>g.World.Terrain.Water(px,pz)+.1){g.PlaceMovement(px,pz);found=true;}}Require(found&&!g.Movement.isSwimming,"Native dry swamp test bank unavailable");g.State.hunger=g.State.thirst=100;g.State.health=g.State.stamina=50;g.State.bodyTemperature=37;g.Movement.isSprinting=false;g.TickSurvivalNeeds(.1,null,50);Require(Math.Abs(g.State.stamina-49.6)<.001&&g.RotFog.Exposure>.09,"Fog allowed normal stamina regeneration");g.State.stamina=0;g.TickSurvivalNeeds(.1,null,0);Require(g.State.health<50.1,"Empty-energy fog pressure absent");g.RotFog.Exposure=19.95;g.State.stamina=50;g.TickSurvivalNeeds(.1,null,50);Require(g.State.poisonRemaining>=8&&g.RotFog.Exposure==0,"Fog poisoning cadence");g.Bag.Add("rot_antidote",1);g.UseConsumableItem("rot_antidote");g.RotFog.Exposure=19.95;g.State.stamina=50;g.TickSurvivalNeeds(.1,null,50);Require(g.State.poisonRemaining==0&&g.State.stamina>50&&g.RotFog.Exposure==0,"Kháng Mục did not stop fog pressure");g.RotFog.Exposure=8.5;var saved=g.SnapshotForCheck();g.StartWorld(-1,saved,false);Require(Math.Abs(g.RotFog.Exposure-8.5)<1e-9&&g.Consumables.HasBuff("rot_antidote"),"Fog/protection reload");
   double level=g.World.Terrain.Settings.waterLevel;found=false;for(int z=-250;z<=250&&!found;z+=10)for(int x=-250;x<=250&&!found;x+=10)if(Math.Abs(g.World.Terrain.Water(x,z)-level)<.01&&g.World.Terrain.Height(x,z)<level-.2){g.PlaceMovement(x,z);found=true;}Require(found,"Real raw-water test point unavailable");g.State.health=50;g.State.thirst=50;g.State.poisonRemaining=0;string message=g.DrinkRawWater();Require(g.State.health==48&&g.State.thirst==75&&g.State.poisonRemaining==30,"Native raw-water command effects: "+message);g.Bag.Add("antidote",1);g.UseConsumableItem("antidote");Require(g.State.poisonRemaining==0,"Plain antidote did not cure source-water poison");
   g.PlaceMovement(WorldGeneration.SilverWatershed.LakeX,WorldGeneration.SilverWatershed.LakeZ);
   Require(g.Position.y>level+1.5,"Expected elevated lake");
   g.State.health=50;g.State.thirst=50;g.State.poisonRemaining=0;
   message=g.DrinkRawWater();
   Require(g.State.health==48&&g.State.thirst==75&&g.State.poisonRemaining==30,"Silver Lake raw water: "+message);
   g.TestMode=true;
   File.WriteAllText("Docs/environment-hazards-result.json","{\"sourceFogSteps\":"+steps+",\"sourceWaterCases\":"+f.water.Length+",\"nativeFogProtectionSave\":true,\"nativeWaterAndCure\":true,\"fullHazardParity\":false,\"manualAcceptance\":false}");Debug.Log("ENVIRONMENT_HAZARDS_PASSED fog="+steps+" water="+f.water.Length+" native pressure/protection/save/drink/cure/silver-lake/cliff");
  }
 }
}
