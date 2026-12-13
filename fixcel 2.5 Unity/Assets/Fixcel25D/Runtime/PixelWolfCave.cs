using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 NativeWolfMouth wolfMouth;public bool InWolfCave=>InCave&&wolfCaveMode;
 public bool EnterWolfCave(){if(!AtDoor(Mouth.Wolf))return false;wolfCaveMode=true;rootCaveMode=false;beaverCaveMode=false;caveState=State.wolfCave??new CrystalCaveSave{returnX=270,returnZ=302};OpenCrystalCave(Position,null);CrystalCave.Wolf.Present(StoryProgress.SideDone.Contains("side:hunter_lost"));Save();Say("Hang Sói · tìm Khải ở sâu trong hang, đánh đuổi hai sói trước khi cứu.");return true;}
 public string RescueHunterKhai(){if(!InWolfCave||State.health<=0)return "Tìm Khải trong Hang Sói.";var p=CrystalCave.Wolf.Details.points[0];if(WebMath.Hypot(Position.x-p.x,Position.z-p.z)>=3)return "Tìm Khải ở sâu trong hang.";if(StoryProgress.SideDone.Contains("side:hunter_lost"))return "Khải đã trở về Bến Lau hoặc làng của bạn.";if(CaveFauna.Animals.Count>0)return "Hai con sói vẫn canh hang. Hãy đánh đuổi chúng trước.";CompleteStorySide("side:hunter_lost");AdvanceStoryProgress();CrystalCave.Wolf.Present(true);Save();return "Đã cứu Khải. Anh trao cung tốt; khi làng có chỗ ngủ, anh sẽ làm vệ binh.";}
}}
