using System;using System.IO;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class ConsumablesCheck {
  [Serializable]sealed class Case {public string id,message;public int stock,remaining;public ConsumableContext before,after;public ConsumableBuff[] beforeBuffs,afterBuffs;}
  [Serializable]sealed class Refill {public bool dead,flask;public int bottles,water,clean,afterWater,remaining;public string message;}
  [Serializable]sealed class Tick {public double dt;public ConsumableContext after;public ConsumableBuff[] afterBuffs;}
  [Serializable]sealed class Trace {public ConsumableContext before;public ConsumableBuff[] beforeBuffs;public bool nearLey,fullMoon;public Tick[] steps;}
  [Serializable]sealed class Fixture {public Case[] cases;public Refill[] refill;public Trace[] ticks;}
  static void Require(bool value,string message){if(!value)throw new Exception(message);}
  static void Same(ConsumableContext a,ConsumableContext b,string label){foreach(var field in typeof(ConsumableContext).GetFields()){var x=field.GetValue(a);var y=field.GetValue(b);if(x is double d){if(Math.Abs(d-(double)y)>1e-8)throw new Exception(label+" "+field.Name+" actual="+d+" expected="+y);}else Require(Equals(x,y),label+" "+field.Name);}}
  static void Buffs(SourceConsumables model,ConsumableBuff[] expected,string label){Require(model.Buffs.Count==expected.Length,label+" buff count");foreach(var b in expected)Require(model.Buffs.TryGetValue(b.id,out var actual)&&Math.Abs(actual.remaining-b.remaining)<1e-8&&Math.Abs(actual.strength-b.strength)<1e-8,label+" buff "+b.id);}
  public static void CheckAndBuild(){Run();ProjectSetup.Build();}
  public static void Run(){var f=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/consumables-reference.json"));var definitions=Content.Json<ConsumableDefinitions>("consumables.json");int i=0,ticks=0;
   foreach(var c in f.cases){var model=new SourceConsumables(definitions);model.Restore(new ConsumableSave{rank=c.before.rank,buffs=c.beforeBuffs});var context=JsonUtility.FromJson<ConsumableContext>(JsonUtility.ToJson(c.before));int stock=c.stock;string result=model.Use(c.id,context,(id,n)=>{if(stock<n)return false;stock-=n;return true;});Require(result==c.message,"Source consumable message case="+i+" "+c.id+" actual="+result+" expected="+c.message);Require(stock==c.remaining,"Source consumable count "+i);Same(context,c.after,"Use "+i);Buffs(model,c.afterBuffs,"Use "+i);i++;}
   foreach(var c in f.refill){var model=new SourceConsumables(definitions);var context=new ConsumableContext{hp=c.dead?0:80,water=c.water};int water=c.clean;string result=model.Refill(context,id=>id=="glass_bottle"?c.bottles:water,(id,n)=>{if(water<n)return false;water-=n;return true;});Require(result==c.message&&context.water==c.afterWater&&context.flask==c.flask&&water==c.remaining,"Source refill differs");}
   foreach(var trace in f.ticks){var model=new SourceConsumables(definitions);model.Restore(new ConsumableSave{rank=trace.before.rank,buffs=trace.beforeBuffs});var context=JsonUtility.FromJson<ConsumableContext>(JsonUtility.ToJson(trace.before));foreach(var step in trace.steps){model.TickBuffs(step.dt,context,true,trace.nearLey,trace.fullMoon,false);Same(context,step.after,"Source buff tick "+ticks);Buffs(model,step.afterBuffs,"Tick "+ticks);ticks++;}var copy=new SourceConsumables(definitions);copy.Restore(JsonUtility.FromJson<ConsumableSave>(JsonUtility.ToJson(model.Snapshot())));Buffs(copy,model.Snapshot().buffs,"Buff restore");}
   RuntimeSmoke.Run();var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();g.TestMode=false;g.State.health=(float)g.Bag.Stats.maxHp;g.State.hunger=g.State.stamina=100;g.Bag.Add("cooked_mushroom",2);int mushrooms=g.Bag.ResourceCount("cooked_mushroom");g.UseConsumableItem("cooked_mushroom");Require(g.Bag.ResourceCount("cooked_mushroom")==mushrooms,"Full food consumed");g.State.health=20;g.State.hunger=g.State.stamina=20;g.UseConsumableItem("cooked_mushroom");Require(g.State.health==65&&g.State.hunger==75&&g.State.stamina==50,"Native meal effects");var food=Array.Find(g.Bag.Slots,s=>s?.item=="cooked_mushroom");g.Bag.Bind(0,food.uid);g.ActivateHotbar(0);Require(g.Bag.ResourceCount("cooked_mushroom")==mushrooms-2,"Hotbar didn't consume food");
   g.Bag.Add("honey",2);g.State.hunger=g.State.stamina=20;g.UseConsumableItem("honey");g.UseConsumableItem("honey");Require(g.Bag.ResourceCount("honey")==1,"Honey stacked/consumed twice");for(int n=0;n<50;n++)g.TickConsumableEffects(.1);Require(Math.Abs(g.State.stamina-25)<.001,"Honey recovery rate");g.Bag.Add("glass_bottle",1);g.Bag.Add("clean_water",3);g.State.carriedWater=0;g.State.thirst=10;g.RefillCarriedWater();Require(g.State.carriedWater==3,"Bottle refill");g.UseConsumableItem("glass_bottle");Require(g.State.carriedWater==2&&g.State.thirst==50,"Bottle drinking");var saved=g.SnapshotForCheck();g.StartWorld(-1,saved,false);Require(g.Consumables.HasBuff("honey")&&Math.Abs(g.Consumables.Buffs["honey"].remaining-25)<.001&&g.State.carriedWater==2,"Needs/buff world reload");
   var failed=new ConsumableContext{hp=50,water=1,flask=true};
   g.Consumables.Refill(failed,id=>2,(id,n)=>false);
   Require(failed.water==1,"Unpaid refill");
   g.Bag.Add("glass_bottle",1);
   g.Bag.Remove("glass_bottle",1);
   Require(g.State.carriedWater==2,"Water lost with spare bottle");
   g.Bag.Remove("glass_bottle",1);
   Require(g.State.carriedWater==0,"Last bottle removed before simulation tick");
   g.Bag.Add("glass_bottle",1);
   Require(g.State.carriedWater==0,"Water transferred to replacement bottle");
   g.Bag.Remove("glass_bottle",1);
   var missing=g.SnapshotForCheck();
   missing.carriedWater=3;
   g.StartWorld(-1,missing,false);
   Require(g.State.carriedWater==0,"Orphan water restored");
   Debug.Log("FIXCEL_FLASK_OWNERSHIP_PASSED");
   g.TickConsumableEffects(.1);Require(g.State.carriedWater==0,"Water retained without flask");g.State.health=1;g.State.poisonRemaining=30;for(int n=0;n<100;n++)g.TickConsumableEffects(.1);Require(g.State.health<=0,"Poison death not reachable");g.RespawnAtBeacon();Require(g.State.health==g.Bag.Stats.maxHp&&g.State.poisonRemaining==0&&g.State.hunger>=50&&g.State.thirst>=50&&g.State.stamina==100&&Math.Abs(g.Position.x-2.4)<.01&&Math.Abs(g.Position.z-2.4)<.01,"Beacon recovery state");g.TestMode=true;
   File.WriteAllText("Docs/consumables-result.json","{\"sourceUseCases\":"+f.cases.Length+",\"sourceRefillCases\":"+f.refill.Length+",\"sourceBuffTicks\":"+ticks+",\"nativeFoodHotbarBottle\":true,\"buffWorldReload\":true,\"poisonAndBeaconRecovery\":true,\"fullSurvivalParity\":false,\"manualUIAcceptance\":false}");Debug.Log("CONSUMABLES_PASSED uses="+f.cases.Length+" refill="+f.refill.Length+" ticks="+ticks+" runtime/hotbar/bottle/reload");
  }
 }
}
