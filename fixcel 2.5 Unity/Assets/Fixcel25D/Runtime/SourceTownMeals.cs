using System;using System.Collections.Generic;
namespace Fixcel25D{
 [Serializable]public sealed class TownMealSave{public int lastDay,fed,needed,variety,cooked,happiness=50;public bool servedInHall;}
 public sealed class SourceTownMeals{
 public static readonly string[] Foods={"deer_cheese","carrot_soup","carrot","mushroom_stew","wheat_bread","boiled_egg","warm_milk","cooked_mushroom","cooked_meat","berry_jam","fruit_jerky","dry_mushroom","wild_apple","berry"};static readonly HashSet<string> CookedFoods=new HashSet<string>{"deer_cheese","carrot_soup","boiled_egg","warm_milk","mushroom_stew","wheat_bread","cooked_mushroom","cooked_meat","berry_jam"};
 public TownMealSave State{get;private set;}=new TownMealSave();public double Efficiency=>State.happiness>=70?1.2:1;
 public bool Serve(int day,double hour,int residents,Dictionary<string,int> stock,Action<string,int> set,bool hall){if(residents<=0||hour<18||day<=State.lastDay)return false;var s=State;s.lastDay=day;s.fed=0;s.needed=(int)Math.Ceiling(residents/2d);s.variety=0;s.cooked=0;s.servedInHall=hall;var used=new HashSet<string>();int remaining=s.needed;while(remaining>0){bool took=false;foreach(var id in Foods){if(remaining<=0)break;int n=stock.TryGetValue(id,out var amount)?amount:0;if(n<1)continue;set(id,n-1);s.fed++;remaining--;used.Add(id);if(CookedFoods.Contains(id))s.cooked++;took=true;}if(!took)break;}s.variety=used.Count;bool enough=s.fed>=s.needed;s.happiness=Math.Clamp(s.happiness+(enough?2:-15)+(hall&&enough?5:0)+(hall?Math.Min(12,s.cooked*4)+Math.Min(8,Math.Max(0,s.variety-1)*4):0),0,100);return true;}
 public bool WorkAllowed(int day)=>day<=1||State.lastDay>=day-1&&State.fed>=State.needed;
 public TownMealSave Snapshot()=>new TownMealSave{lastDay=State.lastDay,fed=State.fed,needed=State.needed,variety=State.variety,cooked=State.cooked,servedInHall=State.servedInHall,happiness=State.happiness};
 public void Restore(TownMealSave s){State=new TownMealSave();if(s==null)return;State.lastDay=Math.Clamp(s.lastDay,0,100000000);State.fed=Math.Clamp(s.fed,0,40);State.needed=Math.Clamp(s.needed,0,40);State.variety=Math.Clamp(s.variety,0,40);State.cooked=Math.Clamp(s.cooked,0,40);State.happiness=Math.Clamp(s.happiness,0,100);State.servedInHall=s.servedInHall;}
 }
}
