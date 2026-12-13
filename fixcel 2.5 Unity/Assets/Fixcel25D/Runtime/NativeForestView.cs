using System;
using System.Collections.Generic;
using UnityEngine;
using Fixcel25D.WorldGeneration;

namespace Fixcel25D
{
    /// <summary>Streams original 28-unit forest chunks. Every card uses the web template's dimensions, pivot and atlas UVs.</summary>
    public sealed class NativeForestView : MonoBehaviour
    {
        public NativeForestGenerator Generator { get; private set; }
        public double HarvestRadius(string id)=>liveColliderRadii.TryGetValue(id,out var radius)?radius:0;
        public readonly Dictionary<string, Placement> Props = new Dictionary<string, Placement>();
        readonly Dictionary<Vector2Int, Chunk> chunks = new Dictionary<Vector2Int, Chunk>();
        readonly Dictionary<string,ForestMaterialData> sourceMaterials=new Dictionary<string,ForestMaterialData>();
        readonly Dictionary<string, Material> materials = new Dictionary<string, Material>();
        readonly Dictionary<string, Material> shadowMaterials = new Dictionary<string, Material>();
        readonly Dictionary<string, float> liveColliderRadii = new Dictionary<string, float>();
        readonly Dictionary<string, double> colliderRadii = new Dictionary<string, double>();
        Vector2Int last = new Vector2Int(int.MinValue, int.MinValue);
        const int ChunkSize = 28; int lastRadius=-1;
        sealed class Chunk {
            public readonly List<Placement> nearbyProps=new();
            public float left=float.PositiveInfinity,right=float.NegativeInfinity,back=float.PositiveInfinity,front=float.NegativeInfinity;
            public bool shadowsVisible = true;
            public float minX=float.PositiveInfinity,minZ=float.PositiveInfinity;
            public float maxX=float.NegativeInfinity,maxZ=float.NegativeInfinity;
            public void Include(Placement prop,float radius)
            {
                nearbyProps.Add(prop);
                left=Math.Min(left,prop.x);right=Math.Max(right,prop.x);
                back=Math.Min(back,prop.z);front=Math.Max(front,prop.z);
                if(radius<=0)return;
                minX=Math.Min(minX,prop.x-radius);
                maxX=Math.Max(maxX,prop.x+radius);
                minZ=Math.Min(minZ,prop.z-radius);
                maxZ=Math.Max(maxZ,prop.z+radius);
            }
            public readonly HashSet<string> suppressed = new HashSet<string>();
            public bool VisibilityChanged(HashSet<string> hidden)
            {
                foreach (var prop in props)
                    if (hidden.Contains(prop.id) != suppressed.Contains(prop.id)) return true;
                return false;
            }
            public GameObject root; public List<GeneratedProp> props; public readonly List<GameObject> shadows = new List<GameObject>(); }
        sealed class Batch
        {
            public readonly List<Vector3> vertices = new List<Vector3>();
            public readonly List<Vector2> uv = new List<Vector2>();public readonly List<Vector2> normalUv=new List<Vector2>(),shape=new List<Vector2>();public readonly List<Vector3> emission=new List<Vector3>();
            public readonly List<Color> colors = new List<Color>();
            public readonly List<int> triangles = new List<int>();
            public readonly List<Vector3> anchors = new List<Vector3>();
            public float maxCardRadius;
        }
        public void Initialize(NativeTerrainField terrain)
        {
            Generator = new NativeForestGenerator(terrain, ForestDefinition.Load());foreach(var source in Content.Json<ForestMaterialList>("forest-materials.json").entries)sourceMaterials[source.id]=source;Shader.SetGlobalFloat("_FixcelForestWind",.8f);
            foreach (var rule in Generator.Definition.rules) colliderRadii[rule.kind] = rule.colliderRadius;
        }
        Material Material(ForestVisual visual)
        {
            if (materials.TryGetValue(visual.id, out var existing)) return existing;
            var map = Content.Texture(visual.map); if (!map) throw new InvalidOperationException("Missing original forest image: " + visual.map);
            var source=sourceMaterials[visual.id];if(source.materialType!="MeshStandardMaterial"||source.motion>1.5f)throw new InvalidOperationException("Unsupported source forest material "+visual.id);var m = new Material(Shader.Find("Fixcel25D/ExactStandard"));m.mainTexture=map;m.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);m.SetFloat("_Roughness",source.roughness);m.SetFloat("_Metalness",source.metalness);m.SetFloat("_SourceSide",source.side);m.SetFloat("_FillPass",1);m.SetFloat("_SourceFocusDither",source.focus);m.SetFloat("_SourceInstancedAnchor",1);m.SetFloat("_SourceSpriteMotion",source.motion);m.SetFloat("_HasNormalMap",string.IsNullOrEmpty(visual.normal)?0:1);m.SetVector("_SourceNormalScale",new Vector4((float)source.normalScale[0],(float)source.normalScale[1],0,0));m.SetFloat("_SourceFog",1);
            m.SetTexture("_GlowTex", Texture2D.whiteTexture); m.SetTexture("_NormalTex", Content.Texture(visual.normal) ?? Texture2D.normalTexture);
            m.SetFloat("_Cutoff", (float)visual.alphaTest); m.SetInt("_ZWrite", 1);
            materials[visual.id] = m; return m;
        }
        // Ground cover uses every generated prop, including those hidden by gameplay.
        internal bool HasGroundProp(Vector2Int key,double x,double z)
        {
            if(!chunks.TryGetValue(key,out var chunk))
                throw new InvalidOperationException("Stream forest before terrain "+key);
            foreach(var prop in chunk.props)
            {
                double dx=prop.x-x,dz=prop.z-z,r=Math.Max(.75,prop.spacing*.3);
                if(dx*dx+dz*dz<r*r)return true;
            }
            return false;
        }
        public void Stream(Vector3 webPosition, HashSet<string> hidden, bool force = false, int radius = 2, bool deferOuter = false)
        {
            var center = new Vector2Int(Mathf.FloorToInt(webPosition.x / ChunkSize), Mathf.FloorToInt(webPosition.z / ChunkSize));
            if (!force && center == last && radius==lastRadius) return; last = center;lastRadius=radius;
            var wanted = new HashSet<Vector2Int>();
            for (int z = -radius; z <= radius; z++) for (int x = -radius; x <= radius; x++) wanted.Add(center + new Vector2Int(x, z));
            foreach (var key in new List<Vector2Int>(chunks.Keys)) if (!wanted.Contains(key)) { Remove(chunks[key]); chunks.Remove(key); }
            // Match the web's near-first chunk scheduling; generation is independent of this order.
            var ordered = new List<Vector2Int>(wanted); ordered.Sort((a, b) => { int d = (a - center).sqrMagnitude.CompareTo((b - center).sqrMagnitude); return d != 0 ? d : a.y != b.y ? a.y.CompareTo(b.y) : a.x.CompareTo(b.x); });
            foreach (var key in ordered)
            {
                if (chunks.TryGetValue(key, out var chunk))
                {
                    if (force && chunk.VisibilityChanged(hidden)) { ReleaseGeometry(chunk.root); Build(chunk,key,hidden); }
                    continue;
                }
                if (!deferOuter || Math.Max(Math.Abs(key.x-center.x),Math.Abs(key.y-center.y))<radius)
                    EnsureChunk(key,hidden);
            }
        }

        internal bool IsStreamed(Vector2Int key)=>chunks.ContainsKey(key);
        internal void EnsureChunk(Vector2Int key,HashSet<string> hidden)
        {
            if(chunks.ContainsKey(key))return;
            var chunk = new Chunk { props = Generator.GenerateChunk(key.x, key.y) };
            chunk.props.AddRange(Generator.Shore.GenerateChunk(key.x,key.y));
            chunks.Add(key, chunk);
            foreach (var p in chunk.props)
            {
                if (Generator.Excluded(p.x, p.z)) continue;
                Props[p.id] = new Placement { id = p.id, kind = p.kind, resource = p.kind, precise=true,preciseX=p.x,preciseY=p.y,preciseZ=p.z,x = (float)p.x, y = (float)p.y, z = (float)p.z };
                liveColliderRadii[p.id] = (float)(colliderRadii[p.kind] * p.scale);
                chunk.Include(Props[p.id],liveColliderRadii[p.id]);
            }
            Build(chunk, key, hidden);
        }
        static readonly Color SnowTint = ParseLinear("#dbe6f0"), DryTint = ParseLinear("#dbc28a");
        static Color ParseLinear(string text) { ColorUtility.TryParseHtmlString(text, out var color); return color.linear; }
        public static Vector3[] CardVertices(GeneratedProp prop, ForestVisual visual, ForestAppearance appearance)
        {
            // Scale before billboard rotation, exactly as the source instance matrix does.
            double width = visual.width * prop.scale * appearance.width, height = visual.height * prop.scale * appearance.height;
            var rotation = Quaternion.LookRotation(PixelWorld.ViewForward, Vector3.up);
            var origin = WorldCoordinates.ToUnity(new Vector3((float)prop.x, (float)prop.y, (float)prop.z));
            float left = (float)(-width * .5), right = (float)(width * .5), bottom = (float)(-height * (1 - visual.foot)), top = (float)(height * visual.foot);
            return new[] { origin + rotation * new Vector3(left, bottom, 0), origin + rotation * new Vector3(right, bottom, 0), origin + rotation * new Vector3(left, top, 0), origin + rotation * new Vector3(right, top, 0) };
        }
        void LateUpdate(){Shader.SetGlobalFloat("_FixcelSpriteTime",(float)Time.realtimeSinceStartupAsDouble);}
        void Build(Chunk chunk, Vector2Int key, HashSet<string> hidden)
        {
            chunk.root = new GameObject("Forest " + key.x + "," + key.y); chunk.root.transform.SetParent(transform, false);
            chunk.shadows.Clear();
            chunk.shadowsVisible = true;
            chunk.suppressed.Clear();
            foreach (var prop in chunk.props)
                if (hidden.Contains(prop.id)) chunk.suppressed.Add(prop.id);
            var batches = new Dictionary<string, Batch>();
            foreach (var p in chunk.props)
            {
                if (!Props.ContainsKey(p.id) || hidden.Contains(p.id)) continue;
                string visualId = Generator.VisualKind(p); var visual = Generator.Definition.Visual(visualId);
                if (visual == null) throw new InvalidOperationException("Missing original forest template: " + visualId);
                if (!batches.TryGetValue(visualId, out var batch)) batches[visualId] = batch = new Batch();
                var source=sourceMaterials[visualId];var appearance = Generator.Appearance(p.id, p.kind); var tint = new Color((float)appearance.tint[0], (float)appearance.tint[1], (float)appearance.tint[2], 1);
                var weights = Generator.Terrain.Biome(p.x, p.z, p.y).weights;
                tint = Color.LerpUnclamped(tint, SnowTint, (float)(weights["taiga"] * .45)); tint = Color.LerpUnclamped(tint, DryTint, (float)(weights["dry"] * .24)); tint.a = 1;
                int n = batch.vertices.Count; var vertices = CardVertices(p, visual, appearance); batch.vertices.AddRange(vertices);
                var anchor = WorldCoordinates.ToUnity(new Vector3((float)p.x, (float)p.y, (float)p.z));
                foreach (var vertex in vertices) { batch.anchors.Add(anchor); batch.maxCardRadius = Mathf.Max(batch.maxCardRadius, (vertex - anchor).magnitude); }
                foreach (var uv in new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(0, 1), new Vector2(1, 1) })
                {
                    var m = visual.uvMatrix;
                    batch.uv.Add(new Vector2((float)(m[0] * uv.x + m[3] * uv.y + m[6]), (float)(m[1] * uv.x + m[4] * uv.y + m[7]))); batch.colors.Add(tint*new Color((float)source.color[0],(float)source.color[1],(float)source.color[2],1));var normalUv=source.normalUvMatrix;batch.normalUv.Add(new Vector2((float)(normalUv[0]*uv.x+normalUv[3]*uv.y+normalUv[6]),(float)(normalUv[1]*uv.x+normalUv[4]*uv.y+normalUv[7])));batch.shape.Add(new Vector2((float)(visual.height*(uv.y-(1-visual.foot))),(float)(p.scale*appearance.width)));batch.emission.Add(new Vector3((float)source.emission[0],(float)source.emission[1],(float)source.emission[2])*source.emissionPower);
                }
                batch.triangles.AddRange(new[] { n, n + 2, n + 1, n + 2, n + 3, n + 1 });
            }
            foreach (var pair in batches)
            {
                var b = pair.Value; var mesh = new Mesh { indexFormat = UnityEngine.Rendering.IndexFormat.UInt32 };
                mesh.SetVertices(b.vertices);var normals=new Vector3[b.vertices.Count];Array.Fill(normals,-PixelWorld.ViewForward);mesh.normals=normals; mesh.SetUVs(0, b.uv);mesh.SetUVs(1,b.emission);mesh.SetUVs(2,b.normalUv);mesh.SetUVs(3,b.anchors);mesh.SetUVs(4,b.shape); mesh.SetColors(b.colors); mesh.SetTriangles(b.triangles, 0); mesh.RecalculateBounds();
                var go = new GameObject(pair.Key); go.transform.SetParent(chunk.root.transform, false); go.AddComponent<MeshFilter>().sharedMesh = mesh; go.AddComponent<MeshRenderer>().sharedMaterial = Material(Generator.Definition.Visual(pair.Key));
                var shadow = new GameObject(pair.Key + " shadow"); shadow.transform.SetParent(chunk.root.transform, false);
                // The card already stores its ground anchor in UV3. Only the projected bounds differ.
                shadow.AddComponent<MeshFilter>().sharedMesh = mesh;
                var renderer = shadow.AddComponent<MeshRenderer>();
                var bounds = mesh.bounds;
                bounds.Expand(2 * Mathf.Sqrt(19) * b.maxCardRadius + .1f);
                renderer.localBounds = bounds;
                renderer.sharedMaterial = ShadowMaterial(Generator.Definition.Visual(pair.Key)); chunk.shadows.Add(shadow);
            }
        }
        Material ShadowMaterial(ForestVisual visual)
        {
            if (shadowMaterials.TryGetValue(visual.id, out var existing)) return existing;
            var material = new Material(Shader.Find("Fixcel25D/ForestShadow")); material.mainTexture = Content.Texture(visual.map); shadowMaterials[visual.id] = material; return material;
        }
        public static Vector2 ShadowSlope(double hour)
        {
            double yaw = (hour - 6) / 24 * Math.PI * 2, x = Math.Cos(yaw), z = Math.Sin(yaw), y = Math.Max(.08, z), length = Math.Sqrt(x * x + y * y + z * z);
            x /= length; y /= length; z /= length;
            double ly = Math.Max(.25, WorldMath.Round(y * 128) / 128d);
            return new Vector2((float)WorldMath.Clamp(WorldMath.Round(x * 128) / 128d / ly, -3, 3), (float)WorldMath.Clamp(WorldMath.Round(z * 128) / 128d / ly, -3, 3));
        }
        double shadowNight; bool lightInitialized;
        public void UpdateLighting(double hour, Vector3 webPosition, float dt = 0)
        {
            double target = 1 - WorldMath.Smooth(-.15, .22, Math.Sin((hour - 6) / 24 * Math.PI * 2));
            shadowNight = !lightInitialized || dt <= 0 ? target : WorldMath.Lerp(shadowNight, target, 1 - Math.Exp(-.6 * dt)); lightInitialized = true;
            float opacity = (float)(.26 * (1 - shadowNight)); var slope = ShadowSlope(hour);
            Shader.SetGlobalVector("_FixcelShadowSlope", new Vector4(slope.x, slope.y, 0, 0)); Shader.SetGlobalVector("_FixcelShadowFocus", WorldCoordinates.ToUnity(webPosition)); Shader.SetGlobalFloat("_FixcelShadowOpacity", opacity);
            foreach (var entry in chunks)
            {
                bool visible = !PixelPresentation.LowPower && opacity > .005f && Vector2.Distance(new Vector2((entry.Key.x + .5f) * ChunkSize, (entry.Key.y + .5f) * ChunkSize), new Vector2(webPosition.x, webPosition.z)) <= ChunkSize * 1.7f;
                if (entry.Value.shadowsVisible == visible) continue;
                entry.Value.shadowsVisible = visible;
                foreach (var shadow in entry.Value.shadows) if (shadow) shadow.SetActive(visible);
            }
        }
        public void FindNearby(Vector3 pos,ref float distance,ref Placement best,HashSet<string> hidden)
        {
            foreach(var chunk in chunks.Values)
            {
                if(pos.x+distance<chunk.left||pos.x-distance>chunk.right||
                   pos.z+distance<chunk.back||pos.z-distance>chunk.front)continue;
                foreach(var prop in chunk.nearbyProps)
                {
                    float dx=pos.x-prop.x,dz=pos.z-prop.z;
                    float squared=dx*dx+dz*dz;
                    if(squared>=distance*distance||hidden.Contains(prop.id)||string.IsNullOrEmpty(prop.resource))continue;
                    distance=Mathf.Sqrt(squared);
                    best=prop;
                }
            }
        }
        public bool Blocked(Vector3 webPosition, float playerRadius, HashSet<string> hidden)
        {
            foreach (var chunk in chunks.Values)
            {
                if (webPosition.x+playerRadius<chunk.minX || webPosition.x-playerRadius>chunk.maxX ||
                    webPosition.z+playerRadius<chunk.minZ || webPosition.z-playerRadius>chunk.maxZ) continue;
                foreach (var prop in chunk.props)
                {
                    if (!liveColliderRadii.TryGetValue(prop.id,out var propRadius) || propRadius<=0 || hidden.Contains(prop.id)) continue;
                    var p=Props[prop.id];
                    double radius=playerRadius+propRadius, dx=webPosition.x-p.x, dz=webPosition.z-p.z;
                    if (dx*dx+dz*dz<radius*radius) return true;
                }
            }
            return false;
        }
        // Keep source chunk/collider order: circle pushes are order dependent.
        public void AppendNearbyColliders(double x,double z,List<MotionCircle> result,HashSet<string> hidden,double reach=6) {
            double padding=reach+5;if(Math.Abs(x)<padding&&Math.Abs(z)<padding)result.Add(new MotionCircle{x=0,z=0,radius=1.35});
            for(int cx=(int)Math.Floor((x-padding)/ChunkSize);cx<=(int)Math.Floor((x+padding)/ChunkSize);cx++)
             for(int cz=(int)Math.Floor((z-padding)/ChunkSize);cz<=(int)Math.Floor((z+padding)/ChunkSize);cz++)
              if(chunks.TryGetValue(new Vector2Int(cx,cz),out var chunk))foreach(var p in chunk.props) {
               if(!Props.ContainsKey(p.id)||hidden.Contains(p.id))continue;double radius=colliderRadii[p.kind]*p.scale;if(radius<=0)continue;
               double range=reach+radius;if(Math.Abs(p.x-x)<=range&&Math.Abs(p.z-z)<=range)result.Add(new MotionCircle{x=p.x,z=p.z,radius=radius});
              }
        }
        void Remove(Chunk chunk) { foreach (var p in chunk.props) { Props.Remove(p.id); liveColliderRadii.Remove(p.id); } ReleaseGeometry(chunk.root); }
        void ReleaseGeometry(GameObject root)
        {
            if (!root) return;
            var meshes = new HashSet<Mesh>();
            foreach (var filter in root.GetComponentsInChildren<MeshFilter>(true))
                if (filter.sharedMesh) meshes.Add(filter.sharedMesh);
            foreach (var mesh in meshes) RuntimeObjects.Release(mesh);
            RuntimeObjects.Release(root);
        }
        void OnDestroy() { foreach (var chunk in chunks.Values) ReleaseGeometry(chunk.root); foreach (var material in materials.Values) RuntimeObjects.Release(material); foreach (var material in shadowMaterials.Values) RuntimeObjects.Release(material); }
    }
}
