using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public bool OnPlacedRoad(Vector3 p)=>!OutsideUnavailable&&(Math.Abs((SourceBuiltBridges.Platform(p.x,p.z,double.NegativeInfinity,Craft.Stations)??double.PositiveInfinity)-p.y)<.4||Craft.Stations.Exists(s=>s.kind=="stone_path"&&!s.unavailable&&string.IsNullOrEmpty(s.room)&&Math.Abs(s.y-p.y)<.4&&Math.Abs(s.x-p.x)<=1&&Math.Abs(s.z-p.z)<=1));
}}
