using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.WorldGeneration {
 public sealed class LakeLightCard {public bool shaft;public Vector3[] vertices;}
 public static class LakeLightLayout {
  public static List<LakeLightCard> Cards(NativeTerrainField field){var cards=new List<LakeLightCard>();double surface=field.Water(224,-236);var floor=Quaternion.AngleAxis(90,Vector3.right);var facing=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);
   void Add(double x,double y,double z,double width,double height,bool shaft){float w=(float)width*.5f,h=(float)height;var q=shaft?facing:floor;var origin=WorldCoordinates.ToUnity(new Vector3((float)x,(float)y,(float)z));float bottom=shaft?0:-h*.5f,top=shaft?h:h*.5f;cards.Add(new LakeLightCard{shaft=shaft,vertices=new[]{origin+q*new Vector3(-w,bottom,0),origin+q*new Vector3(w,bottom,0),origin+q*new Vector3(-w,top,0),origin+q*new Vector3(w,top,0)}});}
   Add(224,surface+.08,-236,34*2.15,26*2.15,false);for(int i=0;i<3;i++)Add(224+(i-1)*18,surface+.3,-236+(i-1)*6,13+i*3,34,true);foreach(var lamp in SilverLakePlants.Plan().FindAll(p=>p.kind=="moon-lamp")){double ground=field.GroundHeight(lamp.x,lamp.z);if(ground<=field.Water(lamp.x,lamp.z))continue;Add(lamp.x,ground+.06,lamp.z,11,11,false);}return cards;
  }
  public static List<Vector3> Sparkles(NativeTerrainField field){var result=new List<Vector3>();foreach(var p in SilverLakePlants.Available(field)){if(p.kind=="silver-lake-ruin")continue;for(int i=0;i<(p.kind=="white-pear"?6:2);i++)result.Add(new Vector3((float)(p.x+Math.Sin(p.phase+i*2.4)*p.size*.3),(float)((p.kind=="silver-lotus"?field.Water(p.x,p.z):field.GroundHeight(p.x,p.z))+p.size*(.25+i*.12)),(float)(p.z+Math.Cos(p.phase+i*2.4)*p.size*.2)));}return result;}
 }
}
