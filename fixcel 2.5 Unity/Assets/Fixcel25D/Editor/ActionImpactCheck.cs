using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {public static class ActionImpactCheck {public static void Run(){var go=new GameObject("Impact lifecycle check");var camera=new GameObject("Impact camera").AddComponent<Camera>();
 var world=camera.gameObject.AddComponent<PixelWorld>();
 world.Camera=camera;
 var view=go.AddComponent<NativeActionImpact>();
 try{
 view.Initialize(world);view.Impact(Vector3.zero,"nature_coal");if(view.Count!=44||go.GetComponent<MeshFilter>().sharedMesh.vertexCount!=176)throw new Exception("Source impact particle count");view.Present(.11);if(view.Count!=36)throw new Exception("Glint expiry");view.Present(1);if(view.Count!=0||go.GetComponent<MeshFilter>().sharedMesh.vertexCount!=0)throw new Exception("Impact expiry");for(int i=0;i<30;i++)view.Impact(Vector3.zero,"nature_glow_mushroom");if(view.Count!=512)throw new Exception("Bounded particle pool");view.Clear();view.Present(0);if(view.Count!=0)throw new Exception("Transition clear");
 }finally{
  RuntimeObjects.Release(go);
  RuntimeObjects.Release(camera.gameObject);
 }
 File.WriteAllText("Docs/action-impact-result.json","{\"sourceParticleCount\":44,\"glintExpiry\":true,\"fullExpiry\":true,\"capacity\":512,\"clear\":true,\"visualAcceptance\":false}");Debug.Log("ACTION_IMPACT_PASSED count/expiry/pool/clear");}}}
