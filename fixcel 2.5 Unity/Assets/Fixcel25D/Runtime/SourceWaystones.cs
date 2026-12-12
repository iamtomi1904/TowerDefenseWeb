using System;using System.Collections.Generic;
namespace Fixcel25D{
 [Serializable]public sealed class WaystoneSite{public string id,kind;public double x,y,z;}
 [Serializable]public sealed class WaystonesSave{public WaystoneSite[] activated=Array.Empty<WaystoneSite>();public string respawnId;public double cooldown;}
 public sealed class SourceWaystones{
  public readonly Dictionary<string,WaystoneSite> Activated=new Dictionary<string,WaystoneSite>();public string RespawnId{get;private set;}public double Cooldown{get;private set;}public WaystoneSite Respawn=>RespawnId!=null&&Activated.TryGetValue(RespawnId,out var p)?p:null;
  static WaystoneSite Copy(WaystoneSite s)=>new WaystoneSite{id=s.id,kind=s.kind,x=s.x,y=s.y,z=s.z};
  public bool Activate(WaystoneSite site){if(site.kind!="waystone")return false;bool fresh=!Activated.ContainsKey(site.id);Activated[site.id]=Copy(site);RespawnId=site.id;return fresh;}
  public void Tick(double dt){if(!double.IsNaN(dt)&&!double.IsInfinity(dt)&&dt>0)Cooldown=Math.Max(0,Cooldown-dt);}
  public WaystoneSite Travel(WaystoneSite origin,string targetId){if(Cooldown>0||!Activated.ContainsKey(origin.id)||origin.id==targetId||!Activated.TryGetValue(targetId,out var target))return null;Cooldown=180;RespawnId=targetId;return target;}
  public WaystonesSave Snapshot(){var list=new List<WaystoneSite>();foreach(var p in Activated.Values)list.Add(Copy(p));return new WaystonesSave{activated=list.ToArray(),respawnId=RespawnId,cooldown=Cooldown};}
  public void Restore(WaystonesSave s){if(s?.activated==null)return;bool Finite(double n)=>!double.IsNaN(n)&&!double.IsInfinity(n)&&Math.Abs(n)<1e6;for(int i=0;i<Math.Min(1024,s.activated.Length);i++){var p=s.activated[i];if(p!=null&&p.id!=null&&(p.id=="waystone:silver-falls"||System.Text.RegularExpressions.Regex.IsMatch(p.id,@"^waystone:-?\d+:-?\d+$"))&&p.kind=="waystone"&&Finite(p.x)&&Finite(p.y)&&Finite(p.z))Activated[p.id]=Copy(p);}RespawnId=s.respawnId!=null&&Activated.ContainsKey(s.respawnId)?s.respawnId:null;if(!double.IsNaN(s.cooldown)&&!double.IsInfinity(s.cooldown))Cooldown=Math.Max(0,Math.Min(180,s.cooldown));}
  public GateAnchor[] GateAnchors(){var list=new List<GateAnchor>();foreach(var p in Activated.Values)list.Add(new GateAnchor{id=p.id,x=p.x,z=p.z});return list.ToArray();}
 }
}
