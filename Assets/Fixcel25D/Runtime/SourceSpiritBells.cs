using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class BellMelody {public int[] notes;}
 [Serializable]public sealed class SpiritWispPoint {public double x,z;}
 [Serializable]public sealed class SpiritBellDefinitions {public BellMelody[] melodies;public SpiritWispPoint[] wisps;}
 [Serializable]public sealed class SpiritBellSave {public int version=1,guide,bellRound,bellCursor,bellFailures;public bool solved;}
 public sealed class BellResult {public bool accepted,wrong;public string solved="",message;}
 // Projection of puzzles.ts bells only; other puzzle state is kept separate.
 public sealed class SourceSpiritBells {
  public SpiritBellDefinitions Definitions{get;}public int Guide,Round,Cursor,Failures;public bool Solved;
  public SourceSpiritBells(SpiritBellDefinitions definitions){Definitions=definitions;}
  public bool Follow(int index){if(index!=Guide||Guide>=3)return false;Guide++;return true;}
  public BellResult Bell(int index){if(Solved)return new BellResult{message="Mộc Linh rung chuông chào bạn."};if(Guide<3)return new BellResult{message="Theo ba đốm ma trơi trước khi đáp lại tiếng chuông."};
   if(index!=Definitions.melodies[Round].notes[Cursor]){Cursor=0;Failures++;return new BellResult{accepted=true,wrong=true,message=Failures>=3?"Các chuông sáng chậm hơn. Hãy nhìn màu từng nốt.":"Tiếng chuông lạc nhịp. Nghe và nhìn lại giai điệu."};}
   Cursor++;if(Cursor<Definitions.melodies[Round].notes.Length)return new BellResult{accepted=true,message="Nốt chuông hòa vào rừng."};Cursor=0;Round++;if(Round<3)return new BellResult{accepted=true,message="Mộc Linh đổi sang giai điệu tiếp theo."};Solved=true;return new BellResult{accepted=true,solved="bells",message="Bốn chuông ngân vang. Ấn Mầm hiện trên phiến lá."};
  }
  public bool Reset(){if(Solved)return false;Round=Cursor=0;return true;}
  public SpiritBellSave Snapshot()=>new SpiritBellSave{guide=Guide,bellRound=Round,bellCursor=Cursor,bellFailures=Failures,solved=Solved};
  static int Count(int n,int max)=>n>=0&&n<=max?n:0;
  public void Restore(SpiritBellSave s){if(s==null||s.version!=1)return;Solved=s.solved;Guide=Count(s.guide,3);Round=Count(s.bellRound,2);Cursor=Count(s.bellCursor,4);if(Cursor>=Definitions.melodies[Round].notes.Length)Cursor=0;Failures=Count(s.bellFailures,100000);if(Solved){Guide=Round=3;Cursor=0;}}
 }
}
