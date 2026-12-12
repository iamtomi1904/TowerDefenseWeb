using System;
using System.Collections.Generic;
using UnityEngine;
namespace Fixcel25D.WorldGeneration {
 // Source: terrain.ts buildChunkTerrainMesh, global grid, four constructed steps per stair.
 public static class NativeTerrainMesh {
  public sealed class Buffers {
   public readonly List<Vector3> normals=new List<Vector3>();public readonly List<Vector3> vertices=new List<Vector3>();public readonly List<Color> colors=new List<Color>();
   public readonly List<Vector2> uv=new List<Vector2>(),meta=new List<Vector2>();public readonly List<Vector3> tint=new List<Vector3>();public readonly List<Vector4> mask=new List<Vector4>();public readonly List<int> indices=new List<int>();
   public void Quad(Vector3[] v,Color[] c,Vector2[] u,Vector2 family,Vector3 t,Vector4[] m){int n=vertices.Count;var normal=Vector3.Cross(v[1]-v[0],v[2]-v[0]);if(normal.sqrMagnitude<1e-12f)normal=Vector3.Cross(v[2]-v[0],v[3]-v[0]);normal.Normalize();for(int i=0;i<4;i++)normals.Add(normal);vertices.AddRange(v);colors.AddRange(c);uv.AddRange(u);for(int i=0;i<4;i++){meta.Add(family);tint.Add(t);}mask.AddRange(m);indices.AddRange(new[]{n,n+1,n+2,n,n+2,n+3});}
   public Mesh Mesh(){var mesh=new Mesh{indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};var positions=vertices.ConvertAll(WorldCoordinates.ToUnity);var triangles=indices.ToArray();for(int i=0;i<triangles.Length;i+=3)(triangles[i+1],triangles[i+2])=(triangles[i+2],triangles[i+1]);mesh.SetVertices(positions);mesh.SetNormals(normals.ConvertAll(WorldCoordinates.ToUnity));mesh.SetColors(colors);mesh.SetUVs(0,uv);mesh.SetUVs(1,meta);mesh.SetUVs(2,tint);mesh.SetUVs(3,mask);mesh.SetTriangles(triangles,0);mesh.RecalculateBounds();return mesh;}
  }
  static Vector3 V(double x,double y,double z)=>new Vector3((float)x,(float)y,(float)z);
  static Color Hex(string hex){ColorUtility.TryParseHtmlString(hex,out var c);return c.linear;}
  // BoxGeometry UV axes, including the source stair instance's +90 degree Y rotation.
  static Vector2 StairUv(Vector3 vertex,Vector3 normal,Vector3 center,double hx,double hy,double hz,bool sideways){
   var d=vertex-center;var q=new Vector3((float)(d.x/hx),(float)(d.y/hy),(float)(d.z/hz));
   if(sideways){q=new Vector3(-q.z,q.y,q.x);normal=new Vector3(-normal.z,normal.y,normal.x);}
   if(normal.x>.5f)return new Vector2((1-q.z)*.5f,(1+q.y)*.5f);
   if(normal.x<-.5f)return new Vector2((1+q.z)*.5f,(1+q.y)*.5f);
   if(normal.y>.5f)return new Vector2((1+q.x)*.5f,(1-q.z)*.5f);
   if(normal.y<-.5f)return new Vector2((1+q.x)*.5f,(1+q.z)*.5f);
   return new Vector2((1+(normal.z>.5f?q.x:-q.x))*.5f,(1+q.y)*.5f);
  }
  public static Buffers Generate(NativeTerrainField f,int cx,int cz,int cols){var b=new Buffers();var palette=new TerrainColors(f);double ts=f.Settings.tileSize,sh=f.Settings.stepHeight;
   void Solid(Vector3[] v,Color c,Vector2[] u,int mode){b.Quad(v,new[]{c,c,c,c},u,Vector2.zero,Vector3.one,new[]{new Vector4(0,0,0,mode),new Vector4(0,0,0,mode),new Vector4(0,0,0,mode),new Vector4(0,0,0,mode)});}
   var unit=new[]{new Vector2(0,0),new Vector2(1,0),new Vector2(1,1),new Vector2(0,1)};
   for(int lz=0;lz<cols;lz++)for(int lx=0;lx<cols;lx++){int gx=cx*cols+lx,gz=cz*cols+lz,lvl=f.Level(gx,gz);double y=lvl*sh,x0=gx*ts,x1=x0+ts,z0=gz*ts,z1=z0+ts,wx=x0+ts*.5,wz=z0+ts*.5;var ramp=f.Ramp(gx,gz);
    double Own(double x,double z){if(ramp==null)return y;double t=ramp.dir=="px"?(x-x0)/ts:ramp.dir=="nx"?(x1-x)/ts:ramp.dir=="pz"?(z-z0)/ts:(z1-z)/ts;return ramp.baseY+(ramp.topY-ramp.baseY)*t;}
    var vertices=new[]{V(x0,Own(x0,z1),z1),V(x1,Own(x1,z1),z1),V(x1,Own(x1,z0),z0),V(x0,Own(x0,z0),z0)};
    bool paved=((Math.Abs(wx)<=3.2&&Math.Abs(wz)<=3.2)||(Math.Abs(wx)<=1.5&&Math.Abs(wz)<=9.5)||(Math.Abs(wz)<=1.5&&Math.Abs(wx)<=9.5))&&Math.Abs(y-f.Settings.spawnHeight)<.2;
    if(paved)Solid(vertices,Hex((gx+gz)%2==0?"#c9c2ae":"#bdbba7"),unit,2);
    else{uint hash=unchecked((uint)(gx*374761393^gz*668265263^f.Seed));var ground=ChapterGround.Sample(f,wx,wz,y,f.Settings.waterLevel);var colors=new Color[4];var masks=new Vector4[4];for(int i=0;i<4;i++){var v=vertices[i];var m=f.Surface(v.x,v.z,y);colors[i]=palette.Top(v.x,v.z,y,lvl);masks[i]=new Vector4((float)(y<f.Settings.waterLevel-.1?1:m.shore),(float)(y<f.Settings.waterLevel-.1?0:m.rock),(float)ground.blend,1);}b.Quad(vertices,colors,unit,new Vector2(ground.family,hash%8),V(ground.tint[0],ground.tint[1],ground.tint[2]),masks);}
    double[,] edges={{x1,z1,x1,z0,1,0},{x0,z0,x0,z1,-1,0},{x0,z1,x1,z1,0,1},{x1,z0,x0,z0,0,-1}};
    for(int e=0;e<4;e++){double ax=edges[e,0],az=edges[e,1],bx=edges[e,2],bz=edges[e,3],nx=edges[e,4],nz=edges[e,5],at=Own(ax,az),bt=Own(bx,bz);double ya=Math.Min(at,f.Height(ax+nx*.002+(nx==0?(x0+x1-2*ax)*.0001:0),az+nz*.002+(nz==0?(z0+z1-2*az)*.0001:0))),yb=Math.Min(bt,f.Height(bx+nx*.002+(nx==0?(x0+x1-2*bx)*.0001:0),bz+nz*.002+(nz==0?(z0+z1-2*bz)*.0001:0)));if(at-ya<.001&&bt-yb<.001)continue;
     var v=new[]{V(ax,ya,az),V(bx,yb,bz),V(bx,bt,bz),V(ax,at,az)};var c=new Color[4];for(int i=0;i<4;i++)c[i]=palette.Side(v[i].y,Math.Min(ya,yb),i>=2);float repeat=(float)Math.Max(1,(Math.Max(at,bt)-Math.Min(ya,yb))/sh);b.Quad(v,c,new[]{new Vector2(0,0),new Vector2(1,0),new Vector2(1,repeat),new Vector2(0,repeat)},Vector2.zero,Vector3.one,new[]{new Vector4((float)(Math.Max(at,bt)-ya),0,0,0),new Vector4((float)(Math.Max(at,bt)-yb),0,0,0),new Vector4((float)(Math.Max(at,bt)-bt),0,0,0),new Vector4((float)(Math.Max(at,bt)-at),0,0,0)});}
    var st=f.Stair(gx,gz);if(st!=null)for(int i=0;i<4;i++){double frac=(i+.5)/4-.5,sx=wx,sz=wz,sy=st.baseY+(i+.5)/4*sh;if(st.dir=="px")sx+=frac*ts;else if(st.dir=="nx")sx-=frac*ts;else if(st.dir=="pz")sz+=frac*ts;else sz-=frac*ts;double hx=(st.dir=="px"||st.dir=="nx"?ts/4:ts*.92)/2,hz=(st.dir=="px"||st.dir=="nx"?ts*.92:ts/4)/2,hy=sh/8;
     var p=new[]{V(sx-hx,sy-hy,sz-hz),V(sx+hx,sy-hy,sz-hz),V(sx+hx,sy-hy,sz+hz),V(sx-hx,sy-hy,sz+hz),V(sx-hx,sy+hy,sz-hz),V(sx+hx,sy+hy,sz-hz),V(sx+hx,sy+hy,sz+hz),V(sx-hx,sy+hy,sz+hz)};int[,] faces={{7,6,5,4},{0,1,2,3},{1,5,6,2},{3,7,4,0},{2,6,7,3},{0,4,5,1}};for(int j=0;j<6;j++){var face=new[]{p[faces[j,0]],p[faces[j,1]],p[faces[j,2]],p[faces[j,3]]};var normal=Vector3.Cross(face[1]-face[0],face[2]-face[0]).normalized;var uv=new Vector2[4];for(int k=0;k<4;k++)uv[k]=StairUv(face[k],normal,V(sx,sy,sz),hx,hy,hz,st.dir=="px"||st.dir=="nx");Solid(face,Color.white,uv,2);}}
   }return b;
  }
  public static void Build(NativeTerrainField f,int cx,int cz,int cols,Transform parent,Material material,Material water){var go=new GameObject("Native web terrain");go.transform.SetParent(parent,false);go.AddComponent<MeshFilter>().sharedMesh=Generate(f,cx,cz,cols).Mesh();go.AddComponent<MeshRenderer>().sharedMaterial=material;

  }
 }
}
