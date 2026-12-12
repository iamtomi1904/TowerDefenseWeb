using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable] public sealed class BeaconFlamePart {public int index;public float[] position,scale;}
 [Serializable] public sealed class BeaconFlameLight {public float[] position,color;public float intensity,distance,decay;}
 [Serializable] public sealed class BeaconFlameSeed {public BeaconFlameLight light;public int seed;public int[] indices;public float[] parent,position,pivot;public BeaconFlamePart[] parts;}
 [Serializable] public sealed class BeaconFlameData {public BeaconFlameSeed[] seeds;}
 public sealed class NativeBeaconFlame:MonoBehaviour {
  sealed class Part {public BeaconFlamePart data;public Mesh mesh;public Material material;public Vector3[] original,normals,output,outputNormals;public Matrix4x4 inverse;}
  readonly List<Part> parts=new List<Part>();BeaconFlameSeed definition;PixelWorld world;PixelGame game;
  public static BeaconFlameSeed Definition(int seed)=>Array.Find(Content.Json<BeaconFlameData>("beacon-flame.json").seeds,s=>s.seed==seed);
  public static void ApplyMetadata(WebSceneReference data){var d=Definition(data.seed);if(d==null)return;var site=Array.Find(data.sites,s=>s.id=="L01");if(site==null)return;foreach(int i in d.indices){if(i<0||i>=site.meshes.Length||!site.meshes[i].map.EndsWith("/beacon-flame.png"))throw new InvalidOperationException("Beacon metadata must be re-exported after scene changes");site.meshes[i].beaconFlame=true;}}
  public void Initialize(PixelWorld world,int seed){this.world=world;definition=Definition(seed);game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();}
  static Vector3 V(float[] p)=>new Vector3(p[0],p[1],p[2]);
  public static Matrix4x4 SourceGroup(BeaconFlameSeed d,Quaternion facing,Vector3 target,double elapsed){
   double length=WebMath.Hypot(target.x,target.z);var basis=Matrix4x4.Rotate(facing);double horizontal=length>0?(target.x*basis[0,0]+target.z*basis[2,0])/length:0,vertical=length>0?(target.x*basis[0,1]+target.z*basis[2,1])/length:0;
   float angle=(float)(-horizontal*.28),height=(float)(.95+vertical*.18+Math.Sin(elapsed*6)*.08);
   var group=NativeGroundedBuilding.Matrix(d.parent)*Matrix4x4.TRS(V(d.position),Quaternion.AngleAxis(angle*Mathf.Rad2Deg,Vector3.forward),new Vector3(1,height,1));
   return group;
  }
  public static Matrix4x4 SourceMatrix(BeaconFlameSeed d,BeaconFlamePart part,Quaternion facing,Vector3 target,double elapsed){
   var group=SourceGroup(d,facing,target,elapsed);
   var localRotation=Quaternion.Inverse(group.rotation)*facing;
   return group*Matrix4x4.TRS(V(part.position),localRotation,V(part.scale));
  }
  public void Add(ExactScene scene,WebMeshReference source,int index){var go=scene.CreateDynamicObject(source,transform);var mesh=go.GetComponent<MeshFilter>().sharedMesh;parts.Add(new Part{data=Array.Find(definition.parts,p=>p.index==index),mesh=mesh,material=go.GetComponent<MeshRenderer>().sharedMaterial,original=mesh.vertices,normals=mesh.normals,output=new Vector3[mesh.vertexCount],outputNormals=new Vector3[mesh.vertexCount],inverse=NativeGroundedBuilding.Matrix(source.matrix).inverse});}
  public static Quaternion WebFacing(Quaternion rotation){var flip=Matrix4x4.Scale(new Vector3(1,1,-1));return (flip*Matrix4x4.Rotate(rotation)*flip).rotation;}
  public void Present(double elapsed){if(!world||!world.Camera)return;Vector3 target=Vector3.zero;if(game?.StoryProgress!=null){var available=game.StoryProgress.Available();if(available.Count>0){var site=Array.Find(world.Sites,s=>s.id==available[0].target||s.code==available[0].target);if(site!=null)target=new Vector3((float)site.x,0,(float)site.z);}}
   // Camera world rotation reflected back into the original web coordinate system.
   var facing=WebFacing(world.Camera.transform.rotation);
   var light=definition.light;if(light!=null){var pos=WorldCoordinates.ToUnity(SourceGroup(definition,facing,target,elapsed).MultiplyPoint3x4(V(light.position)));Shader.SetGlobalVector("_FixcelBeaconLightPosition",new Vector4(pos.x,pos.y,pos.z,light.distance));Shader.SetGlobalVector("_FixcelBeaconLightColor",new Vector4(light.color[0]*light.intensity,light.color[1]*light.intensity,light.color[2]*light.intensity,light.decay));Shader.SetGlobalFloat("_FixcelBeaconLightActive",world.InteriorActive?0:1);}
   foreach(var p in parts){var delta=SourceMatrix(definition,p.data,facing,target,elapsed)*p.inverse;var normal=delta.inverse.transpose;for(int i=0;i<p.original.Length;i++){p.output[i]=WorldCoordinates.ToUnity(delta.MultiplyPoint3x4(WorldCoordinates.ToWeb(p.original[i])));p.outputNormals[i]=WorldCoordinates.ToUnity(normal.MultiplyVector(WorldCoordinates.ToWeb(p.normals[i]))).normalized;}p.mesh.vertices=p.output;p.mesh.normals=p.outputNormals;p.mesh.RecalculateBounds();}
  }
  void OnDestroy(){Shader.SetGlobalFloat("_FixcelBeaconLightActive",0);foreach(var p in parts){RuntimeObjects.Release(p.mesh);RuntimeObjects.Release(p.material);}}
 }
}



