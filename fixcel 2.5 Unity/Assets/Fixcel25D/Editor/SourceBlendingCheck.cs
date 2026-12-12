using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class SourceBlendingCheck {
  public static void Run(){int checkedCount=0,additive=0;
   foreach(int seed in new[]{20261125,42,701}){var root=new GameObject("Source blend check");try{var scene=root.AddComponent<ExactScene>();scene.Load(seed);foreach(var site in scene.Reference.sites)foreach(var source in site.meshes){if(!source.transparent||source.customShader||!string.IsNullOrEmpty(source.effect?.kind)||(source.blending!=1&&source.blending!=2))continue;if(source.materialType!="MeshBasicMaterial"&&source.materialType!="MeshStandardMaterial"&&source.materialType!="MeshLambertMaterial")continue;
     var material=scene.CreateDynamicMaterial(source);try{if(!material.HasProperty("_DstBlend")||material.GetInt("_DstBlend")!=(source.blending==2?1:10))throw new Exception("Incorrect original blending "+site.id+" "+source.map+" shader="+material.shader.name);checkedCount++;if(source.blending==2)additive++;}finally{UnityEngine.Object.DestroyImmediate(material);}
    }}finally{UnityEngine.Object.DestroyImmediate(root);}}
   if(checkedCount<1000||additive<300)throw new Exception("Source blend check coverage too small: "+checkedCount+" additive="+additive);File.WriteAllText("Docs/source-blending-result.json","{\"materials\":"+checkedCount+",\"additive\":"+additive+",\"scope\":\"Annotated live source material bindings across three seeds; unmatched layers excluded\"}");Debug.Log("FIXCEL_SOURCE_BLENDING_PASSED materials="+checkedCount+" additive="+additive);RuntimeSmoke.Run();
  }
 }
}
