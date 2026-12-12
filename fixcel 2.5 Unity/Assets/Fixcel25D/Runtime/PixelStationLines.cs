using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public int PlaceCarriedStationLine(string uid,Vector3 from,Vector3 to,int rotation=0){var item=Bag.Find(uid);if(item==null)return 0;string itemId=item.item,kind=Catalog.Item(itemId)?.stationId;if(!SourceBuildLine.Supported(kind))return 0;var cells=SourceBuildLine.Cells(from,to);if(kind=="fence")rotation=SourceBuildLine.Rotation(cells,rotation);int built=0;foreach(var cell in cells){var carried=Bag.Find(uid);if(carried==null)carried=System.Array.Find(Bag.Slots,s=>s?.item==itemId);if(carried==null||!PlaceCarriedStationAt(carried.uid,cell,rotation,false))break;built++;}if(built>0){Save();Say("Đã đặt "+built+" ô "+Catalog.Name(itemId)+".");}return built;}
}}
