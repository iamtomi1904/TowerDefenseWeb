using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeRootBridge:MonoBehaviour {
  SourceRootBridge bridge;RootBridgeSave last;Transform root;NativeRootWeave weave;readonly List<Transform> nodes=new List<Transform>();
  // Retain authored source anchors for pose comparison; the visible artwork is redrawn.
  public IReadOnlyList<Transform> Nodes=>nodes;public bool Visible=>root&&root.gameObject.activeSelf;
  public Bounds PaintedBounds=>weave==null?new Bounds():weave.Bounds;public bool PaintedVisible=>weave!=null&&weave.Visible;public Texture PaintedTexture=>weave?.Texture;
  public void Initialize(SourceRootBridge model){bridge=model;root=new GameObject("Temporary root bridge").transform;root.SetParent(transform,false);for(int i=0;i<12;i++){var go=new GameObject("Source root anchor "+i);go.transform.SetParent(root,false);nodes.Add(go.transform);}Present();}
  public void Present(){var b=bridge.State;root.gameObject.SetActive(b!=null);if(b==null){last=null;return;}if(ReferenceEquals(last,b))return;last=b;if(weave==null)weave=new NativeRootWeave(root);double dx=b.to.x-b.from.x,dz=b.to.z-b.from.z;float yaw=(float)(Math.Atan2(dx,dz)+Math.PI/2)*Mathf.Rad2Deg;for(int i=0;i<12;i++){var node=nodes[i];node.localPosition=WorldCoordinates.ToUnity(new Vector3((float)(b.from.x+dx*i/11),(float)((b.followsBanks?b.from.y+(b.to.y-b.from.y)*i/11:Math.Max(b.from.y,b.to.y))+.05),(float)(b.from.z+dz*i/11)));node.localRotation=Quaternion.AngleAxis(-yaw,Vector3.up)*Quaternion.AngleAxis(90,Vector3.forward);node.localScale=new Vector3(1,2.2f,1);}weave.Present(b);}
  void OnDestroy(){weave?.Dispose();}
 }
}
