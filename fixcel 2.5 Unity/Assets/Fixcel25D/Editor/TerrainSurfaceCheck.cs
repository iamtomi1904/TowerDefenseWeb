using System;
using System.IO;
using System.Collections.Generic;
using UnityEngine;
using Fixcel25D.WorldGeneration;
namespace Fixcel25D.Editor
{
    [Serializable] sealed class TerrainSurfaceVertex { public Vector3 position,normal; public Vector2 uv; public Color color; public int mode; public float depth; }
    [Serializable] sealed class TerrainSurfaceSet { public int seed,cx,cz; public TerrainSurfaceVertex[] vertices; }
    [Serializable] sealed class TerrainSurfaceReferences { public TerrainSurfaceSet[] sets; }
    public static class TerrainSurfaceCheck
    {
        static string Key(Vector3 p,int mode)=>mode+":"+Mathf.RoundToInt(p.x*1000)+":"+Mathf.RoundToInt(p.y*1000)+":"+Mathf.RoundToInt(p.z*1000);
        public static void Run()
        {
            var data=JsonUtility.FromJson<TerrainSurfaceReferences>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/terrain-surfaces.json"));
            var failures=new List<string>();int compared=0,normalErrors=0,colorErrors=0,uvErrors=0,depthErrors=0;
            foreach(var sample in data.sets)
            {
                var mesh=NativeTerrainMesh.Generate(new NativeTerrainField(TerrainDefinition.Load(),sample.seed),sample.cx,sample.cz,14);
                var buckets=new Dictionary<string,List<int>>();
                for(int i=0;i<mesh.vertices.Count;i++){var key=Key(mesh.vertices[i],Mathf.RoundToInt(mesh.mask[i].w));if(!buckets.TryGetValue(key,out var list))buckets[key]=list=new List<int>();list.Add(i);}
                foreach(var expected in sample.vertices)
                {
                    if(!buckets.TryGetValue(Key(expected.position,expected.mode),out var candidates)){if(failures.Count<20)failures.Add("Missing vertex "+expected.position);continue;}
                    int best=-1;float cost=float.MaxValue;
                    foreach(int i in candidates){var d=mesh.colors[i]-expected.color;float score=(mesh.normals[i]-expected.normal).sqrMagnitude+(mesh.uv[i]-expected.uv).sqrMagnitude+d.r*d.r+d.g*d.g+d.b*d.b;if(score<cost){cost=score;best=i;}}
                    if(best<0)throw new Exception("Terrain vertex matching failed");
                    float ne=Vector3.Distance(mesh.normals[best],expected.normal),ue=Vector2.Distance(mesh.uv[best],expected.uv);
                    var delta=mesh.colors[best]-expected.color;float ce=Mathf.Max(Mathf.Abs(delta.r),Mathf.Abs(delta.g),Mathf.Abs(delta.b));float de=expected.mode==0?Mathf.Abs(mesh.mask[best].x-expected.depth):0;
                    if(ne>.0002f)normalErrors++;if(ue>.0002f)uvErrors++;if(ce>.0002f)colorErrors++;if(de>.0002f)depthErrors++;
                    if((ne>.0002f||ue>.0002f||ce>.0002f||de>.0002f)&&failures.Count<20)failures.Add(sample.seed+" "+expected.position+" mode="+expected.mode+" normal="+ne+" uv="+ue+" color="+ce+" depth="+de+" sourceUV="+expected.uv+" nativeUV="+mesh.uv[best]);
                    compared++;
                }
            }
            var report=new Report{compared=compared,normalErrors=normalErrors,colorErrors=colorErrors,uvErrors=uvErrors,depthErrors=depthErrors,firstFailures=failures.ToArray()};
            File.WriteAllText("Docs/terrain-surface-result.json",JsonUtility.ToJson(report,true));
            if(failures.Count>0)throw new Exception("Terrain surface differs from web: "+failures[0]);
            Debug.Log("FIXCEL_TERRAIN_SURFACE_PASSED vertices="+compared);
        }
        [Serializable] sealed class Report {public int compared,normalErrors,colorErrors,uvErrors,depthErrors;public string[] firstFailures;}
    }
}
