using UnityEngine;
namespace Fixcel25D {
 // F8 exposes the actual terrain axes and each authored footprint without changing art/physics.
 public sealed class BuildingGridOverlay:MonoBehaviour {
  public bool Visible;PixelWorld world;Mesh grid;Material gridMaterial;int cachedX=int.MinValue,cachedZ,cachedCount;
  readonly System.Collections.Generic.List<Vector3> vertices=new System.Collections.Generic.List<Vector3>();
  readonly System.Collections.Generic.List<Color> colors=new System.Collections.Generic.List<Color>();
  readonly System.Collections.Generic.List<int> indices=new System.Collections.Generic.List<int>();
  void Awake(){world=GetComponent<PixelWorld>();}
  void Update(){if(Input.GetKeyDown(KeyCode.F8))Visible=!Visible;}
  public static void DrawFootprint(WebMeshReference source,float tile,System.Action<Vector3,Vector3,Color,float> draw){var p=source.building;var m=NativeGroundedBuilding.Matrix(source.matrix);var corners=new[]{new Vector3(-p.width/2,.08f,-p.depth/2),new Vector3(p.width/2,.08f,-p.depth/2),new Vector3(p.width/2,.08f,p.depth/2),new Vector3(-p.width/2,.08f,p.depth/2)};// Subdivide in the building's own ground plane BEFORE applying its authored rotation.
    // A screen-space square or a global-axis grid cannot describe a rotated footprint.
    // Keep the terrain's cell phase. Starting at -width/2 creates a different
    // grid for every fractional-width house even when their axes agree.
    var origin=m.inverse.MultiplyPoint3x4(Vector3.zero);
    float dx=tile/((Vector3)m.GetColumn(0)).magnitude,dz=tile/((Vector3)m.GetColumn(2)).magnitude;
    float firstX=origin.x+(Mathf.Floor((-p.width/2-origin.x)/dx)+1)*dx;
    float firstZ=origin.z+(Mathf.Floor((-p.depth/2-origin.z)/dz)+1)*dz;
    for(float x=firstX;x<p.width/2-.0001f;x+=dx)draw(m.MultiplyPoint3x4(new Vector3(x,.08f,-p.depth/2)),m.MultiplyPoint3x4(new Vector3(x,.08f,p.depth/2)),new Color(1,.84f,.25f,.8f),1);
    for(float z=firstZ;z<p.depth/2-.0001f;z+=dz)draw(m.MultiplyPoint3x4(new Vector3(-p.width/2,.08f,z)),m.MultiplyPoint3x4(new Vector3(p.width/2,.08f,z)),new Color(1,.84f,.25f,.8f),1);
    for(int i=0;i<4;i++)draw(m.MultiplyPoint3x4(corners[i]),m.MultiplyPoint3x4(corners[(i+1)%4]),Color.yellow,2);}
  // Clip the terrain grid against rotated house footprints. Drawing both grids
  // through the same plot makes correctly rotated local cells look misaligned.
  public static bool ClipFootprint(WebMeshReference source,Vector3 a,Vector3 b,out float enter,out float exit){
   var inverse=NativeGroundedBuilding.Matrix(source.matrix).inverse;
   a=inverse.MultiplyPoint3x4(a);b=inverse.MultiplyPoint3x4(b);var d=b-a;
   enter=0;exit=1;var p=source.building;
   for(int axis=0;axis<2;axis++){float origin=axis==0?a.x:a.z,delta=axis==0?d.x:d.z,half=(axis==0?p.width:p.depth)*.5f;
    if(Mathf.Abs(delta)<.000001f){if(origin < -half || origin > half)return false;continue;}
    float lo=(-half-origin)/delta,hi=(half-origin)/delta;if(lo>hi){float swap=lo;lo=hi;hi=swap;}
    enter=Mathf.Max(enter,lo);exit=Mathf.Min(exit,hi);if(enter>=exit)return false;
   }return enter<exit;
  }
  public static void DrawTerrainSegment(Vector3 a,Vector3 b,System.Collections.Generic.IEnumerable<WebMeshReference> buildings,System.Action<Vector3,Vector3,Color,float> draw){
   var spans=new System.Collections.Generic.List<Vector2>{new Vector2(0,1)};
   foreach(var building in buildings){if(!ClipFootprint(building,a,b,out float enter,out float exit))continue;
    for(int i=spans.Count-1;i>=0;i--){var span=spans[i];if(exit<=span.x||enter>=span.y)continue;spans.RemoveAt(i);
     if(enter>span.x)spans.Add(new Vector2(span.x,enter));if(exit<span.y)spans.Add(new Vector2(exit,span.y));}
   }
   foreach(var span in spans)draw(Vector3.Lerp(a,b,span.x),Vector3.Lerp(a,b,span.y),new Color(.25f,.85f,1,.65f),1);
  }
  void GroundLine(Vector3 a,Vector3 b,Color color,float width){a=WorldCoordinates.ToUnity(a);b=WorldCoordinates.ToUnity(b);var side=Vector3.Cross(Vector3.up,b-a).normalized*(width*.018f);if(side.sqrMagnitude<1e-10f)return;int n=vertices.Count;vertices.Add(a-side);vertices.Add(a+side);vertices.Add(b+side);vertices.Add(b-side);for(int i=0;i<4;i++)colors.Add(color);indices.AddRange(new[]{n,n+1,n+2,n,n+2,n+3});}
  public int CellVertexCount=>grid?grid.vertexCount:0;
  void LateUpdate()=>RenderGrid();
  public void RenderGrid(){if(!world)world=GetComponent<PixelWorld>();if(world&&world.InteriorActive)return;if(!Visible||!world||!world.Camera||world.Terrain==null)return;var focus=WorldCoordinates.ToWeb(world.Camera.transform.position)-PixelWorld.CameraOffset;float tile=(float)world.Terrain.Settings.tileSize;int x0=Mathf.FloorToInt(focus.x/tile)-12,z0=Mathf.FloorToInt(focus.z/tile)-12;
   if(!grid){grid=new Mesh{name="Ground-aligned building review grid"};gridMaterial=new Material(Shader.Find("Fixcel25D/GroundGrid"));}
   var buildings=world.GetComponentsInChildren<NativeGroundedBuilding>();
   if(cachedX==x0&&cachedZ==z0&&cachedCount==buildings.Length){Graphics.DrawMesh(grid,Matrix4x4.identity,gridMaterial,0,world.Camera);return;}
   cachedX=x0;cachedZ=z0;cachedCount=buildings.Length;vertices.Clear();colors.Clear();indices.Clear();
   var references=System.Array.ConvertAll(buildings,b=>b.Reference);
   for(int z=z0;z<z0+24;z++)for(int x=x0;x<x0+24;x++){float wx=x*tile,wz=z*tile;Vector3 P(float a,float b)=>new Vector3(a,(float)world.Terrain.Height(a+.001,b+.001)+.08f,b);DrawTerrainSegment(P(wx,wz),P(wx+tile,wz),references,GroundLine);DrawTerrainSegment(P(wx,wz),P(wx,wz+tile),references,GroundLine);}
   foreach(var building in buildings){DrawFootprint(building.Reference,tile,GroundLine);}
   grid.Clear();grid.SetVertices(vertices);grid.SetColors(colors);grid.SetTriangles(indices,0);grid.RecalculateBounds();Graphics.DrawMesh(grid,Matrix4x4.identity,gridMaterial,0,world.Camera);
  }
  void OnDestroy(){RuntimeObjects.Release(grid);RuntimeObjects.Release(gridMaterial);}
  void OnGUI(){if(!Visible||!world||world.InteriorActive)return;

   GUI.Label(new Rect(15,Screen.height-35,680,28),"F8: ô đất cùng trục chân nhà · lam: địa hình · vàng: mặt bằng nhà");
  }
 }
}
