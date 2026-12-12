using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 NativeFallsAccess fallsAccessView;
 bool FallsLandingActivated=>Waystones!=null?Waystones.Activated.ContainsKey("waystone:silver-falls"):System.Array.Exists(State?.waystones?.activated??System.Array.Empty<WaystoneSite>(),p=>p!=null&&p.id=="waystone:silver-falls");
 public void UpdateFallsExit(){if(Running&&!OutsideUnavailable&&!FallsEffectState.Reversed(State.hour)&&SourceFallsAccess.Pocket(Position.x,Position.z)){PlaceMovement(348,-232);RestoreOutdoorPresentation();Say("Màn nước khép lại. Bạn lùi ra trước thác.");}}
 public bool AtFallsPocket()=>Running&&!OutsideUnavailable&&State.health>0&&SourceFallsAccess.Pocket(Position.x,Position.z);
 public string OpenFallsChest(){if(!AtFallsPocket()||!FallsEffectState.Reversed(State.hour))return "Chỉ tới được hốc đá khi nước chảy ngược.";if(State.fallsChest)return "Rương đã mở.";State.fallsChest=true;Loot.Model.Spawn(new[]{new Ingredient{id="lam_crystal",count=2},new Ingredient{id="lam_sap",count=1}},Position.x,Position.y,Position.z,"outside");Waystones.Activate(new WaystoneSite{id="waystone:silver-falls",kind="waystone",x=348,y=Position.y,z=-236});Discovery.Reveal(348,-236,140);fallsAccessView.Present(World.Exact.RealmArtTime);landmarkView.Present();Save();return "Đã đánh thức Trụ Lam. Lam Tinh và Nhựa Lam rơi xuống cạnh rương.";}
 void DrawFallsPocket(){GUILayout.Label("Hốc đá Thác Tơ Bạc",title);GUILayout.Label("Khi nước chảy ngược, lối tới rương lộ ra trong chốc lát.",label);if(GUILayout.Button(State.fallsChest?"✓ Rương đã mở":"Mở rương · đánh thức Trụ Lam"))Say(OpenFallsChest());}
}}


