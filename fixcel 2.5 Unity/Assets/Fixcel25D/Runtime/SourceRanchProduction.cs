using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class RanchRule {public string id,name,pen,product;public string[] food;public int amount,interval;public bool water;}
 [Serializable]public sealed class RanchCapacity {public string id;public int capacity;}
 [Serializable]public sealed class RanchRules {public RanchRule[] species;public RanchCapacity[] pens;}
 [Serializable]public sealed class RanchAnimalState {public string id,species,name,pen;public int born,lastProduct,lastBred,neglected,productionBlockedThrough=-1;public double hunger,thirst,friendship,taming;public RanchAnimalState Copy()=>(RanchAnimalState)MemberwiseClone();}
 [Serializable]public sealed class RanchPenState {public string id,kind;public double x,y,z;public bool nearWater,gateClosed=true;public int rotation,food,water,manure,lastRaidNight=-1,productionBlockedThrough=-1;public ItemStack[] foodStocks,products;public RanchPenState Copy(){var p=(RanchPenState)MemberwiseClone();p.foodStocks=Clone(foodStocks);p.products=Clone(products);return p;}static ItemStack[] Clone(ItemStack[] a)=>Array.ConvertAll(a??Array.Empty<ItemStack>(),v=>new ItemStack(v.id,v.count));}
 [Serializable]public sealed class CarriedRanchAnimal {public string id,source,species;public int taming;}
 [Serializable]public sealed class RanchProductionSave {public bool lureEnabled;public string lureFood;public string[] captured;public CarriedRanchAnimal[] carried;public int lastDay=1,nextId=1;public RanchPenState[] pens;public RanchAnimalState[] animals;}
 public sealed class SourceRanchProduction {
 public readonly List<RanchPenState> Pens=new List<RanchPenState>();public readonly List<RanchAnimalState> Animals=new List<RanchAnimalState>();public int LastDay=1,NextId=1;readonly RanchRules rules;
 public SourceRanchProduction(RanchRules rules,RanchProductionSave state){this.rules=rules;LastDay=state.lastDay;NextId=state.nextId;foreach(var p in state.pens??Array.Empty<RanchPenState>())Pens.Add(p.Copy());foreach(var a in state.animals??Array.Empty<RanchAnimalState>())Animals.Add(a.Copy());}
 public static SourceRanchProduction RestorePrivate(RanchRules rules,RanchProductionSave save,int day){
  var ranch=new SourceRanchProduction(rules,new RanchProductionSave{
   lastDay=Math.Clamp(save?.lastDay??day,1,Math.Max(1,day)),
   nextId=Math.Clamp(save?.nextId??1,1,100000000)
  });
  if(save==null)return ranch;
  var foods=new HashSet<string>();
  var goods=new HashSet<string>{"food","pheasant_material_2","duck_material_2","grass_seed","flax_seed","maple_seed","berry_seed"};
  foreach(var rule in rules.species){foods.UnionWith(rule.food);goods.Add(rule.product);}
  ItemStack[] Normalize(ItemStack[] rows,HashSet<string> allowed,int budget,int limit){
   var kept=new Dictionary<string,int>();
   foreach(var row in rows??Array.Empty<ItemStack>()){
    if(budget<=0)break;
    if(row==null||row.count<=0||!allowed.Contains(row.id))continue;
    int before=Get(kept,row.id);
    int amount=Math.Min(budget,Math.Min(row.count,limit-before));
    kept[row.id]=before+amount;
    budget-=amount;
   }
   return Rows(kept);
  }
  foreach(var src in save.pens??Array.Empty<RanchPenState>()){
   if(ranch.Pens.Count>=128)break;
   if(src==null||string.IsNullOrEmpty(src.id)||src.id.Length>=120||ranch.Pens.Exists(v=>v.id==src.id))continue;
   var capacity=Array.Find(rules.pens,r=>r.id==src.kind);
   if(capacity==null)continue;
   int limit=capacity.capacity*3;
   int food=Math.Clamp(src.food,0,limit);
   // Live station coordinates and water access are restored by SyncPrivatePens.
   ranch.Pens.Add(new RanchPenState{id=src.id,kind=src.kind,gateClosed=src.gateClosed,
    lastRaidNight=Math.Clamp(src.lastRaidNight,-1,day),productionBlockedThrough=Math.Clamp(src.productionBlockedThrough,-1,100000000),
    manure=Math.Clamp(src.manure,0,999),food=food,water=Math.Clamp(src.water,0,limit),
    foodStocks=Normalize(src.foodStocks,foods,food,limit),products=Normalize(src.products,goods,int.MaxValue,50)});
  }
  double Stat(double value)=>double.IsFinite(value)?Clamp(value):0;
  foreach(var src in save.animals??Array.Empty<RanchAnimalState>()){
   if(ranch.Animals.Count>=128)break;
   if(src?.id==null||!src.id.StartsWith("ranch:",StringComparison.Ordinal)||
      !int.TryParse(src.id.Substring(6),out int n)||n<1||n>100000000||src.id!="ranch:"+n||
      ranch.Animals.Exists(v=>v.id==src.id))continue;
   var rule=ranch.Rule(src);
   var pen=ranch.Pens.Find(v=>v.id==src.pen);
   if(rule==null||pen==null||rule.pen!=pen.kind||ranch.Animals.FindAll(v=>v.pen==pen.id).Count>=ranch.Capacity(pen))continue;
   var pet=src.Copy();
   pet.name=string.IsNullOrWhiteSpace(src.name)?rule.name:src.name.Substring(0,Math.Min(32,src.name.Length));
   pet.hunger=Stat(src.hunger);pet.thirst=Stat(src.thirst);pet.taming=Stat(src.taming);pet.friendship=Stat(src.friendship);
   pet.born=Math.Clamp(src.born,-2,day);pet.lastBred=Math.Clamp(src.lastBred,-2,day);
   pet.lastProduct=Math.Clamp(src.lastProduct,0,day);pet.neglected=Math.Clamp(src.neglected,0,100000000);
   pet.productionBlockedThrough=Math.Clamp(src.productionBlockedThrough,-1,100000000);
   ranch.Animals.Add(pet);
   ranch.NextId=Math.Max(ranch.NextId,n+1);
  }
  return ranch;
 }
 public string TransferIssue(RanchAnimalState a,RanchPenState from,RanchPenState to,bool nearby){
  if(a==null||from==null||to==null||!Animals.Contains(a)||!Pens.Contains(from)||!Pens.Contains(to)||a.pen!=from.id)
   return "Không tìm thấy vật nuôi hoặc chuồng.";
  if(from.id==to.id)return "Vật nuôi đã ở chuồng này.";
  if(a.taming<100)return "Thuần hóa đủ 100% trước khi chuyển.";
  double distance=WebMath.Hypot(from.x-to.x,from.z-to.z);
  if(Math.Abs(from.y-to.y)>=1||distance>24)return "Chọn hai chuồng cạnh nhau, cùng tầng đất.";
  if(distance>=20)return "Di chuyển hai chuồng cách nhau dưới 20 bước để có thể đứng gần cả hai.";
  if(!nearby)return "Đứng cách mỗi chuồng dưới 10 bước và cùng tầng đất.";
  if(from.gateClosed||to.gateClosed)return "Mở cổng cả hai chuồng trước khi chuyển.";
  var rule=Rule(a);
  if(rule==null||to.kind!=rule.pen)return "Chuồng không phù hợp với loài này.";
  if(rule.water&&!to.nearWater)return "Loài này cần chuồng cạnh bờ nước.";
  int room=Capacity(to);
  foreach(var other in Animals)if(other.pen==to.id&&--room<=0)return "Chuồng đích đã đầy.";
  return null;
 }
 public string Transfer(RanchAnimalState a,RanchPenState from,RanchPenState to,bool nearby){
  var issue=TransferIssue(a,from,to,nearby);
  if(issue!=null)return issue;
  a.productionBlockedThrough=Math.Max(a.productionBlockedThrough,from.productionBlockedThrough);
  a.pen=to.id;
  return null;
 }
 public int UnidentifiedFood(RanchPenState p){
  int known=0;
  foreach(var item in p.foodStocks??Array.Empty<ItemStack>())known+=item.count;
  return Math.Max(0,p.food-known);
 }
 public int DiscardOldFeed(RanchPenState p){
  if(!Pens.Contains(p)||Animals.Exists(a=>a.pen==p.id))return 0;
  int count=UnidentifiedFood(p);
  p.food-=count;
  return count;
 }
 public RanchRule Rule(RanchAnimalState a)=>Array.Find(rules.species,r=>r.id==a.species);public int Capacity(RanchPenState p)=>Array.Find(rules.pens,r=>r.id==p.kind).capacity;static double Clamp(double n)=>Math.Max(0,Math.Min(100,n));
 static Dictionary<string,int> Map(ItemStack[] rows){var d=new Dictionary<string,int>();foreach(var r in rows??Array.Empty<ItemStack>())d[r.id]=r.count;return d;}static ItemStack[] Rows(Dictionary<string,int> d){var rows=new List<ItemStack>();foreach(var p in d)rows.Add(new ItemStack(p.Key,p.Value));return rows.ToArray();}static int Get(Dictionary<string,int> d,string id)=>d.TryGetValue(id,out int n)?n:0;
 List<string> Foods(RanchAnimalState a,List<RanchAnimalState> residents){var foods=new List<string>(Rule(a).food);int Count(string food)=>residents.FindAll(r=>Array.IndexOf(Rule(r).food,food)>=0).Count;for(int i=1;i<foods.Count;i++){string item=foods[i];int j=i;while(j>0&&Count(foods[j-1])>Count(item)){foods[j]=foods[j-1];j--;}foods[j]=item;}return foods;}
 public RanchAnimalState AddTame(string species,int day,RanchPenState destination=null){
  var rule=Array.Find(rules.species,r=>r.id==species);
  if(rule==null||Animals.Count>=128)return null;
  var pen=Pens.Find(p=>(destination==null||destination==p)&&p.kind==rule.pen&&(!rule.water||p.nearWater)&&Animals.FindAll(a=>a.pen==p.id).Count<Capacity(p));
  if(pen==null)return null;
  NextId=Math.Max(1,NextId);
  while(Animals.Exists(a=>a.id=="ranch:"+NextId))NextId++;
  var animal=new RanchAnimalState{id="ranch:"+NextId++,species=species,name=rule.name,pen=pen.id,born=day-2,hunger=65,thirst=65,friendship=55,taming=100,lastProduct=day,lastBred=-2};
  Animals.Add(animal);return animal;
 }
 public string CareFor(RanchAnimalState a,string action,int day,PixelInventory bag){
  if(!Animals.Contains(a))return "Không tìm thấy vật nuôi.";
  bool Pay(string id,int amount)=>bag.Pay(new[]{new Ingredient{id=id,count=amount}});
  if(action=="water"){
   if(a.thirst>=100)return "Vật nuôi đã đủ nước.";
   if(!Pay("clean_water",1))return "Cần một phần nước sạch.";
   a.thirst=Clamp(a.thirst+60);a.friendship=Clamp(a.friendship+4);return "Đã cho uống nước.";
  }
  var rule=Rule(a);
  if(action=="feed"){
   if(a.hunger>=100&&a.taming>=100)return "Vật nuôi đã no.";
   string food=Array.Find(rule.food,id=>bag.Count(id)>0);
   if(food==null||!Pay(food,1))return "Thiếu thức ăn ưa thích.";
   a.hunger=Clamp(a.hunger+35);a.friendship=Clamp(a.friendship+16);a.taming=Clamp(a.taming+34);
   return "Đã cho ăn · thuần hóa "+a.taming+"%.";
  }
  bool Ready(RanchAnimalState b)=>b.species==a.species&&b.pen==a.pen&&b.taming>=100&&day-b.born>=2&&b.hunger>=60&&b.friendship>=50&&day-b.lastBred>=2;
  var mate=Animals.Find(b=>b!=a&&Ready(b));
  if(action!="breed"||!Ready(a)||mate==null)return "Cần hai con cùng loài trưởng thành, đã thuần, đủ no và thân thiện. Mỗi cặp nghỉ 2 ngày.";
  string treat=Array.Find(rule.food,id=>bag.Count(id)>=2);
  if(treat==null)return "Cần 2 phần thức ăn ưa thích.";
  var child=AddTame(a.species,day,Pens.Find(p=>p.id==a.pen));
  if(child==null)return "Chuồng không còn chỗ.";
  if(!Pay(treat,2)){Animals.Remove(child);return "Không đủ thức ăn.";}
  child.born=day;child.friendship=50;a.lastBred=mate.lastBred=day;
  return "Đã có con non · trưởng thành sau 2 ngày.";
 }
 public int Fill(RanchPenState p,Dictionary<string,int> stock,Func<Ingredient[],bool> pay){var residents=Animals.FindAll(a=>a.pen==p.id);int limit=Capacity(p)*3,n=0;var offered=new Dictionary<string,int>(stock);var stored=Map(p.foodStocks);var reserved=new Dictionary<string,int>(stored);int total=0;foreach(var v in reserved.Values)total+=v;int legacy=Math.Max(0,p.food-total);for(int day=0;day<3;day++)foreach(var a in residents){var foods=Foods(a,residents);string held=foods.Find(id=>Get(reserved,id)>0);if(held!=null){reserved[held]--;continue;}if(legacy>0){legacy--;continue;}if(p.food>=limit)continue;foreach(var food in foods){if(Get(offered,food)<1)continue;if(!pay(new[]{new Ingredient{id=food,count=1}})){offered[food]=0;continue;}offered[food]--;stored[food]=Get(stored,food)+1;p.food++;n++;break;}}int water=Math.Min(limit-p.water,Get(offered,"clean_water"));if(water>0&&pay(new[]{new Ingredient{id="clean_water",count=water}})){p.water+=water;n+=water;}p.foodStocks=Rows(stored);return n;}
 public void AdvanceDay(int day,Func<RanchPenState,bool> trough,Action<RanchPenState,int> care=null,Action<RanchPenState,int> after=null){if(day<=LastDay)return;for(int d=Math.Max(LastDay+1,day-6);d<=day;d++)foreach(var p in Pens){care?.Invoke(p,d);bool dirty=p.manure>Capacity(p)*3;var residents=Animals.FindAll(a=>a.pen==p.id);var foods=Map(p.foodStocks);var products=Map(p.products);foreach(var a in residents){a.hunger=Clamp(a.hunger-35);a.thirst=Clamp(a.thirst-40);if(trough(p)){string food=Foods(a,residents).Find(id=>Get(foods,id)>0);bool fed=food!=null;if(fed)foods[food]--;else{int known=0;foreach(var v in foods.Values)known+=v;fed=p.food>known;}if(fed){p.food--;a.hunger=Clamp(a.hunger+50);}if(p.water>0){p.water--;a.thirst=Clamp(a.thirst+60);}}bool cared=a.hunger>=60&&a.thirst>=60&&!dirty;a.neglected=cared?0:a.neglected+1;a.friendship=Clamp(a.friendship+(cared?3:a.neglected>2?-12:-3));p.manure=Math.Min(999,p.manure+1);var rule=Rule(a);if(cared&&d>Math.Max(p.productionBlockedThrough,a.productionBlockedThrough)&&a.taming>=100&&a.friendship>=50&&d-a.born>=2&&d-a.lastProduct>=rule.interval){int index=int.Parse(a.id.Substring(6));string id=a.species=="animal_squirrel"?new[]{"grass_seed","flax_seed","maple_seed","berry_seed"}[(index+d)%4]:rule.product;void Add(string key,int amount)=>products[key]=Math.Min(50,Get(products,key)+amount);Add(id,rule.amount);a.lastProduct=d;if(a.species=="animal_boar"&&(index+d)%3==0)Add("food",1);if(a.species=="animal_duck"&&p.nearWater&&d%2==0)Add("poultry_egg",1);if(a.species=="animal_pheasant"&&d%2==0)Add("pheasant_material_2",1);if(a.species=="animal_duck"&&d%2==0)Add("duck_material_2",1);}}p.foodStocks=Rows(foods);p.products=Rows(products);after?.Invoke(p,d);}LastDay=day;}
 public RanchProductionSave Snapshot()=>new RanchProductionSave{lastDay=LastDay,nextId=NextId,pens=Pens.ConvertAll(p=>p.Copy()).ToArray(),animals=Animals.ConvertAll(a=>a.Copy()).ToArray()};
 }
}
