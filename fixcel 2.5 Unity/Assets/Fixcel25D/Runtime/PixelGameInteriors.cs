using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class HouseDoor {public string id,label,profile;public int tier,rotation;public double x,y,z,centerX,centerZ,offsetX,offsetZ;}
 [Serializable]public sealed class HouseDoors {public HouseDoor[] doors;public HouseDoor Near(Vector3 p)=>Near(p.x,p.y,p.z);public HouseDoor Near(double x,double y,double z){HouseDoor nearest=null;double best=4;foreach(var d in doors){if(d.profile=="cellar")continue;double distance=WebMath.Hypot(x-d.centerX-d.offsetX,z-d.centerZ-d.offsetZ);if(distance<best&&Math.Abs(y-d.y)<1){nearest=d;best=distance;}}return nearest;}}
 [Serializable]public sealed class InteriorVisit {public string house;public float x,z,outsideX,outsideY,outsideZ;}
 public partial class PixelGame {
  public SourceHouseOwnership Housing {get;private set;}
  public bool CanArrangeCurrentInterior=>Indoors&&(TestMode||State.health>0&&OwnsCurrentInterior);
  public NativeInteriorView Interior {get;private set;}public bool Indoors=>Interior!=null;public string InteriorHouse=>interiorDoor?.id;
  readonly Dictionary<string,InteriorHouseState> houseStates=new Dictionary<string,InteriorHouseState>();
  HouseDoors houseDoors;HouseDoor interiorDoor;Vector3 interiorReturn;MovementSurface outdoorSurface;
  readonly Dictionary<Renderer,bool> exteriorVisibility=new Dictionary<Renderer,bool>();Color exteriorBackground;
  public bool ToggleInterior(){if(InCave)return false;if(!Running)return false;if(Indoors){if(UseCellarStairs())return true;if(interiorDoor.profile=="cellar"){Say("Đến cầu thang để trở lên nhà.");return true;}if(!Interior.Rules.CanExit(Position.x,Position.z)){Say("Đến vạch cửa để ra ngoài.");return true;}LeaveInterior();return true;}var door=houseDoors?.Near(Position);if(door==null)return false;if(State.health<=0){Say("Cần hồi sinh trước khi vào nhà.");return true;}OpenInterior(door,Position,null);Say(door.label+" · G ở vạch cửa để ra ngoài.");Save();return true;}
  readonly HashSet<string> builtResidentDoors=new HashSet<string>();
  void SyncResidentDoors(){
   var doors=new List<HouseDoor>(houseDoors.doors);
   doors.RemoveAll(d=>d.profile=="residents"&&builtResidentDoors.Contains(d.id));
   builtResidentDoors.Clear();
   int number=0;
   foreach(var station in Craft.Stations){
    if(station.kind!="villager_home"||!OutdoorBarrier(station)||string.IsNullOrEmpty(station.uid))continue;
    if(doors.Exists(d=>d.id==station.uid))continue;
    int rot=((station.rotation%4)+4)%4;
    // Door faces the local front, one unit beyond the eight-unit footprint.
    double dx=rot==1?5:rot==3?-5:0,dz=rot==0?5:rot==2?-5:0;
    doors.Add(new HouseDoor{id=station.uid,profile="residents",label="Nhà dân "+(++number),tier=1,
     rotation=rot,centerX=station.x,centerZ=station.z,offsetX=dx,offsetZ=dz,
     x=station.x+dx,y=station.y,z=station.z+dz});
    builtResidentDoors.Add(station.uid);
   }
   houseDoors.doors=doors.ToArray();
  }
  void RefreshResidentHousing(){
   SyncResidentDoors();
   if(Settlement!=null)SourceSettlementHousing.Allocate(Settlement.Residents,SettlementHomes());
  }
  void InitializeInteriors(){houseDoors=Content.Json<HouseDoors>("house-doors-"+State.seed+".json");RestoreDynamicHomes();SyncResidentDoors();Housing=new SourceHouseOwnership(houseDoors,State.housing);foreach(var built in State.dynamicHomes)Housing.ClaimBuilt(built.id);EnsureCellarDoors();houseStates.Clear();foreach(var saved in State.interiors??Array.Empty<InteriorHouseState>()){if(saved!=null&&!string.IsNullOrEmpty(saved.house)&&Array.Exists(houseDoors.doors,d=>d.id==saved.house&&d.profile==saved.profile))houseStates[saved.house]=saved;}var visit=State.interiorVisit;if(visit==null||string.IsNullOrEmpty(visit.house))return;var door=Array.Find(houseDoors.doors,d=>d.id==visit.house);if(door?.profile=="cellar"&&(!ValidCellarVisit()||visit.house!="cellar:"+State.cellarVisit.parent)){State.interiorVisit=null;State.cellarVisit=null;return;}if(door==null||!Finite(visit.outsideX)||!Finite(visit.outsideY)||!Finite(visit.outsideZ)){State.interiorVisit=null;return;}OpenInterior(door,new Vector3(visit.outsideX,visit.outsideY,visit.outsideZ),visit);}
  static bool Finite(float v)=>!float.IsNaN(v)&&!float.IsInfinity(v);
  void OpenInterior(HouseDoor door,Vector3 returned,InteriorVisit restore){var root=new GameObject("Interior · "+door.label);var view=root.AddComponent<NativeInteriorView>();try{houseStates.TryGetValue(door.id,out var saved);view.Initialize(door.profile,door.id,saved);}catch{view.Dispose();RuntimeObjects.Release(root);throw;}Interior=view;World.InteriorActive=true;interiorDoor=door;SyncInteriorCraftStations();interiorReturn=returned;outdoorSurface=movementSurface;movementSurface=SourceInterior.LocalSurface();exteriorVisibility.Clear();foreach(var renderer in World.GetComponentsInChildren<Renderer>(true)){exteriorVisibility[renderer]=renderer.enabled;renderer.enabled=false;}exteriorBackground=World.Camera.backgroundColor;World.Camera.backgroundColor=new Color(.07f,.09f,.085f);var entry=Interior.Rules.Enter();double x=entry.x,z=entry.z;if(restore!=null&&Finite(restore.x)&&Finite(restore.z)&&Math.Abs(restore.x)<Interior.Rules.Width/2-1&&Math.Abs(restore.z)<Interior.Rules.Depth/2-1){x=restore.x;z=restore.z;}PlaceMovement(x,z);State.interiorVisit=new InteriorVisit{house=door.id,x=(float)x,z=(float)z,outsideX=returned.x,outsideY=returned.y,outsideZ=returned.z};FollowInterior();Loot.UpdateView(0,Position,CurrentLootSpace);}
  public bool MoveInteriorFurnitureForReview(string id,double x,double z,double rotation){if(!TestMode||!Indoors)return false;bool moved=Interior.MoveFurniture(id,x,z,rotation);if(moved)StoreInterior();return moved;}
  public void LeaveInterior(){if(!Indoors)return;var returned=interiorReturn;DisposeInterior();State.cellarVisit=null;PlaceMovement(returned.x,returned.z);RestoreOutdoorPresentation();Say("Đã ra ngoài.");Save();}
  void StoreInterior(){if(State!=null&&Housing!=null)State.housing=Housing.Snapshot();if(Indoors&&interiorDoor!=null){SyncInteriorCraftStations();houseStates[interiorDoor.id]=Interior.Rules.Snapshot(interiorDoor.id,interiorDoor.profile);}if(State!=null)State.interiors=new List<InteriorHouseState>(houseStates.Values).ToArray();}
  void DisposeInterior(){selectedChest=null;chestSearch="";chestScroll=Vector2.zero;ResetInteriorSelection();StoreInterior();if(Interior){var root=Interior.gameObject;Interior.Rules.Leave();Interior.Dispose();Interior=null;Craft.ActiveRoom="";RuntimeObjects.Release(root);}foreach(var item in exteriorVisibility)if(item.Key)item.Key.enabled=item.Value;exteriorVisibility.Clear();if(outdoorSurface!=null){movementSurface=outdoorSurface;outdoorSurface=null;}if(World){World.InteriorActive=false;World.Camera.backgroundColor=exteriorBackground;}if(State!=null)State.interiorVisit=null;interiorDoor=null;}
  void CaptureInteriorVisit(){StoreInterior();if(!Indoors)return;State.x=interiorReturn.x;State.y=interiorReturn.y;State.z=interiorReturn.z;State.interiorVisit=new InteriorVisit{house=interiorDoor.id,x=Position.x,z=Position.z,outsideX=interiorReturn.x,outsideY=interiorReturn.y,outsideZ=interiorReturn.z};}
  void FollowInterior(){var camera=World.Camera;camera.backgroundColor=new Color(.07f,.09f,.085f);camera.orthographicSize=Mathf.Clamp(camera.orthographicSize-Input.mouseScrollDelta.y*1.2f,7.5f,(float)MapStreaming.MaxZoom(camera.aspect));camera.transform.position=WorldCoordinates.ToUnity(Position+Vector3.up*1.2f+PixelWorld.CameraOffset);var focus=Hero.transform.position;Shader.SetGlobalVector("_FixcelFocusHero",new Vector4(focus.x,focus.y,focus.z,1));Shader.SetGlobalFloat("_FixcelFogActive",0);Shader.SetGlobalInt("_FixcelOutdoorPointCount",0);Shader.SetGlobalInt("_FixcelVillageFocusCount",0);Interior.ApplyLights();}
 }
}

