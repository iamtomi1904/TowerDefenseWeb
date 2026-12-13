using System;
using System.Collections.Generic;
using UnityEngine;

namespace Fixcel25D {
    [Serializable]public sealed class ItemDefinition {public string id,name,kind,group,description,uses,slot,stationId;public int stack,attack,defense,durability,power;public float hunger,stamina,health,thirst;}
    [Serializable]public sealed class Ingredient {public string id;public int count;}
    [Serializable]public sealed class Alternative {public Ingredient[] cost;}
    [Serializable]public sealed class Recipe {public string id,name,station;public float seconds;public int count;public Ingredient[] cost,output;public Alternative[] alternatives;}
    [Serializable]public sealed class StationDefinition {public string id,name;}
    [Serializable]public sealed class ItemCatalogData {public ItemDefinition[] items;public Recipe[] recipes;public StationDefinition[] stations;}
    public sealed class ItemCatalog {
        public readonly EquipmentRules Rules;public readonly CraftRequirements Requirements;public readonly ItemCatalogData Data;readonly Dictionary<string,ItemDefinition> items=new Dictionary<string,ItemDefinition>();readonly Dictionary<string,Recipe> recipes=new Dictionary<string,Recipe>();
        public ItemCatalog(){Rules=new EquipmentRules();Requirements=Content.Json<CraftRequirements>("craft-requirements.json");Data=JsonUtility.FromJson<ItemCatalogData>(Content.Read("items.json"));var definitions=new List<ItemDefinition>(Data.items);foreach(var item in Data.items){item.stack=Rules.Stack(item.id);var gear=Rules.Gear(item.id);if(gear!=null){item.name=gear.name;item.slot=gear.slot;item.durability=gear.durability;item.attack=gear.attack;item.defense=gear.defense;item.kind=gear.slot=="tool"?"tool":"gear";}items.Add(item.id,item);}foreach(var gear in Rules.Data.gear)if(!items.ContainsKey(gear.id)){var item=new ItemDefinition{id=gear.id,name=gear.name,slot=gear.slot,durability=gear.durability,attack=gear.attack,defense=gear.defense,stack=1,kind=gear.slot=="tool"?"tool":"gear"};items.Add(item.id,item);definitions.Add(item);}foreach(var resource in Content.Json<ResourceIdentities>("resource-identities.json").entries)if(items.TryGetValue(resource.id,out var existingResource))existingResource.name=resource.name;else{var item=new ItemDefinition{id=resource.id,name=resource.name,kind="material",stack=Rules.Stack(resource.id)};items.Add(item.id,item);definitions.Add(item);}Data.items=definitions.ToArray();foreach(var r in Data.recipes){var source=Array.Find(Requirements.entries,e=>e.id==r.id);r.name=source?.name??Name(r.id);recipes.Add(r.id,r);}}
        public ItemDefinition Item(string id)=>id!=null&&items.TryGetValue(id,out var item)?item:null;
        public Recipe Recipe(string id)=>id!=null&&recipes.TryGetValue(id,out var r)?r:null;
        public string Name(string id)=>Item(id)?.name??id;
        public string StationName(string id){foreach(var s in Data.stations)if(s.id==id)return s.name;return id;}
    }
    [Serializable]public sealed class InventorySlot {public string uid,item;public bool resource;public int count;public double durability;public InventorySlot Copy()=>new InventorySlot{uid=uid,item=item,resource=resource,count=count,durability=durability};}
    [Serializable]public sealed class EquipmentBinding {public string slot,uid;}
    public sealed partial class PixelInventory {
        public const int Capacity=64;public readonly InventorySlot[] Slots=new InventorySlot[Capacity];public readonly string[] Hotbar=new string[9];
        readonly Dictionary<string,string> equipment=new Dictionary<string,string>();public readonly ItemCatalog Catalog;long nextGearId=2;public CharacterProgress Progress=new CharacterProgress();
        public PixelInventory(ItemCatalog catalog){Catalog=catalog;}
        public CharacterStats Stats=>Catalog.Rules.Compute(Slots,equipment,Progress);public int UsableCapacity=>(int)Stats.bagSlots;public int DisplaySlots=>Math.Max(UsableCapacity,Array.FindLastIndex(Slots,s=>s!=null)+1);
        public InventorySlot Find(string uid){if(string.IsNullOrEmpty(uid))return null;foreach(var s in Slots)if(s!=null&&s.uid==uid)return s;return null;}
        public int Index(string uid){for(int i=0;i<Capacity;i++)if(Slots[i]?.uid==uid)return i;return -1;}
        public int Count(string id){int count=0;foreach(var s in Slots)if(s?.item==id)count+=s.count;return count;}
        public bool IsGear(InventorySlot item)=>item!=null&&!item.resource&&Catalog.Rules.Gear(item.item)!=null;
        public int ResourceCount(string id){int n=0;foreach(var item in Slots)if(item?.item==id&&!IsGear(item))n+=item.count;return n;}
        public void RemoveResource(string id,int amount){for(int i=Capacity-1;i>=0&&amount>0;i--)if(Slots[i]?.item==id&&!IsGear(Slots[i])){int n=Math.Min(amount,Slots[i].count);Slots[i].count-=n;amount-=n;if(Slots[i].count==0)Clear(i);}}
        public int GearCount{get{int count=0;foreach(var s in Slots)if(IsGear(s))count++;return count;}}
        public int CarriedCages{get;internal set;}public int Used{get{int count=CarriedCages;var stock=new Dictionary<string,int>();foreach(var s in Slots)if(s!=null){if(IsGear(s))count++;else stock[s.item]=(stock.TryGetValue(s.item,out var n)?n:0)+s.count;}foreach(var pair in stock)count+=(int)Math.Ceiling((double)Math.Max(0,pair.Value)/Catalog.Rules.Stack(pair.Key));return count;}}
        public int Room(string id){if(Catalog.Item(id)==null)return 0;int free=Math.Max(0,UsableCapacity-Used);if(Catalog.Rules.Gear(id)!=null&&id!="stone_arrow")return Count(id)>0?0:free;int size=Catalog.Rules.Stack(id),remainder=ResourceCount(id)%size;return(remainder!=0?size-remainder:0)+free*size;}
        string NewGearUid(){string uid;do{uid="gear-"+nextGearId++;}while(Find(uid)!=null);return uid;}
        public int Add(string id,int amount,double durability=-1,string preferredUid=null){var item=Catalog.Item(id);if(item==null||amount<=0)return 0;bool gear=Catalog.Rules.Gear(id)!=null&&(id!="stone_arrow"||preferredUid?.StartsWith("gear-")==true);if(gear&&Array.Exists(Slots,s=>s?.item==id&&IsGear(s)))return 0;int room=gear?Math.Max(0,UsableCapacity-Used):Room(id);int goal=Math.Min(gear?1:amount,room),left=goal,size=gear?1:Catalog.Rules.Stack(id);if(goal<=0)return 0;if(!gear)foreach(var s in Slots)if(s?.item==id&&!IsGear(s)){int n=Math.Min(left,Math.Max(0,size-s.count));s.count+=n;left-=n;if(left==0)return goal;}for(int i=0;i<Capacity&&left>0;i++)if(Slots[i]==null){int n=Math.Min(left,size);Slots[i]=new InventorySlot{uid=!string.IsNullOrEmpty(preferredUid)&&Find(preferredUid)==null?preferredUid:gear?NewGearUid():Guid.NewGuid().ToString("N"),item=id,resource=!gear&&Catalog.Rules.Gear(id)!=null,count=n,durability=gear?(durability<0?item.durability:Math.Max(0,Math.Min(durability,item.durability))):0};left-=n;}return goal-left;}
        public bool CanReceive(Ingredient[] items){var copy=new PixelInventory(Catalog){Progress=Progress.Copy(),CarriedCages=CarriedCages};for(int i=0;i<Capacity;i++)copy.Slots[i]=Slots[i]?.Copy();foreach(var e in equipment)copy.equipment[e.Key]=e.Value;foreach(var item in items??Array.Empty<Ingredient>())if(copy.Add(item.id,item.count)!=item.count)return false;return true;}
        public bool CanPay(Ingredient[] cost){if(cost==null)return true;var total=new Dictionary<string,int>();foreach(var c in cost)total[c.id]=(total.TryGetValue(c.id,out var n)?n:0)+c.count;foreach(var c in total)if((c.Key=="stone_arrow"?ResourceCount(c.Key):Count(c.Key))<c.Value)return false;return true;}
        public bool Pay(Ingredient[] cost){if(!CanPay(cost))return false;if(cost!=null)foreach(var c in cost){if(c.id=="stone_arrow")RemoveResource(c.id,c.count);else Remove(c.id,c.count);}return true;}
        public void Remove(string id,int amount){for(int i=Capacity-1;i>=0&&amount>0;i--)if(Slots[i]?.item==id){int n=Math.Min(amount,Slots[i].count);Slots[i].count-=n;amount-=n;if(Slots[i].count==0)Clear(i);}}
        public bool RemoveUid(string uid,int amount){int i=Index(uid);if(i<0||amount<=0||Slots[i].count<amount)return false;Slots[i].count-=amount;if(Slots[i].count==0)Clear(i);return true;}
        public event Action LastFlaskRemoved;
        void Clear(int index){var removed=Slots[index];string uid=removed.uid;Slots[index]=null;
            if(removed.item=="glass_bottle"&&ResourceCount("glass_bottle")==0)LastFlaskRemoved?.Invoke();
            string replacement=!IsGear(removed)?Array.Find(Slots,s=>s!=null&&s.item==removed.item&&!IsGear(s))?.uid:null;for(int h=0;h<9;h++)if(Hotbar[h]==uid)Hotbar[h]=replacement;var clear=new List<string>();foreach(var e in equipment)if(e.Value==uid)clear.Add(e.Key);foreach(var key in clear)equipment.Remove(key);}
        public void Move(int from,int to){if(from<0||from>=Capacity||to<0||to>=UsableCapacity||from==to)return;var a=Slots[from];var b=Slots[to];if(a==null)return;if(b!=null&&a.item==b.item&&!IsGear(a)&&!IsGear(b)){int n=Math.Min(a.count,Catalog.Rules.Stack(a.item)-b.count);b.count+=n;a.count-=n;if(a.count==0){for(int i=0;i<9;i++)if(Hotbar[i]==a.uid)Hotbar[i]=b.uid;Clear(from);}return;}Slots[from]=b;Slots[to]=a;}
        public void Bind(int hotbar,string uid){if(hotbar>=0&&hotbar<9&&(string.IsNullOrEmpty(uid)||Find(uid)!=null))Hotbar[hotbar]=uid;}
        public CharacterStats PreviewStats(string uid){var item=Find(uid);var rule=!IsGear(item)?null:Catalog.Rules.Gear(item.item);if(rule==null)return Stats;var next=new Dictionary<string,string>(equipment);if(next.TryGetValue(rule.slot,out var current)&&current==uid)next.Remove(rule.slot);else next[rule.slot]=uid;return Catalog.Rules.Compute(Slots,next,Progress);}
        public bool CanDiscardGear(string uid)=>PreviewStats(uid).bagSlots>=Used-1;
        public string Equip(string uid){var item=Find(uid);var rule=!IsGear(item)?null:Catalog.Rules.Gear(item.item);if(rule==null)return "Vật phẩm không có ô trang bị.";if(item.durability<=0)return "Trang bị đã hư, cần sửa chữa.";int level=EquipmentRules.UnlockLevel(rule.slot);if(Progress.level<level)return "Ô "+rule.slot+" mở ở cấp "+level+".";if(PreviewStats(uid).bagSlots<Used||rule.slot=="bag"&&Equipped(uid)&&GearCount>32)return "Túi đang vượt sức chứa sau khi tháo hoặc đổi túi đeo; hãy gửi bớt đồ.";if(equipment.TryGetValue(rule.slot,out var old)&&old==uid)equipment.Remove(rule.slot);else equipment[rule.slot]=uid;return Catalog.Name(item.item);}
        public InventorySlot WornAt(string slot)=>equipment.TryGetValue(slot,out var uid)?Find(uid):null;
        public bool Equipped(string uid){foreach(var e in equipment)if(e.Value==uid)return true;return false;}
        public IEnumerable<InventorySlot> EquippedItems{get{foreach(var e in equipment){var item=Find(e.Value);if(item!=null&&item.durability>0)yield return item;}}}
        public double Defense=>Stats.defense;
        public void Wear(string uid,double amount){var item=Find(uid);if(IsGear(item))item.durability=Math.Max(0,item.durability-amount);}
        public void GainXp(double amount){Progress=EquipmentRules.AddXp(Progress,amount);}public bool LearnSkill(string id){var next=EquipmentRules.SpendSkill(Progress,id);bool changed=!ReferenceEquals(next,Progress);Progress=next;return changed;}
        public void Capture(WorldSave save){var slots=new List<InventorySlot>();foreach(var s in Slots)slots.Add(s?.Copy());save.bagSlots=slots.ToArray();save.hotbar=(string[])Hotbar.Clone();save.progress=Progress.Copy();save.nextGearId=nextGearId;var eq=new List<EquipmentBinding>();foreach(var e in equipment)eq.Add(new EquipmentBinding{slot=e.Key,uid=e.Value});save.equipment=eq.ToArray();var legacy=new List<ItemStack>();foreach(var s in Slots)if(s!=null)legacy.Add(new ItemStack(s.item,s.count));save.inventory=legacy.ToArray();}
        public void Restore(WorldSave save){Array.Clear(Slots,0,Capacity);Array.Clear(Hotbar,0,9);equipment.Clear();Progress=EquipmentRules.Restore(save.progress);nextGearId=Math.Max(2,save.nextGearId);foreach(var s in save.bagSlots??Array.Empty<InventorySlot>())if(s!=null&&s.uid!=null&&s.uid.StartsWith("gear-")&&long.TryParse(s.uid.Substring(5),out var n)&&n<long.MaxValue)nextGearId=Math.Max(nextGearId,n+1);var remap=new Dictionary<string,string>();if(save.bagSlots!=null&&save.bagSlots.Length>0){var ids=new HashSet<string>();for(int i=0;i<Math.Min(Capacity,save.bagSlots.Length);i++){var s=save.bagSlots[i];var def=s==null?null:Catalog.Item(s.item);if(def==null||s.count<=0||string.IsNullOrEmpty(s.uid)||!ids.Add(s.uid))continue;bool gear=IsGear(s);Slots[i]=s.Copy();if(gear&&!System.Text.RegularExpressions.Regex.IsMatch(s.uid,@"^gear-\d+$")){Slots[i].uid=NewGearUid();remap[s.uid]=Slots[i].uid;}Slots[i].count=Math.Min(s.count,gear?1:Catalog.Rules.Stack(s.item));Slots[i].durability=gear?Math.Max(0,Math.Min(s.durability,def.durability)):0;}}else if(save.inventory!=null)foreach(var s in save.inventory)Add(s.id,s.count);string Remap(string uid)=>uid!=null&&remap.TryGetValue(uid,out var mapped)?mapped:uid;if(save.hotbar!=null)for(int i=0;i<Math.Min(9,save.hotbar.Length);i++)Bind(i,Remap(save.hotbar[i]));if(save.equipment!=null)foreach(var e in save.equipment){string uid=Remap(e.uid);var item=Find(uid);var rule=!IsGear(item)?null:Catalog.Rules.Gear(item.item);if(rule!=null&&(rule.slot==e.slot||rule.slot=="tool"&&e.slot=="weapon")&&Progress.level>=EquipmentRules.UnlockLevel(rule.slot))equipment[rule.slot]=uid;}}
    }
    [Serializable]public sealed class VatPayment {public string uid,type;public int count;[NonSerialized]public PlacedStation source;}
    [Serializable]public sealed class CraftJob {
        public CraftJob Copy(){
            var copy=(CraftJob)MemberwiseClone();
            copy.paid=paid==null?null:Array.ConvertAll(paid,i=>new Ingredient{id=i.id,count=i.count});
            copy.paidWater=paidWater==null?null:Array.ConvertAll(paidWater,w=>w==null?null:new VatPayment{uid=w.uid,type=w.type,count=w.count});
            return copy;
        }
        public VatPayment[] paidWater;public string id,recipe,station,space;public float remaining,x,y,z;public bool hasOrigin;public Ingredient[] paid;}
    [Serializable]public sealed class PlacedStation {public PlacedStation Copy()=>(PlacedStation)MemberwiseClone();public int condition=100,weatherWearDay;public string id,uid,item,kind,room,waterType;public int water,rotation;public bool gateOpen;public bool wellInitialized;public int wellWaterDay,wellWaterRemaining,canalWater,irrigationDay;public float x,y,z,fuel;public bool unavailable;}
    public sealed partial class PixelCrafting {
        public Func<string,bool> RecipeAllowed;public Func<bool> Alive;public string Weather="clear";public GroundLoot OutputLoot;public Vector3 OutputPosition;public string ActiveRoom="";public readonly List<PlacedStation> Stations=new List<PlacedStation>();public readonly List<CraftJob> Jobs=new List<CraftJob>();readonly PixelInventory bag;
        public PixelCrafting(PixelInventory bag){this.bag=bag;}
        public static bool Heated(string id)=>id=="campfire"||id=="forge"||id=="kiln"||id=="clay_stove"||id=="glass_furnace";
        public static bool Supports(string kind,PlacedStation s)=>kind==s.kind||kind=="grinding_stone"&&s.kind=="windmill";
        public PlacedStation Near(string kind,Vector3 p,PlacedStation target=null){PlacedStation best=null;float load=float.PositiveInfinity;foreach(var s in Stations){if((target!=null&&target!=s)||s.unavailable||(s.room??"")!=(ActiveRoom??"")||!Supports(kind,s))continue;bool inside=!string.IsNullOrEmpty(ActiveRoom);if(WebMath.Hypot(s.x-p.x,s.z-p.z)>=(inside?4:5)||!inside&&Math.Abs(s.y-p.y)>=.65)continue;float queued=0;foreach(var job in Jobs)if(job.station==s.uid)queued+=job.remaining;if(best==null||queued<load||queued==load&&string.CompareOrdinal(s.uid,best.uid)<0){best=s;load=queued;}}return best;}
        // Zero follows the web selection order. The last option explicitly selects the base cost.
        public static int BaseOption(Recipe recipe)=>(recipe.alternatives?.Length??0)+1;
        public static Ingredient[] IngredientsFor(Recipe recipe,int choice){
            if(choice==BaseOption(recipe))return recipe.cost;
            return choice>0&&choice<BaseOption(recipe)?recipe.alternatives[choice-1].cost:null;
        }
        public string PrepareRecipe(string id,Vector3 p,out Recipe r,out PlacedStation station,out Ingredient[] cost,int alternative=0,PlacedStation target=null){
            r=bag.Catalog.Recipe(id);station=null;cost=r?.cost;
            if(r!=null&&alternative!=0){
                cost=IngredientsFor(r,alternative);
                if(cost==null)return "Không có cách chế tạo này.";
            }
            if(Alive!=null&&!Alive())return "Cần hồi sinh trước.";if(RecipeAllowed!=null&&!RecipeAllowed(id))return "Chưa học công thức này trong hành trình Khởi Nguyên.";if(r==null)return "Không có công thức chế tạo.";if(id!="stone_arrow"&&bag.Catalog.Rules.Gear(id)!=null&&(bag.Count(id)>0||Jobs.Exists(j=>j.recipe==id)))return "Đã có món này trong túi hoặc đang chế tạo.";if(Jobs.Count>=32)return "Hàng chế tạo đã đủ 32 công việc.";
            if(target!=null&&(r.station=="construction"||!Supports(r.station,target)))return "Công thức không dùng trạm đã chọn.";
            station=r.station=="construction"?null:Near(r.station,p,target);
            if(target!=null&&station==null)return "Trạm đã chọn không còn trong tầm.";if(r.station!="construction"&&station==null)return "Cần đứng cạnh "+bag.Catalog.StationName(r.station)+".";
            var required=Array.Find(bag.Catalog.Requirements.entries,e=>e.id==id)?.requires;foreach(var kind in required??Array.Empty<string>())if(Near(kind,p)==null)return "Cần đe đặt cạnh lò rèn để chế món này.";
            if(alternative==0&&r.alternatives!=null)
                foreach(var choice in r.alternatives)
                    if(CanPayCraftCost(choice.cost,p)){cost=choice.cost;break;}
            return CanPayCraftCost(cost,p)?null:"Chưa đủ nguyên liệu.";
        }
        public string OutputSpace=>string.IsNullOrEmpty(ActiveRoom)?"outside":
            ActiveRoom=="memory"?"memory:roots":ActiveRoom.StartsWith("cave:",StringComparison.Ordinal)?ActiveRoom:"room:"+ActiveRoom;
        public string Queue(string id,Vector3 p,int alternative=0,PlacedStation target=null){
            string blocked=PrepareRecipe(id,p,out var r,out var station,out var cost,alternative,target);
            if(blocked!=null)return blocked;
            if(!PayCraftCost(cost,p,out var paidWater))return "Chưa đủ nguyên liệu.";
            Jobs.Add(new CraftJob{id=Guid.NewGuid().ToString("N"),recipe=id,station=station?.uid,remaining=Mathf.Max(.1f,r.seconds),paid=Array.ConvertAll(cost??Array.Empty<Ingredient>(),part=>new Ingredient{id=part.id,count=part.count}),paidWater=paidWater,space=OutputSpace,x=station?.x??p.x,y=station?.y??p.y,z=station?.z??p.z,hasOrigin=true});return "Đang chế tạo "+bag.Catalog.Name(id)+".";
        }
        float CraftRate(PlacedStation station,CraftJob job){
            if(station!=null&&station.kind=="windmill"&&string.IsNullOrEmpty(station.room))return 1.5f;
            return job.space=="outside"&&station?.kind=="campfire"&&Weather=="rain"?.5f:1;
        }
        public PlacedStation JobStation(CraftJob job){
            if(string.IsNullOrEmpty(job.station))return null;
            var required=bag.Catalog.Recipe(job.recipe)?.station;
            foreach(var s in Stations)
                if(!s.unavailable&&s.uid==job.station&&Supports(required,s))return s;
            return null;
        }
        readonly Dictionary<string,float> workBudget=new Dictionary<string,float>();
        public void Tick(float dt){
            if(Jobs.Count==0||!float.IsFinite(dt)||dt<=0)return;
            workBudget.Clear();
            for(int i=0;i<Jobs.Count;i++){
                var job=Jobs[i];
                string key=string.IsNullOrEmpty(job.station)?"construction":job.station;
                float available=workBudget.TryGetValue(key,out var left)?left:dt;
                if(available<=0)continue;
                var station=JobStation(job);
                if(station==null&&!string.IsNullOrEmpty(job.station))continue;
                float rate=CraftRate(station,job);
                float elapsed=Mathf.Min(available,Mathf.Max(0,job.remaining)/rate);
                if(station!=null&&Heated(station.kind)){
                    var consumed=SourceStationFuel.Consume(station.fuel,elapsed);
                    elapsed=(float)consumed.elapsed;
                    station.fuel=(float)consumed.remaining;
                }
                job.remaining=Mathf.Max(0,job.remaining-elapsed*rate);
                workBudget[key]=available-elapsed;
                if(job.remaining>.0001f)continue;
                var recipe=bag.Catalog.Recipe(job.recipe);
                if(recipe==null)continue;
                var output=recipe.output??new[]{new Ingredient{id=job.recipe,count=recipe.count}};
                if(OutputLoot==null&&!bag.CanReceive(output)){
                    workBudget[key]=0;
                    continue;
                }
                DeliverCraftOutput(job,output);
                Jobs.RemoveAt(i--);
            }
        }
        public void Capture(WorldSave save){save.stations=Stations.ConvertAll(s=>s.Copy()).ToArray();save.craftJobs=Jobs.ConvertAll(j=>j.Copy()).ToArray();}
        bool ValidProjectStation(PlacedStation s)=>s.id==s.uid&&s.uid.StartsWith("structure-project-",StringComparison.Ordinal)&&long.TryParse(s.uid.Substring(18),out long n)&&n>0&&float.IsFinite(s.x)&&float.IsFinite(s.y)&&float.IsFinite(s.z)&&Array.Exists(bag.Catalog.Data.items,i=>i.stationId==s.kind);
        public static void BindOrigin(CraftJob job,PlacedStation station){
            job.x=station.x;job.y=station.y;job.z=station.z;
            job.space=string.IsNullOrEmpty(station.room)?"outside":"room:"+station.room;
            job.hasOrigin=true;
        }
        public void RefreshJobOrigins(PlacedStation station){
            foreach(var job in Jobs)if(job.station==station.uid)BindOrigin(job,station);
        }
        public void Restore(WorldSave save){receipts.Clear();Stations.Clear();Jobs.Clear();var loadedStations=new HashSet<string>(StringComparer.Ordinal);if(save.stations!=null)foreach(var s in save.stations)if(s!=null&&!string.IsNullOrEmpty(s.uid)&&(string.IsNullOrEmpty(s.room)?(bag.Catalog.Item(s.item)?.stationId==s.kind||ValidProjectStation(s)):s.room.Length<=180&&s.uid.StartsWith(s.room+":interior:object:",StringComparison.Ordinal)&&(Array.Exists(bag.Catalog.Data.stations,d=>d.id==s.kind)||s.kind=="windmill"))){
            if(!loadedStations.Add(s.uid))continue;
            var restored=s.Copy();
            restored.condition=s.condition<=0?100:Math.Clamp(s.condition,10,100);
            restored.weatherWearDay=Math.Clamp(s.weatherWearDay,0,Math.Max(0,save.day));
            Stations.Add(restored);
        }
            if(save.craftJobs==null)return;
            var loadedIds=new HashSet<string>(StringComparer.Ordinal);
            foreach(var saved in save.craftJobs){
                if(saved==null||saved.paid!=null&&Array.Exists(saved.paid,c=>c==null||string.IsNullOrEmpty(c.id)||c.count<0))continue;
                var j=saved.Copy();
                if(string.IsNullOrEmpty(j.recipe)||!float.IsFinite(j.remaining)||j.remaining<0)continue;
                var r=bag.Catalog.Recipe(j.recipe);
                if(r==null)continue;
                if(!string.IsNullOrEmpty(j.station)){
                    var station=JobStation(j);
                    if(station!=null)BindOrigin(j,station);
                    // Keep paid orders cancellable when the original furniture is missing.
                    else if(j.paid==null||j.paid.Length==0)continue;
                }else if(r.station!="construction")continue;
                if(string.IsNullOrEmpty(j.id))j.id=Guid.NewGuid().ToString("N");
                if(loadedIds.Add(j.id))Jobs.Add(j);
            }
        }
    }
}

