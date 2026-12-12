using System;
using System.Collections.Generic;
using UnityEngine;

namespace Fixcel25D
{
    /// <summary>Fixed-camera sprite-card rendering and proximity for source-seeded ruins/camps.</summary>
    public sealed class NativeWorldSitesView : MonoBehaviour
    {
        sealed class LiveSite { public SourceWorldSite site; public GameObject root; }
        PixelGame game;
        SourceWorldSitesField field;
        readonly Dictionary<string, LiveSite> live = new Dictionary<string, LiveSite>();
        readonly Dictionary<string, Material> materials = new Dictionary<string, Material>();
        string region = "";
        public List<SourceWorldSite> Sites { get; private set; } = new List<SourceWorldSite>();

        public void Initialize(PixelGame owner)
        {
            game = owner;
            field = game.World.Forest.Generator.WorldSites;
            Present();
        }

        Material Material(string id)
        {
            if (materials.TryGetValue(id, out var cached)) return cached;
            var art = Content.Art(id);
            string path = art?.path ?? (id == "ruined-wall-arch" || id == "ruined-wall-low" || id == "prop_tent_torn" ? "openworld-art/v39/" + id + ".png" : null);
            if (string.IsNullOrEmpty(path)) return null;
            var texture = Content.Texture(path);
            if (!texture) return null;
            string normalPath = art?.normal;
            if (string.IsNullOrEmpty(normalPath)) normalPath = id.StartsWith("furn_", StringComparison.Ordinal) ? "openworld-art/v9/world/" + id + "-normal.png" : path.Replace(".png", "-normal.png");
            var normal = Content.Texture(normalPath, true);
            var material = new Material(Shader.Find("Fixcel25D/ExactStandard")) { name = "Web site art · " + id, mainTexture = texture };
            material.SetTexture("_SourceDfg", SourceStandardTextures.Dfg);
            material.SetTexture("_NormalTex", normal ? normal : Texture2D.normalTexture);
            material.SetTexture("_GlowTex", Texture2D.whiteTexture);
            material.SetFloat("_HasNormalMap", normal ? 1 : 0);
            material.SetVector("_SourceNormalScale", Vector4.one);
            material.SetFloat("_Roughness", .9f);
            material.SetFloat("_Metalness", 0);
            material.SetFloat("_SourceSide", 2);
            material.SetFloat("_FillPass", 1);
            material.SetFloat("_SourceInstancedAnchor", 1);
            material.SetFloat("_SourceFog", 1);
            material.SetFloat("_Cutoff", .3f);
            material.SetInt("_ZWrite", 1);
            materials[id] = material;
            return material;
        }

        void AddCard(Transform parent, string id, double x, double z, float width, bool ground = false)
        {
            var material = Material(id);
            if (!material) return;
            var art = Content.Art(id);
            float imageWidth = art?.width > 0 ? art.width : 192;
            float imageHeight = art?.height > 0 ? art.height : 192;
            float foot = art != null ? art.foot : .9f;
            float height = width * imageHeight / imageWidth;
            var go = new GameObject("2.5D site card · " + id);
            go.transform.SetParent(parent, false);
            go.transform.position = WorldCoordinates.ToUnity(new Vector3((float)x, (float)(ground ? game.World.Terrain.GroundHeight(x,z) : game.World.Terrain.Height(x,z)), (float)z));
            go.transform.rotation = Quaternion.LookRotation(PixelWorld.ViewForward, Vector3.up);
            var mesh = new Mesh { name = "Pixel site card · " + id };
            float bottom = -height * (1 - foot), top = height * foot, half = width * .5f;
            mesh.vertices = new[] { new Vector3(-half, bottom, 0), new Vector3(half, bottom, 0), new Vector3(-half, top, 0), new Vector3(half, top, 0) };
            mesh.uv = new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(0, 1), new Vector2(1, 1) };
            mesh.colors = new[] { Color.white, Color.white, Color.white, Color.white };
            mesh.triangles = new[] { 0, 2, 1, 2, 3, 1 };
            mesh.RecalculateNormals(); mesh.RecalculateBounds();
            go.AddComponent<MeshFilter>().sharedMesh = mesh;
            var renderer = go.AddComponent<MeshRenderer>(); renderer.sharedMaterial = material; renderer.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; renderer.receiveShadows = false;
        }

        GameObject Build(SourceWorldSite site)
        {
            var root = new GameObject("Source site · " + site.kind + " · " + site.id);
            root.transform.SetParent(transform, false);
            void Put(string art, double dx, double dz, float size) => AddCard(root.transform, art, site.x + dx, site.z + dz, size);
            Put("furn_chest", 0, 0, 1.65f);
            if (site.kind == "ruin")
            {
                Put("ruined-wall-arch", -3, -2, 4.8f);
                Put("ruined-wall-low", 3, -3, 4.8f);
                Put("lm_menhir_a", -2, 3, 3.2f);
            }
            else
            {
                Put("prop_tent_torn", -2.1, -3.5, 7.5f);
                Put("furn_campfire", -3, 1.1, 2.35f);
                Put("furn_drying_rack", 2.3, -2.7, 3f);
            }
            return root;
        }

        public void SetLooted(string id, bool looted)
        {
            if (!live.TryGetValue(id, out var view) || !view.root) return;
            Color tint = Color.white;
            if (looted && ColorUtility.TryParseHtmlString("#8a8c75", out var parsed)) tint = parsed.linear;
            foreach (var filter in view.root.GetComponentsInChildren<MeshFilter>())
            {
                var mesh = filter.sharedMesh;
                if (!mesh) continue;
                mesh.colors = new[] { tint, tint, tint, tint };
            }
        }

        GameObject diaryChest;
        void PresentDiaryChest(bool outside)
        {
            const int x = PixelGame.DiaryChestX, z = PixelGame.DiaryChestZ;
            bool show = outside && game.DiaryChestReady && WebMath.Hypot(game.Position.x-x, game.Position.z-z)<150;
            if (show && !diaryChest)
            {
                diaryChest = new GameObject("Rương Lam Ấn");
                diaryChest.transform.SetParent(transform, false);
                AddCard(diaryChest.transform, "lm_ley_chest", x, z, 2.1f, true);
            }
            if (diaryChest) diaryChest.SetActive(show);
        }

        public void Present()
        {
            if (game == null || game.World == null || field == null) return;
            bool visible = !game.OutsideUnavailable && !game.World.InteriorActive;
            foreach (var v in live.Values) v.root.SetActive(visible && WebMath.Hypot(v.site.x - game.Position.x, v.site.z - game.Position.z) < 150);
            PresentDiaryChest(visible);
            if (!visible) return;
            var p = game.Position;
            string next = Math.Floor(p.x / 48) + ":" + Math.Floor(p.z / 48);
            if (region == next) return;
            region = next;
            Sites = field.Around(p.x, p.z);
            var keep = new HashSet<string>();
            foreach (var site in Sites)
            {
                keep.Add(site.id);
                if (!live.ContainsKey(site.id)) { live.Add(site.id, new LiveSite { site = site, root = Build(site) }); SetLooted(site.id, Array.IndexOf(game.State.lootedSites ?? Array.Empty<string>(), site.id) >= 0); }
            }
            foreach (var id in new List<string>(live.Keys)) if (!keep.Contains(id)) { Release(live[id]); live.Remove(id); }
        }

        public SourceWorldSite Nearby()
        {
            if (game == null || game.OutsideUnavailable) return null;
            Present();
            return Sites.Find(s => WebMath.Hypot(s.x - game.Position.x, s.z - game.Position.z) < 4 && Math.Abs(s.y - game.Position.y) < .85);
        }

        public bool ClearAt(double x, double z) => field != null && field.ClearAt(x, z);

        void Release(LiveSite site)
        {
            if (site?.root)
                foreach (var filter in site.root.GetComponentsInChildren<MeshFilter>()) RuntimeObjects.Release(filter.sharedMesh);
            RuntimeObjects.Release(site?.root);
        }

        void OnDestroy()
        {
            if (diaryChest)
            {
                foreach (var filter in diaryChest.GetComponentsInChildren<MeshFilter>(true)) RuntimeObjects.Release(filter.sharedMesh);
                RuntimeObjects.Release(diaryChest);
            }
            foreach (var v in live.Values) Release(v);
            foreach (var m in materials.Values) RuntimeObjects.Release(m);
        }
    }
}
