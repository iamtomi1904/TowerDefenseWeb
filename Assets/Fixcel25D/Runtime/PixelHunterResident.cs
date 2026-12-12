namespace Fixcel25D {
 public static class SourceHunterResident {
 public static bool Join(SourceSettlement settlement,int beds,bool rescued){if(!rescued||settlement.Level<1||settlement.Residents.Count>=beds||settlement.Residents.Exists(r=>r.id=="npc:hunter_khai"))return false;settlement.Residents.Add(new SettlementResident{id="npc:hunter_khai",name="Khải · Thợ săn",role="guard"});return true;}
 }
 public partial class PixelGame {
 public bool InviteRescuedHunter(){if(Settlement==null||StoryProgress==null)return false;Settlement.Level=System.Math.Max(Settlement.Level,State.realmLevel);if(!SourceHunterResident.Join(Settlement,SettlementBeds,StoryProgress.SideDone.Contains("side:hunter_lost")))return false;SourceSettlementHousing.Allocate(Settlement.Residents,SettlementHomes());Say("Khải đã đến làng và nhận việc vệ binh.");return true;}
 }
}
