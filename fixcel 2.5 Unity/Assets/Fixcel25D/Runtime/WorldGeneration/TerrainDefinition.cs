using System;
using System.Collections.Generic;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    [Serializable] public sealed class TerrainPalette { public string deepWater, shallowSand, grassLow, grassHigh, cliffRock, peakSnow, waterSurface; }
    [Serializable] public sealed class TerrainSettings
    {
        public double tileSize, stepHeight, waterLevel, spawnFlatRadius, spawnHeight, maxHeight;
        public TerrainPalette palette;
    }
    [Serializable] public sealed class AuthoredSite
    {
        public string id, code, name, kind, reuse, biome, visualTier;
        public double x, z, y, flatRadius, areaRadius, blend, heightBias, waterBias, biomeRadius;
        public bool hasY, hasWaterBias;
        public double heroRadius, fadeRadius, visualRadius;
    }
    [Serializable] public sealed class VillageDistrict { public string id; public double x, z, radius; }
    [Serializable] public sealed class WorldRect { public double x, z, X, Z; }
    [Serializable] public sealed class TerrainDefinition
    {
        public TerrainSettings preset;
        public AuthoredSite[] sites;
        public VillageDistrict[] districts;
        public WorldRect[] outskirtRoads, villageLots;
        public static TerrainDefinition Load() => Content.Json<TerrainDefinition>("terrain-config.json");
        public IEnumerable<AuthoredSite> Nearby(double x, double z)
        {
            int cx = (int)Math.Floor(x / 64), cz = (int)Math.Floor(z / 64);
            foreach (var s in sites)
            {
                double radius = Math.Max(s.areaRadius + 24, s.biomeRadius);
                if (cx >= Math.Floor((s.x - radius) / 64) && cx <= Math.Floor((s.x + radius) / 64) && cz >= Math.Floor((s.z - radius) / 64) && cz <= Math.Floor((s.z + radius) / 64)) yield return s;
            }
        }
        public bool SiteConflict(double x, double z)
        {
            foreach (var site in Nearby(x, z)) if (Hypot(x - site.x, z - site.z) < site.areaRadius + 20) return true; return false;
        }
        public double VillageWeight(double wx, double z)
        {
            double beaconDistance = Hypot(wx, z); if (beaconDistance <= 24) return 0;
            double x = wx + 80, weight = Math.Max(1 - Smooth(62, 72, Hypot(x, z)), 1 - Smooth(58, 66, Math.Max(Math.Abs(x), Math.Abs(z))));
            foreach (var d in districts)
            {
                double length = Hypot(d.x, d.z); if (length < 42) continue;
                double radius = d.id == "market" ? 25 : d.radius + 4;
                weight = Math.Max(weight, 1 - Smooth(radius, radius + 8, Hypot(x - d.x, z - d.z)));
                double along = (x * d.x + z * d.z) / length, across = Math.Abs(x * d.z - z * d.x) / length;
                if (along >= 0 && along <= length) weight = Math.Max(weight, 1 - Smooth(5, 10, across));
            }
            foreach (var road in outskirtRoads)
            {
                double dx = road.X - road.x, dz = road.Z - road.z, t = Clamp(((x - road.x) * dx + (z - road.z) * dz) / (dx * dx + dz * dz));
                weight = Math.Max(weight, 1 - Smooth(3, 7, Hypot(x - road.x - t * dx, z - road.z - t * dz)));
            }
            double beaconBlend = Smooth(24, 34, beaconDistance), lotWeight = 0;
            foreach (var lot in villageLots)
            {
                double distance = Hypot(Math.Max(lot.x - x, Math.Max(0, x - lot.X)), Math.Max(lot.z - z, Math.Max(0, z - lot.Z)));
                lotWeight = Math.Max(lotWeight, distance == 0 ? 1 : (1 - Smooth(0, 4, distance)) * beaconBlend);
            }
            return Math.Max(weight * beaconBlend, lotWeight);
        }
        public static double? EastApproach(double x, double z, double level, double step)
        {
            double length = Math.Max(10, 2 * Math.Ceiling(level / step));
            return Math.Abs(z) > 4 || x < -24 - length || x > -24 ? (double?)null : level * (-24 - x) / length;
        }
    }

    [Serializable] public sealed class TerrainFoundation { public double x, z, y, radius, blend = 5; }
    public sealed class TownAnchor
    {
        public string id; public double x, z, radius = 35; public int seed; public double? y;
    }
    public sealed class TownAnchors
    {
        readonly int seed; readonly Func<TownAnchor, bool> accept;
        readonly WorldCache<(int, int), List<TownAnchor>> cache = new WorldCache<(int, int), List<TownAnchor>>(128);
        readonly IReadOnlyList<TownAnchor> pinned;
        public TownAnchors(int seed, Func<TownAnchor, bool> accept, IReadOnlyList<TownAnchor> pinned = null) { this.seed = seed; this.accept = accept; this.pinned = pinned ?? Array.Empty<TownAnchor>(); }
        public List<TownAnchor> Around(double x, double z)
        {
            int cx = (int)Math.Floor(x / 512), cz = (int)Math.Floor(z / 512); if (cache.TryGet((cx, cz), out var saved)) return saved;
            TownAnchor origin = null; foreach (var p in pinned) if (p.id == "town:origin") origin = p;
            var list = new List<TownAnchor> { origin ?? new TownAnchor { id = "town:origin", x = -80, z = 0, seed = seed ^ 0x9173 } };
            foreach (var p in pinned) if (p.id != "town:origin" && Math.Abs(Math.Floor(p.x / 512) - cx) <= 2 && Math.Abs(Math.Floor(p.z / 512) - cz) <= 2) list.Add(p);
            for (int a = cx - 1; a <= cx + 1; a++) for (int b = cz - 1; b <= cz + 1; b++)
            {
                string id = "town:" + a + ":" + b; bool exists = false; foreach (var p in pinned) if (p.id == id) exists = true; if (exists) continue;
                int sectorSeed = unchecked((int)Hash32(seed, a, b, 1)); var rng = new ForestRandom(sectorSeed); if (rng.Next() > .5) continue;
                for (int i = 0; i < 12; i++)
                {
                    double px = Round((a + .2 + rng.Next() * .6) * 512 / 2) * 2, pz = Round((b + .2 + rng.Next() * .6) * 512 / 2) * 2;
                    var candidate = new TownAnchor { id = id, x = px, z = pz, seed = sectorSeed };
                    if (Hypot(px, pz) >= 240 && accept(candidate)) { list.Add(candidate); break; }
                }
            }
            cache.Set((cx, cz), list); return list;
        }
        public TownAnchor Near(double x, double z) { foreach (var s in Around(x, z)) if (Hypot(x - s.x, z - s.z) < s.radius + 10) return s; return null; }
    }
}
