using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 public bool InBeaverCave=>InCave&&beaverCaveMode;
 public bool EnterBeaverCave(){if(!AtDoor(Mouth.Beaver))return false;wolfCaveMode=false;beaverCaveMode=true;rootCaveMode=false;caveState=State.beaverCave??new CrystalCaveSave{returnX=176,returnZ=SourceDamWater.Z(State.damChoice)+2};OpenCrystalCave(Position,null);Save();Say("Hang Hải Ly · G tại cửa để ra ngoài.");return true;}
}}
