using System;using System.Collections.Generic;using System.Text.RegularExpressions;using Fixcel25D.WorldGeneration;
namespace Fixcel25D {
 [Serializable]public sealed class TerrainForageDay {public string id;public int day;}
 public sealed class TerrainForageSource {public string id,kind;}
 public sealed class SourceTerrainForaging {
 readonly Dictionary<string,int> days=new Dictionary<string,int>();
 public TerrainForageSource Source(double x,double y,double z,Func<double,double,double> waterAt,Func<double,double,double> height,HabitatSample env,int day){
  if(env==null)return null;
  double bed=height(x,z),local=waterAt(x,z);
  if(bed<=local-.9||Math.Abs(y-bed)>1.5)return null;
  string kind="";
  for(int i=0;i<8;i++){
   double a=i*Math.PI/4,px=x+Math.Cos(a)*2.5,pz=z+Math.Sin(a)*2.5;
   double surface=waterAt(px,pz);
   if(Math.Abs(y-surface)<1.5&&height(px,pz)<=surface+.05){kind="shore";break;}
  }
  if(kind==""&&bed>local&&(env.soil=="humus"||env.soil=="loam")&&env.canopy>.4&&env.moisture>.55)kind="leaves";
  if(kind=="")return null;
  string id=kind+":"+Math.Floor(x/4)+":"+Math.Floor(z/4);if((days.TryGetValue(id,out int used)?used:0)>=day)return null;return new TerrainForageSource{id=id,kind=kind};}
 public WildlifeForageResult Gather(int seed,double x,double y,double z,Func<double,double,double> waterAt,Func<double,double,double> height,HabitatSample env,int day){var source=Source(x,y,z,waterAt,height,env,day);if(source==null)return null;days[source.id]=day;var table=source.kind=="shore"?new[]{new SourceDropEntry{id="wet_sediment",min=1,max=2},new SourceDropEntry{id="river_shell",min=1,max=2}}:new[]{new SourceDropEntry{id="leaf_litter",min=2,max=4}};var drops=new List<Ingredient>();foreach(var d in SourceDropRoll.Roll(seed,source.id,table,day))drops.Add(new Ingredient{id=d.Key,count=d.Value});return new WildlifeForageResult{x=x,y=y,z=z,name=source.kind=="shore"?"Trầm tích và vỏ nhuyễn thể ven bờ":"Lá mục dưới tán rừng",drops=drops.ToArray()};}
 public Ingredient[] Soil(double x,double y,double z,double water,HabitatSample env,int day){if(env==null||(env.soil!="loam"&&env.soil!="humus"&&env.soil!="alluvium")||y<=water+.1)return null;string id="soil:"+Math.Floor(x/4)+":"+Math.Floor(z/4);if((days.TryGetValue(id,out int used)?used:0)>=day)return null;days[id]=day;return new[]{new Ingredient{id="garden_soil",count=2}};}
 public TerrainForageDay[] Snapshot(){var result=new List<TerrainForageDay>();foreach(var p in days)result.Add(new TerrainForageDay{id=p.Key,day=p.Value});return result.ToArray();}
 public void Restore(TerrainForageDay[] rows){if(rows==null)return;for(int i=0;i<Math.Min(10000,rows.Length);i++){var r=rows[i];if(r!=null&&Regex.IsMatch(r.id??"",@"^(shore|leaves|soil):-?\d+:-?\d+$")&&r.day>0)days[r.id]=r.day;}}
 }
}
