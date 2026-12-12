using System;using System.Collections.Generic;
namespace Fixcel25D{
 [Serializable]public sealed class CaveAnimal{public string id,species,state="roam";public bool headingSet;public double x,y,z,homeX,homeZ,hp,maxHp,timer,phase,face=1,heading;}
 [Serializable]public sealed class CaveAnimalDefinition{public string id,name;public double hp,speed;public SourceDropEntry[] drops;}
 public static class SourceCaveFaunaSpawn{
  public static CaveAnimal[] Generate(uint seed,SourceCaveLayout layout,SourceCaveFloor floor,CavePoint room,CaveAnimalDefinition[] definitions,double healthMultiplier){var animals=new List<CaveAnimal>();var rng=new ForestRandom(unchecked((int)(seed^61731)));var cells=new List<int>(layout.Cells);cells.Sort();int size=layout.size,half=size/2;CavePoint Point(int k)=>new CavePoint((k%size-half)*2+1,(k/size-half)*2+1);void Add(string id,string species,CavePoint p,double hp){double max=Math.Floor(hp*healthMultiplier+.5);animals.Add(new CaveAnimal{id=id,species=species,x=p.x,z=p.z,y=floor.Height(p.x,p.z)+(species=="animal_bat"?.65:0),homeX=p.x,homeZ=p.z,hp=max,maxHp=max,phase=rng.Next()*6});}
  foreach(int k in cells){if(animals.Count>=7)break;var p=Point(k);if(WebMath.Hypot(p.x-layout.entry.x,p.z-layout.entry.z)<14||rng.Next()>.025)continue;Add("bat:"+k,"animal_bat",p,24);}
  if(layout.version!=1&&size>=40){int start=((int)Math.Floor(layout.entry.z/2)+half)*size+(int)Math.Floor(layout.entry.x/2)+half;var queue=new List<int>{start};var depths=new Dictionary<int,int>{{start,0}};int max=1;for(int i=0;i<queue.Count;i++)foreach(int d in new[]{-1,1,-size,size}){int k=queue[i]+d;if(layout.Contains(k)&&!depths.ContainsKey(k)){int depth=depths[queue[i]]+1;depths[k]=depth;max=Math.Max(max,depth);queue.Add(k);}}var deep=queue.FindAll(k=>(double)depths[k]/max>=.3);for(int i=0;i<2;i++){if(deep.Count==0)continue;int k=deep[Math.Min(deep.Count-1,(int)Math.Floor(deep.Count*(.45+i*.35)))];string species=i==0?"animal_cave_beetle":"animal_cave_spitter";Add(species+":"+k,species,Point(k),Array.Find(definitions,d=>d.id==species).hp);}}
  if(room!=null)animals.RemoveAll(a=>WebMath.Hypot(a.x-room.x,a.z-room.z)<18);return animals.ToArray();}
 }
}
