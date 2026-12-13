using System;using System.Collections;using UnityEngine;
namespace Fixcel25D{public sealed class PreviewPlayerProbe:MonoBehaviour{
 [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]static void StartProbe(){
  if(!Application.isEditor&&Array.IndexOf(Environment.GetCommandLineArgs(),"--fixcel-benchmark")>=0){
   Application.runInBackground=true;
   new GameObject("Frame benchmark").AddComponent<PreviewPlayerProbe>().StartCoroutine(Measure());
   return;
  }
  if(!Debug.isDebugBuild||Array.IndexOf(Environment.GetCommandLineArgs(),"--fixcel-preview-smoke")<0)return;new GameObject("Preview startup probe").AddComponent<PreviewPlayerProbe>().StartCoroutine(Run());}
 static IEnumerator Measure(){
  yield return null;
  var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
  try{
   game.StartWorld(-1,new WorldSave{seed=20261125,hero="lam"},false);
  }catch(Exception ex){Debug.LogException(ex);Application.Quit(4);yield break;}
  if(!game.Running||game.Slot!=-1){Application.Quit(5);yield break;}
  for(int i=0;i<18;i++)yield return null;
  var camera=game.World.Camera;
  var target=new RenderTexture(Screen.width,Screen.height,24);
  var pixel=new Texture2D(1,1,TextureFormat.RGBA32,false);
  camera.enabled=false;
  camera.targetTexture=target;
  void Render(){
   camera.Render();
   var old=RenderTexture.active;
   RenderTexture.active=target;
   pixel.ReadPixels(new Rect(target.width/2,target.height/2,1,1),0,0,false);
   RenderTexture.active=old;
  }
  foreach(string site in new[]{"spawn","L03","L04"}){
   if(site!="spawn")game.Teleport(Array.Find(game.World.Sites,s=>s.code==site));
   for(int i=0;i<8;i++){Render();yield return null;}
   var times=new double[30];
   double start=Time.realtimeSinceStartupAsDouble;
   for(int i=0;i<times.Length;i++){
    double before=Time.realtimeSinceStartupAsDouble;
    Render();
    times[i]=(Time.realtimeSinceStartupAsDouble-before)*1000;
    yield return null;
   }
   double elapsed=Time.realtimeSinceStartupAsDouble-start;
   Array.Sort(times);
   Debug.Log($"FIXCEL_BENCH site={site} lite={PixelPresentation.Lite} resolution={target.width}x{target.height} panel={game.Panel} fps={times.Length/elapsed:F1} renderMedianMs={times[15]:F1} renderP95Ms={times[28]:F1} rgb={ColorUtility.ToHtmlStringRGB(pixel.GetPixel(0,0))}");
  }
  camera.targetTexture=null;
  target.Release();
  Destroy(target);
  Destroy(pixel);
  Application.Quit(0);
 }
 static IEnumerator Run(){yield return null;var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();if(!game){Debug.LogError("FIXCEL_PLAYER_SMOKE_NO_GAME");Application.Quit(2);yield break;}bool failed=false;try{game.NewWorld(-1,20261125,"lam",true);}catch(Exception error){Debug.LogException(error);failed=true;}if(failed){Application.Quit(4);yield break;}yield return null;yield return new WaitForEndOfFrame();if(!game.Running||game.World==null||game.Hero==null){Debug.LogError("FIXCEL_PLAYER_SMOKE_NOT_READY");Application.Quit(3);yield break;}Debug.Log("FIXCEL_PLAYER_SMOKE_READY test-no-save world/hero/render-frame");Application.Quit(0);}
}}
