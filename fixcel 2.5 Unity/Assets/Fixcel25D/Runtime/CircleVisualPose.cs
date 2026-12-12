using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class CircleVisualEntry {public int index,number,mote;public string kind,art,chapterArt;public bool first,billboard,ownerBillboard,hasGlow;public float[] anchor,parent,relative,position,rotation,scale;}
 [Serializable]public sealed class CircleVisualMetadata {public float[] facing;public CircleVisualEntry[] entries;}
 public sealed class CirclePose {public Matrix4x4 matrix;public bool visible=true;public Vector3 emission;public Color color;public float power,opacity;}
 public static class CircleVisualPose {
  static Vector3 V(float[] v)=>new Vector3(v[0],v[1],v[2]);
  static Quaternion Euler(Vector3 r)=>Quaternion.AngleAxis(r.x*Mathf.Rad2Deg,Vector3.right)*Quaternion.AngleAxis(r.y*Mathf.Rad2Deg,Vector3.up)*Quaternion.AngleAxis(r.z*Mathf.Rad2Deg,Vector3.forward);
  static float Linear(double n)=>(float)(n<=.04045?n/12.92:Math.Pow((n+.055)/1.055,2.4));
  static Vector3 RGB(int r,int g,int b)=>new Vector3(Linear(r/255d),Linear(g/255d),Linear(b/255d));
  static float Glow(string id,double daylight){if(id=="spirit_wisp"||id=="lm_root_lantern_on"||id=="seed_origin_awake"||id=="lm_mother_tree_awake")return(float)(.5+(1-daylight)*1.5);return(float)(.18+(1-daylight)*.95);}
  public static CirclePose Evaluate(CircleVisualEntry e,WebMeshReference source,Quaternion facing,SourceStoneCircle circle,double hour,double time,System.Collections.Generic.ISet<int> shards,bool finished){
   var p=new CirclePose{emission=V(source.emission),power=source.emissionPower,color=new Color(source.color[0],source.color[1],source.color[2]),opacity=source.opacity};var pos=V(e.position);var rotation=V(e.rotation);var scale=V(e.scale);bool midnight=hour>=23.5||hour<.5;double daylight=Math.Max(0,Math.Sin((hour-6)/12*Math.PI));
   switch(e.kind){
    case "stone":pos.y=midnight?.3f:0;rotation=new Vector3(0,midnight?(float)(.22*Math.Sin(time*.4+e.number)):0,(e.number==1||e.number==5?0:e.number==2?-.1f:0)+(midnight?(float)(.1*Math.Sin(time*.45+e.number)):0));if(e.first){bool lit=false;for(int i=0;i<circle.Cursor;i++)lit|=circle.Definitions.order[i]==e.number;p.emission=lit?RGB(121,232,221):Vector3.one;double pulse=Math.Floor((.5+.5*Math.Sin(time*Math.PI*2/3+e.number*.71))*3+.5)/3;p.power=(float)((lit?.85:.3+.7*(1-daylight))*(.4+.6*pulse));}break;
    case "shadow":p.visible=hour>=5&&hour<7&&!circle.Solved&&circle.ResetRemaining==0;if(p.visible){var target=circle.Definitions.points[circle.Definitions.order[circle.Cursor]];double sx=-18,sz=-172;if(circle.Cursor>0){var previous=circle.Definitions.points[circle.Definitions.order[circle.Cursor-1]];sx=previous.x;sz=previous.z;}double dx=target.x-sx,dz=target.z-sz;pos=new Vector3((float)((sx+target.x)/2+18),.08f,(float)((sz+target.z)/2+172));rotation.y=(float)Math.Atan2(dx,dz);scale=new Vector3(2,1,(float)WebMath.Hypot(dx,dz));}break;
    case "mist":p.visible=midnight;break;
    case "table":p.power=finished?0:circle.Solved?.15f+Math.Min(3,shards.Count)*.18f:0;break;
    case "socket":p.visible=circle.Solved&&shards.Contains(e.number+1)&&!finished;if(p.visible){double a=e.number*Math.PI*2/3;pos=new Vector3((float)(.72*Math.Cos(a)),2.1f,(float)(.72*Math.Sin(a)));rotation.y=(float)a;}break;
    case "element":bool litElement=e.number==0&&finished;var c=litElement?RGB(181,239,133):RGB(87,102,91);p.color=new Color(c.x,c.y,c.z);p.opacity=litElement?(float)(.85+.12*Math.Sin(time*2)):.6f;break;
    case "wisp":case "trail":p.visible=midnight;if(p.visible){double angle=time*.32+e.number*Math.PI*2/3;if(e.kind=="trail")angle-=(e.mote+1)*.32*.14;pos=new Vector3((float)(10*Math.Cos(angle)),(float)(1.3+.22*Math.Sin(angle*3)+(e.kind=="trail"?.32:0)),(float)(10*Math.Sin(angle)));if(e.kind=="trail"){float[] frames={.56f,.78f,1,.8f,.64f};scale=Vector3.one*(1-e.mote*.15f)*frames[((int)Math.Floor(time*10)+e.mote)%5];}}break;
   }
   var parent=NativeGroundedBuilding.Matrix(e.parent);Quaternion q=e.ownerBillboard?Quaternion.Inverse(parent.rotation)*facing:Euler(rotation);var owner=parent*Matrix4x4.TRS(pos,q,scale);p.matrix=owner*NativeGroundedBuilding.Matrix(e.relative);
   if(e.billboard){var m=p.matrix;p.matrix=Matrix4x4.TRS(m.GetColumn(3),facing,new Vector3(m.GetColumn(0).magnitude,m.GetColumn(1).magnitude,m.GetColumn(2).magnitude));}
   if(e.hasGlow&&(!string.IsNullOrEmpty(e.chapterArt)||e.billboard&&!string.IsNullOrEmpty(e.art)))p.power=Glow(string.IsNullOrEmpty(e.chapterArt)?e.art:e.chapterArt,daylight);
   return p;
  }
 }
}
