using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D{
 public sealed class StationPreviewCell{public Vector3 at;public bool valid;}
 public sealed class StationPlacementPreview{public readonly List<StationPreviewCell> cells=new List<StationPreviewCell>();public int rotation,placeable;public string reason;}
 public partial class PixelGame{
  List<PlacedStation> stationProbeStations;
  List<PlacedStation> PlacementStations=>stationProbeStations??Craft.Stations;
  public StationPlacementPreview PreviewStationPlacement(string uid,Vector3 target,Vector3? from=null,int rotation=0){var result=new StationPlacementPreview{rotation=rotation};var item=Bag.Find(uid);string kind=item==null?null:Catalog.Item(item.item)?.stationId;var cells=from.HasValue&&SourceBuildLine.Supported(kind)?SourceBuildLine.Cells(from.Value,target):new List<Vector3>{SourceBuildLine.Snap(target)};if(kind=="fence")result.rotation=SourceBuildLine.Rotation(cells,rotation);int available=item==null?0:Bag.Count(item.item);var previous=stationProbeStations;stationProbeStations=new List<PlacedStation>(Craft.Stations);try{foreach(var point in cells){var at=point;at.y=SourceBuiltBridges.Kind(kind)?(float)BuiltBridgeDeckHeight(at):(float)World.Height(at.x,at.z);string error=result.reason??(result.placeable>=available?"Không đủ vật phẩm cho các ô còn lại.":StationPlacementError(uid,at,result.rotation));bool valid=error==null;result.cells.Add(new StationPreviewCell{at=at,valid=valid});if(!valid){result.reason=error;continue;}result.placeable++;stationProbeStations.Add(new PlacedStation{uid="preview:"+result.placeable,kind=kind,x=at.x,y=at.y,z=at.z,rotation=result.rotation});}}finally{stationProbeStations=previous;}return result;}
 }
}
