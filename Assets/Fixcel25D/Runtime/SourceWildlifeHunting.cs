using System;
namespace Fixcel25D {
 public sealed class WildlifeHitResult {public FishAnimal animal;public bool dead;public Ingredient[] drops;}
 public sealed partial class SourceFishPopulation {
  public Func<double,double,double> LootScale;
  public WildlifeHitResult Hit(string id,double damage,int day){if(!Animals.TryGetValue(id,out var a))return null;a.hp=Math.Max(0,a.hp-damage);a.state=Definition(a.species).attack>0?"chase":"flee";if(a.hp>0)return new WildlifeHitResult{animal=a,drops=Array.Empty<Ingredient>()};var drops=Catch(id,day);if(a.species=="animal_wolf"||a.species=="animal_bear"){double scale=LootScale?.Invoke(a.homeX,a.homeZ)??1;foreach(var drop in drops)drop.count=Math.Max(1,(int)Math.Floor(drop.count*scale+.5));}return new WildlifeHitResult{animal=a,dead=true,drops=drops};}
  void TowerLandmarks(double px,double pz,FishWorld w,int day,double hour){bool night=hour>=19||hour<5;if(!night)Animals.Remove("animal:-700:1");if(!w.Summit.HasValue)return;var summit=w.Summit.Value;if(WebMath.Hypot(px-summit.x,pz-summit.z)>=65)return;for(int i=0;i<2;i++){string species=i==0?"animal_fox":"animal_wolf",id="animal:-700:"+i;double x=summit.x+(i==0?-15:13),z=summit.z+(i==0?5:-10);if(i==1&&!night||!Available(id,day)||WebMath.Hypot(x-px,z-pz)<30||w.Visible?.Invoke(x,z)==true||!Suitable(species,x,z,w)||Blocked(w,x,z,.6)||Protected(w,x,z))continue;double hp=Definition(species).hp;Animals[id]=new FishAnimal{id=id,species=species,x=x,y=w.Height(x,z),z=z,homeX=x,homeZ=z,hp=hp,maxHp=hp};}}
 }
}
