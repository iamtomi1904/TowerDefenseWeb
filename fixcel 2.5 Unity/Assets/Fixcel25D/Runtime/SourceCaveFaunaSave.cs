using System;using System.Collections.Generic;
namespace Fixcel25D{
 [Serializable]public sealed class CaveBoundSave{public string id;public double remaining;}
 [Serializable]public sealed class CaveAnimalSave{public string id;public double x,z,hp;}
 [Serializable]public sealed class CaveFaunaSave{public CaveBoundSave[] bound;public string[] dead;public CaveAnimalSave[] animals;}
 public sealed partial class SourceCaveFauna{
  public CaveFaunaSave Snapshot(){var bounds=new List<CaveBoundSave>();foreach(var p in Bound)bounds.Add(new CaveBoundSave{id=p.Key,remaining=p.Value});var animals=new List<CaveAnimalSave>();foreach(var a in Animals.Values)animals.Add(new CaveAnimalSave{id=a.id,x=a.x,z=a.z,hp=a.hp});return new CaveFaunaSave{bound=bounds.ToArray(),dead=new List<string>(Dead).ToArray(),animals=animals.ToArray()};}
  public void Restore(CaveFaunaSave saved,int size){if(saved==null)return;bool Finite(double n)=>!double.IsNaN(n)&&!double.IsInfinity(n);foreach(var b in saved.bound??Array.Empty<CaveBoundSave>())if(b!=null&&b.id!=null&&Animals.ContainsKey(b.id)&&Finite(b.remaining)&&b.remaining>0)Bound[b.id]=Math.Min(2,b.remaining);var dead=saved.dead??Array.Empty<string>();for(int i=0;i<Math.Min(16,dead.Length);i++)if(dead[i]!=null&&Animals.Remove(dead[i]))Dead.Add(dead[i]);var animals=saved.animals??Array.Empty<CaveAnimalSave>();for(int i=0;i<Math.Min(16,animals.Length);i++){var s=animals[i];if(s==null||s.id==null||!Animals.TryGetValue(s.id,out var a)||!Finite(s.x)||!Finite(s.z)||!Finite(s.hp)||s.hp<=0||s.hp>a.maxHp||Math.Abs(s.x)>=size||Math.Abs(s.z)>=size||floor(s.x,s.z)>=10)continue;a.x=s.x;a.z=s.z;a.y=floor(s.x,s.z)+(a.species=="animal_bat"?.65:0);a.hp=s.hp;}}
 }
}
