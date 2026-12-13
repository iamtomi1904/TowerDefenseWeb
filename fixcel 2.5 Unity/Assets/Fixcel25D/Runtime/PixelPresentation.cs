using UnityEngine;
namespace Fixcel25D {
 [ExecuteAlways,RequireComponent(typeof(Camera))] public sealed class PixelPresentation:MonoBehaviour {
  public static bool Lite, LowPower;
  public bool Bloom=true,Memory;Material material;
  void OnPreRender(){Shader.SetGlobalFloat("_FixcelLinearOutput",1);}
  void OnPostRender(){Shader.SetGlobalFloat("_FixcelLinearOutput",0);}
  [ImageEffectTransformsToLDR] void OnRenderImage(RenderTexture source,RenderTexture destination){Present(source,destination);}
  public void Present(RenderTexture source,RenderTexture destination){if(!material)material=new Material(Shader.Find("Hidden/Fixcel25D/PixelPost"));source.filterMode=FilterMode.Point;RenderTexture glow=null;if(Bloom&&!Lite){glow=RenderTexture.GetTemporary(Mathf.CeilToInt(source.width/2f),Mathf.CeilToInt(source.height/2f),0,RenderTextureFormat.ARGBHalf,RenderTextureReadWrite.Linear);glow.filterMode=FilterMode.Bilinear;Graphics.Blit(source,glow,material,0);}material.SetTexture("_GlowTex",glow?(Texture)glow:Texture2D.blackTexture);material.SetFloat("_Bloom",glow?.24f:0);material.SetFloat("_Memory",Memory?1:0);material.SetFloat("_GrainFrame",Memory?Mathf.Floor(Time.unscaledTime*10)%1024:0);material.SetFloat("_NightExposure",Shader.GetGlobalFloat("_FixcelNight"));Graphics.Blit(source,destination,material,1);if(glow)RenderTexture.ReleaseTemporary(glow);}
  void OnDisable(){Shader.SetGlobalFloat("_FixcelLinearOutput",0);}
  void OnDestroy(){RuntimeObjects.Release(material);}
 }
}
