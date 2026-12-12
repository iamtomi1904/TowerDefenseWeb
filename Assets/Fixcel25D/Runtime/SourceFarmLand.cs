using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class FarmLandObject {public string kind;public int rotation;public double x,y,z,width,depth;public bool house;}
 [Serializable]public sealed class PublicFarmLand {public GrowPlot[] plots;}
 public static class SourceFarmLand {
 public static string Overlap(double x,double y,double z,IEnumerable<FarmLandObject> objects){foreach(var b in objects){if(!b.house&&b.kind=="frost_canopy")continue;double margin=b.house?.5:.1;if(Math.Abs(y-b.y)<1&&Math.Abs(x-b.x)<(1.8+b.width)/2+margin&&Math.Abs(z-b.z)<(1.8+b.depth)/2+margin)return b.house?"Ô đất phải nằm ngoài nền nhà.":"Ô đất bị công trình hoặc nền móng chiếm chỗ.";}return null;}
 }
 public static class SourceChapterResourceTime {
 public static int Clock(ResourceNode node,int day,double hour)=>node.item=="moon_lotus"||node.id.StartsWith("chapter:lunar:")?Math.Max(0,day-(hour<6?1:0)):day;
 public static int Ready(ResourceNode node,int day,double hour)=>node.days>0?Clock(node,day,hour)+node.days:day;
 public static bool Visible(ResourceNode node,ResourceState state,int day,double hour){int ready=state==null?0:state.chapterTime?state.readyDay:state.ready>0?(int)Math.Floor(state.ready/24):0;return Clock(node,day,hour)>=ready;}
 public static bool Available(ResourceNode node,ResourceState state,int day,double hour)=>Visible(node,state,day,hour)&&(node.item!="moon_lotus"||hour>=22||hour<2);
 }
}
