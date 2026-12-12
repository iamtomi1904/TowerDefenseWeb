using System;using System.IO;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class CabinRedrawCheck {
  [Serializable] sealed class House {public int view;public float width,depth,imageHeight;public string texture,preview;}
  [Serializable] sealed class Report {public int houses,views;public bool footprintRetained,allViewsBound;public House[] entries;public string limitation;}
  public static void Run(){FixedBuildingProjectionCheck.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var houses=Array.FindAll(game.World.GetComponentsInChildren<NativeGroundedBuilding>(),b=>b.Art=="house_cabin");if(houses.Length!=7)throw new Exception("Expected seven original town cabins");
   var entries=new List<House>();var views=new HashSet<int>();int i=0;Directory.CreateDirectory("Docs/Previews/Cabins");
   foreach(var house in houses){var p=house.Reference.building;var frame=p.frames[house.View];var replacement=BuildingRedraws.Find(frame.map,p.width,p.depth);if(replacement==null)throw new Exception("Cabin view not redrawn "+frame.map);
    if(Math.Abs(Math.Max(p.width,p.depth)-9.18)>.0001||Math.Abs(Math.Min(p.width,p.depth)-6.426)>.0001)throw new Exception("Cabin footprint changed");
    var texture=house.GetComponent<MeshRenderer>().sharedMaterial.mainTexture;if(texture.name!=replacement.map)throw new Exception("Original art still active for cabin");views.Add(house.View);
    string preview="Docs/Previews/Cabins/unity-cabin-"+i+++".png";BuildingGridReview.CaptureBuilding(game,house,preview);entries.Add(new House{view=house.View,width=p.width,depth=p.depth,imageHeight=replacement.imageHeight,texture=texture.name,preview=preview});
   }
   if(views.Count!=4)throw new Exception("Cabin orientations missing");
   var report=new Report{houses=houses.Length,views=views.Count,footprintRetained=true,allViewsBound=true,entries=entries.ToArray(),limitation="Covers the four cabin images and seven original cabin placements. Other house families and public buildings remain to review; no claim of pixel-perfect whole-game parity."};
   File.WriteAllText("Docs/cabin-redraw-result.json",JsonUtility.ToJson(report,true));Debug.Log("CABIN_REDRAWS_PASSED houses="+houses.Length+" views="+views.Count);
  }
 }
}
