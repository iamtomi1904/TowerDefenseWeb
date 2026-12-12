using System;using System.Collections.Generic;
namespace Fixcel25D{
 [Serializable]public sealed class StockFlow{public int day,received,spent;public string id;}
 [Serializable]public sealed class StockLedgerSave{public int day=1;public StockFlow[] flows=Array.Empty<StockFlow>();}
 public sealed class SourceStockLedger{
 public int Day{get;private set;}=1;public readonly List<StockFlow> Flows=new List<StockFlow>();readonly Func<string,bool> valid;public SourceStockLedger(Func<string,bool> valid){this.valid=valid;}
 public void SetDay(int day){if(day<1)return;Day=day;int latest=day;foreach(var f in Flows)latest=Math.Max(latest,f.day);Flows.RemoveAll(f=>f.day<latest-6);}
 public void Record(string id,int delta){if(delta==0||!valid(id))return;var f=Flows.Find(v=>v.day==Day&&v.id==id);if(f==null){f=new StockFlow{day=Day,id=id};Flows.Add(f);}if(delta>0)f.received=(int)Math.Min(100000000,(long)f.received+delta);else f.spent=(int)Math.Min(100000000,(long)f.spent-delta);}
 public StockLedgerSave Snapshot(){var list=Flows.ConvertAll(f=>new StockFlow{day=f.day,id=f.id,received=f.received,spent=f.spent});list.Sort((a,b)=>b.day.CompareTo(a.day));return new StockLedgerSave{day=Day,flows=list.ToArray()};}
 public void Restore(StockLedgerSave s){Flows.Clear();Day=1;if(s==null||s.day<1)return;Day=s.day;var days=new HashSet<int>();foreach(var f in s.flows??Array.Empty<StockFlow>()){if(f==null||f.day>Day||f.day<Day-6||f.day<1||!valid(f.id)||f.received<0||f.spent<0||f.received>100000000||f.spent>100000000||Flows.Exists(v=>v.day==f.day&&v.id==f.id))continue;if(!days.Contains(f.day)&&days.Count>=7)continue;days.Add(f.day);if(Flows.FindAll(v=>v.day==f.day).Count>=1024)continue;Flows.Add(new StockFlow{day=f.day,id=f.id,received=f.received,spent=f.spent});}}
 }
}
