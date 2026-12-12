using System;using System.IO;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class BuildingGridClippingCheck {
  static void Require(bool value,string message){if(!value)throw new Exception(message);}
  public static void Run(){int cases=0;
   foreach(float angle in new[]{0f,90f,180f,270f,37f})foreach(float width in new[]{3f,6f,12f,16f}){
    var matrix=Matrix4x4.TRS(new Vector3(71,8,-39),Quaternion.Euler(0,angle,0),Vector3.one);
    var values=new float[16];for(int col=0;col<4;col++)for(int row=0;row<4;row++)values[col*4+row]=matrix[row,col];
    var house=new WebMeshReference{matrix=values,building=new GroundedBuildingData{width=width,depth=20}};
    var a=matrix.MultiplyPoint3x4(new Vector3(-width,0,0));var b=matrix.MultiplyPoint3x4(new Vector3(width,0,0));
    Require(BuildingGridOverlay.ClipFootprint(house,a,b,out float enter,out float exit),"Crossing not clipped");
    Require(Mathf.Abs(enter-.25f)<.00001f&&Mathf.Abs(exit-.75f)<.00001f,"Rotated clipping fractions");
    var spans=new List<Vector2>();float visible=0;
    BuildingGridOverlay.DrawTerrainSegment(a,b,new[]{house,house},(start,end,c,w)=>{visible+=Vector3.Distance(start,end);var inverse=matrix.inverse;var middle=inverse.MultiplyPoint3x4((start+end)*.5f);Require(Mathf.Abs(middle.x)>=width*.5f-.0001f,"Terrain grid still inside house");spans.Add(new Vector2(0,1));});
    Require(spans.Count==2&&Mathf.Abs(visible-width)<.0001f,"Duplicate footprint cut or lost outside grid");
    a=matrix.MultiplyPoint3x4(new Vector3(-width,0,11));b=matrix.MultiplyPoint3x4(new Vector3(width,0,11));
    Require(!BuildingGridOverlay.ClipFootprint(house,a,b,out enter,out exit),"Outside terrain incorrectly clipped");
    cases++;
   }
   File.WriteAllText("Docs/grid-clipping-result.json","{\"cases\":"+cases+",\"rotatedCrossings\":true,\"duplicateFootprints\":true,\"outsidePreserved\":true,\"artworkAcceptance\":false}");
   Debug.Log("GRID_CLIPPING_PASSED cases="+cases);
  }
 }
}
