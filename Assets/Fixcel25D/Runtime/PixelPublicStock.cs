using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class PublicDonationEntry {public string id,name;}
 [Serializable]public sealed class PublicDonationData {public PublicDonationEntry[] entries;}
 public static class SourcePublicDonation {
 public static string Donate(PublicDonationData data,string id,int amount,bool eligible,Func<string,int> stored,Func<Ingredient[],bool> pay,Action<string,int> set){if(!eligible)return "Đến kho công cộng Bến Lau để tiếp tế.";var entry=Array.Find(data.entries,e=>e.id==id);if(entry==null||amount<1||amount>20)return "Chọn vật tư và số lượng hợp lệ.";int before=stored(id);if((long)before+amount>100000000)return "Kho công cộng đã đầy loại này.";if(!pay(new[]{new Ingredient{id=id,count=amount}}))return "Túi không đủ vật tư.";set(id,before+amount);return "Đã tiếp tế "+amount+" "+entry.name+" vào kho công cộng.";}
 }
 public partial class PixelGame {
 PublicDonationData publicDonationData;string publicDonationId="wood";
 bool NearPublicWarehouse(){if(OutsideUnavailable||State.health<=0)return false;foreach(var b in villageEndpoints.stations)if(b.kind=="central_warehouse"&&WebMath.Hypot(b.x-Position.x,b.z-Position.z)<8&&Math.Abs(b.y-Position.y)<1.5)return true;return false;}
 public string DonatePublicStock(string id,int amount){publicDonationData??=Content.Json<PublicDonationData>("public-donations.json");PublicEconomy?.Work.Ledger.SetDay(State.day);string text=SourcePublicDonation.Donate(publicDonationData,id,amount,PublicEconomy!=null&&NearPublicWarehouse(),key=>PublicEconomy.Work.Stock.TryGetValue(key,out int n)?n:0,Bag.Pay,(key,n)=>PublicEconomy.Work.Food.Set(key,n));Save();Say(text);return text;}
 void DrawPublicStock(){if(PublicEconomy==null)return;publicDonationData??=Content.Json<PublicDonationData>("public-donations.json");GUILayout.BeginVertical(GUI.skin.box);GUILayout.Label("Kho công cộng Bến Lau · tài sản làng",title);GUILayout.Label(PublicEconomy.Work.Farm.Plots.Count+" luống · "+PublicEconomy.Ranch.Animals.Count+" vật nuôi · "+PublicEconomy.Work.Residents.Count+" cư dân");int shown=0;string stock="";foreach(var p in PublicEconomy.Work.Stock){if(p.Value<=0)continue;if(shown++>=16)break;stock+=(stock.Length>0?" · ":"")+Catalog.Name(p.Key)+" "+p.Value;}GUILayout.Label(stock,label);GUILayout.Label("Vật tư tiếp tế · kho công cộng nhận riêng với kho lãnh địa",label);foreach(var entry in publicDonationData.entries)if(Bag.Count(entry.id)>0&&GUILayout.Toggle(publicDonationId==entry.id,entry.name+" · túi "+Bag.Count(entry.id),"Button"))publicDonationId=entry.id;if(GUILayout.Button("Tiếp tế 5 cho làng"))DonatePublicStock(publicDonationId,5);DrawStockReport(PublicEconomy.Work.Ledger,"Kho công cộng Bến Lau",ref publicReportDay);GUILayout.EndVertical();}
 }
}

