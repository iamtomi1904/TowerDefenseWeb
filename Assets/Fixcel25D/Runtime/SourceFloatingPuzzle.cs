using System;
namespace Fixcel25D {
 [Serializable]public sealed class FloatingPuzzleSave {public int version=1,step;public double resonance;public bool solved;}
 public sealed class SourceFloatingPuzzle {
 public int Step{get;private set;}public double Resonance{get;private set;}public bool Solved{get;private set;}
 public static double X(int i)=>220+i*3;public static double Z(int i)=>-314+(i%2==1?1.5:-1.5);
 public static bool Active(int i,double elapsed)=>((elapsed+i*.7)%5+5)%5<3;
 public double? Rise(int i,double elapsed){if(i<0||i>=7)return null;if((i==2||i==4||i==6)&&!Solved)return Resonance>0?(double?)(1+i*.16):null;return Active(i,elapsed)?(double?)(1+i*.16):null;}
 public double? Platform(double x,double z,double ground,double elapsed){for(int i=0;i<7;i++)if(Math.Abs(X(i)-x)<1.25&&Math.Abs(Z(i)-z)<1.25){var rise=Rise(i,elapsed);return rise.HasValue?ground+rise.Value:(double?)null;}return null;}
 public void Strike()=>Resonance=10;
 public void Tick(double dt){if(!double.IsNaN(dt)&&!double.IsInfinity(dt)&&dt>0)Resonance=Math.Max(0,Resonance-dt);}
 public bool Land(int i){if(Solved||i!=Step)return false;Step++;if(Step==7)Solved=true;return true;}
 public void Fall(){if(!Solved)Step=0;}
 public void Reset(){if(!Solved){Step=0;Resonance=0;}}
 public FloatingPuzzleSave Snapshot()=>new FloatingPuzzleSave{step=Step,resonance=Resonance,solved=Solved};
 public void Restore(FloatingPuzzleSave save,bool completed=false){Step=save?.version==1?Math.Max(0,Math.Min(7,save.step)):0;Resonance=save?.version==1&&!double.IsNaN(save.resonance)&&!double.IsInfinity(save.resonance)?Math.Max(0,Math.Min(10,save.resonance)):0;Solved=completed||save?.version==1&&save.solved;if(completed)Step=7;}
 }
}
