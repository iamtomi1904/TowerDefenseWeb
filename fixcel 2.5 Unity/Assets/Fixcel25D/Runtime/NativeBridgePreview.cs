using System;using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeBridgePreview:MonoBehaviour {
  NativeRootWeave weave;public bool Active{get;private set;}public BridgePlacement Result{get;private set;}
  public void Show(BridgePlacement result){Active=true;Result=result;if(result.length<.001||double.IsNaN(result.length)){weave?.Present(null);return;}if(weave==null)weave=new NativeRootWeave(transform);double t=Math.Min(1,RootBridgePlacement.MaxLength/result.length);var a=result.from;var b=result.to;weave.Preview(result.valid);weave.Present(new RootBridgeSave{from=a.Copy(),to=new BridgePoint(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t),remaining=20,followsBanks=true});}
  public void Hide(){Active=false;Result=null;weave?.Present(null);}
  void OnGUI(){if(!Active||Result==null)return;float w=Mathf.Min(Screen.width-30,720);GUI.Box(new Rect((Screen.width-w)/2,Screen.height-170,w,76),"Cầu Rễ · "+Result.length.ToString("0.0")+" bước · "+Result.angle.ToString("0")+"°\n"+Result.message+"\nDi chuột: xoay 360° / đổi chiều dài · Chuột trái: đặt · Esc / chuột phải: hủy");}
  void OnDestroy(){weave?.Dispose();}
 }
}
