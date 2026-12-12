using System;using System.Collections.Generic;using System.Text.RegularExpressions;
namespace Fixcel25D {
 [Serializable]public sealed class FarmMarketGood {public string id,name;public int price;}
 [Serializable]public sealed class FarmMarketData {public FarmMarketGood[] goods;public string[] foods;public double width,depth;}
 [Serializable]public sealed class MarketSale {public int day,amount,coins;public string item;public MarketSale Copy()=>(MarketSale)MemberwiseClone();}
 [Serializable]public sealed class MarketSold {public string key;public int count;}
 [Serializable]public sealed class FarmMarketSave {public MarketSold[] sold;public MarketSale[] ledger;}
 public sealed class FarmMarketVisit {public bool open;public int nextDay,nextHour=8;public string notice;}
 public sealed class SourceFarmMarket {
 readonly FarmMarketData data;public readonly Dictionary<string,int> Sold=new Dictionary<string,int>();public readonly List<MarketSale> Ledger=new List<MarketSale>();public SourceFarmMarket(FarmMarketData data){this.data=data;}
 public static FarmMarketVisit Visit(double day,double hour){int d=(int)Math.Max(1,Math.Floor(double.IsFinite(day)?day:1));double h=double.IsFinite(hour)?hour:0;bool visit=(d-1)%3==0,open=visit&&h>=8&&h<18;int next=visit&&h<18?d:d+(3-(d-1)%3);return new FarmMarketVisit{open=open,nextDay=next,notice=open?"Thương nhân đang thu mua · rời chợ lúc 18:00.":"Thương nhân trở lại ngày "+next+" lúc 08:00 · phiên chợ mỗi 3 ngày."};}
 public int Remaining(int day,string id)=>Math.Max(0,30-(Sold.TryGetValue(day+":"+id,out int n)?n:0));
 public int SaleLimit(int day,string id,Dictionary<string,int> stock,int residents){
  if(!stock.TryGetValue(id,out int stored)||stored<=0)return 0;
  int limit=Math.Min(stored,Remaining(day,id));
  if(Array.IndexOf(data.foods,id)<0)return limit;
  long total=0;
  foreach(var food in data.foods)if(stock.TryGetValue(food,out int amount))total+=amount;
  return (int)Math.Clamp(total-(long)Math.Ceiling(residents/2d)*2,0L,(long)limit);
 }
 public string Sell(int day,string id,int quantity,Dictionary<string,int> stock,int residents,Func<int,bool> credit,Action<string,int> set=null){var good=Array.Find(data.goods,g=>g.id==id);if(good==null||quantity<1||quantity>30)return "Chọn mặt hàng và số lượng hợp lệ.";if(quantity>Remaining(day,id))return "Hết hạn mức thu mua hôm nay (30 mỗi loại).";int stored=stock.TryGetValue(id,out int n)?n:0;if(stored<quantity)return "Kho làng không đủ hàng.";if(quantity>SaleLimit(day,id,stock,residents))return "Giữ lại ít nhất hai bữa tối cho cư dân.";int coins=good.price*quantity;if(!credit(coins))return "Ngân khố đã đầy, rút bớt xu trước.";if(set!=null)set(id,stored-quantity);else stock[id]=stored-quantity;string key=day+":"+id;Sold[key]=(Sold.TryGetValue(key,out int previous)?previous:0)+quantity;foreach(var k in new List<string>(Sold.Keys))if(int.TryParse(k.Split(':')[0],out int d)&&d<day-6)Sold.Remove(k);Ledger.Insert(0,new MarketSale{day=day,item=id,amount=-quantity,coins=coins});if(Ledger.Count>32)Ledger.RemoveRange(32,Ledger.Count-32);return "Đã bán "+quantity+" "+good.name+" từ kho · ngân khố +"+coins+" đồng.";}
 public void Record(MarketSale entry){Ledger.Insert(0,entry.Copy());if(Ledger.Count>32)Ledger.RemoveRange(32,Ledger.Count-32);}public FarmMarketSave Snapshot(){var rows=new List<MarketSold>();foreach(var p in Sold)rows.Add(new MarketSold{key=p.Key,count=p.Value});return new FarmMarketSave{sold=rows.ToArray(),ledger=Ledger.ConvertAll(e=>e.Copy()).ToArray()};}
 public void Restore(FarmMarketSave s){Sold.Clear();Ledger.Clear();if(s==null)return;foreach(var row in s.sold??Array.Empty<MarketSold>()){if(Sold.Count>=200)break;if(row!=null&&row.key!=null&&Regex.IsMatch(row.key,@"^\d+:[a-z_0-9]+$")&&Array.Exists(data.goods,g=>g.id==row.key.Split(':')[1])&&row.count>=0&&row.count<=30)Sold[row.key]=row.count;}foreach(var e in s.ledger??Array.Empty<MarketSale>()){if(Ledger.Count>=32)break;if(e!=null&&e.day>0&&e.item!=null&&e.item.Length<80&&Math.Abs((long)e.amount)<=30&&Math.Abs((long)e.coins)<=10000)Ledger.Add(e.Copy());}}
 }
}

