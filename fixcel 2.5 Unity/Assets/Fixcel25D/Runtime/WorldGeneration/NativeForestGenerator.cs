using System;
using System.Collections.Generic;
using Fixcel25D;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    [Serializable] public sealed class GeneratedProp
    {
        public string id, kind;
        public double x, y, z, scale, rotY, priority, spacing;
    }
    [Serializable] public sealed class ForestAppearance { public double width = 1, height = 1; public double[] tint = { 1, 1, 1 }; }
    public sealed class ForestDistribution
    {
        readonly ForestDefinition definition;
        readonly ForestNoise vegetation, minerals;
        readonly Dictionary<string, ForestRule> rules = new Dictionary<string, ForestRule>();
        public ForestDistribution(int seed, ForestDefinition definition)
        {
            this.definition = definition; vegetation = new ForestNoise(seed ^ 0x35a71f); minerals = new ForestNoise(seed ^ 0x76d249);
            foreach (var rule in definition.rules) rules[rule.kind] = rule;
        }
        public (double forest, double stone) Sample(double x, double z) => (
            Smooth(.3, .67, .5 + vegetation.Fbm(x * .018 + 13.7, z * .018 - 9.3, 3) * .7),
            Smooth(.32, .68, .5 + minerals.Fbm(x * .03 - 7.9, z * .03 + 19.2, 3) * .7));
        public double Probability(string kind, double x, double z)
        {
            var sample = Sample(x, z); var nature = definition.Resource(kind);
            if (nature != null)
            {
                double species = .5 + vegetation.Fbm(x * .009 + HashText(kind) % 997, z * .009, 2) * .8, patch = Smooth(.32, .62, species);
                double rarity = rules.TryGetValue(kind, out var rule) && rule.rarity == "Hiếm" ? .35 : 1;
                return rarity * (nature.mineral ? .12 + sample.stone * .85 : nature.tree ? .07 + Smooth(.22, .7, sample.forest) * .93 : .25 + sample.forest * .5) * (.12 + patch * .88);
            }
            if (kind == "boulder" || kind == "ruin_pillar" || kind == "iron_ore" || kind == "clay" || kind == "pebble") return .12 + sample.stone * .85;
            if (kind == "mushroom" || kind == "fallen_log" || kind == "stump") return .1 + sample.forest * .8;
            if (kind == "flower_patch") return .75 - sample.forest * .55;
            if (kind == "blue_slime") return .3 + sample.forest * .25;
            return .07 + Smooth(.22, .7, sample.forest) * .93;
        }
    }

    /// <summary>The original candidate and cross-species spacing algorithm, in C#. No sampled placement snapshots.</summary>
    public sealed class NativeForestGenerator
    {
        public readonly NativeTerrainField Terrain;
        public readonly ForestDefinition Definition;
        public readonly ForestDistribution Distribution;
        public readonly NativeShorePlants Shore;
        readonly WorldCache<string, GeneratedProp> candidates = new WorldCache<string, GeneratedProp>(20000);
        readonly SourceLandmarkField landmarks;public readonly SourceWorldSitesField WorldSites;NativeDock dock; bool dockResolved;
        public NativeForestGenerator(NativeTerrainField terrain, ForestDefinition definition)
        {
            Terrain = terrain; Definition = definition;landmarks=new SourceLandmarkField(terrain);WorldSites=new SourceWorldSitesField(terrain); Distribution = new ForestDistribution(terrain.Seed, definition); Shore = new NativeShorePlants(this);
        }
        public NativeDock Dock
        {
            get
            {
                if (dockResolved) return dock;
                dockResolved = true; var origin = Terrain.Towns.Around(-80, 0).Find(t => t.id == "town:origin");
                dock = origin != null && Terrain.TownEligible(origin) ? NativeDock.Find(Terrain, origin) : null; return dock;
            }
        }
        public static double CellSize(ForestRule rule) => Math.Max(rule.minSpacing, Math.Sqrt(.65 / Math.Max(rule.density, 1e-8)));
        GeneratedProp Candidate(ForestRule rule, int gx, int gz)
        {
            string id = rule.kind + ":" + gx + ":" + gz;
            if (candidates.TryGet(id, out var cached)) return cached;
            var rng = new ForestRandom(Terrain.Seed ^ HashText(id)); double size = CellSize(rule);
            double x = (gx + .15 + rng.Next() * .7) * size, z = (gz + .15 + rng.Next() * .7) * size;
            double chance = rng.Next(), scale = rule.scaleRange[0] + (rule.scaleRange[1] - rule.scaleRange[0]) * rng.Next(), rotY = rng.Next() * Math.PI * 2;
            var nature = Definition.Resource(rule.kind); double priority = rng.Next() * .5 + (nature != null && nature.tree ? 0 : .5);
            GeneratedProp result = null;
            if (rule.density > 0 && Hypot(x, z) >= 5.5 && !((Math.Abs(x) < 2.2 && Math.Abs(z) < 10.5) || (Math.Abs(z) < 2.2 && Math.Abs(x) < 10.5)) && chance < Distribution.Probability(rule.kind, x, z))
            {
                double y = Terrain.Height(x, z);
                if (y >= rule.minHeight && y <= rule.maxHeight && (nature == null || Definition.Allows(rule.kind, Terrain.Habitat(x, z))))
                {
                    var blend = Terrain.Biome(x, z, y).blend;
                    string[] affinity = nature != null && nature.tree ? (rule.kind.Contains("pine") || rule.kind.Contains("cedar") ? new[] { "taiga", "temperate" } : new[] { "temperate", "wetland" }) : nature != null && nature.mineral ? new[] { "highland", "dry" } : new[] { "temperate", "wetland", "coast" };
                    double sum = 0; foreach (var key in affinity) sum += blend[key];
                    double density = (.5 + .5 * Math.Min(1, sum)) * Terrain.StoryVegetation(x, z);
                    if (chance < density && !Terrain.Roads.At(x, z) && Terrain.Slope(x, z) <= rule.maxSlope)
                        result = new GeneratedProp { id = id, kind = rule.kind, x = x, y = y - .04, z = z, scale = scale, rotY = rotY, priority = priority, spacing = Math.Max(rule.minSpacing, rule.colliderRadius * scale * 2) };
                }
            }
            candidates.Set(id, result); return result;
        }
        List<GeneratedProp> Neighbors(ForestRule rule, double x, double z, double radius)
        {
            var result = new List<GeneratedProp>(); if (rule.density <= 0) return result; double size = CellSize(rule);
            for (int gz = (int)Math.Floor((z - radius) / size); gz <= (int)Math.Floor((z + radius) / size); gz++)
            for (int gx = (int)Math.Floor((x - radius) / size); gx <= (int)Math.Floor((x + radius) / size); gx++)
            { var candidate = Candidate(rule, gx, gz); if (candidate != null) result.Add(candidate); }
            return result;
        }
        public bool HasCandidateNear(double x, double z, double spacing)
        {
            foreach (var rule in Definition.rules)
            {
                double radius = Math.Max(spacing, Math.Max(rule.minSpacing, rule.colliderRadius * rule.scaleRange[1] * 2));
                foreach (var item in Neighbors(rule, x, z, radius)) if (Hypot(item.x - x, item.z - z) < Math.Max(spacing, item.spacing)) return true;
            }
            return false;
        }
        public bool HasFooting(string kind, double x, double z, double scale, double radius)
        {
            var nature = Definition.Resource(kind); if (nature == null || !nature.tree && !nature.mineral) return true;
            double y = Terrain.Height(x, z), r = Math.Max(.25, radius * scale + .12); if (double.IsNaN(y) || double.IsInfinity(y)) return false;
            for (int i = 0; i < 8; i++)
            {
                double angle = i * Math.PI / 4, h = Terrain.Height(x + Math.Cos(angle) * r, z + Math.Sin(angle) * r);
                if (double.IsNaN(h) || double.IsInfinity(h) || Math.Abs(h - y) > .18) return false;
            }
            return true;
        }
        public List<GeneratedProp> GenerateChunk(int cx, int cz, double chunkSize = 28)
        {
            double minX = cx * chunkSize, minZ = cz * chunkSize; var result = new List<GeneratedProp>();
            foreach (var rule in Definition.rules) foreach (var item in Neighbors(rule, minX + chunkSize / 2, minZ + chunkSize / 2, chunkSize / 2))
            {
                if (item.x < minX || item.x >= minX + chunkSize || item.z < minZ || item.z >= minZ + chunkSize) continue;
                bool blocked = false;
                foreach (var otherRule in Definition.rules)
                {
                    double radius = Math.Max(item.spacing, Math.Max(otherRule.minSpacing, otherRule.colliderRadius * otherRule.scaleRange[1] * 2));
                    foreach (var other in Neighbors(otherRule, item.x, item.z, radius))
                    {
                        if (other.id == item.id) continue;
                        bool wins = other.priority < item.priority || other.priority == item.priority && string.CompareOrdinal(other.id, item.id) < 0;
                        if (wins && Hypot(other.x - item.x, other.z - item.z) < Math.Max(item.spacing, other.spacing)) { blocked = true; break; }
                    }
                    if (blocked) break;
                }
                if (!blocked && HasFooting(item.kind, item.x, item.z, item.scale, rule.colliderRadius)) result.Add(item);
            }
            return result;
        }
        public bool Excluded(double x, double z)
        {
            if (Hypot(x, z) < 14 || Definition.VillageClear(Terrain, x, z) || WorldSites.ClearAt(x,z)) return true;foreach(var landmark in landmarks.Around(x,z))if(Hypot(x-landmark.x,z-landmark.z)<5)return true;
            var d = Dock; if (d != null && (d.Contains(x, z, true) || Hypot(x - d.x, z - d.z) < 13)) return true;
            foreach (var site in Terrain.Towns.Around(x, z)) if (Terrain.TownEligible(site) && Hypot(x - site.x, z - site.z) < site.radius) return true;
            return false;
        }
        public ForestAppearance Appearance(string id, string kind)
        {
            if (Definition.Resource(kind)?.tree != true) return new ForestAppearance();
            var rng = new ForestRandom(HashText(id)); double warm = rng.Next(), brightness = .96 + rng.Next() * .08;
            bool deciduous = kind == "nature_oak" || kind == "nature_birch" || kind == "nature_maple" || kind == "nature_chestnut" || kind == "nature_elm", amber = deciduous && warm > .78;
            return new ForestAppearance { width = .92 + rng.Next() * .16, height = .94 + rng.Next() * .12, tint = amber ? new[] { brightness * 1.85, brightness * .98, brightness * .65 } : new[] { brightness * (.96 + warm * .04), brightness, brightness * (.94 + (1 - warm) * .06) } };
        }
        public string VisualKind(GeneratedProp prop) => prop.kind == "nature_pine" && Terrain.Biome(prop.x, prop.z).weights["taiga"] > .55 ? "nature_snow_pine" : prop.kind;
    }
}
