using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class BlueprintDefinition {public string id,name,station,previous,costText;public Ingredient[] cost;public int marketPrice,reputation;}
 [Serializable]public sealed class BlueprintData {public BlueprintDefinition[] entries;}
 public static class SourceBlueprints {
 public static string Make(BlueprintData data,string id,HashSet<string> learned,HashSet<string> stations,Func<Ingredient[],bool> pay){var r=Array.Find(data.entries,r=>r.id==id);if(r==null)return "Không có bản vẽ này.";if(learned.Contains(id))return "Bản vẽ đã được học; không cần chế lại.";if(id=="rune_bench")return "Mộc Linh trao bản thiết kế khi bạn đáp lại Tiếng Chuông.";if(!stations.Contains(r.station))return "Cần đúng trạm để làm bản vẽ.";if(!string.IsNullOrEmpty(r.previous)&&!learned.Contains(r.previous))return "Hãy học bản vẽ nhà ở cấp trước.";if(!pay(r.cost))return "Cần "+r.costText+".";learned.Add(id);return "Đã học "+r.name.ToLowerInvariant()+".";}
 public static string PurchaseProblem(BlueprintDefinition r,HashSet<string> learned,int reputation,int treasury){
  if(r==null)return "Chợ không có bản vẽ này.";
  if(learned.Contains(r.id))return "Đã học bản vẽ này.";
  if(!learned.Contains(r.previous))return "Học bản vẽ nhà cấp trước trước khi mua.";if(reputation<r.reputation)return "Cần uy tín "+r.reputation+" để thương nhân trao bản vẽ nâng cấp.";
  if(treasury<r.marketPrice)return "Ngân khố cần "+r.marketPrice+" đồng.";
  return null;
 }
 public static string Buy(BlueprintData data,string id,HashSet<string> learned,int reputation,ref int treasury,int day,SourceFarmMarket market){var r=Array.Find(data.entries,r=>r.id==id&&r.marketPrice>0);var problem=PurchaseProblem(r,learned,reputation,treasury);if(problem!=null)return problem;treasury-=r.marketPrice;learned.Add(id);market.Record(new MarketSale{day=day,item="blueprint:"+id,amount=1,coins=-r.marketPrice});return "Đã học "+r.name+" · giữ nguyên nội thất khi nâng nhà.";}
 }
}
