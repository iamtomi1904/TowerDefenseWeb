using UnityEngine;
namespace Fixcel25D {
 // Only transient meshes/materials/GameObjects owned by this runtime are passed here.
 public static class RuntimeObjects {
  public static void Release(Object value){if(!value)return;if(Application.isPlaying)Object.Destroy(value);else Object.DestroyImmediate(value);}
 }
}
