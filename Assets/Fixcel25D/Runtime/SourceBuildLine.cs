using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D{public static class SourceBuildLine{
 public static Vector3 Snap(Vector3 p)=>new Vector3((float)(Math.Floor(p.x/2)*2+1),p.y,(float)(Math.Floor(p.z/2)*2+1));
 public static List<Vector3> Cells(Vector3 from,Vector3 to,int max=12){int ax=(int)Math.Floor(from.x/2),az=(int)Math.Floor(from.z/2),bx=(int)Math.Floor(to.x/2),bz=(int)Math.Floor(to.z/2);bool x=Math.Abs(bx-ax)>=Math.Abs(bz-az);int delta=x?bx-ax:bz-az,n=Math.Min(max,Math.Abs(delta)+1),direction=Math.Sign(delta);var result=new List<Vector3>();for(int i=0;i<n;i++)result.Add(new Vector3((ax+(x?direction*i:0))*2+1,0,(az+(x?0:direction*i))*2+1));return result;}
 public static bool Supported(string kind)=>kind=="fence"||kind=="stone_path"||kind=="irrigation_canal"||SourceBuiltBridges.Kind(kind);
 public static int Rotation(List<Vector3> cells,int rotation)=>cells.Count>1?(cells[0].z==cells[cells.Count-1].z?0:1):((rotation%4+4)%4);
}}
