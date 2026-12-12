using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 NativePlacedPillars placedPillars;
 void PresentPlacedPillars(){if(!placedPillars){placedPillars=World.gameObject.AddComponent<NativePlacedPillars>();placedPillars.Initialize(this);}placedPillars.Present();}
 public bool AtSettlementPillar()=>!OutsideUnavailable&&State.health>0&&Craft.Stations.Exists(s=>s.kind=="rune_pillar"&&string.IsNullOrEmpty(s.room)&&WebMath.Hypot(s.x-Position.x,s.z-Position.z)<5);
 public bool OfferLeyCrystal(){if(!AtSettlementPillar()){Say("Đến gần Trụ Ấn Làng để dâng Lam Tinh.");return false;}bool done=LeyBalance.Offer(State.day,()=>Bag.Pay(new[]{new Ingredient{id="lam_crystal_shard",count=1}}));Say(done?"Mạch sáng thêm. Hôm nay đã dâng "+LeyBalance.Offerings+"/3 lần.":"Cần Vụn Lam Tinh hoặc đã dâng đủ ba lần hôm nay.");Save();return done;}
 void DrawSettlementPillar(){GUILayout.Label("Trụ Ấn Làng",title);GUILayout.Label("Cân Bằng Mạch: "+LeyBalance.Value.ToString("0")+"/100. Dâng Lam Tinh để trả lại điều đã lấy.");if(GUILayout.Button("Dâng 1 Vụn Lam Tinh · +2 Cân Bằng"))OfferLeyCrystal();if(State.originPlant!=null)GUILayout.Label("Hạt đã được gieo");else if(GUILayout.Button("Gieo Hạt Khởi Nguyên"))PlantOrigin();}
}}
