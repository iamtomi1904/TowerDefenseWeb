using System;
using System.Collections.Generic;
using UnityEngine;

namespace Fixcel25D {
 [Serializable] public sealed class ResidentPlacement {public int seed,sourceIndex;public string id,name,role,service,town,kind;public double x,y,z;public NavPoint home;}
 [Serializable] public sealed class ResidentFrame {public string kind;public int frame;public WebMeshReference mesh;}
 [Serializable] public sealed class ResidentVisualData {public ResidentPlacement[] placements;public ResidentFrame[] frames;}

 public sealed class NativeResidentView:MonoBehaviour {
  sealed class View {
   public ResidentPlacement source;
   public ScheduledNpcMotion motion;
   public VillageEndpoint endpoint;
   public NpcLabelSource label;
   public GameObject root;
   public Mesh mesh;
   public MeshRenderer renderer;
   public int frame=-1;
  }

  NativeQuestBooks questBooks;
  readonly Dictionary<string,NpcLabelSource> questLabels=new Dictionary<string,NpcLabelSource>();
  readonly List<MotionCircle> placed=new List<MotionCircle>();
  double collisionTime;
  PixelGame game;
  ResidentVisualData data;
  NavWorld nav;
  VillageRoadGrid roads;
  double lastTime;
  readonly Dictionary<string,View> people=new Dictionary<string,View>();
  readonly Dictionary<string,Material> materials=new Dictionary<string,Material>();
  public int Count=>people.Count;

  public void Initialize(PixelGame owner){
   game=owner;
   data=Content.Json<ResidentVisualData>("resident-visuals.json");
   roads=new VillageRoadGrid();
   roads.Add(Content.Json<VillageRoadData>("village-streets-"+game.State.seed+".json").points);
   nav=new NavWorld{
    heightAt=(x,z)=>game.World.Terrain.Height(x,z),
    waterLevel=game.World.Terrain.Settings.waterLevel,
    blocked=NavigationBlocked,
    preferred=(x,z)=>roads.Contains(x,game.World.Terrain.Height(x,z),z)
   };
   lastTime=game.World.Exact.RealmArtTime;
   var l03=Array.Find(game.World.Exact.Reference.sites,s=>s.id=="L03");
   foreach(var p in data.placements)if(p.seed==game.State.seed){
    if(p.id.StartsWith("market-visitor:",StringComparison.Ordinal))l03.meshes[p.sourceIndex].runtimeOwned=true;
    if(NativeQuestBooks.QuestIds.Contains(p.id))questLabels[p.id]=new NpcLabelSource{moving=true,id=p.id,y=-10000};
   }
   game.World.Exact.RebuildSite("L03");
   foreach(var p in data.placements)if(p.seed==game.State.seed&&p.id.StartsWith("market-visitor:",StringComparison.Ordinal)&&game.MarketVisitorOpen)game.UpdateMarketVisitorEndpoint(game.ResidentEndpoint(p.id));
   var books=new GameObject("Moving resident quest books");
   books.transform.SetParent(transform,false);
   questBooks=books.AddComponent<NativeQuestBooks>();
   questBooks.Initialize(game.World,new List<NpcLabelSource>(questLabels.Values).ToArray());
   Tick(0);
  }

  Material FrameMaterial(string kind,int frame){
   string key=kind+":"+frame;
   if(!materials.TryGetValue(key,out var material)){
    var source=Array.Find(data.frames,f=>f.kind==kind&&f.frame==frame);
    material=game.World.Exact.CreateDynamicMaterial(source.mesh);
    if(kind=="moc_linh"&&material.HasProperty("_LandmarkGlowEnabled")){
     material.SetFloat("_LandmarkGlowEnabled",1);
     material.SetVector("_LandmarkGlowLevels",new Vector4(.25f,1,0,0));
     material.SetColor("_LandmarkGlowColor",ColorUtility.TryParseHtmlString("#9ff3ec",out var glow)?glow.linear:Color.white);
    }
    materials[key]=material;
   }
   return material;
  }

  void AddResidentView(ResidentPlacement p){
   var source=Array.Find(data.frames,f=>f.kind==p.kind&&f.frame==0).mesh;
   var root=game.World.Exact.CreateDynamicObject(source,transform);
   root.name="Cư dân · "+p.name;
   var renderer=root.GetComponent<MeshRenderer>();
   RuntimeObjects.Release(renderer.sharedMaterial);
   renderer.sharedMaterial=FrameMaterial(p.kind,0);
   var endpoint=game.ResidentEndpoint(p.id);
   if(endpoint==null)endpoint=new VillageEndpoint{id=p.id,name=p.name,role=p.role,service=p.service,town=p.town,x=p.x,y=p.y,z=p.z};
   game.SetResidentEndpoint(endpoint);
   if(game.IsMarketVisitor(endpoint))game.UpdateMarketVisitorEndpoint(endpoint);
   var label=questLabels.TryGetValue(p.id,out var questLabel)?questLabel:new NpcLabelSource{moving=true,id=p.id};
   label.name=p.name;
   label.role=p.role;
   label.service=p.service;
   var labelObject=new GameObject("Moving resident nameplate");
   labelObject.transform.SetParent(root.transform,false);
   labelObject.AddComponent<NativeNpcLabels>().Initialize(game.World,null,new[]{label},Array.Empty<WebMeshReference>());
   people[p.id]=new View{
    source=p,root=root,renderer=renderer,mesh=root.GetComponent<MeshFilter>().sharedMesh,
    endpoint=endpoint,label=label,motion=new ScheduledNpcMotion(endpoint.x,endpoint.z,p.id)
   };
   if(p.sourceIndex>=0)game.World.Exact.Reference.sites[Array.FindIndex(game.World.Exact.Reference.sites,s=>s.id=="L03")].meshes[p.sourceIndex].runtimeOwned=true;
  }

  void Sync(){
   game.SyncMarketVisitorEndpoints();
   bool changed=false;
   foreach(var p in data.placements)if(p.seed==game.State.seed&&game.MovingResident(p.id)&&!people.ContainsKey(p.id)){AddResidentView(p);changed=true;}
   var moc=game.Settlement?.Residents.Find(r=>r.id=="npc:moc_linh_keeper");
   if(moc!=null&&!people.ContainsKey(moc.id)){
    var spawn=game.SettlementResidentSpawn(moc.id);
    AddResidentView(new ResidentPlacement{seed=game.State.seed,sourceIndex=-1,id=moc.id,name=moc.name,role=moc.role,kind="moc_linh",x=spawn.x,y=spawn.y,z=spawn.z});
    changed=true;
   }
   var template=Array.Find(data.placements,p=>p.seed==game.State.seed&&p.id.StartsWith("market-visitor:",StringComparison.Ordinal));
   if(template!=null)foreach(var npc in game.ResidentEndpoints())if(game.IsMarketVisitor(npc)&&game.MovingResident(npc.id)&&!people.ContainsKey(npc.id)){
    AddResidentView(new ResidentPlacement{seed=template.seed,sourceIndex=-1,id=npc.id,name=npc.name,role=npc.role,service=npc.service,town=npc.town,kind=template.kind,x=npc.x,y=npc.y,z=npc.z});
    changed=true;
   }
   foreach(var id in new List<string>(people.Keys))if(!game.MovingResident(id)){
    var v=people[id];
    RuntimeObjects.Release(v.mesh);
    RuntimeObjects.Release(v.root);
    game.World.MovedNpcPositions.Remove(id);
    if(questLabels.TryGetValue(id,out var questLabel))questLabel.y=-10000;
    if(v.source.sourceIndex>=0)game.World.Exact.Reference.sites[Array.FindIndex(game.World.Exact.Reference.sites,s=>s.id=="L03")].meshes[v.source.sourceIndex].runtimeOwned=game.IsMarketVisitor(v.endpoint);
    v.endpoint.x=v.source.x;v.endpoint.y=v.source.y;v.endpoint.z=v.source.z;v.endpoint.name=v.source.name;
    people.Remove(id);
    changed=true;
   }
   if(changed){game.World.Exact.RebuildSite("L03");game.World.Exact.Stream(game.Position);}
  }

  bool NavigationBlocked(double x,double z,double radius){
   if(game.World.Blocked(new Vector3((float)x,0,(float)z),(float)radius))return true;
   foreach(var c in placed)if(WebMath.Hypot(c.x-x,c.z-z)<c.radius+radius)return true;
   return false;
  }

  public void Tick(double dt){
   collisionTime-=dt;
   if(collisionTime<=0){placed.Clear();game.AppendPlacedPillarColliders(placed);collisionTime=1;}
   Sync();
   foreach(var v in people.Values){
    bool marketVisitor=game.IsMarketVisitor(v.endpoint);
    NavPoint home;
    NpcSchedule schedule;
    if(marketVisitor){
     game.UpdateMarketVisitorEndpoint(v.endpoint);
     v.motion.X=v.endpoint.x;v.motion.Z=v.endpoint.z;
     home=new NavPoint(v.motion.X,v.motion.Z);
     schedule=new NpcSchedule{key="market-visitor:open",activity="work",target=home};
    }else schedule=game.ResidentSchedule(v.source.id,v.source.home,new NavPoint(v.source.x,v.source.z),new NavPoint(v.motion.X,v.motion.Z),out home);
    if(!game.OutsideUnavailable&&!marketVisitor)v.motion.Tick(dt,schedule,home,nav,(x,z)=>roads.Contains(x,game.World.Terrain.Height(x,z),z)?1.2:1);

    bool working=v.source.kind=="moc_linh"&&!marketVisitor&&!v.motion.Walking&&schedule.activity=="work"&&WebMath.Hypot(v.motion.X-schedule.target.x,v.motion.Z-schedule.target.z)<2;
    bool visible=!game.OutsideUnavailable&&!game.World.InteriorActive&&(marketVisitor||!v.motion.Resting);
    double y=game.World.Terrain.Height(v.motion.X,v.motion.Z)+.03;
    v.endpoint.x=v.label.x=v.motion.X;v.endpoint.z=v.label.z=v.motion.Z;v.endpoint.y=y;
    v.label.y=visible?y:-10000;
    v.endpoint.name=visible?v.source.name:"";
    game.World.MovedNpcPositions[v.source.id]=new Vector3((float)v.motion.X,visible?(float)y:-10000,(float)v.motion.Z);

    double relative=v.motion.Heading-Math.Atan2(PixelWorld.CameraOffset.x,PixelWorld.CameraOffset.z),side=Math.Sin(relative);
    int direction=Math.Abs(side)>.6?1:Math.Cos(relative)<-.3?2:0;
    int frame;
    if(v.source.kind=="moc_linh"){
     int phase=(int)Math.Floor(v.motion.Phase*(v.motion.Walking||working?6:3))%4;
     frame=direction*8+(working?4:0)+phase;
    }else frame=v.motion.Walking?direction*8+(int)Math.Floor(v.motion.Phase*7)%8:24+(int)Math.Floor(v.motion.Phase*2)%8;
    if(frame!=v.frame){v.renderer.sharedMaterial=FrameMaterial(v.source.kind,frame);v.frame=frame;}
    v.root.SetActive(visible);
    v.root.transform.position=WorldCoordinates.ToUnity(new Vector3((float)v.motion.X,(float)y,(float)v.motion.Z));
    v.root.transform.localRotation=v.motion.Walking&&direction==1&&side<0?Quaternion.AngleAxis(180,game.World.Camera.transform.up):Quaternion.identity;
    if(dt>0&&visible)game.ResidentDefend(v.source.id,v.motion.X,y,v.motion.Z);
   }
   questBooks.SetTime(game.World.Exact.RealmArtTime);
  }

  void LateUpdate(){
   if(!game||!game.Running||game.State==null||game.World==null||game.World.Exact==null||game.Settlement==null)return;
   double now=game.World.Exact.RealmArtTime;
   Tick(Math.Max(0,now-lastTime));
   lastTime=now;
  }

  void OnDestroy(){foreach(var v in people.Values)RuntimeObjects.Release(v.mesh);foreach(var m in materials.Values)RuntimeObjects.Release(m);}
 }
}
