using System;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace Fixcel25D.Editor
{
    public static class SceneDimensions
    {
        [Serializable] sealed class Report { public int seeds, meshes, vertices; public float maxWorldUnitError; public string policy; public string limitation; }
        [MenuItem("Fixcel 2.5D/Verify all imported web dimensions")]
        public static void Run()
        {
            var report = new Report {
                policy = "Source geometry, matrices, UVs and calibrated ground contacts retained; renderer performs only Z handedness conversion. Float tolerance 0.0005 world units.",
                limitation = "Checks imported geometry in captured hour-12/default states. Does not certify custom effects, animation, gameplay, light or all procedural plants."
            };
            foreach (int seed in new[] { 20261125, 42, 701 })
            {
                var root = new GameObject("Dimension audit");
                try
                {
                    var scene = root.AddComponent<ExactScene>(); if (!scene.Load(seed)) throw new Exception("Missing original scene " + seed);
                    var result = scene.ValidateDimensions(); report.seeds++; report.meshes += result.meshes; report.vertices += result.vertices; report.maxWorldUnitError = Mathf.Max(report.maxWorldUnitError, result.maxError);
                }
                finally { UnityEngine.Object.DestroyImmediate(root); }
            }
            Directory.CreateDirectory("Docs"); File.WriteAllText("Docs/scene-dimensions-result.json", JsonUtility.ToJson(report, true));
            Debug.Log("FIXCEL_SCENE_DIMENSIONS_PASSED " + report.meshes + " meshes; max error=" + report.maxWorldUnitError);
        }
        public static void VerifyAndRender() { Run(); RuntimeSmoke.Run(); }
    }
}
