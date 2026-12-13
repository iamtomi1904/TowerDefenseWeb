using System;
namespace Fixcel25D {
 public sealed class LunarHarvestContext {public bool hasMoonVial,hasSight;public double balance,mana;}
 public sealed class ChapterHarvestResult {public bool attempted,done,wear;public string text;public Ingredient[] drops;}
 public static class SourceLunarHarvest {
 public static int NextFullWindow(int day,double hour){
  // The window after midnight belongs to the preceding evening.
  if(hour<2&&Phase(day,hour)==3)return day-1;
  for(int i=0;i<8&&Phase(day,22)!=3&&day<int.MaxValue;i++)day++;
  return day;
 }
 public static string Calendar(int day,double hour){
  string phase=Phase(day,hour) switch{0=>"Không trăng",1=>"Trăng non",2=>"Trăng khuyết",_=>"Trăng tròn"};
  int evening=NextFullWindow(day,hour);
  bool open=evening<day||evening==day&&hour>=22;
  return phase+" · Sen bạc và nhựa liễu"+(open?" đang thu được đến 02:00.":" · 22:00 ngày "+evening+" đến 02:00 ngày "+(evening+1)+".");
 }
 public static int Phase(int day,double hour)=>(Math.Max(1,Math.Max(0,day-(hour<6?1:0)))-1)/2%4;
 public static string Block(string item,int day,double hour,string tool,LunarHarvestContext c){if(!(hour>=19||hour<5))return "Nguyên liệu ánh trăng chỉ thu được lúc 19:00–05:00.";if(item=="moon_blossom"){if(!(hour>=20||hour<4))return "Hoa Ánh Trăng chỉ mở cánh từ 20:00–04:00.";if(Phase(day,hour)==0)return "Đêm không trăng, hoa chưa tích đủ ánh sáng.";}if((item=="moon_blossom"||item=="moon_grass_fiber")&&tool!="moon_sickle")return "Cần cầm Liềm Nguyệt để cắt nhẹ, không nhổ rễ.";if(item=="white_pear"&&!string.IsNullOrEmpty(tool)&&(tool.Contains("axe")||tool.Contains("pick")||tool.Contains("sword")))return "Cất dụng cụ chặt/đập; rung nhẹ cây ba lần để hái Lê Trắng.";if(item=="moon_willow_sap"||item=="silver_lotus_petal"){if(!(hour>=22||hour<2)||Phase(day,hour)!=3)return "Chỉ thu lúc 22:00–02:00 trong đêm trăng tròn.";if(!c.hasMoonVial)return "Cần Bình Nguyệt đã chế tạo để giữ nguyên linh tính.";}if(item=="moon_willow_sap"){if(c.balance<20)return "Cân Bằng Mạch cần đạt 20; không khoét thân cây.";if(c.mana<4)return "Cần 4 Linh Lực để hứng nhựa mà không làm tổn thương liễu.";}if(item=="moon_relic_dust"&&!c.hasSight)return "Cần học Ấn Nhãn để nhận ra bụi bạc trên đá rời; không đập di tích.";if(item=="moon_stone"&&tool!="iron_pick"&&tool!="steel_pick")return "Cần cầm cuốc sắt để khai thác Đá Ánh Trăng.";return null;}
 public static bool Surface(ResourceNode n,double bed,double water)=>n.item=="silver_lotus_petal"?bed<water-.1:bed>water+.15;
 }
 public static class SourceChapterHarvest {
 public static ChapterHarvestResult Hit(ResourceNode node,ResourceState state,int day,double hour,string tool,bool vessel,LunarHarvestContext context){ChapterHarvestResult Fail(string text)=>new ChapterHarvestResult{text=text};if(!SourceChapterResourceTime.Available(node,state,day,hour))return Fail(node.item=="moon_lotus"?"Sen chỉ nở lúc 22:00–02:00.":"Nguồn đang hồi phục.");if(node.id.StartsWith("chapter:lunar:")){string block=SourceLunarHarvest.Block(node.item,day,hour,tool,context);if(block!=null)return Fail(block);}int pick=tool=="steel_pick"?3:tool=="iron_pick"||tool=="copper_pick"?2:tool=="stone_pick"?1:0,axe=tool=="steel_axe"?4:tool=="good_axe"?3:tool=="rough_axe"?2:tool=="wood_axe"?1:0;if(node.tool=="pick"&&pick<node.tier)return Fail(node.tier>=2?"Cần cuốc sắt để khai thác Lam Tinh lớn.":"Cần cuốc đá để khai thác Vụn Lam Tinh.");if(node.tool=="axe"&&axe<node.tier)return Fail("Cần rìu để lấy phần rễ khô.");if(node.tool=="vessel"&&!vessel)return Fail("Cần bình thủy tinh đã chế tạo để mang nước.");bool wear=node.tool=="pick"?pick>0:node.tool=="axe"&&axe>0||tool=="moon_sickle";int power=node.tool=="pick"?(pick>=2?5:3):node.tool=="axe"?(axe>=3?5:axe>=2?3:axe>0?2:1):1,n=state.hits+power;if(n<node.hits){state.hits=n;return new ChapterHarvestResult{attempted=true,wear=wear,text=node.item=="white_pear"?"Rung nhẹ cây · "+n+"/3 lần.":"Nguồn rung lên · "+Math.Min(node.hits,n)+"/"+node.hits+" lực khai thác."};}state.hits=0;state.chapterTime=true;state.readyDay=SourceChapterResourceTime.Ready(node,day,hour);state.ready=state.readyDay*24;return new ChapterHarvestResult{attempted=true,done=true,wear=wear,text=node.item=="white_pear"?"Lê Trắng rụng xuống; cây vẫn nguyên vẹn.":node.id.StartsWith("chapter:lunar:")?"Đã thu nguyên liệu ánh trăng · nhặt vật phẩm rơi.":node.kind=="nature_beehive"?"Tổ rơi! Mật và sáp ở dưới đất · ong đuổi trong 5 giây.":"Nguyên liệu rơi xuống đất · đến gần hoặc R để nhặt.",drops=node.kind=="nature_beehive"?new[]{new Ingredient{id="honey",count=node.count},new Ingredient{id="beeswax",count=1}}:new[]{new Ingredient{id=node.item,count=node.count}}};}
 }
}
