using System;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 string selectedVillageNpc;
 VillageEndpoint NearbyVillageNpc(){if(villageEndpoints==null)return null;var chosen=Array.Find(villageEndpoints.npcs,n=>n.id==selectedVillageNpc);if(chosen!=null&&VillageNpcAvailable(chosen)&&WebMath.Hypot(chosen.x-Position.x,chosen.z-Position.z)<4)return chosen;return NearestVillageNpc(Position.x,Position.z);}
 public bool SelectNpcPoint(MotionPoint point,bool arrived=false){if(OutsideUnavailable||State.health<=0)return false;var npc=NearestVillageNpc(point.x,point.z);if(npc==null)return false;if(WebMath.Hypot(npc.x-Position.x,npc.z-Position.z)>4){if(!arrived)BeginClickTravel(new MotionPoint(npc.x,npc.y,npc.z+1),"npc");return true;}CancelClickTravel();selectedVillageNpc=npc.id;if(TryOpenVillageDialogue())return true;if(npc.role=="elder"&&TryOpenStoryInteraction())return true;if(!TryOpenVillageCommerce())TryOpenSettlementNpc();return true;}
 bool TryNpcPointer()=>!OutsideUnavailable&&PointerTerrain(out var point)&&SelectNpcPoint(point);
 public bool SelectLootPoint(MotionPoint point,bool arrived=false){if(State.health<=0)return false;var item=Loot.Model.Items.Find(i=>i.space==CurrentLootSpace&&WebMath.Hypot(i.x-point.x,i.z-point.z)<1);if(item==null)return false;if(WebMath.Hypot(item.x-Position.x,item.z-Position.z)>2.8){if(!arrived)BeginClickTravel(new MotionPoint(item.x,item.y,item.z),"loot");return true;}CancelClickTravel();CollectGroundItem(item,CurrentLootSpace);return true;}
 bool TryLootPointer()=>PointerTerrain(out var point)&&SelectLootPoint(point);
}}

