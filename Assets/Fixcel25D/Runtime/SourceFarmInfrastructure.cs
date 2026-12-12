using System;using System.Collections.Generic;
namespace Fixcel25D {public static class SourceFarmInfrastructure {
 static readonly int[] Dx={-2,0,2,-2,2,-2,0,2},Dz={-2,-2,-2,0,0,2,2,2};
 public static void Apply(SourceFarming farm,IList<PlacedStation> installations,int day,double hour,Func<int> stock=null,Action<int> setStock=null){foreach(var p in farm.Plots.Values){p.covered=false;foreach(var c in installations)if(c.kind=="frost_canopy"&&Math.Abs(c.x-p.x)<=3&&Math.Abs(c.z-p.z)<=3&&Math.Abs(c.y-p.y)<.5){p.covered=true;break;}}foreach(var c in installations){if(c.kind!="irrigation_canal")continue;c.canalWater=Math.Clamp(c.canalWater,0,8);if(stock!=null&&hour>=6&&hour<8&&c.irrigationDay!=day){int n=Math.Min(8-c.canalWater,stock());if(n>0){setStock(stock()-n);c.canalWater+=n;}c.irrigationDay=day;}for(int i=0;i<8;i++){var p=farm.At(c.x+Dx[i],c.z+Dz[i]);if(string.IsNullOrEmpty(p?.seed)||p.water>=.5||Math.Abs(p.y-c.y)>.25||c.canalWater<1)continue;farm.Water(p);c.canalWater--;}}}
}}
