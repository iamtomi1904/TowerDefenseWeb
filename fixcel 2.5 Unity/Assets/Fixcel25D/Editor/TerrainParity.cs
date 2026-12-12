using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEngine;
using Fixcel25D.WorldGeneration;

namespace Fixcel25D.Editor
{
    [Serializable] sealed class BlendReference { public string id; public double value; }
    [Serializable] sealed class ClimateReference { public string id; public double temp, wet; public BlendReference[] blend; }
    [Serializable] sealed class TerrainPointReference
    {
        public double x, z, height, water, slope;
        public Watercourse channel;
        public ClimateReference biome;
        public SurfaceSample surface;
        public HabitatSample habitat;public GroundSample ground;public bool road;
    }
    [Serializable] sealed class TerrainSeedReference { public int seed; public TerrainPointReference[] points; }
    [Serializable] sealed class TerrainReferences { public TerrainSeedReference[] sets; }
    [Serializable] sealed class TerrainParityReport { public int seeds, points, comparisons, failures; public double maxHeightError, maxNumericError; public string[] firstFailures; }
    public static class TerrainParity
    {
        public static void VerifyAndSmoke() { Run(); RuntimeSmoke.Run(); }
        [MenuItem("Fixcel 2.5D/Verify native terrain against web references")]
        public static void Run()
        {
            var references = JsonUtility.FromJson<TerrainReferences>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/terrain-parity.json"));
            var report = new TerrainParityReport(); var errors = new List<string>();
            foreach (var set in references.sets)
            {
                var field = new NativeTerrainField(TerrainDefinition.Load(), set.seed); report.seeds++;
                foreach (var p in set.points)
                {
                    report.points++; string context = set.seed + " @ " + p.x + "," + p.z + " ";
                    void Numeric(string name, double actual, double expected, double tolerance = 1e-8)
                    {
                        report.comparisons++; double delta = Math.Abs(actual - expected); report.maxNumericError = Math.Max(report.maxNumericError, delta);
                        if (name == "height") report.maxHeightError = Math.Max(report.maxHeightError, delta);
                        if (!double.IsNaN(actual) && delta <= tolerance) return; report.failures++;
                        if (errors.Count < 40) errors.Add(context + name + ": " + actual.ToString("R") + " != " + expected.ToString("R"));
                    }
                    void Text(string name, string actual, string expected)
                    {
                        report.comparisons++; if (actual == expected) return; report.failures++; if (errors.Count < 40) errors.Add(context + name + ": " + actual + " != " + expected);
                    }
                    Numeric("height", field.GroundHeight(p.x, p.z), p.height); Numeric("water", field.Water(p.x, p.z), p.water); Numeric("slope", field.Slope(p.x, p.z), p.slope);
                    var c = field.Watercourse(p.x, p.z); Numeric("channel.distance", c.distance, p.channel.distance); Numeric("channel.width", c.width, p.channel.width); Text("channel.kind", c.kind, p.channel.kind);
                    var b = field.Biome(p.x, p.z, p.height); Text("biome.id", b.id, p.biome.id); Numeric("biome.temp", b.temp, p.biome.temp); Numeric("biome.wet", b.wet, p.biome.wet);
                    foreach (var w in p.biome.blend) Numeric("blend." + w.id, b.blend[w.id], w.value);
                    var s = field.Surface(p.x, p.z, p.height); Numeric("surface.wet", s.wet, p.surface.wet); Numeric("surface.shore", s.shore, p.surface.shore); Numeric("surface.rock", s.rock, p.surface.rock); Numeric("surface.humus", s.humus, p.surface.humus); Numeric("surface.variation", s.variation, p.surface.variation); Text("surface.texture", s.texture, p.surface.texture);
                    if(p.ground!=null){var g=ChapterGround.Sample(field,p.x,p.z,p.height,p.water);Numeric("ground.family",g.family,p.ground.family);Numeric("ground.blend",g.blend,p.ground.blend);var tint=p.ground.tint??new double[]{1,1,1};for(int i=0;i<3;i++)Numeric("ground.tint",g.tint[i],tint[i]);Numeric("road",field.Roads.At(p.x,p.z)?1:0,p.road?1:0);}
                    var h = field.Habitat(p.x, p.z); Text("habitat.biome", h.biome, p.habitat.biome); Text("habitat.soil", h.soil, p.habitat.soil); Numeric("habitat.elevation", h.elevation, p.habitat.elevation); Numeric("habitat.moisture", h.moisture, p.habitat.moisture); Numeric("habitat.canopy", h.canopy, p.habitat.canopy); Numeric("habitat.temperature", h.temperature, p.habitat.temperature); Numeric("habitat.bank", h.bank, p.habitat.bank); Numeric("habitat.slope", h.slope, p.habitat.slope);
                }
                Debug.Log("FIXCEL_TERRAIN_SEED_CHECKED " + set.seed + " points=" + set.points.Length);
            }
            report.firstFailures = errors.ToArray(); Directory.CreateDirectory("Docs"); File.WriteAllText("Docs/terrain-parity-result.json", JsonUtility.ToJson(report, true));
            if (report.failures > 0) throw new Exception("Native terrain parity failed: " + report.failures + ". " + string.Join("\n", errors));
            Debug.Log("FIXCEL_TERRAIN_PARITY_PASSED " + report.points + " points; " + report.comparisons + " comparisons");
        }
    }
}
