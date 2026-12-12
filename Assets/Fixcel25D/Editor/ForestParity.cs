using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEngine;
using Fixcel25D.WorldGeneration;

namespace Fixcel25D.Editor
{
    [Serializable] sealed class ForestPropReference
    {
        public string id, kind, visualKind; public double x, y, z, scale, rotY, priority, spacing;
        public ForestAppearance appearance; public bool excluded;
        public VertexReference[] drawVertices;
    }
    [Serializable] sealed class VertexReference { public double[] values; }
    [Serializable] sealed class ForestChunkReference { public int cx, cz; public ForestPropReference[] props; }
    [Serializable] sealed class ForestSeedReference { public int seed; public ForestChunkReference[] chunks; public NativeDock dock; }
    [Serializable] sealed class TemplateProbe { public string id; public VertexReference[] vertices; }
    [Serializable] sealed class ShadowCase { public double hour; public double[] slope; }
    [Serializable] sealed class ForestReferences { public ForestSeedReference[] sets; public TemplateProbe[] templateProbes; public ShadowCase[] shadowCases; }
    [Serializable] sealed class ForestParityReport { public int seeds, chunks, props, reverseOrderProps, comparisons, visualTemplates, templateProbes, shadowCases; public double maxError, maxVertexError; public string note; }
    public static class ForestParity
    {
        public static void VerifyAndRender(){Run();RuntimeSmoke.Run();}
        [MenuItem("Fixcel 2.5D/Verify natural forest against web generator")]
        public static void Run()
        {
            var reference = JsonUtility.FromJson<ForestReferences>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/forest-parity.json"));
            var report = new ForestParityReport { note = "Direct web generator references: IDs, order, positions, scale, spacing, appearance, visual variant, realm clearance and dock; repeated with reverse chunk load order." };
            var definition = ForestDefinition.Load(); report.visualTemplates = definition.visuals.Length;
            foreach (var set in reference.sets)
            {
                var generator = new NativeForestGenerator(new NativeTerrainField(TerrainDefinition.Load(), set.seed), definition); report.seeds++;
                void Number(string id, string field, double actual, double expected)
                {
                    report.comparisons++; double error = Math.Abs(actual - expected); report.maxError = Math.Max(report.maxError, error);
                    if (error > 1e-8 || double.IsNaN(error)) throw new Exception("Forest mismatch " + set.seed + " " + id + " " + field + " " + actual.ToString("R") + " != " + expected.ToString("R"));
                }
                void VerifyChunk(NativeForestGenerator g, ForestChunkReference chunk, bool reverse)
                {
                    var actual = g.GenerateChunk(chunk.cx, chunk.cz);
                    if (actual.Count != chunk.props.Length) throw new Exception("Forest count mismatch " + set.seed + " " + chunk.cx + "," + chunk.cz + ": " + actual.Count + " != " + chunk.props.Length);
                    for (int i = 0; i < actual.Count; i++)
                    {
                        var p = actual[i]; var expected = chunk.props[i];
                        if (p.id != expected.id || p.kind != expected.kind) throw new Exception("Forest ID/order mismatch " + set.seed + " " + p.id + " != " + expected.id);
                        Number(p.id, "x", p.x, expected.x); Number(p.id, "y", p.y, expected.y); Number(p.id, "z", p.z, expected.z); Number(p.id, "scale", p.scale, expected.scale); Number(p.id, "rotY", p.rotY, expected.rotY); Number(p.id, "priority", p.priority, expected.priority); Number(p.id, "spacing", p.spacing, expected.spacing);
                        var a = g.Appearance(p.id, p.kind); Number(p.id, "width", a.width, expected.appearance.width); Number(p.id, "height", a.height, expected.appearance.height);
                        for (int axis = 0; axis < 3; axis++) Number(p.id, "tint", a.tint[axis], expected.appearance.tint[axis]);
                        if (g.VisualKind(p) != expected.visualKind || g.Excluded(p.x, p.z) != expected.excluded) throw new Exception("Forest variant/clearance mismatch " + set.seed + " " + p.id);
                        if(expected.drawVertices!=null){var card=NativeForestView.CardVertices(p,definition.Visual(expected.visualKind),a);for(int j=0;j<4;j++){var web=WorldCoordinates.ToWeb(card[j]);for(int axis=0;axis<3;axis++){double error=Math.Abs(web[axis]-expected.drawVertices[j].values[axis]);report.maxVertexError=Math.Max(report.maxVertexError,error);if(error>.0002)throw new Exception("Original template/pivot mismatch "+p.id+" vertex="+j+" axis="+axis+" error="+error);}}}
                        if (reverse) report.reverseOrderProps++; else report.props++;
                    }
                    if (!reverse) report.chunks++;
                }
                foreach (var chunk in set.chunks) VerifyChunk(generator, chunk, false);
                if ((generator.Dock == null) != (set.dock == null)) throw new Exception("Dock presence mismatch " + set.seed);
                if (set.dock != null)
                {
                    Number("dock", "x", generator.Dock.x, set.dock.x); Number("dock", "z", generator.Dock.z, set.dock.z); Number("dock", "dx", generator.Dock.dx, set.dock.dx); Number("dock", "dz", generator.Dock.dz, set.dock.dz);
                    Number("dock", "deck", generator.Dock.deck, set.dock.deck); Number("dock", "length", generator.Dock.length, set.dock.length); Number("dock", "approach", generator.Dock.approach, set.dock.approach);
                }
                var reversed = new NativeForestGenerator(new NativeTerrainField(TerrainDefinition.Load(), set.seed), definition);
                for (int i = set.chunks.Length - 1; i >= 0; i--) VerifyChunk(reversed, set.chunks[i], true);
                Debug.Log("FIXCEL_FOREST_SEED_CHECKED " + set.seed);
            }
            foreach(var probe in reference.templateProbes){var p=new GeneratedProp{scale=1};var card=NativeForestView.CardVertices(p,definition.Visual(probe.id),new ForestAppearance());for(int j=0;j<4;j++){var web=WorldCoordinates.ToWeb(card[j]);for(int axis=0;axis<3;axis++){double error=Math.Abs(web[axis]-probe.vertices[j].values[axis]);report.maxVertexError=Math.Max(report.maxVertexError,error);if(error>.000002)throw new Exception("Template dimension mismatch "+probe.id);}}report.templateProbes++;}
            foreach(var sample in reference.shadowCases){var slope=NativeForestView.ShadowSlope(sample.hour);if(Math.Abs(slope.x-sample.slope[0])>.000001||Math.Abs(slope.y-sample.slope[1])>.000001)throw new Exception("Shadow projection slope mismatch "+sample.hour);report.shadowCases++;}
            Directory.CreateDirectory("Docs"); File.WriteAllText("Docs/forest-parity-result.json", JsonUtility.ToJson(report, true));
            Debug.Log("FIXCEL_FOREST_PARITY_PASSED " + report.props + " props in " + report.chunks + " chunks; templates=" + report.visualTemplates);
        }
    }
}
