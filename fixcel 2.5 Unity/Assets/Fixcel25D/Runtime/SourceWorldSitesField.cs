using System;
using System.Collections.Generic;
using Fixcel25D.WorldGeneration;

namespace Fixcel25D
{
    /// <summary>Seeded 3x3-sector source sampler for the web game's ambient ruins and camps.</summary>
    public sealed class SourceWorldSite
    {
        public string id, kind;
        public double x, y, z;
    }

    public sealed class SourceWorldSitesField
    {
        static readonly SiteRule Ruin = new SiteRule { sector = 160, chance = .35, deadZone = .15, tries = 12, minOrigin = 90, salt = 3 };
        static readonly SiteRule Camp = new SiteRule { sector = 160, chance = .25, deadZone = .2, tries = 12, minOrigin = 140, salt = 4 };
        static readonly string[] Kinds = { "ruin", "camp" };
        static readonly CavePoint[] FlatOffsets = { new CavePoint(-3, -3), new CavePoint(3, -3), new CavePoint(-3, 3), new CavePoint(3, 3) };
        readonly NativeTerrainField field;
        readonly Dictionary<string, SourceWorldSite> cache = new Dictionary<string, SourceWorldSite>();
        readonly Queue<string> order = new Queue<string>();

        public SourceWorldSitesField(NativeTerrainField terrain) { field = terrain ?? throw new ArgumentNullException(nameof(terrain)); }

        SourceWorldSite Sample(string kind, int a, int b)
        {
            string id = "site:" + kind + ":" + a + ":" + b;
            if (cache.TryGetValue(id, out var cached)) return cached;
            var rule = kind == "ruin" ? Ruin : Camp;
            var point = SourceSiteSampler.Sample(field.Seed, a, b, rule, p =>
            {
                double y = field.Height(p.x, p.z);
                if (y < field.Settings.waterLevel + .5 || field.Towns.Near(p.x, p.z) != null) return false;
                if (kind == "camp" && field.Canopy(p.x, p.z) <= .25) return false;
                foreach (var offset in FlatOffsets)
                    if (Math.Abs(field.Height(p.x + offset.x, p.z + offset.z) - y) > .85) return false;
                return true;
            });
            SourceWorldSite site = point == null || field.ChapterOne && field.Definition.SiteConflict(point.x, point.z)
                ? null
                : new SourceWorldSite { id = id, kind = kind, x = point.x, z = point.z, y = field.Height(point.x, point.z) };
            if (cache.Count >= 512) cache.Remove(order.Dequeue());
            cache[id] = site;
            order.Enqueue(id);
            return site;
        }

        public List<SourceWorldSite> Around(double x, double z)
        {
            int cx = (int)Math.Floor(x / 160), cz = (int)Math.Floor(z / 160);
            var result = new List<SourceWorldSite>(18);
            foreach (string kind in Kinds)
                for (int a = cx - 1; a <= cx + 1; a++)
                    for (int b = cz - 1; b <= cz + 1; b++)
                    {
                        var site = Sample(kind, a, b);
                        if (site != null) result.Add(site);
                    }
            return result;
        }

        public bool ClearAt(double x, double z)
        {
            int cx = (int)Math.Floor(x / 160), cz = (int)Math.Floor(z / 160);
            foreach (string kind in Kinds)
                for (int a = cx - 1; a <= cx + 1; a++)
                    for (int b = cz - 1; b <= cz + 1; b++)
                    {
                        var site = Sample(kind, a, b);
                        if (site != null && WebMath.Hypot(site.x - x, site.z - z) < 7) return true;
                    }
            return false;
        }
    }
}
