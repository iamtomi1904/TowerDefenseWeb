using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  string reviewFurniture,reviewHouse;
  public bool SelectInteriorFurniture(string id){if(!CanArrangeCurrentInterior||!Interior.Rules.Objects.Exists(o=>o.id==id))return false;reviewHouse=InteriorHouse;reviewFurniture=id;return true;}
  public bool SelectInteriorFurnitureForReview(string id)=>TestMode&&SelectInteriorFurniture(id);
  public bool StepInteriorFurniture(int dx,int dz,int quarterTurns){if(!CanArrangeCurrentInterior||reviewHouse!=InteriorHouse)return false;var selected=Interior.Rules.Objects.Find(o=>o.id==reviewFurniture);if(selected==null)return false;bool moved=ArrangeInteriorFurniture(selected.id,dx,dz,quarterTurns,out var text);Say(text);return moved;}
  public bool StepInteriorFurnitureForReview(int dx,int dz,int quarterTurns)=>TestMode&&StepInteriorFurniture(dx,dz,quarterTurns);
  string PackInteriorProblem(InteriorFurniture item){
   if(!CanArrangeCurrentInterior||State.health<=0||InCave)return "Chỉ thu dọn nội thất thuộc sở hữu.";
   if(item==null||WebMath.Hypot(item.x-Position.x,item.z-Position.z)>5)return "Đến trong vòng 5 bước để thu dọn.";
   if(item.storage!=null&&System.Array.Exists(item.storage,stack=>stack!=null&&stack.count>0))
    return "Rương còn đồ. Lấy hết đồ hoặc di chuyển cả rương.";
   if(item.kind=="bed"&&interiorDoor.profile=="residents"&&Settlement.Residents.FindAll(r=>r.home==InteriorHouse).Count>=Interior.Rules.Objects.FindAll(o=>o.kind=="bed").Count)
    return "Giường đang dành cho cư dân. Hãy bố trí chỗ ngủ khác trước.";
   if(Craft.Jobs.Exists(j=>j.station==item.id))return "Trạm còn đơn chế tạo. Hãy chờ hoặc di chuyển.";
   if(Craft.Stations.Exists(b=>b.room==InteriorHouse&&b.uid==item.id&&(b.fuel>0||b.water>0||b.canalWater>0)))
    return "Trạm còn nước hoặc nhiên liệu. Dùng Di chuyển để giữ lại.";
   string key="furn_"+item.kind;
   if(!indoorKinds.Contains(item.kind)||Catalog.Item(key)?.stationId!=item.kind)return "Không thể đóng gói vật dụng này.";
   return Bag.Room(key)<1?"Túi đầy. Hãy dọn chỗ trước khi thu đồ.":null;
  }

  public bool PackInteriorFurniture(string id){
   var item=Indoors?Interior.Rules.Objects.Find(o=>o.id==id):null;
   var problem=PackInteriorProblem(item);
   if(problem!=null){Say(problem);return false;}
   var objects=Interior.Rules.Objects;
   int index=objects.IndexOf(item);
   string key="furn_"+item.kind;
   objects.RemoveAt(index);
   try{
    Interior.RefreshFurniture();
    if(Bag.Add(key,1)!=1)throw new System.InvalidOperationException("Furniture inventory transfer failed");
   }catch(System.Exception error){
    objects.Insert(index,item);
    Debug.LogException(error);
    Interior.RefreshFurniture();
    Say("Chưa thu được đồ. Vật dụng vẫn ở vị trí cũ.");
    return false;
   }
   Craft.Stations.RemoveAll(b=>b.room==InteriorHouse&&b.uid==id);
   reviewFurniture=null;
   StoreInterior();
   Say("Đã thu "+Catalog.Name(key)+" vào túi.");
   Save();
   return true;
  }

  string pendingFurniture,pendingIndoorPlan,movingIndoorId;
  void ResetInteriorSelection(){
   pendingFurniture=pendingIndoorPlan=movingIndoorId=reviewFurniture=reviewHouse=null;
   pendingRotation=0;
   showIndoorPlans=false;
  }
  bool BeginIndoorPlacement(string uid){
   string kind=IndoorKind(uid);
   string reason=IndoorPlanProblem(kind,true);
   if(reason!=null){Say(reason);return false;}
   ResetInteriorSelection();
   reviewHouse=InteriorHouse;
   pendingFurniture=uid;
   scroll=Vector2.zero;
   Tab="Sắp đồ";
   Panel=true;
   return true;
  }
  bool CanRelocate(InteriorFurniture item,InteriorRect target){
   if(!CanArrangeCurrentInterior||State.health<=0||InteriorHouse!=reviewHouse)return false;
   var pos=Position;
   if(SourceInterior.Overlap(target,new InteriorRect{x=pos.x,z=pos.z,width=1,depth=1}))return false;
   return TestMode?Interior.Rules.CanPlace(item.kind,target.x,target.z,item.id,item.rotation):
    SourceInteriorAccess.CanMove(Interior.Rules,item,target.x,target.z,pos.x,pos.z,false,InCave,OwnsCurrentInterior);
  }
  bool RelocateOnGrid(InteriorFurniture item,InteriorRect target){
   if(!CanRelocate(item,target)||!Interior.MoveFurniture(item.id,target.x,target.z,item.rotation))return false;
   movingIndoorId=null;
   SyncInteriorCraftStations();
   StoreInterior();
   Say("Đã di chuyển và giữ nguyên đồ bên trong.");
   Save();
   return true;
  }
  bool showIndoorPlans;
  string IndoorPlanProblem(string kind,bool packed){
   if(!CanArrangeCurrentInterior||State.health<=0||InCave||InDream)return "Cần ở trong nhà thuộc sở hữu.";
   if(!indoorKinds.Contains(kind)||!System.Array.Exists(Interior.Rules.Definition.footprints,f=>f.kind==kind))return "Không thể đặt trong phòng.";
   if(kind=="bed"&&Interior.Rules.Objects.FindAll(o=>o.kind=="bed").Count>=Interior.Rules.BedCapacity)return "Đã đủ giường. Hãy nâng cấp nhà trước.";
   if(!RecipeAllowedInChapter(kind))return "Cần học bản thiết kế hoặc đủ rune.";
   if(packed)return null;
   var plan=Construction?.Definition(kind);
   if(plan?.cost==null||plan.cost.Length==0)return "Thiếu bản thiết kế.";
   if(Bag.Count("furn_"+kind)>0)return "Dùng món đã có trong túi trước.";
   if(kind!="workbench"&&kind!="bed"&&kind!="chest"&&!string.IsNullOrEmpty(plan.station)&&plan.station!="construction"
     &&(Craft.ActiveRoom!=InteriorHouse||Craft.Near(plan.station,Position)==null))
    return "Cần đứng gần "+Catalog.StationName(plan.station)+" trong nhà.";
   return Bag.CanPay(plan.cost)?null:"Chưa đủ nguyên liệu.";
  }

  void DrawIndoorPlans(){
   foreach(var plan in Construction.Definitions){
    if(!indoorKinds.Contains(plan.id)||plan.cost==null)continue;
    string reason=IndoorPlanProblem(plan.id,false);
    GUILayout.BeginVertical(GUI.skin.box);
    string costs=string.Join(" · ",System.Array.ConvertAll(plan.cost,c=>Catalog.Name(c.id)+" "+Bag.Count(c.id)+"/"+c.count));
    GUILayout.Label(plan.name+"  —  "+costs,label);
    if(reason!=null)GUILayout.Label(reason,label);
    else if(GUILayout.Button("Chọn vị trí · "+plan.name)){
     pendingIndoorPlan=plan.id;pendingFurniture=null;pendingRotation=0;
    }
    GUILayout.EndVertical();
   }
  }
  int pendingRotation;
  static readonly System.Collections.Generic.HashSet<string> indoorKinds=new System.Collections.Generic.HashSet<string>{
   "workbench","bed","chest","weaving_rack","drying_rack","clay_stove","pottery_bench",
   "grinding_stone","soaking_vat","stone_bench","seed_press","wall_shelf","glass_bench",
   "barrel","anvil","rune_bench","tanning_rack","firefly_jar"
  };
  string IndoorKind(string uid){
   if(string.IsNullOrEmpty(uid))return null;
   var item=Bag.Find(uid);
   if(item==null||item.count<1)return null;
   var kind=Catalog.Item(item.item)?.stationId;
   return indoorKinds.Contains(kind)&&System.Array.Exists(Interior.Rules.Definition.footprints,f=>f.kind==kind)?kind:null;
  }
  bool FreeIndoorSpot(string kind,InteriorRect rect,int rotation){
   var pos=Position;
   double distance=WebMath.Hypot(rect.x-pos.x,rect.z-pos.z);
   return distance>2&&distance<9&&!SourceInterior.Overlap(rect,new InteriorRect{x=pos.x,z=pos.z,width=1,depth=1})
    &&Interior.Rules.CanPlace(kind,rect.x,rect.z,null,rotation);
  }
  public bool PlaceFromBag(string uid,double x,double z,int rotation)=>PlaceIndoorFurniture(uid,null,x,z,rotation);
  public bool BuildInteriorFurniture(string kind,double x,double z,int rotation)=>PlaceIndoorFurniture(null,kind,x,z,rotation);
  bool PlaceIndoorFurniture(string uid,string planKind,double x,double z,int rotation){
   if(!CanArrangeCurrentInterior||State.health<=0||rotation<0||rotation>3)return false;
   bool packed=planKind==null;
   var kind=packed?IndoorKind(uid):planKind;
   if(IndoorPlanProblem(kind,packed)!=null)return false;
   if(kind==null||rotation!=0&&!CanRotateInteriorFurniture(kind))return false;
   var rules=Interior.Rules;
   var rect=rules.Snap(kind,x,z,rotation);
   if(!FreeIndoorSpot(kind,rect,rotation))return false;
   var placed=rules.Place(kind,rect.x,rect.z,rotation);
   if(placed==null)return false;
   try{
    Interior.RefreshFurniture();
    bool paid=packed?Bag.RemoveUid(uid,1):Bag.Pay(Construction.Definition(kind).cost);
    if(!paid)throw new System.InvalidOperationException("Furniture payment failed");
   }catch(System.Exception error){
    rules.Objects.Remove(placed);
    Debug.LogException(error);
    Interior.RefreshFurniture();
    return false;
   }
   pendingFurniture=pendingIndoorPlan=null;
   showIndoorPlans=false;scroll=Vector2.zero;
   SelectInteriorFurniture(placed.id);
   SyncInteriorCraftStations();
   StoreInterior();
   Say("Đã đặt "+Catalog.Name("furn_"+kind)+" trong nhà.");
   Save();
   return true;
  }
  void DrawPlacementGrid(string kind,InteriorFurniture moving=null){
   var rules=Interior.Rules;
   GUILayout.BeginHorizontal();
   GUILayout.Label(Catalog.Name("furn_"+kind)+" · "+pendingRotation*90+"°");
   if(moving==null&&CanRotateInteriorFurniture(kind)&&GUILayout.Button("Xoay 90°"))pendingRotation=(pendingRotation+1)%4;
   if(GUILayout.Button("Hủy đặt"))pendingFurniture=pendingIndoorPlan=movingIndoorId=null;
   GUILayout.EndHorizontal();
   var issue=moving!=null?null:IndoorPlanProblem(kind,pendingIndoorPlan==null);
   if(issue!=null){GUILayout.Label(issue,label);return;}
   if(pendingIndoorPlan!=null)GUILayout.Label("Đặt xong sẽ dùng "+string.Join(" · ",System.Array.ConvertAll(Construction.Definition(kind).cost,c=>c.count+" "+Catalog.Name(c.id))),label);
   if(moving!=null)GUILayout.Label("Chọn ô mới cho món màu lam. Vàng là bạn, xanh đặt được, đỏ bị chặn.",label);
   else GUILayout.Label("Chọn ô cách bạn trên 2 và dưới 9 bước. Vàng là bạn, xanh đặt được, đỏ bị chặn. Giường tối đa "+rules.BedCapacity+".",label);
   GUILayout.Label("Tím · lối đi     Xám đậm · tường     Nâu · nội thất",label);
   var area=GUILayoutUtility.GetRect(100,Mathf.Clamp(Screen.height*.33f,120,360),GUILayout.ExpandWidth(true));
   var ev=Event.current;
   if(ev.type!=EventType.Repaint&&ev.type!=EventType.MouseDown)return;
   float scale=Mathf.Min(area.width/(float)rules.Width,area.height/(float)rules.Depth);
   if(scale<=0)return;
   var mid=area.center;
   void Paint(double x,double z,double w,double d,Color c){
    if(ev.type!=EventType.Repaint)return;
    var old=GUI.color;GUI.color=c;
    GUI.DrawTexture(new Rect(mid.x+(float)(x-w/2)*scale,mid.y+(float)(z-d/2)*scale,(float)w*scale-1,(float)d*scale-1),Texture2D.whiteTexture);
    GUI.color=old;
   }
   for(double z=.5-rules.Depth/2;z<rules.Depth/2;z++)
    for(double x=.5-rules.Width/2;x<rules.Width/2;x++)
    {
     bool wall=System.Math.Abs(x)+.5>rules.Width/2-1||System.Math.Abs(z)+.5>rules.Depth/2-1||rules.PartitionAt(x,z);
     bool passage=rules.CellarAccess(x,z)||System.Math.Abs(x)<2&&z>rules.Depth/2-4;
     Paint(x,z,1,1,passage?new Color(.56f,.45f,.74f):wall?new Color(.12f,.15f,.16f):new Color(.25f,.34f,.32f));
    }
   foreach(var o in rules.Objects){
    var f=rules.Footprint(o.kind,o.rotation);
    Paint(o.x,o.z,f.width,f.depth,o==moving?Color.cyan:new Color(.75f,.53f,.32f));
   }
   Paint(Position.x,Position.z,1,1,Color.yellow);
   if(!area.Contains(ev.mousePosition))return;
   var point=(ev.mousePosition-mid)/scale;
   if(Mathf.Abs(point.x)>=rules.Width/2||Mathf.Abs(point.y)>=rules.Depth/2)return;
   var rect=rules.Snap(kind,point.x,point.y,pendingRotation);
   bool valid=moving!=null?CanRelocate(moving,rect):FreeIndoorSpot(kind,rect,pendingRotation);
   Paint(rect.x,rect.z,rect.width,rect.depth,valid?Color.green:Color.red);
   if(ev.type==EventType.MouseDown&&ev.button==0){
    if(moving!=null){
     ev.Use();
     if(!valid||!RelocateOnGrid(moving,rect))Say("Không thể di chuyển đến ô này. Hãy kiểm tra khoảng cách và lối đi.");
     return;
    }
    ev.Use();
    if(!valid||!PlaceIndoorFurniture(pendingFurniture,pendingIndoorPlan,rect.x,rect.z,pendingRotation))Say("Không đặt được tại ô này.");
   }
  }
  void DrawInteriorReview(){if(!CanArrangeCurrentInterior){GUILayout.Label("Cần ở trong nhà thuộc sở hữu để sắp đồ.");return;}if(reviewHouse!=InteriorHouse){ResetInteriorSelection();reviewHouse=InteriorHouse;}GUILayout.Label(interiorDoor.label+" • Sắp đồ theo ô");GUILayout.Label(TestMode?"Chọn đồ rồi dịch từng ô hoặc xoay 90°. Thế giới thử không ghi vào bản lưu.":"Đến gần món đồ rồi dịch từng ô. Giữ khoảng trống quanh người và lối cửa.",label);var kind=pendingIndoorPlan??IndoorKind(pendingFurniture);
   if(movingIndoorId!=null){
    var moving=Interior.Rules.Objects.Find(o=>o.id==movingIndoorId);
    if(moving!=null){pendingRotation=moving.rotation;DrawPlacementGrid(moving.kind,moving);return;}
    movingIndoorId=null;
   }
   if(kind!=null){DrawPlacementGrid(kind);return;}
   if(GUILayout.Button(showIndoorPlans?"Quay lại sắp đồ":"Làm nội thất từ nguyên liệu")){showIndoorPlans=!showIndoorPlans;scroll=Vector2.zero;}
   scroll=GUILayout.BeginScrollView(scroll);
   if(showIndoorPlans){DrawIndoorPlans();GUILayout.EndScrollView();return;}
   GUILayout.Label("Đặt từ túi");
   bool any=false;
   foreach(var stack in Bag.Slots){
    if(stack==null||IndoorKind(stack.uid)==null)continue;
    any=true;
    if(GUILayout.Button("＋ "+Catalog.Name(stack.item)+" × "+stack.count)){pendingFurniture=stack.uid;pendingRotation=0;}
   }
   if(!any)GUILayout.Label("Chưa có nội thất phù hợp trong túi.",label);
   GUILayout.Label("Đồ trong phòng");
   foreach(var o in Interior.Rules.Objects){GUILayout.BeginHorizontal(GUI.skin.box);if(GUILayout.Button((o.id==reviewFurniture?"✓ ":"")+Catalog.Name("furn_"+o.kind),GUILayout.Width(230)))SelectInteriorFurniture(o.id);var f=Interior.Rules.Footprint(o.kind,o.rotation);GUILayout.Label("Ô "+o.x.ToString("0.#")+", "+o.z.ToString("0.#")+" • "+f.width+" × "+f.depth+" • "+(o.rotation*90)+"°");GUILayout.EndHorizontal();}GUILayout.EndScrollView();var selected=Interior.Rules.Objects.Find(o=>o.id==reviewFurniture);if(selected==null){GUILayout.Label("Chọn đồ cần sắp.");return;}GUILayout.Label("Đang chọn: "+Catalog.Name("furn_"+selected.kind));GUILayout.BeginHorizontal();if(GUILayout.Button("Ô X−"))StepInteriorFurniture(-1,0,0);if(GUILayout.Button("Ô X+"))StepInteriorFurniture(1,0,0);if(GUILayout.Button("Ô Z−"))StepInteriorFurniture(0,-1,0);if(GUILayout.Button("Ô Z+"))StepInteriorFurniture(0,1,0);bool enabled=GUI.enabled;GUI.enabled=enabled&&CanRotateInteriorFurniture(selected.kind);if(GUILayout.Button("Xoay 90°"))StepInteriorFurniture(0,0,1);GUI.enabled=enabled;GUILayout.EndHorizontal();
   if(GUILayout.Button("Di chuyển trên sơ đồ")){
    if(!TestMode&&WebMath.Hypot(selected.x-Position.x,selected.z-Position.z)>8)Say("Đến gần món đồ cần chuyển.");
    else movingIndoorId=selected.id;
   }
   var reason=PackInteriorProblem(selected);
   if(reason!=null)GUILayout.Label(reason,label);
   else if(GUILayout.Button("Thu "+Catalog.Name("furn_"+selected.kind)+" vào túi"))PackInteriorFurniture(selected.id);
  }
 }
}