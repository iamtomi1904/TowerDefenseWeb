using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable] public sealed class InteriorLight {public float[] position,color;public float intensity,distance,decay;}
 [Serializable] public sealed class InteriorRoomProfile {public string id,file;public double width,depth;public int tier,meshCount,colliderCount;public bool residentDwelling,cellarRoom;public InteriorFurniture[] objects;public InteriorLight[] lights;}
 [Serializable] public sealed class InteriorRooms {public InteriorRoomProfile[] profiles;}
 // Authored source-room templates; local coordinates, never exterior chunk coordinates.
 // Furniture uses source-authored local geometry; house state is supplied by the session.
 public sealed class NativeInteriorView:MonoBehaviour,IDisposable {
  public InteriorRoomProfile Profile {get;private set;}public ExactScene Scene {get;private set;}public SourceInterior Rules {get;private set;}public System.Collections.Generic.List<MotionCircle> Colliders {get;private set;}
  static NativeInteriorView lightOwner;
  readonly Vector4[] positions=new Vector4[8],colors=new Vector4[8];
  InteriorLight[] activeLights;
  public void Initialize(string profile,string house=null,InteriorHouseState snapshot=null,Func<string,bool> resourceAllowed=null){if(Scene)throw new InvalidOperationException("Interior already initialized");Profile=Array.Find(Content.Json<InteriorRooms>("interior-rooms.json").profiles,p=>p.id==profile)??throw new ArgumentException("Unknown interior "+profile);Rules=new SourceInterior(Content.Json<InteriorDefinition>("interior-definition.json"),house==null?"room:"+profile:house+":interior"){Tier=Profile.tier,ResidentDwelling=Profile.residentDwelling,CellarRoom=Profile.cellarRoom};bool restored=snapshot!=null&&Rules.Restore(snapshot,house,profile,resourceAllowed??(id=>Array.IndexOf(Rules.Definition.resources,id)>=0));if(!restored)foreach(var o in Profile.objects){var placed=Rules.Place(o.kind,o.x,o.z,o.rotation);if(placed==null||house==null&&placed.id!=o.id)throw new InvalidOperationException("Interior furniture template does not follow native grid");}Rebuild();}
  void Rebuild(){var reference=NativeInteriorGeometry.Assemble(Profile,Rules,out var lights);if(Scene){Scene.ReleaseResources();RuntimeObjects.Release(Scene);}Colliders=Rules.Colliders();activeLights=lights;Scene=gameObject.AddComponent<ExactScene>();Scene.LoadReference(reference);Scene.Stream(Vector3.zero);ApplyLights();}
  public void RefreshFurniture()=>Rebuild();
  public bool MoveFurniture(string id,double x,double z,double rotation){if(!Rules.Move(id,x,z,rotation))return false;Rebuild();return true;}
  public void ApplyLights(){if(Profile==null)return;lightOwner=this;if(activeLights.Length>8)throw new InvalidOperationException("Too many source interior lights");Array.Clear(positions,0,8);Array.Clear(colors,0,8);for(int i=0;i<activeLights.Length;i++){var light=activeLights[i];var position=WorldCoordinates.ToUnity(new Vector3(light.position[0],light.position[1],light.position[2]));positions[i]=new Vector4(position.x,position.y,position.z,light.distance);colors[i]=new Vector4(light.color[0]*light.intensity,light.color[1]*light.intensity,light.color[2]*light.intensity,light.decay);}Shader.SetGlobalVectorArray("_FixcelInteriorPointPosition",positions);Shader.SetGlobalVectorArray("_FixcelInteriorPointColor",colors);Shader.SetGlobalInt("_FixcelInteriorPointCount",activeLights.Length);}
  void OnEnable(){ApplyLights();}
  void ClearLights(){if(lightOwner!=this)return;Shader.SetGlobalInt("_FixcelInteriorPointCount",0);lightOwner=null;}
  public void Dispose(){ClearLights();if(Scene){Scene.ReleaseResources();RuntimeObjects.Release(Scene);Scene=null;}Profile=null;}
  void OnDisable(){ClearLights();}
  void OnDestroy(){Dispose();}
 }
}
