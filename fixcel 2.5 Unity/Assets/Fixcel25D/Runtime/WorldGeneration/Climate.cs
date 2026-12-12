using System;
using System.Collections.Generic;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    public sealed class ClimateSample
    {
        public string id;
        public double temp, wet;
        public readonly Dictionary<string, double> weights = new Dictionary<string, double>();
        public readonly Dictionary<string, double> blend = new Dictionary<string, double>();
    }

    public sealed class ClimateField
    {
        public static readonly string[] Order = { "coast", "taiga", "dry", "wetland", "highland", "temperate" };
        readonly ForestNoise heat, rain;
        readonly double[] heatQuantiles, rainQuantiles;
        static readonly WorldCache<int, (double[], double[])> distributions = new WorldCache<int, (double[], double[])>(8);
        public ClimateField(int seed)
        {
            heat = new ForestNoise(seed ^ 0x9e3779); rain = new ForestNoise(seed ^ 0x51ed27);
            if (!distributions.TryGet(seed, out var q))
            {
                var temperatures = new List<double>(20000); var rainfall = new List<double>(20000);
                for (int i = 0; i < 12000; i++)
                {
                    double x = (i * 1531 % 12000) - 6000, z = (i * 2927 % 12000) - 6000;
                    if (Hypot(x, z) < 220) continue;
                    Warp(x, z, out var wx, out var wz);
                    var t = heat.Fbm(wx * .0022, wz * .0022, 3); var r = rain.Fbm(wx * .0026 + 31, wz * .0026 - 17, 3);
                    temperatures.Add(t); rainfall.Add(r);
                    if (i < 8000) { temperatures.Add(t); rainfall.Add(r); }
                }
                heatQuantiles = temperatures.ToArray(); rainQuantiles = rainfall.ToArray();
                Array.Sort(heatQuantiles); Array.Sort(rainQuantiles);
                distributions.Set(seed, (heatQuantiles, rainQuantiles));
            }
            else { heatQuantiles = q.Item1; rainQuantiles = q.Item2; }
        }
        void Warp(double x, double z, out double wx, out double wz)
        {
            wx = x + heat.Sample(x * .004 + 7, z * .004) * 40;
            wz = z + heat.Sample(x * .004, z * .004 + 9) * 40;
        }
        static double Percentile(double[] values, double value)
        {
            int lo = 0, hi = values.Length;
            while (lo < hi) { int mid = (lo + hi) >> 1; if (values[mid] < value) lo = mid + 1; else hi = mid; }
            return (double)lo / values.Length;
        }
        public ClimateSample Sample(double x, double z, double elevation)
        {
            var near = 1 - Smooth(100, 220, Hypot(x, z));
            var s = new ClimateSample(); foreach (var key in Order) s.weights[key] = 0;
            if (near == 1) { s.id = "temperate"; s.temp = .62; s.wet = .55; s.weights["temperate"] = 1; foreach (var key in Order) s.blend[key] = s.weights[key]; return s; }
            Warp(x, z, out var wx, out var wz);
            s.temp = Clamp(Percentile(heatQuantiles, heat.Fbm(wx * .0022, wz * .0022, 3)) * (1 - near) + .62 * near);
            s.wet = Clamp(Percentile(rainQuantiles, rain.Fbm(wx * .0026 + 31, wz * .0026 - 17, 3)) * (1 - near) + .55 * near);
            s.weights["coast"] = Math.Max(0, 1 - Math.Abs(elevation) / .85) * (1 - near);
            s.weights["taiga"] = Smooth(.29, .17, s.temp) * (1 - near);
            s.weights["dry"] = Smooth(.57, .69, s.temp) * Smooth(.58, .46, s.wet) * (1 - near);
            s.weights["wetland"] = Smooth(.715, .855, s.wet) * Smooth(.2, .3, s.temp) * (1 - near);
            s.weights["highland"] = Smooth(4.8, 6.2, elevation) * (1 - near);
            double max = 0; foreach (var key in Order) max = Math.Max(max, s.weights[key]);
            s.weights["temperate"] = Math.Max(0, 1 - max);
            s.id = "coast"; double total = 0;
            foreach (var key in Order) { total += s.weights[key]; if (s.weights[key] > s.weights[s.id]) s.id = key; }
            if (elevation > 5.5 && near < .05) s.id = "highland";
            foreach (var key in Order) s.blend[key] = s.weights[key] / (total == 0 ? 1 : total);
            return s;
        }
    }

    [Serializable] public sealed class SurfaceSample { public double wet, shore, rock, humus, variation; public string texture; }
    public sealed class SurfaceField
    {
        readonly ForestNoise noise;
        public SurfaceField(int seed) { noise = new ForestNoise(seed ^ 0x583ad1); }
        public SurfaceSample Sample(double x, double z, double height, double water, double bank)
        {
            var broad = noise.Fbm(x * .022 + 31, z * .022 - 17, 3) * .5 + .5;
            var detail = noise.Fbm(x * .13, z * .13, 2);
            var s = new SurfaceSample();
            s.wet = (1 - Smooth(.15, 2.4, height - water)) * (1 - Smooth(2, 11, bank + detail * 1.4));
            s.shore = (1 - Smooth(.8, 5, bank + detail * 2)) * (1 - Smooth(1.5, 3.8, height - water));
            s.rock = Smooth(3.5, 10, height) * Smooth(.32, .65, broad + detail * .1);
            s.humus = Smooth(.38, .7, broad) * (1 - s.rock) * (1 - s.shore); s.variation = detail * .025;
            s.texture = s.rock > .55 ? "rock" : s.shore > .45 ? "shore" : "grass"; return s;
        }
    }

    [Serializable] public sealed class HabitatSample { public string biome, soil; public double elevation, moisture, canopy, temperature, bank, slope; }
    public sealed class EcologyField
    {
        readonly ClimateField climate;
        readonly ForestNoise cover, geology;
        public EcologyField(int seed) { climate = new ClimateField(seed); cover = new ForestNoise(seed ^ 0x35a71f); geology = new ForestNoise(seed ^ 0x76d249); }
        public double Canopy(double x, double z) => Smooth(.3, .67, .5 + cover.Fbm(x * .018 + 13.7, z * .018 - 9.3, 3) * .7);
        public HabitatSample Sample(double x, double z, double elevation, double slope, double water, double bank, ClimateSample supplied = null)
        {
            bank = Math.Min(99999, bank);
            var biome = supplied ?? climate.Sample(x, z, elevation); var canopy = Canopy(x, z);
            var moisture = Clamp(biome.wet * .65 + (1 - Smooth(2, 22, Math.Max(0, bank))) * .55 - elevation * .012);
            var rock = .5 + geology.Fbm(x * .03 - 7.9, z * .03 + 19.2, 3) * .7;
            string soil = "loam";
            if (elevation < water) soil = water - elevation <= 1 ? "shallow_water" : "deep_water";
            else if (bank < 6 && elevation < 3) soil = moisture > .82 ? "marsh" : rock > .48 ? "sand" : "alluvium";
            else if (elevation > 2 && (rock > .57 || slope > .6)) soil = geology.Sample(x * .007 + 48, z * .007) > 0 ? "granite" : "limestone";
            else if (rock > .55) soil = bank < 12 ? "gravel" : "rocky";
            else if (canopy > .5 && moisture > .55) soil = "humus";
            if (supplied != null && biome.blend["wetland"] > .5 && elevation >= water && slope < .3) { soil = "marsh"; moisture = Math.Max(moisture, .85 * biome.blend["wetland"]); }
            return new HabitatSample { biome = biome.id, soil = soil, elevation = elevation, moisture = moisture, canopy = canopy, temperature = biome.temp, bank = bank, slope = slope };
        }
    }
}
