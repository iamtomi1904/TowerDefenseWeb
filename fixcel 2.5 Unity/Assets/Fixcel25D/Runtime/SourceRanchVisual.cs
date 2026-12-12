using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class RanchVisual {public string id,species,state="roam";public double x,y,z,homeX,homeZ,hp=1,timer,phase,heading,size;public int face;public bool hasHeading=true;}
 public static class SourceRanchVisual {
 public static List<RanchVisual> Animals(SourceRanchProduction ranch,double time,int day,Func<double,double,double> height){var result=new List<RanchVisual>();foreach(var a in ranch.Animals){var p=ranch.Pens.Find(p=>p.id==a.pen);if(p==null)continue;int index=int.Parse(a.id.Substring(6));double phase=time*.25+index*2.4,radius=p.kind=="large_barn"?3:2,angle=p.rotation*Math.PI/2,lx=Math.Sin(phase)*radius,depth=p.kind=="large_barn"?12:p.kind=="small_hutch"?8:6,lz=Math.Min(depth/2-1,2)+Math.Cos(phase*.8)*.7,x=p.x+lx*Math.Cos(angle)+lz*Math.Sin(angle),z=p.z-lx*Math.Sin(angle)+lz*Math.Cos(angle);result.Add(new RanchVisual{id=a.id,species=a.species,x=x,y=height(x,z),z=z,homeX=p.x,homeZ=p.z,phase=time+index,face=Math.Cos(phase)>0?1:-1,heading=Math.Atan2(Math.Cos(phase),-Math.Sin(phase*.8))+angle,size=day-a.born<2?.6:1});}return result;}
 }
}
