using System;
using System.Collections.Generic;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    [Serializable] public sealed class GroundSample { public int family; public double blend; public double[] tint = { 1, 1, 1 }; }
    public static class ChapterGround
    {
        static readonly (double x, double z, double rx, double rz)[] Courts = { (-268, -260, 24, 22), (380, -360, 18, 16), (142, -19, 9, 23), (-200, -420, 28, 25) };
        static readonly Dictionary<string, (int, double[])> Palette = new Dictionary<string, (int, double[])> {
            {"L01",(4,new[]{1.08,1.06,.85})},{"L02",(4,new[]{.75,.68,.54})},{"L04",(1,new[]{1.0,1.02,.79})},
            {"L07",(2,new[]{.84,.87,.95})},{"L08",(2,new[]{.84,1.0,1.02})},{"L09",(2,new[]{.92,1.0,.88})},
            {"L10",(4,new[]{.73,.63,.59})},{"L11",(2,new[]{.78,.92,.98})},{"L12",(2,new[]{.95,.96,1.02})},{"L12b",(2,new[]{.75,1.09,1.17})},
            {"L14",(4,new[]{.93,.9,.69})},{"L15",(4,new[]{.72,.67,.43})},{"L16E",(2,new[]{1.05,.98,.71})},{"L16S",(2,new[]{.78,1.0,.88})},{"L16W",(2,new[]{1.05,.85,.7})},
            {"L17",(4,new[]{.95,.8,.64})},{"L18",(2,new[]{.86,1.04,.98})},{"L19",(4,new[]{.72,.87,.72})},{"L20",(2,new[]{.67,.76,.94})},{"L21",(2,new[]{.82,.91,1.16})}
        };
        public static double RuinBlend(double x, double z)
        {
            double blend = 0; foreach (var p in Courts) blend = Math.Max(blend, 1 - Smooth(.78, 1.12, Hypot((x - p.x) / p.rx, (z - p.z) / p.rz))); return blend;
        }
        public static double LakeBlend(double x, double z) => 1 - Smooth(1.5, 1.85, Hypot((x - 224) / 34, (z + 236) / 26));
        static IEnumerable<AuthoredSite> VisualSites(TerrainDefinition definition, double x, double z)
        {
            int cx = (int)Math.Floor(x / 64), cz = (int)Math.Floor(z / 64);
            foreach (var s in definition.sites)
            {
                double r = s.fadeRadius > 0 ? s.fadeRadius : s.areaRadius;
                if (cx >= Math.Floor((s.x - r) / 64) && cx <= Math.Floor((s.x + r) / 64) && cz >= Math.Floor((s.z - r) / 64) && cz <= Math.Floor((s.z + r) / 64)) yield return s;
            }
        }
        public static GroundSample Sample(NativeTerrainField field, double x, double z, double y, double water)
        {
            if (y < water - .08) return new GroundSample();
            if (field.ChapterOne)
            {
                double ruin = RuinBlend(x, z); if (ruin > 0) return new GroundSample { family = 9, blend = ruin };
                double silver = LakeBlend(x, z); if (silver > 0) return new GroundSample { family = 8, blend = silver };
            }
            if (field.Biome(x, z, y).id == "taiga") return new GroundSample { family = 5, blend = 1 };
            if (field.ChapterOne)
            {
                var sites = new List<AuthoredSite>(VisualSites(field.Definition, x, z)); int family = 0; double blend = 0, priority = 0;
                foreach (var entry in new[] { ("L06", 2, 58d), ("L05", 6, 75d), ("L03", 7, 58d), ("L13", 3, 145d), ("L13b", 2, 38d), ("L16N", 5, 48d) })
                {
                    var site = sites.Find(s => s.code == entry.Item1); if (site == null) continue;
                    double distance = Hypot(x - site.x, z - site.z), weight = 1 - Smooth(entry.Item3 - 10, entry.Item3, distance), score = weight * (site.visualTier == "S" ? 1.3 : 1) / (1 + distance / entry.Item3 * .1);
                    if (score > priority) { priority = score; family = entry.Item2; blend = weight; }
                }
                if (family != 0) return new GroundSample { family = family, blend = blend };
                GroundSample chosen = null; double best = 0;
                foreach (var site in sites)
                {
                    if (!Palette.TryGetValue(site.code, out var palette)) continue;
                    double edge = site.code == "L03" ? 104 : site.heroRadius > 0 ? site.heroRadius : site.areaRadius;
                    double weight = 1 - Smooth(edge - 10, edge, Hypot(x - site.x, z - site.z)), score = weight * (site.visualTier == "S" ? 1.3 : 1);
                    if (score > best) { best = score; chosen = new GroundSample { family = palette.Item1, blend = weight, tint = palette.Item2 }; }
                }
                if (chosen != null) return chosen;
            }
            return new GroundSample { family = field.Roads.At(x, z) ? 1 : 0, blend = 1 };
        }
    }
}
