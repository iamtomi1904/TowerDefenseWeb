using System;using System.Collections.Generic;
namespace Fixcel25D{
 public sealed class SettlementHome{public string id,label;public int beds;}
 public static class SourceSettlementHousing{
 public static string Assign(List<SettlementResident> residents,List<SettlementHome> homes,string id,string home){var r=residents.Find(n=>n.id==id);var h=homes.Find(n=>n.id==home);if(r==null||h==null)return "Không tìm thấy cư dân hoặc nhà ở.";if(r.home==home)return "Cư dân đang ở nhà này.";if(residents.FindAll(n=>n.home==home).Count>=h.beds)return "Nhà đã hết giường trống.";r.home=home;return "Đã chuyển "+r.name+" về "+h.label+".";}
 public static void Allocate(List<SettlementResident> residents,List<SettlementHome> homes){var used=new Dictionary<string,int>();foreach(var r in residents){var h=homes.Find(x=>x.id==r.home);if(h==null||(used.TryGetValue(h.id,out var n)?n:0)>=h.beds)r.home=null;else used[h.id]=(used.TryGetValue(h.id,out n)?n:0)+1;}foreach(var r in residents)if(string.IsNullOrEmpty(r.home)){var h=homes.Find(x=>(used.TryGetValue(x.id,out var n)?n:0)<x.beds);if(h!=null){r.home=h.id;used[h.id]=(used.TryGetValue(h.id,out var n)?n:0)+1;}}}
 }
}
