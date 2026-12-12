using System;using System.Collections.Generic;
namespace Fixcel25D{public static class SourceCanalConnections{
 public static int Mask(PlacedStation point,List<PlacedStation> all){int mask=0;var dx=new[]{1,-1,0,0};var dz=new[]{0,0,1,-1};for(int i=0;i<4;i++)if(all.Exists(p=>p.kind=="irrigation_canal"&&!p.unavailable&&string.IsNullOrEmpty(p.room)&&Math.Abs(p.y-point.y)<.25&&Math.Abs(p.x-point.x-dx[i]*2)<.1&&Math.Abs(p.z-point.z-dz[i]*2)<.1))mask|=1<<i;return mask;}
}}
