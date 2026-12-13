using System;
using System.IO;
using System.Collections.Generic;
using UnityEngine;
using Fixcel25D.WorldGeneration;
namespace Fixcel25D {
 public class PixelWorld:MonoBehaviour {
  public readonly Dictionary<string,Vector3> MovedNpcPositions=new Dictionary<string,Vector3>();bool interiorActive;public PixelGame Owner;public double Hour{get;set;}public bool InteriorActive{get=>interiorActive;set{interiorActive=value;if(value){Shader.SetGlobalFloat("_FixcelBeaconLightActive",0);Shader.SetGlobalInt("_FixcelTowerRelicPointCount",0);Exact?.HideOutdoorLights();}}}
  readonly SourceCameraFollow cameraFollow=new SourceCameraFollow();
  public static readonly Vector3 CameraOffset=new Vector3(-36.742346f,30,-36.742346f);
  public static readonly Vector3 ViewForward=WorldCoordinates.ToUnity(-CameraOffset).normalized;
  public NativeRain WeatherView;public NativeSky Sky;public NativeMoonPetals MoonPetals;public NativeSilverStags Stags;public NativeSilverLake SilverLake;public NativeFlowerField Flowers;public NativeForestView Forest;public ExactScene Exact;[NonSerialized] public NativeTerrainField Terrain;public MapInfo Info;public WorldData Data;public Camera Camera;public Site[] Sites;
  TerrainColors terrainColors;Texture2D groundAtlas,cliffAtlas,stoneAtlas;Material groundMaterial,waterMaterial,coverMaterial,shoreMaterial,lilyMaterial;WaterVisual waterVisual;GameObject waterPlane;readonly Dictionary<Vector2Int,GameObject> chunks=new Dictionary<Vector2Int,GameObject>();readonly Dictionary<Vector2Int,List<Placement>> cells=new Dictionary<Vector2Int,List<Placement>>();readonly Dictionary<string,GameObject> visible=new Dictionary<string,GameObject>();public readonly HashSet<string> Hidden=new HashSet<string>();Vector2Int last=new Vector2Int(int.MinValue,0);int lastRadius=-1;const int Chunk=14;
 public void Load(int seed){if(!GetComponent<BuildingGridOverlay>())gameObject.AddComponent<BuildingGridOverlay>();Info=Array.Find(Content.Json<MapList>("maps.json").maps,m=>m.seed==seed);if(Info==null)throw new Exception("Seed chưa được xuất: "+seed);Terrain=new NativeTerrainField(TerrainDefinition.Load(),seed);terrainColors=new TerrainColors(Terrain);Forest=gameObject.AddComponent<NativeForestView>();Forest.Initialize(Terrain);Flowers=gameObject.AddComponent<NativeFlowerField>();Flowers.Initialize(this);var tower=new SourceTowerTraversal(Content.Json<TowerTraversalData>("tower-traversal.json"));var dock=Forest.Generator.Dock;double towerGround=Terrain.GroundHeight(tower.Data.x,tower.Data.z);Terrain.PlatformHeight=(x,z,ground)=>dock!=null&&dock.Contains(x,z)?Math.Max(ground,dock.deck):tower.Height(x,z,towerGround);SilverLake=gameObject.AddComponent<NativeSilverLake>();SilverLake.Initialize(Terrain);MoonPetals=gameObject.AddComponent<NativeMoonPetals>();MoonPetals.Initialize(Terrain);Data=Content.Json<WorldData>("world-"+seed+".json");Data.placements=Array.FindAll(Data.placements,p=>!p.id.StartsWith("nature:"));Exact=gameObject.AddComponent<ExactScene>();if(!Exact.Load(seed))throw new Exception("Thiếu scene 1:1 từ web: "+seed);Sites=Content.Json<SiteList>("landmarks.json").sites;Stags=gameObject.AddComponent<NativeSilverStags>();Stags.Initialize(this);groundMaterial=new Material(Shader.Find("Fixcel25D/Terrain"));groundAtlas=GroundPixels.Create();groundMaterial.mainTexture=groundAtlas;stoneAtlas=GroundPixels.CreateStone();groundMaterial.SetTexture("_StoneTex",stoneAtlas);groundMaterial.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);cliffAtlas=GroundPixels.CreateCliff();groundMaterial.SetTexture("_CliffTex",cliffAtlas);groundMaterial.SetTexture("_ChapterAtlas",Content.Texture("openworld-art/v39/chapter-ground-atlas.png"));waterMaterial=new Material(Shader.Find("Fixcel25D/Water"));waterMaterial.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);var waterTexture=Content.Texture("water-surface.png");waterTexture.wrapMode=TextureWrapMode.Repeat;waterMaterial.mainTexture=waterTexture;shoreMaterial=new Material(Shader.Find("Fixcel25D/ShoreRipples"));waterVisual=Content.Json<WaterVisual>("water-visual.json");lilyMaterial=new Material(Shader.Find("Fixcel25D/ExactStandard"));lilyMaterial.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);lilyMaterial.SetTexture("_NormalTex",Content.Texture(waterVisual.normal));lilyMaterial.SetFloat("_HasNormalMap",string.IsNullOrEmpty(waterVisual.normal)?0:1);lilyMaterial.SetVector("_SourceNormalScale",new Vector4((float)waterVisual.normalScale[0],(float)waterVisual.normalScale[1],0,0));lilyMaterial.SetFloat("_SourceSide",waterVisual.side);lilyMaterial.SetFloat("_FillPass",1);lilyMaterial.SetFloat("_Roughness",(float)waterVisual.roughness);lilyMaterial.SetFloat("_Metalness",(float)waterVisual.metalness);lilyMaterial.mainTexture=Content.Texture(waterVisual.map);lilyMaterial.SetTexture("_GlowTex",Texture2D.blackTexture);lilyMaterial.SetFloat("_Cutoff",(float)waterVisual.alphaTest);waterPlane=new GameObject("Original player-following river surface");waterPlane.transform.SetParent(transform,false);var waterMesh=new Mesh();waterMesh.vertices=new[]{new Vector3(-120,0,-120),new Vector3(120,0,-120),new Vector3(120,0,120),new Vector3(-120,0,120)};waterMesh.triangles=new[]{0,2,1,0,3,2};waterMesh.RecalculateBounds();waterPlane.AddComponent<MeshFilter>().sharedMesh=waterMesh;waterPlane.AddComponent<MeshRenderer>().sharedMaterial=waterMaterial;coverMaterial=new Material(Shader.Find("Fixcel25D/GroundCover"));coverMaterial.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);foreach(var o in Data.placements){var key=Cell(o.x,o.z);if(!cells.TryGetValue(key,out var list))cells[key]=list=new List<Placement>();list.Add(o);}var go=new GameObject("Fixed 2.5D Camera");go.transform.SetParent(transform);Camera=go.AddComponent<Camera>();go.AddComponent<AudioListener>();Camera.orthographic=true;Camera.orthographicSize=15;Camera.nearClipPlane=.1f;Camera.farClipPlane=300;Camera.backgroundColor=new Color(.14f,.24f,.25f);Camera.transform.rotation=Quaternion.LookRotation(ViewForward);Camera.allowHDR=true;Camera.allowMSAA=false;go.AddComponent<PixelPresentation>();Sky=gameObject.AddComponent<NativeSky>();Sky.Initialize(Camera);WeatherView=gameObject.AddComponent<NativeRain>();WeatherView.Initialize();}
  Vector2Int Cell(float x,float z)=>new Vector2Int(Mathf.FloorToInt(x/(Info.tile*Chunk)),Mathf.FloorToInt(z/(Info.tile*Chunk)));
  public float Height(float x,float z)=>(float)Terrain.Height(x,z);
  public float Water(float x,float z)=>(float)Terrain.Water(x,z);
  public bool Swimming(Vector3 p)=>Water(p.x,p.z)>Height(p.x,p.z)+.95f;
  public void Refresh(Vector3 player,bool force=false){Shader.SetGlobalVector("_FixcelCoverFocus",new Vector4(player.x,player.z,0,0));int radius=MapStreaming.Radius(Camera.orthographicSize,Camera.aspect);var center=Cell(player.x,player.z);
  bool gradual=!force&&lastRadius==radius&&radius>=3&&(center-last).sqrMagnitude<=2;
  double started=Time.realtimeSinceStartupAsDouble;
  Forest.Stream(player,Hidden,force,radius,gradual);
  double trees=Time.realtimeSinceStartupAsDouble;
  Flowers.Stream(player,force,radius,Hour>=22||Hour<2);
  double flowers=Time.realtimeSinceStartupAsDouble;
  if(TrackStreaming){TreeMs+=(trees-started)*1000;FlowerMs+=(flowers-trees)*1000;}
  if(!force&&center==last&&radius==lastRadius){
   if(pendingTerrain.Count>0){
    var next=pendingTerrain.Peek();
    if(!Forest.IsStreamed(next)){
     double before=Time.realtimeSinceStartupAsDouble;
     Forest.EnsureChunk(next,Hidden);
     if(TrackStreaming)TreeMs+=(Time.realtimeSinceStartupAsDouble-before)*1000;
     if(!chunks.ContainsKey(next))return;
    }
    pendingTerrain.Dequeue();
    if(!chunks.ContainsKey(next))chunks[next]=AcquireTerrain(next);
   }
   return;
  }
  // Only defer the outer guard ring during adjacent steps. Warps, zoom changes
  // and explicit refreshes must make the whole scene available immediately.

  pendingTerrain.Clear();
  last=center;lastRadius=radius;Exact.Stream(player);
  if(TrackStreaming)SiteMs+=(Time.realtimeSinceStartupAsDouble-flowers)*1000;
  var wanted=new HashSet<Vector2Int>();var keep=new HashSet<string>();for(int z=-radius;z<=radius;z++)for(int x=-radius;x<=radius;x++){var k=center+new Vector2Int(x,z);wanted.Add(k);if(!chunks.ContainsKey(k)){
   if(gradual&&Math.Max(Math.Abs(x),Math.Abs(z))==radius)
   {
    // Reactivate cached ground before retiring the opposite row. Trees still stream gradually.
    if(spareTerrain.ContainsKey(k))chunks[k]=TakeOrBuildTerrain(k);
    pendingTerrain.Enqueue(k);
   }
   else chunks[k]=AcquireTerrain(k);
  }else if(!Forest.IsStreamed(k))pendingTerrain.Enqueue(k);
  if(cells.TryGetValue(k,out var list))foreach(var o in list){if(o.size<=0||Hidden.Contains(o.id)||o.id.StartsWith("lm:")||o.id.StartsWith("village:")||o.id.StartsWith("lunar:"))continue;keep.Add(o.id);if(!visible.ContainsKey(o.id)){var a=Content.Art(o.kind);var t=a==null?null:Content.Texture(a.path);if(!t)continue;var g=new GameObject(o.id);g.transform.SetParent(transform);g.transform.position=WorldCoordinates.ToUnity(o.Position);g.AddComponent<PixelSprite>().Setup(t,o.size,a.foot,Content.Texture(a.glow),o.flip);visible[o.id]=g;}}}foreach(var k in new List<Vector2Int>(chunks.Keys))if(!wanted.Contains(k)){RetireTerrain(k,chunks[k]);chunks.Remove(k);}foreach(var k in new List<string>(visible.Keys))if(!keep.Contains(k)){RuntimeObjects.Release(visible[k]);visible.Remove(k);}}
  // Two rows at the usual radius of three. Only immutable terrain meshes are retained.
  readonly Queue<Vector2Int> pendingTerrain=new Queue<Vector2Int>();
  const int SpareTerrainLimit=14;
  readonly Dictionary<Vector2Int,GameObject> spareTerrain=new Dictionary<Vector2Int,GameObject>();
  readonly LinkedList<Vector2Int> retirementOrder=new LinkedList<Vector2Int>();
  internal int TerrainReuseCount{get;private set;}
  internal bool TrackStreaming;
  internal double TreeMs,FlowerMs,SiteMs,TerrainMs;
  GameObject AcquireTerrain(Vector2Int key){
   double start=Time.realtimeSinceStartupAsDouble;
   Forest.EnsureChunk(key,Hidden);
   double ready=Time.realtimeSinceStartupAsDouble;
   if(TrackStreaming)TreeMs+=(ready-start)*1000;
   var result=TakeOrBuildTerrain(key);
   if(TrackStreaming)TerrainMs+=(Time.realtimeSinceStartupAsDouble-ready)*1000;
   return result;
  }
  GameObject TakeOrBuildTerrain(Vector2Int key){
   if(!spareTerrain.TryGetValue(key,out var root))return MakeChunk(key);
   retirementOrder.Remove(key);
   spareTerrain.Remove(key);
   TerrainReuseCount++;
   root.SetActive(true);
   return root;
  }
  static void ReleaseTerrain(GameObject root){
   if(!root)return;
   foreach(var filter in root.GetComponentsInChildren<MeshFilter>(true))
    if(filter.sharedMesh)RuntimeObjects.Release(filter.sharedMesh);
   RuntimeObjects.Release(root);
  }
  void RetireTerrain(Vector2Int key,GameObject root){
   root.SetActive(false);
   spareTerrain.Add(key,root);
   retirementOrder.AddLast(key);
   if(spareTerrain.Count<=SpareTerrainLimit)return;
   var oldest=retirementOrder.First.Value;
   retirementOrder.RemoveFirst();
   ReleaseTerrain(spareTerrain[oldest]);
   spareTerrain.Remove(oldest);
  }
  public void RefreshRiverTerrain(double x,double z,double halfWidth,double halfDepth){
   double tile=Terrain.Settings.tileSize;
   int Cell(double v)=>(int)System.Math.Floor(v/(Chunk*tile));
   for(int ix=Cell(x-halfWidth-tile);ix<=Cell(x+halfWidth+tile);ix++)
    for(int iz=Cell(z-halfDepth-tile);iz<=Cell(z+halfDepth+tile);iz++){
     var key=new Vector2Int(ix,iz);
     if(spareTerrain.Remove(key,out var cached)){
      retirementOrder.Remove(key);
      ReleaseTerrain(cached);
     }
     if(!chunks.TryGetValue(key,out var active))continue;
     chunks[key]=MakeChunk(key);
     active.SetActive(false);
     ReleaseTerrain(active);
    }
  }
  GameObject MakeChunk(Vector2Int key){var go=new GameObject("Terrain "+key);go.transform.SetParent(transform);NativeTerrainMesh.Build(Terrain,key.x,key.y,Chunk,go.transform,groundMaterial,waterMaterial);var cover=NativeGroundCover.DryCover(Terrain,key.x,key.y,Chunk,(x,z)=>Forest.HasGroundProp(key,x,z));if(cover.Count>0){var g=new GameObject("Original ground cover");g.transform.SetParent(go.transform,false);g.AddComponent<MeshFilter>().sharedMesh=NativeGroundCover.Build(cover);g.AddComponent<MeshRenderer>().sharedMaterial=coverMaterial;}var shores=NativeWaterDetail.Shores(Terrain,key.x,key.y,Chunk);if(shores.Count>0){var g=new GameObject("Original shore ripples");g.transform.SetParent(go.transform,false);g.AddComponent<MeshFilter>().sharedMesh=NativeWaterDetail.ShoreMesh(shores,Terrain.Settings.waterLevel);g.AddComponent<MeshRenderer>().sharedMaterial=shoreMaterial;}var leaves=NativeWaterDetail.Leaves(Terrain,key.x,key.y,Chunk);if(leaves.Count>0){var g=new GameObject("Original floating lily batch");g.transform.SetParent(go.transform,false);g.AddComponent<MeshFilter>().sharedMesh=NativeWaterDetail.LeafMesh(leaves,Terrain.Settings.waterLevel,waterVisual);g.AddComponent<MeshRenderer>().sharedMaterial=lilyMaterial;}return go;}
  public Placement Nearest(Vector3 p,float radius=5){Placement best=null;float distance=radius;
   void Check(Placement o){
    if(Mathf.Abs(o.x-p.x)>=distance||Mathf.Abs(o.z-p.z)>=distance)return;
    if(Hidden.Contains(o.id)||string.IsNullOrEmpty(o.resource)&&string.IsNullOrEmpty(o.site)&&string.IsNullOrEmpty(o.building))return;float d=Vector2.Distance(new Vector2(p.x,p.z),new Vector2(o.x,o.z));if(d<distance){distance=d;best=o;}}
   foreach(var o in Data.placements)Check(o);Forest.FindNearby(p,ref distance,ref best,Hidden);return best;}
  public bool Blocked(Vector3 p,float radius)=>Exact.Blocked(p,radius)||Forest.Blocked(p,radius,Hidden);

  public void Follow(Vector3 player,float dt=0){var focus=WorldCoordinates.ToUnity(player);Shader.SetGlobalVector("_FixcelFocusHero",new Vector4(focus.x,focus.y,focus.z,1));Shader.SetGlobalFloat("_FixcelRiverTime",Time.time);waterPlane.transform.position=WorldCoordinates.ToUnity(new Vector3(player.x,(float)Terrain.Settings.waterLevel+Mathf.Sin(Time.time*1.4f)*.03f,player.z));Camera.orthographicSize=Mathf.Clamp(Camera.orthographicSize-Input.mouseScrollDelta.y*1.2f,7.5f,(float)MapStreaming.MaxZoom(Camera.aspect));cameraFollow.Advance(player,dt);Camera.transform.position=WorldCoordinates.ToUnity(cameraFollow.Eye);Camera.transform.LookAt(WorldCoordinates.ToUnity(cameraFollow.Target));Exact.FaceBuildings(WorldCoordinates.ToWeb(Camera.transform.position));var shake=cameraFollow.AdvanceImpact(dt);Camera.transform.position+=Camera.transform.rotation*new Vector3(shake.x,shake.y,0);}
  public void CameraImpact(float strength=.08f)=>cameraFollow.TriggerImpact(strength);
  void OnDestroy(){foreach(var spare in spareTerrain.Values)ReleaseTerrain(spare);foreach(var chunk in chunks.Values)foreach(var c in chunk.GetComponentsInChildren<MeshFilter>())if(c.sharedMesh)RuntimeObjects.Release(c.sharedMesh);if(stoneAtlas)RuntimeObjects.Release(stoneAtlas);if(cliffAtlas)RuntimeObjects.Release(cliffAtlas);if(groundAtlas)RuntimeObjects.Release(groundAtlas);if(groundMaterial)RuntimeObjects.Release(groundMaterial);if(waterMaterial)RuntimeObjects.Release(waterMaterial);if(coverMaterial)RuntimeObjects.Release(coverMaterial);if(shoreMaterial)RuntimeObjects.Release(shoreMaterial);if(lilyMaterial)RuntimeObjects.Release(lilyMaterial);if(waterPlane){var f=waterPlane.GetComponent<MeshFilter>();if(f.sharedMesh)RuntimeObjects.Release(f.sharedMesh);}}
 }
}

