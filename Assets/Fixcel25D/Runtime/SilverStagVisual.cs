using System;using UnityEngine;
namespace Fixcel25D {
 public struct StagFrame {public bool graze,flip;public int direction,column;public Vector4 atlas;}
 public static class SilverStagVisual {
  static readonly int[] GrazingFrames={0,1,2,1,2,3};
  public static StagFrame Frame(StagAnimal a,Vector3 webCamera){double heading=a.hasHeading?a.heading:a.face>0?Math.PI/2:-Math.PI/2,relative=heading-Math.Atan2(webCamera.x-a.x,webCamera.z-a.z),cos=Math.Cos(relative);int dir=cos>.55?0:cos<-.55?2:1;bool graze=a.state=="rest";int column=graze?GrazingFrames[(int)Math.Floor(a.phase*1.5)%6]:(int)Math.Floor(a.phase*(a.state=="roam"?5:9))%4;return new StagFrame{graze=graze,flip=dir==1&&Math.Sin(relative)<0,direction=dir,column=column,atlas=new Vector4(column/4f,graze?(2-dir)/3f:(5-dir)/6f,.25f,graze?1f/3:1f/6)};}
  public static Vector3 Position(StagAnimal a)=>WorldCoordinates.ToUnity(new Vector3((float)a.x,(float)(a.y+3.5*(.9-54/64d)*a.size),(float)a.z));
  public static Vector3[] Vertices(StagAnimal a,Vector3 webCamera){var frame=Frame(a,webCamera);float size=(float)a.size,sx=size*(frame.flip?-1:1);var q=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);var o=Position(a);return new[]{o+q*new Vector3(-1.75f*sx,-3.5f*10/64*size,0),o+q*new Vector3(1.75f*sx,-3.5f*10/64*size,0),o+q*new Vector3(-1.75f*sx,3.5f*54/64*size,0),o+q*new Vector3(1.75f*sx,3.5f*54/64*size,0)};}
 }
}
