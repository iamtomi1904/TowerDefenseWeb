using System;using UnityEngine;
namespace Fixcel25D{
 [Serializable]public sealed class PurifyPoints{public CavePoint[] points;}
 public partial class PixelGame{
  public SourcePurifyPillars PurifyPillars{get;private set;}CavePoint[] purifyPoints;NativePurifyPillarView purifyView;
  void InitializePurify(){PurifyPillars=new SourcePurifyPillars();PurifyPillars.Restore(State.purifyPillars);purifyPoints=Content.Json<PurifyPoints>("purify-points.json").points;purifyView=World.gameObject.AddComponent<NativePurifyPillarView>();purifyView.Initialize(this,purifyPoints);}
  void DrawPurifyInteraction(){if(OutsideUnavailable||Panel||State.health<=0)return;for(int i=0;i<purifyPoints.Length;i++)if(WebMath.Hypot(Position.x-purifyPoints[i].x,Position.z-purifyPoints[i].z)<4){GUILayout.BeginArea(new Rect(12,260,280,110),GUI.skin.box);GUILayout.Label("Cột Thanh Tẩy · "+(i+1));if(GUILayout.Button("Đốt rễ đen · đuốc / Ánh Lam"))UsePurifyPillar(i,false);if(GUILayout.Button("Dâng 1 Nhựa Lam"))UsePurifyPillar(i,true);GUILayout.EndArea();break;}}
  public CircleResult UsePurifyPillar(int index,bool offer){if(OutsideUnavailable||State.health<=0||index<0||index>=purifyPoints.Length||WebMath.Hypot(Position.x-purifyPoints[index].x,Position.z-purifyPoints[index].z)>=4)return new CircleResult{message="Đến gần Cột Thanh Tẩy."};var r=offer?PurifyPillars.Offer(index,()=>Bag.Pay(new[]{new Ingredient{id="lam_sap",count=1}})):PurifyPillars.Burn(index,State.torchRemaining>0||Magic.HasBuff("light"));if(r.accepted){var p=purifyPoints[index];if(r.ambush>0)StoneCircle.Ambush(p.x,World.Terrain.Height(p.x,p.z),p.z,r.ambush,true);spellBursts.Emit(offer?"puzzle-success":"purify",offer?12:10,offer?3.8f:2.7f,offer?3.8f:3.6f,new Vector3((float)p.x,(float)World.Terrain.Height(p.x,p.z)+1,(float)p.z),1);if(r.solved!=null)AddUnlock(ref State.chapterUnlocks.solvedPuzzles,r.solved);}Save();Say(r.message);return r;}
 }
}
