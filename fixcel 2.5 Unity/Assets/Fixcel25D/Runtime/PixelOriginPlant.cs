using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public bool PlantOrigin(){bool village=Craft.Stations.Exists(s=>s.kind=="rune_pillar"&&string.IsNullOrEmpty(s.room)&&WebMath.Hypot(s.x-Position.x,s.z-Position.z)<35);var error=SourceOriginPlant.PlantBlock(StoryProgress.Completed.Contains("main:10_heart"),State.originPlant,!OutsideUnavailable,State.realmLevel,village,World.Height(Position.x,Position.z),World.Terrain.Water(Position.x,Position.z),World.Blocked(Position,.6f));if(error!=null){Say(error);return false;}State.originPlant=new OriginPlantSave{x=Position.x,z=Position.z,plantedDay=State.day};Save();Say("Đã gieo Hạt Khởi Nguyên. Gọi Mầm vào ba ngày khác nhau.");return true;}
 public bool TickOriginAwakening(){if(!SourceOriginPlant.Awaken(State.originPlant,State.day,State.hour))return false;StoryProgress.Mark("second_light");AdvanceStoryProgress();Save();Say("Đêm Rừng Thức · Đèn Hiệu thứ hai bừng sáng.");return true;}
}}
