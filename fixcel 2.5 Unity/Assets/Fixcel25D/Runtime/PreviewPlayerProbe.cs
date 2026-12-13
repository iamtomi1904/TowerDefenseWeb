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
  void ReadCenter(){
   var old=RenderTexture.active;
   RenderTexture.active=target;
   pixel.ReadPixels(new Rect(target.width/2,target.height/2,1,1),0,0,false);
   RenderTexture.active=old;
  }
  foreach(string site in new[]{"spawn","L03","L04"}){
   if(site!="spawn")game.Teleport(Array.Find(game.World.Sites,s=>s.code==site));
   for(int i=0;i<8;i++){camera.Render();yield return null;}
   ReadCenter();
   // Render every frame, synchronize once at the end instead of stalling the GPU per frame.
   const int frames=90;
   var intervals=new double[frames];
   double first=Time.realtimeSinceStartupAsDouble,previous=first;
   for(int i=0;i<frames;i++){
    camera.Render();
    yield return null;
    if(i==frames-1)ReadCenter();
    double now=Time.realtimeSinceStartupAsDouble;
    intervals[i]=(now-previous)*1000;
    previous=now;
   }
   Array.Sort(intervals);
   Debug.Log($"FIXCEL_BENCH_STREAM site={site} fps={frames/(previous-first):F1} medianMs={intervals[45]:F1} p95Ms={intervals[85]:F1}");
   var times=new double[30];
   double start=Time.realtimeSinceStartupAsDouble;
   for(int i=0;i<times.Length;i++){
    double before=Time.realtimeSinceStartupAsDouble;
    camera.Render();
    ReadCenter();
    times[i]=(Time.realtimeSinceStartupAsDouble-before)*1000;
    yield return null;
   }
   double elapsed=Time.realtimeSinceStartupAsDouble-start;
   Array.Sort(times);
   Debug.Log($"FIXCEL_BENCH site={site} lite={PixelPresentation.Lite} resolution={target.width}x{target.height} panel={game.Panel} fps={times.Length/elapsed:F1} renderMedianMs={times[15]:F1} renderP95Ms={times[28]:F1} rgb={ColorUtility.ToHtmlStringRGB(pixel.GetPixel(0,0))}");
  }
  // Sweep over two terrain boundaries and back, independent of input and monitor refresh.
  var origin=game.Position;
  int reusedBefore=game.World.TerrainReuseCount;
  var route=new double[360];
  var scene=game.World;
  scene.TrackStreaming=true;
  double routeStart=Time.realtimeSinceStartupAsDouble,lastFrame=routeStart;
  for(int i=0;i<route.Length;i++){
   scene.TreeMs=scene.FlowerMs=scene.SiteMs=scene.TerrainMs=0;
   float offset=Mathf.Min(i+1,route.Length-1-i)*.35f;
   game.PlaceMovement(origin.x+offset,origin.z);
   yield return null;
   camera.Render();
   if(i==route.Length-1)ReadCenter();
   double now=Time.realtimeSinceStartupAsDouble;
   route[i]=(now-lastFrame)*1000;
   if(route[i]>50)Debug.Log($"FIXCEL_HITCH frame={i} ms={route[i]:F1} trees={scene.TreeMs:F1} flowers={scene.FlowerMs:F1} sites={scene.SiteMs:F1} terrain={scene.TerrainMs:F1}");
   lastFrame=now;
  }
  Array.Sort(route);
  int reused=game.World.TerrainReuseCount-reusedBefore;
  Debug.Log($"FIXCEL_BENCH_ROUTE fps={route.Length/(lastFrame-routeStart):F1} p95Ms={route[341]:F1} worstMs={route[359]:F1} reused={reused} slow={Array.FindAll(route,ms=>ms>50).Length}");
  camera.targetTexture=null;
  target.Release();
  Destroy(target);
  Destroy(pixel);
  Application.Quit(0);
 }
 static IEnumerator Run(){yield return null;var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();if(!game){Debug.LogError("FIXCEL_PLAYER_SMOKE_NO_GAME");Application.Quit(2);yield break;}bool failed=false;try{game.NewWorld(-1,20261125,"lam",true);}catch(Exception error){Debug.LogException(error);failed=true;}if(failed){Application.Quit(4);yield break;}yield return null;yield return new WaitForEndOfFrame();if(!game.Running||game.World==null||game.Hero==null){Debug.LogError("FIXCEL_PLAYER_SMOKE_NOT_READY");Application.Quit(3);yield break;}Debug.Log("FIXCEL_PLAYER_SMOKE_READY test-no-save world/hero/render-frame");Application.Quit(0);}
}}
