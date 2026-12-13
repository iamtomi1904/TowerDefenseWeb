using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public string StationPlacementError(string uid,Vector3 at,int rotation=0){
  if(OutsideUnavailable||State.health<=0)return "Ra ngoài trời để đặt trạm; nội thất dùng bảng Sắp đồ.";
  var item=Bag.Find(uid);var definition=item==null?null:Catalog.Item(item.item);
  if(item==null||item.count<1||string.IsNullOrEmpty(definition?.stationId))return "Cần một vật phẩm trạm trong túi.";
  if(!float.IsFinite(at.x)||!float.IsFinite(at.z))return "Vị trí không hợp lệ.";
  if(SourceBuiltBridges.Kind(definition.stationId))return BuiltBridgePlacementError(at);
  double distance=WebMath.Hypot(at.x-Position.x,at.z-Position.z);if(distance<2.8||distance>9)return "Đặt trạm cách người từ 2,8 đến 9 bước.";
  at.y=(float)World.Height(at.x,at.z);
  var footprint=SourceBuildingFootprints.Get(definition.stationId,rotation);
  if(PlacementStations.Exists(s=>string.IsNullOrEmpty(s.room)&&SourceBuildingFootprints.Overlap(at.x,at.y,at.z,footprint,s.x,s.y,s.z,SourceBuildingFootprints.Get(s.kind,s.rotation))))return "Diện tích trạm chồng lên công trình khác.";
  int nx=Math.Max(1,(int)Math.Ceiling(footprint.width/2)),nz=Math.Max(1,(int)Math.Ceiling(footprint.depth/2));
  for(int ix=0;ix<=nx;ix++)for(int iz=0;iz<=nz;iz++){double x=at.x-footprint.width/2+footprint.width*ix/nx,z=at.z-footprint.depth/2+footprint.depth*iz/nz;if(Math.Abs(World.Terrain.Height(x,z)-at.y)>.25||World.Terrain.Height(x,z)<World.Terrain.Water(x,z)+.2)return "Toàn bộ diện tích trạm cần nền khô và bằng phẳng.";}
  if(definition.stationId=="bed"||definition.stationId=="chest")return "Giường và rương cần đặt trong nhà bằng bảng Sắp đồ.";
  if(PlacementStations.FindAll(s=>string.IsNullOrEmpty(s.room)).Count>=256||WebMath.Hypot(at.x,at.z)<5)return "Không thể đặt thêm trạm tại đây.";
  foreach(float dx in new[]{-2f,0f,2f})foreach(float dz in new[]{-1.8f,0f,1.8f})if(Math.Abs(World.Height(at.x+dx,at.z+dz)-at.y)>.25)return "Cần một nền đất bằng phẳng cho toàn bộ trạm.";
  if(!float.IsFinite(at.y)||at.y<World.Terrain.Water(at.x,at.z)+.2||Math.Abs(at.y-Position.y)>.65||World.Blocked(at,1f)||PlacementStations.Exists(s=>string.IsNullOrEmpty(s.room)&&WebMath.Hypot(s.x-at.x,s.z-at.z)<(definition.stationId=="fence"||definition.stationId=="pen_gate"||definition.stationId=="stone_path"||definition.stationId=="irrigation_canal"?1.8:3)))return "Cần đất khô, bằng phẳng và khoảng trống để đặt trạm.";
  return null;
 }
 public bool PlaceCarriedStation(string uid)=>PlaceCarriedStationAt(uid,new Vector3(Position.x+4,0,Position.z));
 public bool PlaceCarriedStationAt(string uid,Vector3 at,int rotation=0,bool persist=true){rotation=(rotation%4+4)%4;string error=StationPlacementError(uid,at,rotation);if(error!=null){Say(error);return false;}var item=Bag.Find(uid);var definition=Catalog.Item(item.item);at.y=SourceBuiltBridges.Kind(definition.stationId)?(float)BuiltBridgeDeckHeight(at):(float)World.Height(at.x,at.z);InvalidateOutdoorWear();Craft.Stations.Add(new PlacedStation{uid=Guid.NewGuid().ToString("N"),item=item.item,kind=definition.stationId,rotation=rotation,x=at.x,y=at.y,z=at.z});Bag.RemoveUid(uid,1);if(definition.stationId=="villager_home")RefreshResidentHousing();AdvanceStoryProgress();if(persist)Save();Say("Đã đặt "+definition.name);return true;}
}}
