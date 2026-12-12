using System;
using System.Collections.Generic;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    /// <summary>Native port of TerrainField for the current generationVersion=2 Origin Forest world.</summary>
    public sealed class NativeTerrainField
    {
        public readonly int Seed;
        public readonly TerrainDefinition Definition;
        public TerrainSettings Settings => Definition.preset;
        public readonly TownAnchors Towns;
        public readonly bool ChapterOne;
        public readonly HydrologyField Hydrology;
        public readonly FallsRiverNetwork Falls;
        public readonly NativeRoadNetwork Roads;
        readonly ForestNoise noise;
        readonly ClimateField climate;
        readonly SurfaceField surface;
        readonly EcologyField ecology;
        readonly WorldCache<(int, int), int> levels = new WorldCache<(int, int), int>(40000);
        readonly WorldCache<(double, double), double> natural = new WorldCache<(double, double), double>(40000);
        readonly WorldCache<(int, int), WorldRamp> ramps = new WorldCache<(int, int), WorldRamp>(40000), stairs = new WorldCache<(int, int), WorldRamp>(40000);
        readonly WorldCache<(double, double, double), bool> eligibility = new WorldCache<(double, double, double), bool>(1024);
        readonly Dictionary<(int, int), List<TerrainFoundation>> foundationCells = new Dictionary<(int, int), List<TerrainFoundation>>();
        readonly HashSet<TerrainFoundation> preserved;
        public Func<double, double, double, double?> PlatformHeight;
        public Func<double, double, double, double> WaterModifier;
        public NativeTerrainField(TerrainDefinition definition, int seed, bool chapterOne = true, IReadOnlyList<TerrainFoundation> foundations = null, IReadOnlyList<TownAnchor> towns = null)
        {
            Definition = definition; Seed = seed; ChapterOne = chapterOne;
            noise = new ForestNoise(seed); climate = new ClimateField(seed); Hydrology = new HydrologyField(seed);
            if (chapterOne) Falls = new FallsRiverNetwork(Hydrology);
            surface = new SurfaceField(seed); ecology = new EcologyField(seed);
            Towns = new TownAnchors(seed, TownEligible, towns);
            preserved = new HashSet<TerrainFoundation>(foundations ?? Array.Empty<TerrainFoundation>());
            var authored = chapterOne ? StoryFoundations(new NativeTerrainField(definition, seed, false)) : new List<TerrainFoundation>();
            authored.AddRange(foundations ?? Array.Empty<TerrainFoundation>());
            foreach (var f in authored)
            {
                double radius = f.radius + f.blend;
                for (int a = (int)Math.Floor((f.x - radius) / 64); a <= (int)Math.Floor((f.x + radius) / 64); a++)
                for (int b = (int)Math.Floor((f.z - radius) / 64); b <= (int)Math.Floor((f.z + radius) / 64); b++)
                {
                    if (!foundationCells.TryGetValue((a, b), out var list)) foundationCells[(a, b)] = list = new List<TerrainFoundation>(); list.Add(f);
                }
            }
            Roads = new NativeRoadNetwork(this); RoadAt = Roads.At;
        }
        public bool PreservesLandmark(double x,double z){foreach(var f in preserved)if(f.radius==4&&f.x==x&&f.z==z)return true;return false;}
        IReadOnlyList<TerrainFoundation> NearbyFoundations(double x, double z) => foundationCells.TryGetValue(((int)Math.Floor(x / 64), (int)Math.Floor(z / 64)), out var list) ? (IReadOnlyList<TerrainFoundation>)list : Array.Empty<TerrainFoundation>();
        List<TerrainFoundation> StoryFoundations(NativeTerrainField field)
        {
            var result = new List<TerrainFoundation>(); double step = Settings.stepHeight;
            double Quantize(double y) => Round(y / step) * step;
            foreach (var s in Definition.sites)
            {
                if (s.hasWaterBias) { result.Add(new TerrainFoundation { x = s.x, z = s.z, y = Quantize(Settings.waterLevel + s.waterBias), radius = s.areaRadius, blend = s.blend }); continue; }
                if (s.flatRadius == 0 || !string.IsNullOrEmpty(s.reuse)) continue;
                var parent = s.code == "L12b" ? Array.Find(Definition.sites, p => p.code == "L12") : s;
                double y = s.hasY ? s.y : Math.Max(Settings.waterLevel + .6, field.Height(parent.x, parent.z) + parent.heightBias);
                result.Add(new TerrainFoundation { x = s.x, z = s.z, y = Quantize(y), radius = s.flatRadius, blend = s.blend });
            }
            var lake = Array.Find(Definition.sites, s => s.code == "L08");
            result.Add(new TerrainFoundation { x = lake.x, z = lake.z, y = Quantize(Settings.waterLevel + .8), radius = 5, blend = 3 });
            double villageY = Quantize(Math.Max(field.Height(-80, 0), Settings.waterLevel + .8));
            foreach (var d in Definition.districts)
            {
                double distance = Hypot(d.x, d.z); if (distance <= 42) continue;
                result.Add(new TerrainFoundation { x = d.x - 80, z = d.z, y = villageY, radius = d.id == "market" ? 22 : d.radius + 1, blend = 6 });
                for (double along = 40; along < distance - 3; along += 6)
                {
                    double x = -80 + d.x / distance * along, z = d.z / distance * along; if (Hypot(x, z) < 50) continue;
                    result.Add(new TerrainFoundation { x = x, z = z, y = villageY, radius = 3, blend = 5 });
                }
            }
            return result;
        }
        static readonly double[,] HeightProfile = { { 0, -4 }, { .22, -2 }, { .30, 0 }, { .55, 3 }, { .62, 5 }, { .70, 11 }, { 1, 14 } };
        static double ProfileLevel(double m)
        {
            for (int i = 1; i < HeightProfile.GetLength(0); i++) if (m <= HeightProfile[i, 0]) return Lerp(HeightProfile[i - 1, 1], HeightProfile[i, 1], Smooth(HeightProfile[i - 1, 0], HeightProfile[i, 0], m));
            return 14;
        }
        double ProfileHeight(double x, double z)
        {
            double wx = x + noise.Sample(x * .006 + 51, z * .006) * 23, wz = z + noise.Sample(x * .006, z * .006 - 39) * 23;
            double m = noise.Fbm(wx * .0035 + 31, wz * .0035 - 17, 3) * .5 + .5;
            double continental = noise.Fbm(x * .0012 + 91, z * .0012 - 63, 3) * .5 + .5, sea = Smooth(.30, .22, continental) * Smooth(240, 420, Hypot(x, z)); m = Math.Max(0, m - sea * .35);
            return (ProfileLevel(m) + noise.Fbm(x * .035, z * .035, 3) * 1.2 + (m > .6 ? noise.Ridge(wx * .012, wz * .012, 3) * 2 : 0)) * Settings.stepHeight;
        }
        public Watercourse Watercourse(double x, double z)
        {
            if (Hypot(x, z) < 80) return new Watercourse(1e6, 0);
            var result = Hydrology.Sample(x, z); var channel = ChapterOne ? SilverWatershed.Channel(x) : null;
            var source = channel == null ? null : new Watercourse(Math.Abs(z - channel.z), channel.halfWidth, "stream");
            foreach (var stream in new[] { ChapterOne ? SilverWatershed.Tributary(x, z) : null, Falls?.Sample(x, z), source })
                if (stream != null && stream.width > 0 && stream.distance - stream.width < result.distance - result.width) result = stream;
            return result;
        }
        public double Water(double x, double z) => (ChapterOne ? SilverWatershed.HeadWater(x, z, Settings.waterLevel, Settings.stepHeight) : null) ?? WaterModifier?.Invoke(x, z, Settings.waterLevel) ?? Settings.waterLevel;
        double NaturalHeight(double x, double z)
        {
            if (natural.TryGet((x, z), out var saved)) return saved;
            double distance = Hypot(x, z), height = Lerp(Settings.spawnHeight, ProfileHeight(x, z), Smooth(45, 100, distance));
            var channel = Watercourse(x, z); double bank = Smooth(channel.width, channel.width + 9, channel.distance);
            if (distance > 24)
            {
                double core = Math.Max(0, 1 - channel.distance / Math.Max(.05, channel.width)), variation = noise.Sample(x * .025, z * .025) * .4;
                double depth = channel.kind == "river" ? .32 + Math.Pow(core, 1.3) * (1.8 + Clamp(variation, -.4, .4)) : .25 + core * .48;
                depth = Lerp(depth, .35, Smooth(.12, .28, noise.Sample(x * .018 + 83, z * .018 - 57)));
                height = Lerp(Settings.waterLevel - depth, height, bank);
            }
            foreach (var f in NearbyFoundations(x, z))
            {
                double d = Hypot(x - f.x, z - f.z); if (d < f.radius + f.blend) height = Lerp(f.y, height, Smooth(f.radius, f.radius + f.blend, d));
            }
            natural.Set((x, z), height); return height;
        }
        public bool TownEligible(TownAnchor site)
        {
            if (site.y.HasValue && !double.IsNaN(site.y.Value) && !double.IsInfinity(site.y.Value)) return true;
            if (ChapterOne && site.id != "town:origin" && Definition.SiteConflict(site.x, site.z)) return false;
            var key = (site.x, site.z, site.radius); if (eligibility.TryGet(key, out var saved)) return saved;
            var water = Watercourse(site.x, site.z); double h = NaturalHeight(site.x, site.z);
            bool eligible = h > Settings.waterLevel + .8 && water.distance > water.width + 14;
            if (eligible && site.id != "town:origin") for (int i = 0; i < 8; i++)
            {
                double a = i * Math.PI / 4;
                if (Math.Abs(NaturalHeight(site.x + Math.Cos(a) * site.radius, site.z + Math.Sin(a) * site.radius) - h) > 2.6) { eligible = false; break; }
            }
            eligibility.Set(key, eligible); return eligible;
        }
        public bool WildlifeSpawnAllowed(double x,double z)
        {
            foreach(var town in Towns.Around(x,z))if(TownEligible(town)&&Hypot(x-town.x,z-town.z)<town.radius+3)return false;
            return true;
        }
        double RawHeight(double x, double z)
        {
            double height = NaturalHeight(x, z);
            if (ChapterOne)
            {
                double weight = Definition.VillageWeight(x, z);
                if (weight > 0)
                {
                    double level = Round(Math.Max(NaturalHeight(-80, 0), Settings.waterLevel + 1.6) / Settings.stepHeight) * Settings.stepHeight;
                    height = TerrainDefinition.EastApproach(x, z, level, Settings.stepHeight) ?? Lerp(height, level, weight);
                    foreach (var f in NearbyFoundations(x, z)) if (preserved.Contains(f))
                    {
                        double distance = Hypot(x - f.x, z - f.z); if (distance < f.radius + f.blend) height = Lerp(f.y, height, Smooth(f.radius, f.radius + f.blend, distance));
                    }
                    return height;
                }
            }
            double originDistance = Hypot(x, z); if (originDistance < 45) return height;
            var town = Towns.Near(x, z); if (town == null || !TownEligible(town)) return height;
            foreach (var f in NearbyFoundations(x, z)) if (Hypot(f.x - x, f.z - z) < f.radius + 5) return height;
            double flattened = Lerp(town.y ?? NaturalHeight(town.x, town.z), height, Smooth(town.radius, town.radius + 10, Hypot(x - town.x, z - town.z)));
            return Lerp(height, flattened, Smooth(45, 60, originDistance));
        }
        public int Level(int gx, int gz)
        {
            if (levels.TryGet((gx, gz), out var saved)) return saved;
            double x = (gx + .5) * Settings.tileSize, z = (gz + .5) * Settings.tileSize;
            int level = Round(RawHeight(x, z) / Settings.stepHeight);
            if (ChapterOne) level = (int)(SilverWatershed.TerrainLevel(x, z, level, Settings.waterLevel, Settings.stepHeight) ?? level);
            if (Falls != null) level = Falls.TerrainLevel(x, z, level, Settings.waterLevel, Settings.stepHeight);
            levels.Set((gx, gz), level); return level;
        }
        static readonly (int, int, string)[] Directions = { (1, 0, "px"), (-1, 0, "nx"), (0, 1, "pz"), (0, -1, "nz") };
        public WorldRamp Stair(int gx, int gz)
        {
            double x = (gx + .5) * Settings.tileSize, z = (gz + .5) * Settings.tileSize;
            if (Hypot(x, z) > Settings.spawnFlatRadius * 1.2) return null;
            if (stairs.TryGet((gx, gz), out var saved)) return saved;
            var result = ComputeStair(gx, gz, x, z); stairs.Set((gx, gz), result); return result;
        }
        WorldRamp ComputeStair(int gx, int gz, double x, double z)
        {
            int level = Level(gx, gz); double sh = Settings.stepHeight;
            if (level * sh < Settings.waterLevel + .05 || Hypot(x, z) < Settings.spawnFlatRadius * .65) return null;
            double hash = Math.Abs(Math.Sin(gx * 12.9898 + gz * 78.233 + Seed) * 43758.5453) % 1;
            if (hash > .18) return null;
            foreach (var d in Directions) if (Level(gx + d.Item1, gz + d.Item2) == level + 1 && Level(gx - d.Item1, gz - d.Item2) == level)
                return new WorldRamp { gx = gx, gz = gz, dir = d.Item3, baseY = level * sh, topY = (level + 1) * sh };
            return null;
        }
        public WorldRamp Ramp(int gx, int gz)
        {
            if (ChapterOne) { var bank = SilverWatershed.BankStair(gx, gz, Settings.tileSize, Settings.waterLevel, Settings.stepHeight); if (bank != null) return bank; }
            if (ramps.TryGet((gx, gz), out var saved)) return saved;
            var result = ComputeRamp(gx, gz); ramps.Set((gx, gz), result); return result;
        }
        WorldRamp ComputeRamp(int gx, int gz)
        {
            double ts = Settings.tileSize, x = (gx + .5) * ts, z = (gz + .5) * ts, sh = Settings.stepHeight; int level = Level(gx, gz);
            if (Hypot(x, z) < 60 || level * sh <= Settings.waterLevel + .1 || ChapterOne && SilverWatershed.BedLevel(x, z, Settings.waterLevel, sh).HasValue || Towns.Near(x, z) != null) return null;
            foreach (var f in NearbyFoundations(x, z)) if (Hypot(f.x - x, f.z - z) < f.radius + 6) return null;
            foreach (var d in Directions)
            {
                int a = d.Item1, b = d.Item2;
                if (Level(gx + a, gz + b) != level + 1 || Level(gx - a, gz - b) != level || Level(gx + 2 * a, gz + 2 * b) != level + 1) continue;
                bool valid = true;
                foreach (int side in new[] { -1, 1 }) if (Level(gx - b * side, gz + a * side) != level || Level(gx + a - b * side, gz + b + a * side) != level + 1) { valid = false; break; }
                if (!valid || Math.Abs(NaturalHeight(x + a * ts, z + b * ts) - NaturalHeight(x, z)) > sh) continue;
                return new WorldRamp { gx = gx, gz = gz, dir = d.Item3, baseY = level * sh, topY = (level + 1) * sh };
            }
            return null;
        }
        public double RoadHeight(double x, double z) => Level((int)Math.Floor(x / Settings.tileSize), (int)Math.Floor(z / Settings.tileSize)) * Settings.stepHeight;
        public double GroundHeight(double x, double z)
        {
            double tx = x / Settings.tileSize, tz = z / Settings.tileSize; int gx = (int)Math.Floor(tx), gz = (int)Math.Floor(tz);
            var stair = Stair(gx, gz) ?? Ramp(gx, gz); if (stair == null) return Level(gx, gz) * Settings.stepHeight;
            double t = stair.dir == "px" ? tx - gx : stair.dir == "nx" ? 1 - (tx - gx) : stair.dir == "pz" ? tz - gz : 1 - (tz - gz);
            return Lerp(stair.baseY, stair.topY, Clamp(t));
        }
        public double Height(double x, double z) { double ground = GroundHeight(x, z); return PlatformHeight?.Invoke(x, z, ground) ?? ground; }
        public double Slope(double x, double z)
        {
            int gx = (int)Math.Floor(x / Settings.tileSize), gz = (int)Math.Floor(z / Settings.tileSize);
            if (Stair(gx, gz) != null) return .25; if (Ramp(gx, gz) != null) return Settings.stepHeight / Settings.tileSize;
            int center = Level(gx, gz), difference = 0; foreach (var d in Directions) difference = Math.Max(difference, Math.Abs(center - Level(gx + d.Item1, gz + d.Item2)));
            return difference * Settings.stepHeight / Settings.tileSize;
        }
        public ClimateSample Biome(double x, double z, double? y = null)
        {
            var sample = climate.Sample(x, z, y ?? Height(x, z)); if (!ChapterOne) return sample;
            AuthoredSite chosen = null; double weight = 0;
            foreach (var site in Definition.Nearby(x, z))
            {
                if (string.IsNullOrEmpty(site.biome) || site.biomeRadius == 0) continue;
                double w = 1 - Smooth(site.biomeRadius * .7, site.biomeRadius, Hypot(x - site.x, z - site.z)); if (w > weight) { weight = w; chosen = site; }
            }
            if (chosen == null || weight <= 0) return sample;
            foreach (var key in ClimateField.Order) sample.blend[key] *= 1 - weight;
            sample.blend[chosen.biome] += weight;
            foreach (var key in ClimateField.Order) sample.weights[key] = sample.blend[key];
            // JS reduce retains the first key on ties. The override uses the same insertion order.
            sample.id = ClimateField.Order[0]; foreach (var key in ClimateField.Order) if (sample.blend[key] > sample.blend[sample.id]) sample.id = key;
            double temp = .62, wet = .55;
            switch (chosen.biome) { case "temperate": temp = .62; wet = .55; break; case "wetland": temp = .6; wet = .9; break; case "highland": temp = .35; wet = .5; break; case "taiga": temp = .15; wet = .6; break; case "dry": temp = .85; wet = .2; break; case "coast": temp = .6; wet = .7; break; }
            sample.temp = Lerp(sample.temp, temp, weight); sample.wet = Lerp(sample.wet, wet, weight); return sample;
        }
        public HabitatSample Habitat(double x, double z)
        {
            var water = Watercourse(x, z); double y = GroundHeight(x, z);
            return ecology.Sample(x, z, y, Slope(x, z), Water(x, z), water.distance - water.width, ChapterOne ? Biome(x, z, y) : null);
        }
        public SurfaceSample Surface(double x, double z, double? y = null)
        {
            double height = y ?? Height(x, z); var channel = Watercourse(x, z);
            var s = surface.Sample(x, z, height, Settings.waterLevel, channel.distance - channel.width);
            var town = height > Settings.waterLevel + .1 ? Towns.Near(x, z) : null;
            if (town != null && TownEligible(town)) s.humus = Math.Max(s.humus, 1 - Smooth(18, 34, Hypot(x - town.x, z - town.z)));
            // Road masks are layered by NativeRoadNetwork; they do not affect terrain height.
            if (RoadAt != null && height >= Settings.waterLevel - 1 && RoadAt(x, z)) { s.texture = "shore"; s.shore = .85; s.rock = 0; s.humus = 0; }
            return s;
        }
        public Func<double, double, bool> RoadAt;
        public double Canopy(double x,double z)=>ecology.Canopy(x,z);
        public double StoryVegetation(double x, double z)
        {
            if (!ChapterOne) return 1;
            if (ChapterGround.RuinBlend(x, z) > 0 || SilverWatershed.InLake(x, z, 1.65) || Hypot((x + 200) / 38, (z + 420) / 31) <= 1.2) return 0;
            double bridgeEdge = Math.Max(Math.Abs(x - 142) - 2.55, Math.Abs(z + 19) - 12);
            double weight = Math.Min(SilverWatershed.Vegetation(x, z), Smooth(0, 1, bridgeEdge / 1.8));
            foreach (var site in Definition.Nearby(x, z))
            {
                if (site.flatRadius == 0 || !string.IsNullOrEmpty(site.reuse)) continue;
                weight = Math.Min(weight, Smooth(site.flatRadius + 4, site.flatRadius + 16, Hypot(x - site.x, z - site.z)));
            }
            return weight;
        }
    }
}
