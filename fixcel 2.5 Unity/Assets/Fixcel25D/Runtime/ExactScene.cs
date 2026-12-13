using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;
using UnityEngine;

namespace Fixcel25D
{
    [Serializable] public sealed class WebWaterEffect { public string kind;public float[] grid,lakeBounds; }
    [Serializable] public sealed class WebTextureSamplers { public int[] map,glow,normal; }
    [Serializable] public sealed class WebMeshReference
    {
        public bool beaconFlame;public int blending;public int templeBubble=-1;public bool runtimeOwned;public string mirrorKind;public int mirrorIndex=-1;public int focusMode;public CircleVisualEntry circleVisual;public string towerKind;public int towerIndicator=-1,towerMote=-1;
        public VillageActorData actor;public float[] actorCell,actorVertices,actorUV;public int[] actorIndices;public GroundedBuildingData building;public string furnitureId;public string name, geometry, map, glow, normal, kind, materialType;
        public int borderSeal;public float[] landmarkGlow;public float[] normalSamples,normalScale,normalUvMatrix;public float roughness=1,metalness;public int side,layerMask;public bool castShadow,receiveShadow;public float[] matrix, color, emission, uvMatrix;
        public float emissionPower, opacity, alphaTest;
        public bool canalWater;public bool buildingWindows;public bool civicLamp;public bool fog;public bool visible, transparent, depthWrite, customShader, vertexColors;
        public WebWaterEffect effect;
        public WebTextureSamplers samplers;
        public WebBounds vertexBounds;
    }
    [Serializable] public sealed class WebBounds { public float[] min, max; }
    [Serializable] public sealed class WebSiteReference { public string id; public float x, z; public WebMeshReference[] meshes; public WebBounds bounds; }
    [Serializable] public sealed class WebCollider { public float x, z, radius; }
    [Serializable] public sealed class WebCameraReference {public float[] normal;}
    [Serializable] public sealed class WebSceneReference { public WebCameraReference sourceCamera;public int seed,geometryStride; public WebSiteReference[] sites; public WebCollider[] colliders; }

    /// <summary>Loads actual web geometry and transforms at unit scale. No per-kind rescaling or guessed anchors.</summary>
    public sealed class ExactScene : MonoBehaviour
    {
        public WebSceneReference Reference { get; private set; }
        public readonly FallsEffectState Falls = new FallsEffectState();
        public void UpdateEffects(float hour,float dt=0,int day=1,double survivalElapsed=double.NaN){Shader.SetGlobalFloat("_FixcelBeaconLightActive",0);Shader.SetGlobalFloat("_FixcelStoryFullMoon",LunarRules.FullMoon(day,hour)?1:0);Shader.SetGlobalFloat("_FixcelBuildingWindows",hour>=18&&hour<23?1:0);Shader.SetGlobalFloat("_FixcelCivicNight",hour<6||hour>=18?1:0);for(int i=outdoorLamps.Count-1;i>=0;i--)if(!outdoorLamps[i])outdoorLamps.RemoveAt(i);else outdoorLamps[i].SetHour(hour);for(int i=beaconFlames.Count-1;i>=0;i--)if(!beaconFlames[i])beaconFlames.RemoveAt(i);else beaconFlames[i].Present(double.IsNaN(survivalElapsed)?RealmArtTime:survivalElapsed);Falls.Advance(hour,dt);Falls.Apply();Shader.SetGlobalFloat("_FixcelFountainTime",(float)RealmArtTime);Shader.SetGlobalFloat("_FixcelStoryTime",(float)RealmArtTime);Shader.SetGlobalFloat("_FixcelFountainNight",hour<6||hour>=18?1:0);for(int i=fountains.Count-1;i>=0;i--)if(!fountains[i])fountains.RemoveAt(i);else fountains[i].SetTime(RealmArtTime,hour);Shader.SetGlobalFloat("_FixcelLandmarkNight",1-Mathf.Max(0,Mathf.Sin((hour-6)/12*Mathf.PI)));}
        void LateUpdate(){var world=GetComponent<PixelWorld>();if(world&&!world.Owner)world.Owner=FindAnyObjectByType<PixelGame>();var owner=world?world.Owner:null;if(owner==null||!owner.Running||owner.State==null||owner.Movement==null){HideOutdoorLights();return;}foreach(var lamp in outdoorLamps)if(lamp)lamp.SetPlayerState(owner,owner.State.hour);}
        public void HideOutdoorLights(){foreach(var lamp in outdoorLamps)if(lamp)lamp.HidePlayerLights();Shader.SetGlobalInt("_FixcelOutdoorPointCount",0);}
        public int UnsupportedEffects { get; private set; }
        // The web export includes some effect meshes as inactive snapshot objects. They are
        // not rendered by the source at export time, so track them separately from effects
        // that would actually be missing in the current captured state.
        public int InactiveCustomShaderSnapshots { get; private set; }
        public int SourceMeshCount { get; private set; }
        readonly List<NativeBeaconFlame> beaconFlames=new List<NativeBeaconFlame>();
        readonly List<NativeOutdoorLamps> outdoorLamps=new List<NativeOutdoorLamps>();
        readonly List<NativeMoonFountain> fountains=new List<NativeMoonFountain>();
        readonly List<NativeVillageActors> actorGroups=new List<NativeVillageActors>();
        readonly List<NativeGroundedBuilding> buildings=new List<NativeGroundedBuilding>();
        readonly Dictionary<string, GameObject> live = new Dictionary<string, GameObject>();
        readonly Dictionary<string, Texture2D> sampledTextures = new Dictionary<string, Texture2D>();
        readonly Dictionary<string, Material> materials = new Dictionary<string, Material>();
        readonly Dictionary<string, GeometryData> geometry = new Dictionary<string, GeometryData>();
        sealed class GeometryData { public Vector3[] vertices,normals; public Vector2[] uv; public Color[] colors; public int[] indices; }
        sealed class Batch
        {
            public Material material;
            public bool castShadow, receiveShadow;
            public readonly List<Vector3> vertices = new List<Vector3>();
            public readonly List<Vector3> normals = new List<Vector3>();
            public readonly List<Vector3> anchors = new List<Vector3>();
            public readonly List<Vector2> uv = new List<Vector2>();
            public readonly List<Vector2> normalUv = new List<Vector2>();
            public readonly List<Color> colors = new List<Color>();
            public readonly List<Vector3> emission = new List<Vector3>();
            public readonly List<int> indices = new List<int>();
        }
        public bool Load(int seed)
        {
            return LoadFile("ExactScene/scene-" + seed + ".json");
        }
        public bool LoadFile(string file)
        {
            if(Reference!=null)throw new InvalidOperationException("Scene reference already loaded");
            if (!File.Exists(Path.Combine(Content.Root, file))) return false;
            return LoadReference(Content.Json<WebSceneReference>(file));
        }
        public bool LoadReference(WebSceneReference reference,bool applyWorldMetadata=true)
        {
            if(Reference!=null)throw new InvalidOperationException("Scene reference already loaded");
            Shader.SetGlobalInt("_FixcelVillageFocusCount",0);Reference = reference;if(applyWorldMetadata){NativeMythicStructures.ApplyMetadata(Reference);NativeGardenEffects.ApplyMetadata(Reference);NativeMeadowSwarm.ApplyMetadata(Reference);NativeFallsAccess.ApplyMetadata(Reference);NativeOldBridge.ApplyMetadata(Reference);NativeMotherParticles.ApplyMetadata(Reference);NativeMotherTree.ApplyMetadata(Reference);NativeMoonGate.ApplyMetadata(Reference);NativeBeaconFlame.ApplyMetadata(Reference);NativeRootLamps.ApplyMetadata(Reference);NativeTempleWater.ApplyMetadata(Reference);NativePurifyPillarView.ApplyMetadata(Reference);NativeMirrorView.ApplyMetadata(Reference);NativeTowerPuzzleView.ApplyMetadata(Reference);NativeStoneCircleView.ApplyMetadata(Reference);NativeSourceFocus.ApplyMetadata(Reference);}
            foreach(var site in Reference.sites)foreach(var mesh in site.meshes)if(mesh.map.EndsWith("/lm_border_gate.png"))mesh.borderSeal=site.id=="L16N"?1:site.id=="L16S"?2:site.id=="L16W"?3:site.id=="L16E"?4:0;
            foreach (var site in Reference.sites) foreach (var mesh in site.meshes)
            {
                SourceMeshCount++;
                if (!mesh.customShader) continue;
                if (!mesh.visible) { InactiveCustomShaderSnapshots++; continue; }
                if (!SupportedEffect(mesh)) UnsupportedEffects++;
            }
            return true;
        }
        public void RebuildSite(string id){if(live.TryGetValue(id,out var root)){ReleaseSite(root);live.Remove(id);}}
        public bool SetSiteAssetVisible(string id,string mapSuffix,bool visible){if(Reference?.sites==null||string.IsNullOrEmpty(mapSuffix))return false;var site=Array.Find(Reference.sites,s=>s.id==id);if(site?.meshes==null)return false;bool changed=false;foreach(var mesh in site.meshes)if(mesh!=null&&(mesh.map??"").EndsWith(mapSuffix,StringComparison.Ordinal)&&mesh.visible!=visible){mesh.visible=visible;changed=true;}if(changed&&live.TryGetValue(id,out var root)){ReleaseSite(root);live[id]=BuildSite(site);}return changed;}
        public void Stream(Vector3 webPosition)
        {
            if (Reference == null) return;
            foreach (var site in Reference.sites)
            {
                float rx = site.bounds.min == null || site.bounds.max == null ? 100 : Mathf.Max(Mathf.Abs(site.bounds.max[0] - site.x), Mathf.Abs(site.bounds.min[0] - site.x));
                float rz = site.bounds.min == null || site.bounds.max == null ? 100 : Mathf.Max(Mathf.Abs(site.bounds.max[2] - site.z), Mathf.Abs(site.bounds.min[2] - site.z));
                bool near = Mathf.Abs(webPosition.x - site.x) <= rx + 100 && Mathf.Abs(webPosition.z - site.z) <= rz + 100;
                if (near && !live.ContainsKey(site.id)) live[site.id] = BuildSite(site);
                else if (!near && live.TryGetValue(site.id, out var old)) { ReleaseSite(old); live.Remove(site.id); }
            }
        }
        GeometryData Geometry(string path)
        {
            if (geometry.TryGetValue(path, out var saved)) return saved;
            using (var reader = new BinaryReader(File.OpenRead(Path.Combine(Content.Root, path))))
            {
                int vertices = reader.ReadInt32(), indices = reader.ReadInt32();
                if (vertices < 0 || vertices > 1000000 || indices < 0 || indices > 6000000) throw new InvalidDataException("Invalid source geometry size: " + path);
                var data = new GeometryData { vertices = new Vector3[vertices], normals = new Vector3[vertices], uv = new Vector2[vertices], colors = new Color[vertices], indices = new int[indices] };
                for (int i = 0; i < vertices; i++)
                {
                    data.vertices[i] = new Vector3(reader.ReadSingle(), reader.ReadSingle(), reader.ReadSingle());
                    data.uv[i] = new Vector2(reader.ReadSingle(), reader.ReadSingle());
                    data.colors[i] = new Color(reader.ReadSingle(), reader.ReadSingle(), reader.ReadSingle(), 1);
                    data.normals[i]=Reference.geometryStride>=11?new Vector3(reader.ReadSingle(),reader.ReadSingle(),reader.ReadSingle()):Vector3.forward;
                }
                for (int i = 0; i < indices; i++) data.indices[i] = reader.ReadInt32();
                if (reader.BaseStream.Position != reader.BaseStream.Length) throw new InvalidDataException("Source geometry stride mismatch: " + path);
                geometry.Add(path, data); return data;
            }
        }
        static Matrix4x4 Matrix(float[] elements)
        {
            if (elements == null || elements.Length != 16) throw new InvalidDataException("Missing source world matrix");
            var m = new Matrix4x4(); for (int row = 0; row < 4; row++) for (int col = 0; col < 4; col++) m[row, col] = elements[col * 4 + row]; return m;
        }
        static string SamplerKey(int[] wrap)=>wrap==null?"1001,1001":string.Join(",",wrap);
        public static TextureWrapMode WrapMode(int source)=>source==1000?TextureWrapMode.Repeat:source==1002?TextureWrapMode.Mirror:TextureWrapMode.Clamp;
        Texture2D SampledTexture(string path,int[] wrap,Texture2D fallback,bool linear=false)
        {
            var original=Content.Texture(path,linear);if(!original)return fallback;
            if(wrap==null||wrap.Length!=2||wrap[0]==1001&&wrap[1]==1001)return original;
            string key=(linear?"L:":"C:")+path+"|"+SamplerKey(wrap);
            if(sampledTextures.TryGetValue(key,out var saved))return saved;
            // Never mutate Content's shared texture: another material can use the same image with different wrapping.
            var copy=UnityEngine.Object.Instantiate(original);copy.name=original.name;
            copy.wrapModeU=WrapMode(wrap[0]);copy.wrapModeV=WrapMode(wrap[1]);sampledTextures.Add(key,copy);return copy;
        }
        static bool SupportedEffect(WebMeshReference mesh)=>mesh.effect?.kind=="moonGateBeam"||mesh.effect?.kind=="moonGateHalo"||mesh.effect?.kind=="towerRelicHalo";
        public Material CreateDynamicMaterial(WebMeshReference source){var material=new Material(Material(source));if(material.HasProperty("_SourceInstancedAnchor"))material.SetFloat("_SourceInstancedAnchor",0);if(material.HasProperty("_FocusAnchor"))material.SetVector("_FocusAnchor",WorldCoordinates.ToUnity(Matrix(source.matrix).GetColumn(3)));return material;}
        // Dynamic landmark cards retain the same exported world geometry as batches.
        public GameObject CreateDynamicObject(WebMeshReference source,Transform parent){
            var data=Geometry(source.geometry);var matrix=Matrix(source.matrix);var normalMatrix=matrix.inverse.transpose;var vertices=new Vector3[data.vertices.Length];var normals=new Vector3[vertices.Length];var colors=new Color[vertices.Length];var uv=new Vector2[vertices.Length];var normalUv=new Vector2[vertices.Length];var emission=new System.Collections.Generic.List<Vector3>();var tint=new Color(source.color[0],source.color[1],source.color[2],source.opacity);var e=new Vector3(source.emission[0],source.emission[1],source.emission[2])*source.emissionPower;
            for(int i=0;i<vertices.Length;i++){vertices[i]=WorldCoordinates.ToUnity(matrix.MultiplyPoint3x4(data.vertices[i]));normals[i]=WorldCoordinates.ToUnity(normalMatrix.MultiplyVector(data.normals[i]).normalized);colors[i]=(source.vertexColors?data.colors[i]:Color.white)*tint;colors[i].a=source.opacity;var v=data.uv[i];var m=source.uvMatrix;uv[i]=m==null?v:new Vector2(m[0]*v.x+m[3]*v.y+m[6],m[1]*v.x+m[4]*v.y+m[7]);m=source.normalUvMatrix;normalUv[i]=m==null?v:new Vector2(m[0]*v.x+m[3]*v.y+m[6],m[1]*v.x+m[4]*v.y+m[7]);emission.Add(e);}
            var indices=(int[])data.indices.Clone();for(int i=0;i<indices.Length;i+=3){int t=indices[i+1];indices[i+1]=indices[i+2];indices[i+2]=t;}var mesh=new Mesh{indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};mesh.vertices=vertices;mesh.normals=normals;mesh.colors=colors;mesh.uv=uv;mesh.SetUVs(1,emission);mesh.SetUVs(2,new System.Collections.Generic.List<Vector2>(normalUv));mesh.triangles=indices;mesh.RecalculateBounds();var go=new GameObject("Dynamic source: "+source.map);go.transform.SetParent(parent,false);go.AddComponent<MeshFilter>().sharedMesh=mesh;var renderer=go.AddComponent<MeshRenderer>();renderer.sharedMaterial=CreateDynamicMaterial(source);renderer.shadowCastingMode=source.castShadow?UnityEngine.Rendering.ShadowCastingMode.On:UnityEngine.Rendering.ShadowCastingMode.Off;renderer.receiveShadows=source.receiveShadow;return go;
        }

        public double RealmArtTime{get;private set;}
        public void UpdateActors(float dt){RealmArtTime+=Math.Max(0,dt);for(int i=actorGroups.Count-1;i>=0;i--)if(!actorGroups[i])actorGroups.RemoveAt(i);else actorGroups[i].Tick(dt,RealmArtTime);UpdateVillageFocus();}
        readonly List<Vector3> villageFocusPoints=new List<Vector3>(128);
        readonly Vector3[] villageNearestPoints=new Vector3[12];
        readonly double[] villageNearestDistances=new double[12];
        readonly Vector4[] villageFocusUniforms=new Vector4[12];
        void UpdateVillageFocus(){
            villageFocusPoints.Clear();
            foreach(var group in actorGroups)if(group){var labels=group.GetComponent<NativeNpcLabels>();if(labels)labels.FocusPoints(villageFocusPoints);group.FocusPoints(villageFocusPoints);}
            var world=GetComponent<PixelWorld>();
            var hero=world&&world.Camera?WorldCoordinates.ToWeb(world.Camera.transform.position)-PixelWorld.CameraOffset:Vector3.zero;
            int count=0;
            // Stable nearest-12 selection: equal-distance entries retain source order,
            // as with the previous LINQ OrderBy, without per-frame sorting allocations.
            foreach(var point in villageFocusPoints){
                double distance=WebMath.Hypot(point.x-hero.x,point.z-hero.z);
                int at=count;while(at>0&&distance<villageNearestDistances[at-1])at--;
                if(at>=12)continue;
                int last=Math.Min(count,11);for(int j=last;j>at;j--){villageNearestDistances[j]=villageNearestDistances[j-1];villageNearestPoints[j]=villageNearestPoints[j-1];}
                villageNearestDistances[at]=distance;villageNearestPoints[at]=point;count=Math.Min(12,count+1);
            }
            for(int i=0;i<count;i++){var p=WorldCoordinates.ToUnity(villageNearestPoints[i]);if(world&&world.Camera)p=world.Camera.worldToCameraMatrix.MultiplyPoint3x4(p);villageFocusUniforms[i]=new Vector4(p.x,p.y,p.z,1);}
            for(int i=count;i<12;i++)villageFocusUniforms[i]=Vector4.zero;
            Shader.SetGlobalInt("_FixcelVillageFocusCount",count);Shader.SetGlobalVectorArray("_FixcelVillageFocus",villageFocusUniforms);
        }
        public void FaceBuildings(Vector3 cameraWeb){for(int i=buildings.Count-1;i>=0;i--)if(!buildings[i])buildings.RemoveAt(i);else buildings[i].Refresh(cameraWeb);}
        public static bool UsesSourceLandmarkGlow(WebMeshReference source)=> (source.materialType=="MeshStandardMaterial"||source.materialType=="MeshLambertMaterial")&&source.landmarkGlow?.Length==5&&!source.runtimeOwned&&string.IsNullOrEmpty(source.circleVisual?.kind)&&string.IsNullOrEmpty(source.mirrorKind)&&string.IsNullOrEmpty(source.towerKind);
        Material Material(WebMeshReference source)
        {
            string effectKey=source.effect==null?"":source.effect.kind+"|"+string.Join(",",source.effect.grid??Array.Empty<float>())+"|"+string.Join(",",source.effect.lakeBounds??Array.Empty<float>());
            string key = source.borderSeal+"|"+UsesSourceLandmarkGlow(source)+"|"+string.Join(",",source.landmarkGlow??Array.Empty<float>())+"|"+source.blending+"|"+source.canalWater+"|"+source.buildingWindows+"|"+source.templeBubble+"|"+source.focusMode+"|"+source.civicLamp+"|"+source.materialType+"|"+source.roughness.ToString("R",System.Globalization.CultureInfo.InvariantCulture)+"|"+source.metalness.ToString("R",System.Globalization.CultureInfo.InvariantCulture)+"|"+string.Join(",",source.normalScale??Array.Empty<float>())+"|"+source.side+"|"+source.layerMask+"|"+source.fog+"|"+SamplerKey(source.samplers?.map)+"|"+SamplerKey(source.samplers?.glow)+"|"+SamplerKey(source.samplers?.normal)+"|"+effectKey+"|"+source.map + "|" + source.glow + "|" + source.normal + "|" + source.transparent + "|" + source.depthWrite + "|" + source.alphaTest.ToString("R", System.Globalization.CultureInfo.InvariantCulture);
            if (materials.TryGetValue(key, out var old)) return old;
            bool fountain=source.map.EndsWith("/village_moon_fountain.png");
            string shader=fountain?"Fixcel25D/MoonFountain":SupportedEffect(source)?"Fixcel25D/LandmarkLight":source.effect?.kind=="fallsWater"?"Fixcel25D/FallsWater":source.effect?.kind=="fallsPool"?"Fixcel25D/FallsPool":source.materialType=="MeshStandardMaterial"?(source.transparent?"Fixcel25D/ExactStandardTransparent":"Fixcel25D/ExactStandard"):source.materialType=="MeshLambertMaterial"?(source.transparent?"Fixcel25D/ExactLambertTransparent":"Fixcel25D/ExactLambert"):source.transparent?"Fixcel25D/ExactTransparent":"Fixcel25D/ExactOpaque";
            var m = new Material(Shader.Find(shader));if(m.HasProperty("_SourceFocusDither"))m.SetFloat("_SourceFocusDither",source.focusMode);if(m.HasProperty("_SourceInstancedAnchor"))m.SetFloat("_SourceInstancedAnchor",1);
            if(SupportedEffect(source)){m.SetFloat("_EffectKind",source.effect.kind=="moonGateBeam"?0:source.effect.kind=="moonGateHalo"?1:2);materials.Add(key,m);return m;}
            if(source.effect?.grid!=null&&source.effect.grid.Length==2)m.SetVector("_FallsGrid",new Vector4(source.effect.grid[0],source.effect.grid[1],0,0));
            if(source.effect?.lakeBounds!=null&&source.effect.lakeBounds.Length==4){var b=source.effect.lakeBounds;m.SetVector("_SilverLakeBounds",new Vector4(b[0],b[1],b[2],b[3]));}
            if(source.effect?.kind=="fallsWater"||source.effect?.kind=="fallsPool"){materials.Add(key,m);return m;}
            if(source.materialType=="MeshLambertMaterial"){m.SetFloat("_SourceSide",source.side);m.SetFloat("_FillPass",(source.layerMask&2)!=0?1:0);}
            if(fountain){m.SetTexture("_WaterMask",Content.Texture("openworld-art/farm-buildings/village_moon_fountain-water-mask.png"));m.SetTexture("_MetalMask",Content.Texture("openworld-art/farm-buildings/village_moon_fountain-metal-mask.png"));}
            if(source.materialType=="MeshStandardMaterial"){m.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);m.SetFloat("_Roughness",source.roughness);m.SetFloat("_Metalness",source.metalness);m.SetFloat("_HasNormalMap",string.IsNullOrEmpty(source.normal)?0:1);m.SetVector("_SourceNormalScale",new Vector4(source.normalScale[0],source.normalScale[1],0,0));m.SetFloat("_SourceSide",source.side);m.SetFloat("_FillPass",(source.layerMask&2)!=0?1:0);}
            m.mainTexture = SampledTexture(source.map,source.samplers?.map,Texture2D.whiteTexture);if(source.templeBubble>=0){m.SetFloat("_TempleFoam",2);m.SetFloat("_TempleBubbleIndex",source.templeBubble);}if(source.map.Contains("fx_rot_pool"))m.SetFloat("_TempleFoam",1);if(source.map.Contains("lm_mother_tree"))m.SetFloat("_MotherTree",1);if(source.map.EndsWith("/lm_sunken_shrine.png")){m.SetFloat("_TempleShrine",1);m.SetTexture("_TempleCleanTex",Content.Texture("openworld-art/origin-life/world/lm_sunken_shrine_clean.png"));m.SetTexture("_TempleCleanNormal",Content.Texture("openworld-art/origin-life/world/lm_sunken_shrine_clean-normal.png"));}
            m.SetTexture("_GlowTex", SampledTexture(source.glow,source.samplers?.glow,(source.materialType=="MeshLambertMaterial"||source.materialType=="MeshStandardMaterial")?Texture2D.whiteTexture:Texture2D.blackTexture));
            if(source.materialType!="MeshLambertMaterial")m.SetTexture("_NormalTex", SampledTexture(source.normal,source.samplers?.normal,Texture2D.normalTexture,true));
            if(source.canalWater&&m.HasProperty("_CanalWater"))m.SetFloat("_CanalWater",1);
            if(source.buildingWindows){if(m.HasProperty("_BuildingWindows"))m.SetFloat("_BuildingWindows",1);BuildingWindowRegions.Apply(m,source.map);}
            if(m.HasProperty("_CivicLamp"))m.SetFloat("_CivicLamp",source.civicLamp?1:0);
            if(m.HasProperty("_SourceAtlasFrames")){int frames=1,fps=0;if(source.map.EndsWith("/fx_moon_rays.png")){frames=6;fps=3;}else if(source.map.EndsWith("/fx_whisper_motes.png")){frames=6;fps=4;}else if(source.map.EndsWith("/fx_silver_foam.png")){frames=6;fps=12;}m.SetFloat("_SourceAtlasFrames",frames);m.SetFloat("_SourceAtlasFps",fps);}
            if(m.HasProperty("_MoonRay"))m.SetFloat("_MoonRay",source.map.EndsWith("/fx_moon_rays.png")?1:0);if(m.HasProperty("_BeaconWard"))m.SetFloat("_BeaconWard",source.map.EndsWith("/fx_beacon_safezone.png")?1:0);if(m.HasProperty("_DstBlend"))m.SetInt("_DstBlend",source.blending==2?1:10);if(m.HasProperty("_BorderSeal")){m.SetFloat("_BorderSeal",source.borderSeal);if(source.borderSeal>0){var tint=ColorUtility.TryParseHtmlString(source.borderSeal==1?"#b7e7f3":source.borderSeal==2?"#e9ad67":source.borderSeal==3?"#bc9bdf":"#8de4d9",out var color)?color.linear:Color.white;m.SetColor("_BorderSealTint",tint);}}if(m.HasProperty("_LandmarkGlowEnabled")){bool glow=UsesSourceLandmarkGlow(source);m.SetFloat("_LandmarkGlowEnabled",glow?1:0);if(glow){var g=source.landmarkGlow;m.SetVector("_LandmarkGlowLevels",new Vector4(g[0],g[1],0,0));m.SetVector("_LandmarkGlowColor",new Vector4(g[2],g[3],g[4],1));}}m.SetFloat("_SourceFog",source.fog?1:0);m.SetFloat("_Cutoff", source.alphaTest); m.SetInt("_ZWrite", source.depthWrite ? 1 : 0);
            materials.Add(key, m); return m;
        }
        GameObject BuildSite(WebSiteReference site)
        {
            var root = new GameObject("Web 1:1 - " + site.id); root.transform.SetParent(transform, false);
            if(site.id=="L03"){var lightRoot=new GameObject("Original village lamp light pools");lightRoot.transform.SetParent(root.transform,false);var lamps=lightRoot.AddComponent<NativeOutdoorLamps>();lamps.Initialize(Reference.seed);outdoorLamps.Add(lamps);}
            NativeBeaconFlame beacon=null;if(site.id=="L01"&&site.meshes.Any(m=>m.beaconFlame)){beacon=root.AddComponent<NativeBeaconFlame>();beacon.Initialize(GetComponent<PixelWorld>(),Reference.seed);beaconFlames.Add(beacon);}
            var batches = new Dictionary<(Material, int, int, bool, bool), Batch>();var actors=new List<WebMeshReference>();
            foreach (var source in site.meshes)
            {
                // A web shader must be ported explicitly. An untextured white rectangle is not a replacement effect.
                if(source.runtimeOwned||!string.IsNullOrEmpty(source.mirrorKind)||NativeTowerPuzzleView.IsDynamicSource(site.id,source)||!string.IsNullOrEmpty(source.circleVisual?.kind))continue;
                if(source.beaconFlame){beacon.Add(this,source,Array.IndexOf(site.meshes,source));continue;}
                if(source.name=="golden-music-notes"||source.name=="quest-books")continue;
                if ((!source.visible&&!SupportedEffect(source)) || source.customShader&&!SupportedEffect(source) || source.name.StartsWith("moon-garden:") || source.name=="moon-gate-falling-blossoms" || source.name.StartsWith("silver-lake:") || (site.id=="L22"||site.id=="L21")&&(source.name=="silver-dragonfly"||source.name=="white-butterfly"||source.name=="silver-lake-petals")) continue;
                if(source.map.EndsWith("/village_moon_fountain.png")){var go=new GameObject("Native moon fountain water and light");go.transform.SetParent(root.transform,false);var water=go.AddComponent<NativeMoonFountain>();water.Initialize(NativeGroundedBuilding.Matrix(source.matrix).GetColumn(3));fountains.Add(water);}
                if(!string.IsNullOrEmpty(source.actor?.id)){actors.Add(source);continue;}
                if(!string.IsNullOrEmpty(source.building?.art)){var go=new GameObject("Grounded building · "+source.building.art);go.transform.SetParent(root.transform,false);var building=go.AddComponent<NativeGroundedBuilding>();building.Initialize(this,source);buildings.Add(building);continue;}
                var data = Geometry(source.geometry); var matrix = Matrix(source.matrix);
                var normalMatrix=matrix.inverse.transpose;
                var center = matrix.MultiplyPoint3x4(Vector3.zero); var material = Material(source);
                var key = (material, Mathf.FloorToInt(center.x / 16), Mathf.FloorToInt(center.z / 16), source.castShadow, source.receiveShadow);
                if (!batches.TryGetValue(key, out var batch)) batches[key] = batch = new Batch { material = material, castShadow = source.castShadow, receiveShadow = source.receiveShadow };
                int offset = batch.vertices.Count;
                var tint = source.color == null ? Color.white : new Color(source.color[0], source.color[1], source.color[2], source.opacity);
                var emission = source.emission == null ? Vector3.zero : new Vector3(source.emission[0], source.emission[1], source.emission[2]) * source.emissionPower;
                var uvMatrix = source.uvMatrix;
                for (int i = 0; i < data.vertices.Length; i++)
                {
                    batch.vertices.Add(WorldCoordinates.ToUnity(matrix.MultiplyPoint3x4(data.vertices[i])));batch.anchors.Add(WorldCoordinates.ToUnity(center));
                    batch.normals.Add(WorldCoordinates.ToUnity(normalMatrix.MultiplyVector(data.normals[i]).normalized));
                    var uv = data.uv[i];
                    batch.uv.Add(uvMatrix == null ? uv : new Vector2(uvMatrix[0] * uv.x + uvMatrix[3] * uv.y + uvMatrix[6], uvMatrix[1] * uv.x + uvMatrix[4] * uv.y + uvMatrix[7]));
                    var normalUvMatrix=source.normalUvMatrix;batch.normalUv.Add(normalUvMatrix==null?uv:new Vector2(normalUvMatrix[0]*uv.x+normalUvMatrix[3]*uv.y+normalUvMatrix[6],normalUvMatrix[1]*uv.x+normalUvMatrix[4]*uv.y+normalUvMatrix[7]));
                    var c = (source.vertexColors ? data.colors[i] : Color.white) * tint; c.a = source.opacity; batch.colors.Add(c); batch.emission.Add(emission);
                }
                for (int i = 0; i < data.indices.Length; i += 3)
                {
                    // Reflecting Z reverses winding. Preserve the original visible surface.
                    batch.indices.Add(offset + data.indices[i]); batch.indices.Add(offset + data.indices[i + 2]); batch.indices.Add(offset + data.indices[i + 1]);
                }
            }
            if(actors.Count>0){var group=new GameObject("Native village actor atlas");group.transform.SetParent(root.transform,false);var view=group.AddComponent<NativeVillageActors>();view.Initialize(this,actors);actorGroups.Add(view);}
            foreach (var pair in batches)
            {
                var b = pair.Value; var go = new GameObject("Batch " + pair.Key.Item2 + "," + pair.Key.Item3); go.transform.SetParent(root.transform, false);
                var mesh = new Mesh { indexFormat = UnityEngine.Rendering.IndexFormat.UInt32 };
                mesh.SetVertices(b.vertices);mesh.SetNormals(b.normals); mesh.SetUVs(0, b.uv); mesh.SetColors(b.colors); mesh.SetUVs(1, b.emission);mesh.SetUVs(2,b.normalUv);mesh.SetUVs(3,b.anchors); mesh.SetTriangles(b.indices, 0); mesh.RecalculateBounds();
                go.AddComponent<MeshFilter>().sharedMesh = mesh; var renderer=go.AddComponent<MeshRenderer>();renderer.sharedMaterial = b.material;renderer.shadowCastingMode=b.castShadow?UnityEngine.Rendering.ShadowCastingMode.On:UnityEngine.Rendering.ShadowCastingMode.Off;renderer.receiveShadows=b.receiveShadow;
            }
            return root;
        }
        // Every bucket includes the neighboring margin for a movement tick.
        // Populate in source order because resolving overlapping circles is sequential.
        const int CellWidth=16, Margin=8;
        WebCollider[] indexedColliders;
        readonly Dictionary<Vector2Int,List<MotionCircle>> collisionCells=new();
        static int Cell(double v)=>(int)Math.Floor(v/CellWidth);
        List<MotionCircle> LocalCircles(double x,double z)
        {
            var source=Reference.colliders;
            if(indexedColliders!=source)
            {
                collisionCells.Clear();
                foreach(var c in source)
                {
                    var circle=new MotionCircle{x=c.x,z=c.z,radius=c.radius};
                    double extent=c.radius+Margin;
                    for(int i=Cell(c.x-extent);i<=Cell(c.x+extent);i++)
                    for(int j=Cell(c.z-extent);j<=Cell(c.z+extent);j++)
                    {
                        var key=new Vector2Int(i,j);
                        if(!collisionCells.TryGetValue(key,out var list))collisionCells[key]=list=new List<MotionCircle>();
                        list.Add(circle);
                    }
                }
                indexedColliders=source;
            }
            collisionCells.TryGetValue(new Vector2Int(Cell(x),Cell(z)),out var nearby);
            return nearby;
        }
        public void AppendMovementCircles(double x,double z,List<MotionCircle> result)
        {
            var nearby=LocalCircles(x,z);
            if(nearby!=null)result.AddRange(nearby);
        }
        public bool Blocked(Vector3 webPosition, float radius)
        {
            if (Reference?.colliders == null) return false;
            bool Touches(float x,float z,float r)
            {
                float dx=webPosition.x-x,dz=webPosition.z-z,sum=radius+r;
                return dx*dx+dz*dz<sum*sum;
            }
            if(radius>Margin)
            {
                foreach(var c in Reference.colliders)if(Touches(c.x,c.z,c.radius))return true;
                return false;
            }
            var nearby=LocalCircles(webPosition.x,webPosition.z);
            if(nearby!=null)foreach(var c in nearby)if(Touches((float)c.x,(float)c.z,(float)c.radius))return true;
            return false;
        }
        public (int meshes, int vertices, float maxError) ValidateDimensions(float tolerance = .0005f)
        {
            int meshes = 0, vertices = 0; float maxError = 0;
            foreach (var site in Reference.sites) foreach (var source in site.meshes)
            {
                if (source.vertexBounds?.min == null || source.vertexBounds.max == null) throw new InvalidDataException("Missing web dimension reference: " + site.id + "/" + source.name);
                var data = Geometry(source.geometry); var matrix = Matrix(source.matrix);
                var min = new Vector3(float.PositiveInfinity, float.PositiveInfinity, float.PositiveInfinity); var max = -min;
                foreach (var vertex in data.vertices)
                {
                    // Use the same conversion as the runtime renderer, then compare back in the source coordinate system.
                    var p = WorldCoordinates.ToWeb(WorldCoordinates.ToUnity(matrix.MultiplyPoint3x4(vertex)));
                    min = Vector3.Min(min, p); max = Vector3.Max(max, p); vertices++;
                }
                for (int axis = 0; axis < 3; axis++)
                {
                    float error = Mathf.Max(Mathf.Abs(min[axis] - source.vertexBounds.min[axis]), Mathf.Abs(max[axis] - source.vertexBounds.max[axis])); maxError = Mathf.Max(maxError, error);
                    if (error > tolerance || float.IsNaN(error)) throw new InvalidDataException("Web/Unity dimension mismatch: " + site.id + "/" + source.name + " axis=" + axis + " error=" + error);
                }
                meshes++;
            }
            return (meshes, vertices, maxError);
        }
        public (int samples,float maxError) VerifyNormals(){int samples=0;float max=0;if(Reference.geometryStride!=11)throw new InvalidDataException("Missing source geometry normals");foreach(var site in Reference.sites)foreach(var source in site.meshes){var data=Geometry(source.geometry);var matrix=Matrix(source.matrix).inverse.transpose;int[] indices={0,data.vertices.Length/2,data.vertices.Length-1};if(source.normalSamples==null||source.normalSamples.Length!=9)throw new InvalidDataException("Missing source normal samples");for(int i=0;i<3;i++){var normal=matrix.MultiplyVector(data.normals[indices[i]]).normalized;for(int axis=0;axis<3;axis++){float error=Mathf.Abs(normal[axis]-source.normalSamples[i*3+axis]);max=Mathf.Max(max,error);if(error>.0003f||float.IsNaN(error))throw new InvalidDataException("World normal differs: "+site.id+"/"+source.name+" error="+error);}samples++;}}return(samples,max);}
        void ReleaseSite(GameObject root) { foreach (var f in root.GetComponentsInChildren<MeshFilter>()) if (f.sharedMesh) RuntimeObjects.Release(f.sharedMesh); RuntimeObjects.Release(root); }
        public void ReleaseResources() { foreach (var site in live.Values) ReleaseSite(site); live.Clear(); foreach (var m in materials.Values) RuntimeObjects.Release(m); materials.Clear(); foreach(var texture in sampledTextures.Values)RuntimeObjects.Release(texture); sampledTextures.Clear(); geometry.Clear(); }
        void OnDestroy() { ReleaseResources(); }
    }
}















