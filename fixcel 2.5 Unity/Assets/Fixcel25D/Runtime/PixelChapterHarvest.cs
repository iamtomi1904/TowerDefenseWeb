using System;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 LunarHarvestContext HarvestContext()=>new LunarHarvestContext{hasMoonVial=Bag.ResourceCount("moon_vial")>0,hasSight=Array.IndexOf(State.chapterUnlocks.runes??Array.Empty<string>(),"nhan")>=0,balance=LeyBalance.Value,mana=State.mana};
 string LunarHint(Placement point){
  if(point.resource==null||!point.resource.StartsWith("chapter:lunar:",StringComparison.Ordinal))return null;
  var node=ChapterNode(point.resource);
  if(node==null)return null;
  var gear=HeldCombatGear();
  string tool=gear!=null&&gear.durability>0?gear.item:null;
  var reason=SourceLunarHarvest.Block(node.item,State.day,State.hour,tool,HarvestContext());
  if(reason!=null)return reason;
  if(State.stamina<3)return "Cần 3 thể lực để thu hoạch.";
  return node.item=="moon_willow_sap"?"Hứng nhựa · 4 Linh Lực và 3 thể lực":"Đã đủ điều kiện ánh trăng.";
 }
 double chapterHarvestWait;
 public string HarvestChapterNode(ResourceNode node,Placement point){string text=HarvestChapterNodeResult(node,point);Say(text);return text;}
 string HarvestChapterNodeResult(ResourceNode node,Placement point){if(OutsideUnavailable||State.health<=0||node.space!="outside")return "Không thể khai thác lúc này.";if(chapterHarvestWait>0)return "Chờ đòn khai thác kết thúc.";double bed=World.Terrain.Height(node.x,node.z),water=World.Terrain.Water(node.x,node.z);if(node.id.StartsWith("chapter:lunar:")&&!SourceLunarHarvest.Surface(node,bed,water))return "Nguồn tài nguyên không nằm trên bề mặt phù hợp.";double y=node.item=="silver_lotus_petal"?Math.Max(bed,water+.04):bed;if(WebMath.Hypot(node.x-Position.x,node.z-Position.z)>3.8||Math.Abs(y-Position.y)>(node.item=="silver_lotus_petal"?1.6:.85))return "Đến gần nguồn tài nguyên.";if(State.stamina<3)return "Chưa đủ thể lực.";bool vessel=Bag.ResourceCount("glass_bottle")>0;if(node.item=="spirit_water"&&vessel&&Bag.ResourceCount("spirit_water")>=Bag.ResourceCount("glass_bottle")*3)return "Bình đã đầy; mỗi bình mang tối đa ba phần nước.";var gear=HeldCombatGear();string tool=gear!=null&&gear.durability>0?gear.item:null;if(!resources.TryGetValue(point.id,out var state))state=new ResourceState{id=point.id};var result=SourceChapterHarvest.Hit(node,state,State.day,State.hour,tool,vessel,HarvestContext());if(!result.attempted)return result.text;resources[point.id]=state;World.CameraImpact(.065f);chapterHarvestWait=.35;State.stamina-=3;if(result.wear&&gear!=null)Bag.Wear(gear.uid,1);Movement.BeginAction(node.tool=="pick"?"mine":node.tool=="axe"?"chop":"pick",new NavPoint(node.x,node.z));PresentMovement();if(result.done){if(node.item=="moon_willow_sap")State.mana=Math.Max(0,State.mana-4);Loot.Model.Spawn(result.drops,node.x,Math.Max(y,World.Terrain.Settings.waterLevel-.4),node.z,"outside");if(node.item=="lam_crystal"||node.item=="lam_crystal_shard")spellBursts.Emit("crystal-shatter",8,2.6f,2.6f,new Vector3(node.x,(float)y+1,node.z),.65);if(node.tool=="pick")LeyBalance.Change(-.3);if(node.tool=="axe")LeyBalance.Change(-.2);if(node.kind=="nature_beehive")BeeSwarm.Disturb(node.x,node.z);if(node.item=="moon_lotus")CompleteStorySide("side:moon_lotus");World.Hidden.Add(point.id);World.Refresh(Position,true);}Save();return result.text;}
 void TickChapterHarvest(double dt){chapterHarvestWait=Math.Max(0,chapterHarvestWait-dt);TickBeeSwarm(dt);}
 }}
