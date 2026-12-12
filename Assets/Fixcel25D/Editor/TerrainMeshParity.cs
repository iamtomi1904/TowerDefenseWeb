using System;using System.IO;using System.Collections.Generic;using UnityEngine;using UnityEditor;using Fixcel25D.WorldGeneration;
namespace Fixcel25D.Editor {
 [Serializable] sealed class TerrainMeshReference {public int seed,cx,cz;public Vector3[] vertices;}
 [Serializable] sealed class TerrainMeshReferences {public TerrainMeshReference[] sets;}
 public static class TerrainMeshParity {
  public static void VerifyAndRender(){Run();ForestParity.Run();SceneDimensions.Run();RuntimeSmoke.Run();}
  [MenuItem("Fixcel 2.5D/Verify terrain mesh against original web builder")]
  public static void Run(){var refs=JsonUtility.FromJson<TerrainMeshReferences>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/terrain-mesh-parity.json"));int total=0;float maximum=0;foreach(var r in refs.sets){var b=NativeTerrainMesh.Generate(new NativeTerrainField(TerrainDefinition.Load(),r.seed),r.cx,r.cz,14);if(b.vertices.Count!=r.vertices.Length)throw new Exception($"Terrain mesh count {r.seed}:{r.cx},{r.cz}: {b.vertices.Count} != {r.vertices.Length}");var used=new bool[b.vertices.Count];foreach(var expected in r.vertices){int found=-1;float distance=float.MaxValue;for(int i=0;i<b.vertices.Count;i++){if(used[i])continue;float d=(b.vertices[i]-expected).sqrMagnitude;if(d<distance){distance=d;found=i;}}if(distance>.00015f*.00015f)throw new Exception($"Terrain mesh vertex {r.seed}:{r.cx},{r.cz} {expected} delta={Mathf.Sqrt(distance)}");used[found]=true;maximum=Mathf.Max(maximum,Mathf.Sqrt(distance));total++;}}
   File.WriteAllText("Docs/terrain-mesh-parity-result.json",$"{{\"chunks\":{refs.sets.Length},\"vertices\":{total},\"maxPositionError\":{maximum.ToString(System.Globalization.CultureInfo.InvariantCulture)}}}");Debug.Log($"FIXCEL_TERRAIN_MESH_PARITY_PASSED chunks={refs.sets.Length} vertices={total} error={maximum}");}
 }
}
