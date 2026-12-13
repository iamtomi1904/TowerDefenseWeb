using System;using UnityEngine;
namespace Fixcel25D.Editor{public static class GateGameCheck{public static void Run(){RuntimeSmoke.Run();Saves.WithTemporaryWorlds(Check);}
 static void Check(){
  var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
   g.NewWorld(0,20261125,"lam",false);
  try{
   var beacon=g.GateDestination(out var fallback);
   if(fallback!=null||beacon.x!=0||beacon.z!=6.5)throw new Exception("Beacon fallback");
   g.State.chapterUnlocks.spells=new[]{"gate"};
   g.State.chapterUnlocks.magicTier=2;
   g.Consumables.Rank=2;
   g.State.mana=80;
   g.Bag.Add("seal_gate",2);
   g.Waystones.Activate(new WaystoneSite{id="waystone:0:0",kind="waystone",x=20,z=-8,y=0});
   g.PlaceMovement(16,-6);
   if(!g.EnterRootCave()||!g.InCave)throw new Exception("Root cave entry");
   var point=g.GateDestination(out var id);
   if(id!="waystone:0:0"||point.x!=20||point.z!=-5)throw new Exception("Cave exit preview");
   g.BeginClickTravel(new MotionPoint(1,0,1));
   int seals=g.Bag.Count("seal_gate");
   if(!g.CastGate().ok||g.InCave||g.ClickTravelDestination.HasValue||WebMath.Hypot(g.Position.x-20,g.Position.z+5)>.01||g.State.mana!=60||g.Bag.Count("seal_gate")!=seals-1)throw new Exception("Native gate exit/payment/destination");
   if(g.CastGate().ok||g.Bag.Count("seal_gate")!=seals-1)throw new Exception("Cooldown payment");
   g.Save();var save=Saves.Load(0);
   g.StartWorld(0,save,false);
   if(g.InCave||g.Waystones.RespawnId!="waystone:0:0"||g.Magic.Cooldowns["gate"]<=0)throw new Exception("Gate resume");
   g.State.health=0;
   g.RespawnAtBeacon();
   if(WebMath.Hypot(g.Position.x-20,g.Position.z+4.6)>.01)throw new Exception("Waystone respawn");Debug.Log("GATE_GAME_PASSED nearest/outside exit/payment/cooldown/save/respawn");}finally{g.TestMode=true;
   g.Slot=-1;}}}}
