using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class TowerPuzzleDefinition {public SpiritWispPoint summit,chest;public double height;public int[] target;}
 [Serializable]public sealed class TowerPuzzleSave {public int version=1;public int[] angles={3,6,5};public bool solved,ghostSeen,cacheOpened,signalLit;}
 public sealed class SourceTowerPuzzle {
  public readonly TowerPuzzleDefinition Definition;public int[] Angles={3,6,5};public bool Solved,GhostSeen,CacheOpened,SignalLit;
  public SourceTowerPuzzle(TowerPuzzleDefinition data){Definition=data;}
  public bool AtSummit(double x,double y,double z,double ground)=>Math.Abs(x-Definition.summit.x)<2.5&&Math.Abs(z-Definition.summit.z)<2.15&&y>=ground+Definition.height-.3;
  public BellResult Rotate(int index){if(Solved||index<0||index>2)return new BellResult{message="Thiên Cầu đã thẳng hàng."};Angles[index]=(Angles[index]+1)%8;if(Angles[0]==Definition.target[0]&&Angles[1]==Definition.target[1]&&Angles[2]==Definition.target[2]){Solved=true;return new BellResult{accepted=true,solved="armillary",message="Ba ký hiệu hướng về đầm lầy. Mảnh Ấn thứ nhất hiện ra."};}return new BellResult{accepted=true,message="Vòng đồng xoay 45°."};}
  public bool Reset(){if(Solved)return false;Angles=new[]{3,6,5};return true;}
  public TowerPuzzleSave Snapshot()=>new TowerPuzzleSave{angles=(int[])Angles.Clone(),solved=Solved,ghostSeen=GhostSeen,cacheOpened=CacheOpened,signalLit=SignalLit};
  public void Restore(TowerPuzzleSave s){if(s==null||s.version!=1)return;Solved=s.solved;GhostSeen=s.ghostSeen;CacheOpened=s.cacheOpened;SignalLit=s.signalLit;if(s.angles?.Length==3){Angles=(int[])s.angles.Clone();for(int i=0;i<3;i++)if(Angles[i]<0||Angles[i]>7)Angles[i]=0;}}
 }
}
