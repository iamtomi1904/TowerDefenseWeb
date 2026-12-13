using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 public SourceFarming Farm{get;private set;}bool farming;string farmSeed;NativeFarmView farmView;Vector2 farmScroll;readonly System.Collections.Generic.List<WildlifeCropTarget> grazingCandidates=new System.Collections.Generic.List<WildlifeCropTarget>();FishFarmContext grazingContext;double grazingCacheTime=-1;int grazingCacheDay=-1;
 FarmingDefinitions farmingDefinitions;
 void InitializeFarming(){crystalFields=new CrystalFields(World.Data.resources);grazingContext=null;grazingCandidates.Clear();publicFarmLand=null;Farm=new SourceFarming(farmingDefinitions=Content.Json<FarmingDefinitions>("farming.json"));Farm.Restore(State.growPlots);villageCrops=Farm.VillageCrops();villageCropIndex=0;CaptureFarming();SetGarden(false);farmView=World.gameObject.AddComponent<NativeFarmView>();farmView.Initialize(this);if(FishView)FishView.FarmContext=WildlifeFarmContext;}
 FishFarmContext WildlifeFarmContext(){if(grazingContext==null||grazingCacheDay!=State.day||clock.Elapsed-grazingCacheTime>=1){grazingCandidates.Clear();void Add(string prefix,SourceFarming model){if(model==null)return;foreach(var p in model.Plots.Values)if(p!=null&&!string.IsNullOrEmpty(p.seed)&&p.growth>=.5&&p.lastGrazeDay<State.day&&Array.IndexOf(new[]{"carrot_seed","wheat_seed","berry_seed","grass_seed"},p.seed)>=0)grazingCandidates.Add(new WildlifeCropTarget{id=prefix+p.id,x=p.x,y=p.y,z=p.z});}Add("player:",Farm);Add("public:",PublicEconomy?.Work?.Farm);grazingContext=new FishFarmContext{targets=raidPens,Raid=RaidPrivatePen,day=State.day,crops=grazingCandidates.ToArray(),Graze=GrazeWildlifeCrop};grazingCacheTime=clock.Elapsed;grazingCacheDay=State.day;}UpdateRanchBait(grazingContext);return grazingContext;}
 bool GrazeWildlifeCrop(string targetId,int day){if(string.IsNullOrEmpty(targetId))return false;bool isPublic=targetId.StartsWith("public:",StringComparison.Ordinal);string id=targetId.Substring(7);var model=isPublic?PublicEconomy?.Work?.Farm:Farm;if(model==null||!model.Plots.TryGetValue(id,out var plot)||!model.Graze(plot,day))return false;if(!isPublic&&plot.owner=="village")Settlement?.FarmNotice(day,"crop-grazing","Thỏ hoặc lợn rừng đã ăn một luống không được chắn. Dựng hàng rào và đóng cổng để bảo vệ ruộng.");if(isPublic)publicFarmView?.Present();else farmView?.Present();CaptureFarming();CapturePublicEconomy();return true;}
 void CaptureFarming(){if(Farm!=null)State.growPlots=new List<GrowPlot>(Farm.Plots.Values).ToArray();}
 CrystalFields crystalFields;
 double CropGrowthFactor(double x,double z){
  var valley=Array.Find(World.Sites,s=>s.code=="L04");
  bool crystal=(valley!=null&&WebMath.Hypot(x-valley.x,z-valley.z)<=12)
   ||crystalFields.Near(x,z,resources,State.day,State.hour);
  bool village=WithinVillagePillar(x,z);return (crystal?1.2:1)*(village?(LeyBalance.Value>70?1.2:LeyBalance.Value<30?.8:1):1);}
 void TickFarming(double dt){PresentConstruction();TickPublicEconomy(dt);TickConstructionHauling();AdvanceFarmPlots(dt);farmView.Present();}
 void AdvanceFarmPlots(double dt){TickSettlementWater();var installations=Craft.Stations.FindAll(s=>string.IsNullOrEmpty(s.room)&&!s.unavailable);bool carriers=Settlement.Level>0&&Settlement.Meals.WorkAllowed(State.day)&&Settlement.Residents.Exists(r=>r.health>25&&r.stamina>=10&&(r.role=="farmer"||r.role=="rancher"||r.role=="processor"));SourceFarmInfrastructure.Apply(Farm,installations,State.day,State.hour,carriers?(Func<int>)(()=>Settlement.Stored("clean_water")):null,carriers?(Action<int>)(n=>Settlement.SetStock("clean_water",n,State.day)):null);if(Settlement.Meals.WorkAllowed(State.day))Settlement.WorkFarm(State.day,State.hour,Farm,State.seed,p=>FarmLandProblem(p.x,p.y,p.z)==null,TownWorkEfficiency);Farm.Update(dt,State.weather=="rain",World.Terrain.Habitat,CropGrowthFactor);}
 GrowPlot RipePlot(){foreach(var p in Farm.Plots.Values)if(p.growth>=1&&!string.IsNullOrEmpty(p.seed)&&WebMath.Hypot(p.x-Position.x,p.z-Position.z)<4.5)return p;return null;}
 bool TryHarvestRipePlot(){var p=RipePlot();if(p==null)return false;Say(FarmAction(p.x,p.z));return true;}
 public string FarmAction(double pointX,double pointZ,string seed=null){if(PublicFarmAt(pointX,pointZ))return "Ruộng này thuộc kho công cộng Bến Lau; hãy làm luống riêng ngoài vườn làng.";if(OutsideUnavailable||State.health<=0)return "Trồng cây trên đất ngoài trời.";double x=Math.Floor(pointX/2)*2+1,z=Math.Floor(pointZ/2)*2+1,y=World.Height((float)x,(float)z);if(WebMath.Hypot(x-Position.x,z-Position.z)>4.5||Math.Abs(y-Position.y)>.9)return "Đến gần luống đất.";var p=Farm.At(x,z);if(p?.owner=="village")return "Ô này đã giao cho làng";if(p?.withered==true){Farm.ClearWithered(p);farmView.Present();Save();return "Đã dọn cây héo · luống có thể gieo lại.";}if(!string.IsNullOrEmpty(p?.seed)){if(p.growth<1)return "Cây đang lớn · "+Math.Floor(p.growth*100)+"% · độ ẩm "+Math.Round(p.water*100)+"%."+(p.shadeBlocked?" Nấm cần bóng cây hoặc mái che.":"");var drops=Farm.Harvest(p,State.seed);Loot.Model.Spawn(drops,x,y,z,"outside");Animate("pick");farmView.Present();Save();return "Đã thu hoạch · vật phẩm rơi trên luống · R để nhặt.";}var def=Farm.Definition(seed);if(def?.tree==true)foreach(var other in Farm.Plots.Values)if(other.id!=p?.id&&Farm.Definition(other.seed)?.tree==true&&WebMath.Hypot(other.x-x,other.z-z)<4)return "Cây lâu năm cần cách cây khác ít nhất 4 bước.";if(seed!=null){if(p==null)return "Dùng xẻng tạo luống trước · V rồi bấm đất.";if(def==null||!Farm.Plant(p,seed,Bag.Pay))return "Thiếu giống hoặc vật tư trồng (phôi nấm cần 2 gỗ).";if(seed=="apple_seed"||seed=="blue_bell")LeyBalance.Change(.5);Movement.BeginAction("sow",new NavPoint(x,z));PresentMovement();farmView.Present();Save();return "Đã gieo "+def.name+". Cây cần thời gian, đất ẩm hoặc mưa.";}if(p!=null)return "Luống trống · chọn hạt để gieo.";var gear=HeldCombatGear();if(gear==null||(gear.item!="wood_shovel"&&gear.item!="iron_shovel")||gear.durability<=0)return "Cần chế tạo và cầm xẻng để tạo luống.";if(State.stamina<4)return "Chưa đủ thể lực.";string problem=FarmLandProblem(x,y,z);if(problem!=null)return problem;HouseDoor home=null;double nearest=double.MaxValue;foreach(var h in houseDoors.doors){double d=WebMath.Hypot(h.centerX-x,h.centerZ-z);if(d<3)return "Luống phải cách nhà ít nhất 3 bước.";if(Housing.Owns(h.id)&&d<nearest){nearest=d;home=h;}}string homeId=home?.id??"home:1";int count=0;foreach(var plot in Farm.Plots.Values)if(plot.owner!="village"&&plot.homeId==homeId)count++;if(count>=SourceFarming.PlotLimit(home?.tier??1))return "Sân nhà đã đủ số luống của cấp này";if(Farm.Prepare(x,y,z,homeId)==null)return "Đã đạt giới hạn 256 luống.";CaptureFarming();State.stamina-=4;Bag.Wear(gear.uid,1);Animate("till");farmView.Present();Save();return "Đã xới một luống · chọn hạt giống để gieo.";}
 public string WaterFarm(){if(OutsideUnavailable||State.health<=0)return "Tưới luống ngoài trời.";GrowPlot selected=null;foreach(var p in Farm.Plots.Values)if(!p.withered&&p.owner!="village"&&WebMath.Hypot(p.x-Position.x,p.z-Position.z)<4.5&&Math.Abs(p.y-Position.y)<.9&&(selected==null||p.water<selected.water))selected=p;return WaterPlot(selected);}
 string WaterPlot(GrowPlot selected){
  if(selected==null)return "Đến gần luống cần tưới.";if(selected.water>.95)return "Luống đã đủ ẩm.";if(!Bag.Pay(new[]{new Ingredient{id="clean_water",count=1}})){if(Bag.ResourceCount("glass_bottle")<1||State.carriedWater<1)return "Cần 1 nước sạch hoặc nước trong bình.";State.carriedWater--;}Farm.Water(selected);Animate("water");Save();return "Đã tưới luống · cây tiếp tục lớn.";}
 public bool SelectFarmSeed(string seed){if(Farm?.Definition(seed)==null)return false;if(OutsideUnavailable||State.health<=0){Say("Trồng cây trên đất ngoài trời.");return true;}CancelStationPlacement();CancelRootBridgePlacement();SetGarden(true,seed);Panel=false;Say("Đã chọn hạt · bấm luống trống để gieo, V để dừng.");return true;}
 public string FertilizeFarm(string id){if(OutsideUnavailable||State.health<=0)return "Bón phân trên luống ngoài trời.";return CompostPlot(Farm.At(Position.x,Position.z),id);}
 string CompostPlot(GrowPlot p,string id){if(p==null||Math.Abs(p.y-Position.y)>.9)return "Đứng trên luống đã xới cùng bậc đất để bón phân.";if(p.owner=="village")return "Ô này đã giao cho làng";if(p.withered)return "Dọn cây héo cũ trước khi bón phân.";if(p.fertilized)return "Luống đã bón phân cho vụ này.";if(!string.IsNullOrEmpty(p.seed)&&p.growth>=1)return "Cây đã chín, hãy thu hoạch.";if((id!="compost"&&id!="rich_compost")||!Bag.Pay(new[]{new Ingredient{id=id,count=1}}))return "Không còn phân bón.";Farm.Fertilize(p,id=="rich_compost"?"rich":"normal");Save();return "Đã bón phân · giảm 35% thời gian lớn và thêm 1 sản phẩm cho vụ này.";}
 bool FarmingControlsUnderPointer()=>new Rect(Screen.width-255,190,240,farming?Math.Min(420,Screen.height-280):40).Contains(new Vector2(Input.mousePosition.x,Screen.height-Input.mousePosition.y));
 string careTool;
 void SetGarden(bool enabled,string seed=null,string care=null,bool village=false){
  if(travelAction=="farm")CancelClickTravel();
  farming=enabled;
  farmSeed=seed;
  careTool=care;
  orderVillageFarm=village;
 }
 public string TendPlot(double x,double z,string tool){
  if(OutsideUnavailable||State.health<=0)return "Chăm luống ngoài trời.";
  var p=Farm.At(x,z);
  if(p==null)return "Hãy chọn luống đã xới.";
  if(WebMath.Hypot(p.x-Position.x,p.z-Position.z)>4.5||Math.Abs(p.y-Position.y)>.9)return "Đến gần luống cùng bậc đất.";
  if(p.owner=="village")return "Ô này đã giao cho làng";
  if(p.withered)return "Dọn cây héo trước khi chăm luống.";
  return tool=="water"?WaterPlot(p):CompostPlot(p,tool);
 }
 string UseGarden(double x,double z){
  if(farming&&careTool!=null)return TendPlot(x,z,careTool);
  if(farming&&orderVillageFarm)return OrderVillagePlot(x,z,farmSeed);
  return FarmAction(x,z,farming?farmSeed:null);
 }
 void CareButton(string tool,string title){
  if(GUILayout.Button((careTool==tool?"✓ ":"")+title))SetGarden(true,care:tool);
 }
 bool TryFarmPointer(){if(OutsideUnavailable||!PointerTerrain(out var point))return false;var p=new Vector3((float)point.x,(float)point.y,(float)point.z);if(!farming&&Farm.At(p.x,p.z)==null)return false;
 if(careTool!=null&&Farm.At(p.x,p.z)==null){Say("Bấm vào luống đã xới.");return true;}
 p.x=(float)(Math.Floor(p.x/2)*2+1);p.z=(float)(Math.Floor(p.z/2)*2+1);
 if(WebMath.Hypot(p.x-Position.x,p.z-Position.z)>4.5)BeginClickTravel(new MotionPoint(p.x,p.y,p.z),"farm");else{CancelClickTravel();Say(UseGarden(p.x,p.z));}return true;}
 public string PlotAdvice(GrowPlot plot){
  if(plot.pendingTill)return "Chờ xới · "+(Farm.Definition(plot.preferredSeed)?.name??"Chưa chọn giống");
  if(plot.withered)return "Dọn cây héo để gieo lại";
  if(string.IsNullOrEmpty(plot.seed))return "Luống trống · chờ gieo";
  if(plot.growth>=1)return "Đã chín · sẵn sàng thu hoạch";
  if(plot.frozen)return "Đóng băng · cần mái che";
  if(plot.shadeBlocked)return "Nấm cần bóng cây hoặc mái che";
  if(plot.water<=.15)return "Đất khô · cây đang dừng lớn";
  return (plot.water<=.5?"Chậm · ":"")+"Còn ~"+Math.Ceiling(Farm.Remaining(plot)/50d)+" giờ khi đủ điều kiện";
 }
 readonly System.Collections.Generic.Dictionary<(string,int),BuildingFootprint> inspectionSizes=new();
 bool OverWork(MotionPoint point,string kind,int rotation,double x,double y,double z,double margin){
  if(Math.Abs(point.y-y)>=1)return false;
  if(!inspectionSizes.TryGetValue((kind,rotation),out var size))
   inspectionSizes[(kind,rotation)]=size=SourceBuildingFootprints.Get(kind,rotation);
  return WebMath.Hypot(Math.Max(0,Math.Abs(point.x-x)-size.width/2),Math.Max(0,Math.Abs(point.z-z)-size.depth/2))<margin;
 }
 public string InspectWork(MotionPoint point,out string heading,out float progress){
  progress=-1;heading=null;
  if(OutsideUnavailable||State.health<=0)return null;
  var p=ProjectAt(point);
  if(p!=null){
   heading=Construction.Definition(p.kind)?.name??"Công trình";
   if(p.phase>=p.phases.Length){progress=1;return "Chờ hoàn tất";}
   int total=0,missing=0;
   foreach(var row in p.phases[p.phase].items)total+=row.count;
   string needs="";
   foreach(var row in Construction.Needed(p)){
    if(row.count<=0)continue;
    missing+=row.count;
    needs+=(needs.Length==0?"":", ")+row.count+" "+Catalog.Name(row.id);
   }
   progress=total==0?1:Mathf.Clamp01((total-missing)/(float)total);
   string phase=p.phase==0?"Móng":p.phase==1?"Khung":"Mái";
   return $"{phase} · đợt {p.phase+1}/{p.phases.Length} · Vật liệu {total-missing}/{total}\n"+
    (missing>0?"Còn thiếu "+needs:$"Đủ vật liệu · xây {p.work:0.0}/3 giây")+"\nB · Xem công trình này";
  }
  string pen=InspectPen(point,PrivateRanch,false,out heading);
  return pen??InspectPen(point,PublicEconomy?.Ranch,true,out heading);
 }
 string InspectPen(MotionPoint point,SourceRanchProduction herd,bool shared,out string heading){
  heading=null;
  if(herd==null)return null;
  foreach(var p in herd.Pens){
   if(!OverWork(point,p.kind,p.rotation,p.x,p.y,p.z,.3))continue;
   heading=p.kind=="large_barn"?"Chuồng lớn":p.kind=="small_hutch"?"Chuồng thú nhỏ":"Chuồng gia cầm";
   if(shared)heading+=" · Bến Lau";
   int n=0;double food=0,water=0,bond=0;
   foreach(var a in herd.Animals)if(a.pen==p.id){n++;food+=a.hunger;water+=a.thirst;bond+=a.friendship;}
   string text=$"{n}/{herd.Capacity(p)} vật nuôi · "+(p.gateClosed?"Cổng đóng":"Cổng mở")+
    $"\nMáng · {p.food} thức ăn · {p.water} nước";
   if(n>0)text+=$"\nTB · No {food/n:0} · Nước {water/n:0} · Thân thiện {bond/n:0}";
   string goods="";
   foreach(var item in p.products??Array.Empty<ItemStack>())if(item.count>0)
    goods+=(goods.Length==0?"":", ")+item.count+" "+Catalog.Name(item.id);
   text+=goods.Length==0?"\nChưa có sản phẩm chờ thu":"\nChờ thu · "+goods;
   if(p.manure>0)text+="\n"+p.manure+" phân chuồng";
   return text;
  }
  return null;
 }
 GUIStyle workBody;
 void DrawWorkCard(Vector2 mouse,string heading,string text,float progress){
  workBody??=new GUIStyle(hudText){wordWrap=true};
  const float width=280;
  float height=workBody.CalcHeight(new GUIContent(text),width-20)+40;
  float left=Mathf.Clamp(mouse.x+width+18>Screen.width?mouse.x-width-14:mouse.x+14,4,Screen.width-width-4);
  float top=Mathf.Clamp(mouse.y-height-8,4,Screen.height-height-4);
  var gold=new Color32(236,195,113,255);
  HudFill(new Rect(left,top,width,height),new Color(.035f,.105f,.095f,.97f));
  HudFill(new Rect(left,top,width,2),gold);
  GUI.Label(new Rect(left+10,top+4,width-20,22),heading,hudHeading);
  GUI.Label(new Rect(left+10,top+26,width-20,height-38),text,workBody);
  if(progress>=0){
   HudFill(new Rect(left+10,top+height-9,width-20,4),new Color(.18f,.26f,.24f));
   HudFill(new Rect(left+10,top+height-9,(width-20)*progress,4),gold);
  }
 }
 void DrawGardenInspection(){
  if(StationAiming||Event.current.type!=EventType.Repaint||hudText==null||FarmingControlsUnderPointer())return;
  var mouse=Event.current.mousePosition;
  if(mouse.x<0||mouse.x>=Screen.width||mouse.y<0||mouse.y>=Screen.height||!PointerTerrain(out var point))return;
  var report=InspectWork(point,out var heading,out float progress);
  if(report!=null){DrawWorkCard(mouse,heading,report,progress);return;}
  var plot=Farm.At(point.x,point.z);
  bool shared=plot==null;
  if(shared)plot=PublicEconomy?.Work?.Farm?.At(point.x,point.z);
  if(plot==null||Math.Abs(plot.y-point.y)>=1){
   var b=StationAt(point);
   if(b!=null&&(StationHealth(b)<100||PixelCrafting.Heated(b.kind)||Craft.Jobs.Exists(j=>j.station==b.uid)))
    DrawWorkCard(mouse,Catalog.StationName(b.kind),StationSummary(b)+"\nB · Quản lý công trình",-1);
   return;
  }
  const float w=256,h=108;
  float x=mouse.x+w+22<Screen.width-255?mouse.x+16:mouse.x-w-16;
  x=Mathf.Clamp(x,4,Screen.width-w-4);
  float y=Mathf.Clamp(mouse.y-h-12,4,Screen.height-h-4);
  if(y+h>mouse.y&&mouse.y+h+16<Screen.height)y=mouse.y+12;
  var gold=new Color32(236,195,113,255);
  HudFill(new Rect(x,y,w,h),new Color(.035f,.105f,.095f,.97f));
  HudFill(new Rect(x,y,w,2),gold);
  string owner=shared?"Bến Lau · công cộng":plot.owner=="village"?"Giao cho làng":"Sân nhà";
  var crop=Farm.Definition(plot.seed);
  GUI.Label(new Rect(x+9,y+4,w-18,21),(crop?.name??"Ô ruộng")+" · "+owner,hudHeading);
  float growth=Mathf.Clamp01((float)plot.growth),water=Mathf.Clamp01((float)plot.water);
  string stage=crop==null?"Chưa gieo":FarmStages[SourceFarming.Stage(plot.growth)]+" "+growth.ToString("P0");
  GUI.Label(new Rect(x+9,y+25,w-18,18),stage+"    ·    Ẩm "+water.ToString("P0"),hudText);
  HudFill(new Rect(x+9,y+46,w-18,5),new Color(.18f,.26f,.24f));
  HudFill(new Rect(x+9,y+46,(w-18)*growth,5),gold);
  HudFill(new Rect(x+9,y+55,w-18,4),new Color(.18f,.26f,.24f));
  HudFill(new Rect(x+9,y+55,(w-18)*water,4),new Color32(107,211,234,255));
  string feed=!plot.fertilized?"Chưa bón phân":plot.fertilizer=="rich"?"Phân giàu đạm":"Phân ủ";
  GUI.Label(new Rect(x+9,y+62,w-18,20),feed+(plot.covered?" · Có mái che":"")+(plot.raised?" · Luống gỗ":""),hudText);
  GUI.Label(new Rect(x+9,y+82,w-18,21),PlotAdvice(plot),hudText);
 }
 void DrawFarmingControls(){if(Panel||OutsideUnavailable||State.health<=0)return;DrawGardenInspection();GUILayout.BeginArea(new Rect(Screen.width-255,190,240,farming?Math.Min(420,Screen.height-280):40),GUI.skin.box);if(GUILayout.Button(farming?"V · Rời làm vườn":"V · Làm vườn"))SetGarden(!farming);if(farming){farmScroll=GUILayout.BeginScrollView(farmScroll);GUILayout.Label(careTool!=null?"Bấm từng luống để chăm":"Bấm đất để xới/gieo/thu hoạch");DrawFarmAssignment();if(GUILayout.Button("Tưới ngay luống khô nhất"))Say(WaterFarm());
 CareButton("water","Tưới theo ô");
 if(Bag.Count("compost")>0)CareButton("compost","Bón phân ủ theo ô");
 if(Bag.Count("rich_compost")>0)CareButton("rich_compost","Bón phân giàu đạm theo ô");
 if(GUILayout.Button("Xới / kiểm tra luống"))SetGarden(true);
 foreach(var d in farmingDefinitions.crops)if(Bag.Count(d.id)>0&&GUILayout.Button((farmSeed==d.id?"✓ ":"")+d.name+" ×"+Bag.Count(d.id)))SetGarden(true,d.id,village:orderVillageFarm);GUILayout.EndScrollView();}GUILayout.EndArea();}
 }}
namespace Fixcel25D {
 // Index locations only. Harvest state and respawn time remain live during sleep.
 public sealed class CrystalFields {
  const int Radius=12;
  readonly Dictionary<(int,int),List<ResourceNode>> cells=new Dictionary<(int,int),List<ResourceNode>>();
  static int Cell(double value)=>(int)Math.Floor(value/Radius);
  public CrystalFields(ResourceNode[] nodes){
   foreach(var node in nodes){
    if(node.space!="outside"||(node.item!="lam_crystal"&&node.item!="lam_crystal_shard"))continue;
    var key=(Cell(node.x),Cell(node.z));
    if(!cells.TryGetValue(key,out var list))cells[key]=list=new List<ResourceNode>();
    list.Add(node);
   }
  }
  public bool Near(double x,double z,Dictionary<string,ResourceState> resources,int day,double hour){
   int cx=Cell(x),cz=Cell(z);
   for(int i=cx-1;i<=cx+1;i++)for(int j=cz-1;j<=cz+1;j++){
    if(!cells.TryGetValue((i,j),out var nodes))continue;
    foreach(var node in nodes){
     double dx=node.x-x,dz=node.z-z;
     if(dx*dx+dz*dz>Radius*Radius)continue;
     resources.TryGetValue(node.id,out var state);
     if(SourceChapterResourceTime.Available(node,state,day,hour))return true;
    }
   }
   return false;
  }
 }
}
