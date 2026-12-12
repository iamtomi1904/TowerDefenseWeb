using System;
using System.Collections.Generic;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    public sealed class HydrologyField
    {
        sealed class Lake { public double x, z, r; }
        readonly int seed;
        readonly ForestNoise noise;
        readonly WorldCache<(int, int), Lake> lakes = new WorldCache<(int, int), Lake>(512);
        readonly WorldCache<(double, double), Watercourse> samples = new WorldCache<(double, double), Watercourse>(4096);
        readonly List<Lake> nearby = new List<Lake>();
        int cellX = int.MinValue, cellZ = int.MinValue;
        public HydrologyField(int seed) { this.seed = seed; noise = new ForestNoise(seed ^ 0x7c914); }
        double Field(double a, double b) => noise.Fbm((a + noise.Sample(a * .004, b * .004) * 32) * .006, (b + noise.Sample(a * .004 + 39, b * .004) * 32) * .006, 3);
        public Watercourse Sample(double x, double z)
        {
            var blend = Smooth(100, 180, Hypot(x, z)); if (blend == 0) return new Watercourse(1e6, 0);
            if (samples.TryGet((x, z), out var cached)) return cached;
            double v = Field(x, z), dx = (Field(x + 3, z) - Field(x - 3, z)) / 6, dz = (Field(x, z + 3) - Field(x, z - 3)) / 6;
            double distance = Math.Abs(v - .04) / Math.Max(.0015, Hypot(dx, dz)), width = (2.8 + (noise.Sample(x * .009, z * .009) + 1) * 1.5) * blend;
            int cx = (int)Math.Floor(x / 160), cz = (int)Math.Floor(z / 160);
            if (cx != cellX || cz != cellZ)
            {
                cellX = cx; cellZ = cz; nearby.Clear();
                for (int a = cx - 1; a <= cx + 1; a++) for (int b = cz - 1; b <= cz + 1; b++)
                {
                    if (!lakes.TryGet((a, b), out var lake))
                    {
                        var rng = new ForestRandom(unchecked(seed ^ a * 73856093 ^ b * 19349663));
                        lake = rng.Next() < .35 ? new Lake { x = (a + .2 + rng.Next() * .6) * 160, z = (b + .2 + rng.Next() * .6) * 160, r = 8 + rng.Next() * 14 } : null;
                        lakes.Set((a, b), lake);
                    }
                    if (lake != null && Hypot(lake.x, lake.z) > 150) nearby.Add(lake);
                }
            }
            foreach (var lake in nearby) { double d = Hypot(x - lake.x, z - lake.z); if (d - lake.r < distance - width) { distance = d; width = lake.r; } }
            var result = new Watercourse(distance, width); samples.Set((x, z), result); return result;
        }
    }

    public sealed class FallsChannel { public double z, halfWidth; public bool high; }
    public static class SilverWatershed
    {
        public const double FallsX = 348, FallsZ = -232, PocketZ = -236, LipX = 346, HeadX = 190, OutletX = 428;
        public const double LakeX = 224, LakeZ = -236, LakeRadiusX = 34, LakeRadiusZ = 26;
        public static bool InLake(double x, double z, double margin = 1) => Math.Pow((x - LakeX) / LakeRadiusX, 2) + Math.Pow((z - LakeZ) / LakeRadiusZ, 2) <= margin * margin;
        public static int UpperTier(double x) => x < 260 ? 9 : x < 292 ? 6 : x < 320 ? 3 : 0;
        public static bool ReverseFalls(double hour) => hour >= 18 && hour < 18.5;
        public static FallsChannel Channel(double x)
        {
            if (x < HeadX || x >= OutletX) return null;
            if (x < LipX)
            {
                double along = LipX - x, n = (x - LakeX) / LakeRadiusX;
                double lakeWidth = Math.Abs(n) < 1 ? LakeRadiusZ * Math.Sqrt(1 - n * n) : 0;
                double streamWidth = 3.8 + 4.2 * (1 - Smooth(0, 24, along)) + .35 * Math.Sin(along * .09) * Smooth(14, 34, along);
                double join = LakeX + LakeRadiusX - 4, t = Clamp((x - join) / (LipX - join));
                double center = LakeZ + (FallsZ - LakeZ) * Smooth(join, LipX, x) + 4 * Math.Sin(t * Math.PI * 2) * Smooth(join, join + 18, x) * (1 - Smooth(LipX - 20, LipX, x));
                return new FallsChannel { z = center, halfWidth = Math.Max(streamWidth, lakeWidth), high = true };
            }
            double a = x - LipX;
            return new FallsChannel { z = FallsZ + Math.Sin(a * .045) * 9 * Smooth(0, 14, a), halfWidth = 8 + 10 * Math.Sin(Math.Min(1, a / 32) * Math.PI) * (1 - Smooth(24, 52, a)) - 4 * Smooth(30, 64, a), high = false };
        }
        public static double? BedLevel(double x, double z, double water, double step)
        {
            var c = Channel(x); if (c == null || Math.Abs(z - c.z) >= c.halfWidth) return null;
            int shelf = c.high && InLake(x, z, .66) ? 3 : c.high && InLake(x, z, .96) ? 1 : 0;
            return Math.Floor(water / step) + (c.high ? 17 + UpperTier(x) - shelf : -1);
        }
        public static double? HeadWater(double x, double z, double water, double step)
        {
            var c = Channel(x); if (c == null || !c.high || Math.Abs(z - c.z) >= c.halfWidth) return null;
            return (Math.Floor(water / step) + 17 + UpperTier(x) + .62) * step;
        }
        public static double CliffX(double z) { double side = z - FallsZ; return LipX + Math.Sin(side * .13) * 4.5 * Smooth(9, 19, Math.Abs(side)); }
        static readonly int[] Boundaries = { 260, 292, 320 };
        static readonly int[] Tiers = { 9, 6, 3 };
        public static bool OnBankPath(double x, double z)
        {
            double side = Math.Abs(z - FallsZ); if (side < 14 || side >= 24) return false;
            foreach (var b in Boundaries) if (x >= b - 7 && x < b + 7) return true; return false;
        }
        public static WorldRamp BankStair(int gx, int gz, double tile, double water, double step)
        {
            if (Math.Abs(tile - 2) > .001) return null;
            double x = (gx + .5) * tile, z = (gz + .5) * tile, side = Math.Abs(z - FallsZ);
            if (side < 14 || side >= 24) return null;
            for (int i = 0; i < Boundaries.Length; i++)
            {
                double start = Boundaries[i] - 6; if (x < start || x >= start + 12) continue;
                int cell = (int)Math.Floor((x - start) / 2); if (cell % 2 != 0) return null;
                double top = Math.Floor(water / step) + 19 + Tiers[i] - Math.Floor(cell / 2d);
                return new WorldRamp { gx = gx, gz = gz, dir = "nx", baseY = (top - 1) * step, topY = top * step };
            }
            return null;
        }
        public static double? TerrainLevel(double x, double z, double level, double water, double step)
        {
            var bed = BedLevel(x, z, water, step); if (bed.HasValue) return bed;
            double side = Math.Abs(z - FallsZ);
            if (side >= 14 && side < 24) for (int i = 0; i < Boundaries.Length; i++)
            {
                double start = Boundaries[i] - 6;
                if (x >= start && x < start + 12) return Math.Floor(water / step) + 19 + Tiers[i] - Math.Ceiling((x - start) / 4);
            }
            double cliff = CliffX(z); bool upper = x < cliff;
            double left = upper ? HeadX - 22 : cliff, right = upper ? cliff : OutletX + 18;
            if (x < left || x >= right || side >= 56) return null;
            double weight = (upper ? Smooth(left, left + 22, x) : 1) * (upper ? 1 : 1 - Smooth(right - 18, right, x)) * (1 - Smooth(34, 56, side));
            double target = Math.Floor(water / step) + (upper ? 19 + UpperTier(x) : 2);
            return Round(level * (1 - weight) + target * weight);
        }
        public static double Vegetation(double x, double z)
        {
            if (OnBankPath(x, z)) return 0; var c = Channel(x); return c == null ? 1 : Smooth(c.halfWidth + 1, c.halfWidth + 5, Math.Abs(z - c.z));
        }
        public static Watercourse Tributary(double x, double z)
        {
            if (z < -24 || z > 66) return null;
            double fade = Math.Min(1, Math.Min((z + 24) / 6, (66 - z) / 6)), center = 176 + Math.Sin((z - 28) * .035) * 5;
            return new Watercourse(Math.Abs(x - center), Math.Max(0, 2.2 * fade), "stream");
        }
        public static double DamWaterLevel(double x, double z, double level, string choice, int generation = 2)
        {
            if (choice != "keep" && choice != "break") return level;
            double cx = generation == 1 ? choice == "keep" ? -70 : -50 : 176, cz = generation == 1 ? -59 : choice == "keep" ? 18 : 38;
            return Math.Abs(x - cx) <= (generation == 1 ? 8 : 6) && Math.Abs(z - cz) <= (generation == 1 ? 6 : 8) ? level - .7 : level;
        }
    }

    public sealed class FallsRiverNetwork
    {
        readonly HydrologyField natural;
        List<WorldPoint>[] paths;
        readonly Dictionary<(int, int), List<(WorldPoint, WorldPoint)>> segments = new Dictionary<(int, int), List<(WorldPoint, WorldPoint)>>();
        public FallsRiverNetwork(HydrologyField natural) { this.natural = natural; }
        WorldPoint RiverPoint(double cx, double cz, bool left)
        {
            WorldPoint best = null; double score = double.PositiveInfinity;
            for (int radius = 48; radius <= 144 && best == null; radius += 48)
            for (double x = cx - radius; x <= cx + radius; x += 4) for (double z = cz - radius; z <= cz + radius; z += 4)
            {
                if (left && (x > SilverWatershed.LipX - 32 || z < SilverWatershed.FallsZ + 52) || !left && x < SilverWatershed.OutletX - 8) continue;
                var river = natural.Sample(x, z); if (river.width <= 0 || river.distance > river.width * .45) continue;
                double cost = Hypot(x - cx, z - cz); if (cost < score) { best = new WorldPoint(x, z); score = cost; }
            }
            return best ?? throw new InvalidOperationException("No natural Silver Falls confluence in the local river network");
        }
        public static List<WorldPoint> RoundedRoute(IReadOnlyList<WorldPoint> anchors, double radius = 13)
        {
            var result = new List<WorldPoint>(); if (anchors.Count == 0) return result;
            result.Add(new WorldPoint(anchors[0].x, anchors[0].z));
            for (int i = 1; i < anchors.Count - 1; i++)
            {
                var a = anchors[i - 1]; var b = anchors[i]; var c = anchors[i + 1];
                double before = Hypot(b.x - a.x, b.z - a.z), after = Hypot(c.x - b.x, c.z - b.z); if (before < .01 || after < .01) continue;
                double trim = Math.Min(radius, Math.Min(before * .35, after * .35));
                var entry = new WorldPoint(b.x + (a.x - b.x) * trim / before, b.z + (a.z - b.z) * trim / before);
                var exit = new WorldPoint(b.x + (c.x - b.x) * trim / after, b.z + (c.z - b.z) * trim / after);
                result.Add(entry);
                for (int k = 1; k <= 8; k++) { double t = k / 8d, u = 1 - t; result.Add(new WorldPoint(u * u * entry.x + 2 * u * t * b.x + t * t * exit.x, u * u * entry.z + 2 * u * t * b.z + t * t * exit.z)); }
            }
            if (anchors.Count > 1) result.Add(new WorldPoint(anchors[anchors.Count - 1].x, anchors[anchors.Count - 1].z)); return result;
        }
        public IReadOnlyList<List<WorldPoint>> Routes
        {
            get
            {
                if (paths != null) return paths;
                double lip = SilverWatershed.LipX, outlet = SilverWatershed.OutletX, z = SilverWatershed.FallsZ;
                var left = RiverPoint(lip - 78, z + 76, true); var right = RiverPoint(outlet + 30, z + 38, false);
                paths = new[] {
                    RoundedRoute(new[] { new WorldPoint(lip + 18, z + 8), new WorldPoint(lip + 18, z + 29), new WorldPoint(lip - 7, z + 49), new WorldPoint((lip - 7 + left.x) / 2, left.z - 3), left }),
                    RoundedRoute(new[] { new WorldPoint(outlet - 12, z + Math.Sin((outlet - 12 - lip) * .045) * 9), new WorldPoint(outlet + 8, z + 16), new WorldPoint((outlet + 8 + right.x) / 2, right.z), right }) };
                foreach (var path in paths) for (int i = 1; i < path.Count; i++)
                {
                    var a = path[i - 1]; var b = path[i];
                    for (int gx = (int)Math.Floor((Math.Min(a.x, b.x) - 15) / 32); gx <= (int)Math.Floor((Math.Max(a.x, b.x) + 15) / 32); gx++)
                    for (int gz = (int)Math.Floor((Math.Min(a.z, b.z) - 15) / 32); gz <= (int)Math.Floor((Math.Max(a.z, b.z) + 15) / 32); gz++)
                    {
                        if (!segments.TryGetValue((gx, gz), out var list)) segments[(gx, gz)] = list = new List<(WorldPoint, WorldPoint)>(); list.Add((a, b));
                    }
                }
                return paths;
            }
        }
        public Watercourse Sample(double x, double z)
        {
            if (x < SilverWatershed.LipX - 260 || x > SilverWatershed.OutletX + 230 || z < SilverWatershed.FallsZ - 130 || z > SilverWatershed.FallsZ + 260) return null;
            if (paths == null) _ = Routes;
            if (!segments.TryGetValue(((int)Math.Floor(x / 32), (int)Math.Floor(z / 32)), out var list)) return null;
            double distance = double.PositiveInfinity;
            foreach (var edge in list)
            {
                var a = edge.Item1; var b = edge.Item2; double dx = b.x - a.x, dz = b.z - a.z, denominator = dx * dx + dz * dz;
                double t = Clamp(((x - a.x) * dx + (z - a.z) * dz) / (denominator == 0 ? 1 : denominator));
                distance = Math.Min(distance, Hypot(x - a.x - t * dx, z - a.z - t * dz));
            }
            return distance < 15 ? new Watercourse(distance, 4.8, "stream") : null;
        }
        public int TerrainLevel(double x, double z, int level, double water, double step)
        {
            var stream = Sample(x, z); if (stream == null) return level;
            double bed = Math.Floor(water / step) - 1;
            return Math.Min(level, Round(bed + (level - bed) * Smooth(0, 1, (stream.distance - stream.width) / 7)));
        }
    }
}
