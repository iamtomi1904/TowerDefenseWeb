using System;
using System.Collections.Generic;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    [Serializable] public sealed class EcologyRule
    {
        public string[] soils, biomes;
        public double[] elevation, moisture, canopy, temperature, bank;
        public double maxSlope;
        public bool enabled;
    }
    [Serializable] public sealed class ForestRule
    {
        public string kind, rarity;
        public double density, minHeight, maxHeight, maxSlope, minSpacing, colliderRadius;
        public double[] scaleRange;
    }
    [Serializable] public sealed class ForestVisual
    {
        public string id, map, normal;
        public double width, height, foot, alphaTest;
        public double[] uvMatrix;
    }
    [Serializable] public sealed class VillageYard { public double x, z, width; }
    [Serializable] public sealed class ForestDefinition
    {
        public ForestRule[] rules;
        public Nature[] resources;
        public ForestVisual[] visuals;
        public VillageYard[] villageYards;
        Dictionary<string, Nature> byKind;
        Dictionary<string, ForestVisual> byVisual;
        public static ForestDefinition Load() => Content.Json<ForestDefinition>("forest-generation.json");
        public Nature Resource(string id)
        {
            if (byKind == null) { byKind = new Dictionary<string, Nature>(); foreach (var resource in resources) byKind[resource.id] = resource; }
            return byKind.TryGetValue(id, out var found) ? found : null;
        }
        public ForestVisual Visual(string id)
        {
            if (byVisual == null) { byVisual = new Dictionary<string, ForestVisual>(); foreach (var visual in visuals) byVisual[visual.id] = visual; }
            return byVisual.TryGetValue(id, out var found) ? found : null;
        }
        static readonly Dictionary<string, string[]> Homes = new Dictionary<string, string[]> {
            {"nature_cedar",new[]{"taiga","highland"}}, {"nature_snow_berry",new[]{"taiga"}}, {"nature_ice",new[]{"taiga","highland"}},
            {"nature_cotton",new[]{"dry"}}, {"nature_salt",new[]{"dry","coast"}}, {"nature_palm",new[]{"dry","coast"}}, {"nature_peat",new[]{"wetland"}},
            {"nature_willow",new[]{"wetland","coast"}}, {"nature_reed",new[]{"wetland","coast"}}, {"nature_granite",new[]{"highland"}},
            {"nature_flint",new[]{"highland","temperate"}}, {"nature_obsidian",new[]{"highland"}}
        };
        static readonly HashSet<string> TaigaKinds = new HashSet<string> { "nature_pine", "nature_cedar", "nature_snow_berry", "nature_ice", "nature_moss", "nature_deadwood", "nature_fallen_log" };
        static bool Between(double n, double[] range) => range != null && range.Length == 2 && n >= range[0] && n <= range[1];
        public bool Allows(string kind, HabitatSample sample)
        {
            var resource = Resource(kind); if (resource == null) return true;
            if (sample.biome == "taiga" && !resource.mineral && !TaigaKinds.Contains(kind)) return false;
            if ((kind == "nature_palm" || kind == "nature_rubber") && sample.temperature < .7) return false;
            if (sample.biome != null && Homes.TryGetValue(kind, out var homes) && Array.IndexOf(homes, sample.biome) < 0) return false;
            if (kind == "nature_palm" && sample.bank > 20) return false;
            var rule = resource.ecology;
            if (sample.biome != null && rule.biomes != null && Array.IndexOf(rule.biomes, sample.biome) < 0) return false;
            return rule.enabled && Array.IndexOf(rule.soils, sample.soil) >= 0 && sample.slope <= rule.maxSlope &&
                Between(sample.elevation, rule.elevation) && Between(sample.moisture, rule.moisture) && Between(sample.canopy, rule.canopy) && Between(sample.temperature, rule.temperature) && Between(sample.bank, rule.bank);
        }
        public bool VillageClear(NativeTerrainField terrain, double x, double z)
        {
            if (Hypot(x, z) < 24 || Math.Abs(x + 80) > 110 || Math.Abs(z) > 115) return false;
            if (terrain.Definition.VillageWeight(x, z) == 1) return true;
            x += 80;
            if (Math.Abs(x) < 3 && z >= -44 && z <= 100 || Math.Abs(z) < 3 && Math.Abs(x) < 46 || Hypot(x, z) < 8 || Math.Abs(Hypot(x, z) - 18) < 1.6) return true;
            foreach (var yard in villageYards) if (Hypot(yard.x - x, yard.z - z) < yard.width * .55 + 1.5) return true;
            foreach (var district in terrain.Definition.districts) if (Hypot(district.x - x, district.z - z) < district.radius + 1) return true;
            return Math.Abs(x) < 18 && z > 68 && z < 98 || Hypot(x + 52, z - 20) < 8 || Hypot(x + 52, z + 29) < 7;
        }
    }

    [Serializable] public sealed class NativeDock
    {
        public double x, z, dx, dz, deck, length, approach;
        public bool Contains(double px, double pz, bool includeApproach = false)
        {
            double rx = px - x, rz = pz - z, along = rx * dx + rz * dz;
            return along >= (includeApproach ? -approach : 0) && along <= length + (includeApproach ? 5 : 0) && Math.Abs(rx * dz - rz * dx) <= 1.65 + (includeApproach ? 5 : 0);
        }
        public static NativeDock Find(NativeTerrainField field, TownAnchor town)
        {
            double water = field.Settings.waterLevel;
            for (double r = Math.Ceiling(town.radius); r <= 140; r += 2) for (int i = 0; i < 40; i++)
            {
                double angle = i * Math.PI / 20, dx = Math.Cos(angle), dz = Math.Sin(angle), tipX = town.x + r * dx, tipZ = town.z + r * dz;
                var channel = field.Watercourse(tipX, tipZ);
                if (channel.width == 0 || channel.distance > channel.width + .5 || field.Height(tipX, tipZ) > water - .12) continue;
                for (int length = 5; length <= 10; length++)
                {
                    double x = tipX - length * dx, z = tipZ - length * dz, bank = field.Height(x, z); if (bank < water + .1 || bank > water + 2) continue;
                    double deck = bank + .14; bool accessible = true;
                    for (int t = 1; t < length; t++) if (field.Height(x + t * dx, z + t * dz) > deck) { accessible = false; break; }
                    if (!accessible) continue;
                    double previous = bank;
                    for (int t = 1; t <= r - length - town.radius + 3; t++)
                    {
                        double y = field.Height(x - t * dx, z - t * dz); if (y <= water || Math.Abs(y - previous) > 1.05) { accessible = false; break; } previous = y;
                    }
                    if (accessible) return new NativeDock { x = x, z = z, dx = dx, dz = dz, deck = deck, length = length, approach = Math.Max(0, r - length - town.radius + 3) };
                }
            }
            return null;
        }
    }
}
