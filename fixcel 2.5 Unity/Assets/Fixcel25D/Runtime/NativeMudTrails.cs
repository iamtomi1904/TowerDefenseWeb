using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class MudTrailViewData {public WebMeshReference[] meshes;}
 public sealed class NativeMudTrails:MonoBehaviour {
  public int VisiblePatchCount=>root&&root.activeSelf?mesh.vertexCount/rest.Length:0;PixelGame game;GameObject root;Mesh mesh;Material material;Vector3[] rest,normals;Vector2[] uv;int[] indices;
  public void Initialize(PixelGame owner){game=owner;var source=Content.Json<MudTrailViewData>("mud-trail-view.json").meshes[0];root=game.World.Exact.CreateDynamicObject(source,transform);mesh=root.GetComponent<MeshFilter>().sharedMesh;material=root.GetComponent<MeshRenderer>().sharedMaterial;rest=mesh.vertices;normals=mesh.normals;uv=mesh.uv;indices=mesh.triangles;Present();}
  public void Present(){if(!game||root==null||mesh==null||rest==null||game.World==null||game.MudTrails==null){if(root)root.SetActive(false);return;}root.SetActive(!game.OutsideUnavailable&&!game.World.InteriorActive&&game.MudTrails.Patches.Count>0);if(!root.activeSelf)return;int n=game.MudTrails.Patches.Count;var vertices=new Vector3[n*rest.Length];var uv0=new Vector2[vertices.Length];var normal=new Vector3[vertices.Length];var colors=new Color[vertices.Length];var emission=new List<Vector3>();var triangles=new int[n*indices.Length];for(int i=0;i<n;i++){var p=game.MudTrails.Patches[i];float scale=(float)Math.Min(1,p.remaining);var offset=WorldCoordinates.ToUnity(new Vector3((float)p.x,(float)p.y+.04f,(float)p.z));for(int j=0;j<rest.Length;j++){int k=i*rest.Length+j;vertices[k]=rest[j]*scale+offset;uv0[k]=uv[j];normal[k]=normals[j];float tint=.7f+.3f*scale;colors[k]=new Color(tint,tint,tint,1);emission.Add(Vector3.zero);}for(int j=0;j<indices.Length;j++)triangles[i*indices.Length+j]=indices[j]+i*rest.Length;}mesh.Clear();mesh.vertices=vertices;mesh.normals=normal;mesh.colors=colors;mesh.uv=uv0;mesh.SetUVs(1,emission);mesh.SetUVs(2,new List<Vector2>(uv0));mesh.triangles=triangles;mesh.bounds=new Bounds(Vector3.zero,Vector3.one*2e6f);}
  void LateUpdate(){Present();}void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
 public partial class PixelGame {
  public SourceMudTrails MudTrails{get;private set;}
  void InitializeMudTrails(){MudTrails=new SourceMudTrails();MudTrails.Restore(State.mudTrails);rotMud=double.IsFinite(State.mudRemaining)?Math.Max(0,Math.Min(3,State.mudRemaining)):0;World.gameObject.AddComponent<NativeMudTrails>().Initialize(this);}
  public void CaptureMudTrails(){State.mudTrails=MudTrails?.Snapshot();State.mudRemaining=rotMud;}
  public void TickMudTrails(double dt){if(MudTrails==null)return;rotMud=Math.Max(0,rotMud-dt);bool touch=MudTrails.Tick(dt,Position.x,Position.y,Position.z);if(touch&&!OutsideUnavailable)rotMud=3;}
 }
}

