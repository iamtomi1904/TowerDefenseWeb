using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class NpcCareData {public double clinicDepth;public NpcCareCase[] cases;public NpcClinicEntrance[] entrances;}
 [Serializable]public sealed class NpcCareCase {public double health,stamina;public bool poisoned,needed,canWork;}
 [Serializable]public sealed class NpcClinicEntrance {public int rotation;public double x,z;}
 public static class SourceNpcCare {
  public static bool Needed(SettlementResident resident)=>resident.health<100||resident.stamina<100||resident.poisoned;
  public static bool CanWork(SettlementResident resident)=>resident.health>25&&resident.stamina>=10;
  public static NavPoint Entrance(PlacedStation clinic,double depth){int q=(clinic.rotation%4+4)%4;double offset=depth/2+1;return new NavPoint(clinic.x+(q==1?offset:q==3?-offset:0),clinic.z+(q==0?offset:q==2?-offset:0));}
  public static PlacedStation Nearest(IEnumerable<PlacedStation> stations,string kind,NavPoint point){PlacedStation result=null;double best=double.PositiveInfinity;foreach(var s in stations){if(s.kind!=kind||!string.IsNullOrEmpty(s.room))continue;double distance=WebMath.Hypot(s.x-point.x,s.z-point.z);if(distance<best){result=s;best=distance;}}return result;}
 }
 public partial class PixelGame {
  NpcCareData npcCare;
  public NpcSchedule HunterSchedule(NavPoint originHome,NavPoint originWork,NavPoint position,out NavPoint home){HunterScheduleContext(originHome,originWork,out home,out var work,out var role,out var canWork);var resident=Settlement?.Residents.Find(r=>r.id=="npc:hunter_khai");NavPoint? clinic=null,dining=null;bool needed=false;if(resident!=null){npcCare??=Content.Json<NpcCareData>("npc-care.json");needed=SourceNpcCare.Needed(resident);canWork=SourceNpcCare.CanWork(resident);var care=SourceNpcCare.Nearest(Craft.Stations,"herbal_clinic",position);if(care!=null)clinic=SourceNpcCare.Entrance(care,npcCare.clinicDepth);var hall=SourceNpcCare.Nearest(Craft.Stations,"dining_hall",home);if(hall!=null)dining=new NavPoint(hall.x,hall.z+5);}return SourceNpcSchedule.At(State.hour,home,work,role,clock.Elapsed,dining,needed,canWork,clinic);}
 }
}
