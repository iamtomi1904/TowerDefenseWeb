using System;
using System.Collections.Generic;
using UnityEngine;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    [Serializable] public sealed class FlowerSpeciesData { public string id,tint; public double weight,edgeWeight,sparkle; public double[] size; }
    [Serializable] public sealed class FlowerFieldSpecData { public string code,category; public double cx,cz,core,hero,edge,corePerTile,heroPerTile,edgePerTile,clusterScale,clusterContrast; public FlowerSpeciesData[] species; }
    [Serializable] public sealed class FlowerFieldData { public FlowerFieldSpecData[] fields; }
    sealed class FlowerPoint { public FlowerFieldSpecData field; public double x,z,y,scale,phase,distance; public int species; public uint key; public bool sparkle,occupancyKnown,occupied; }

    /// <summary>Chunked C# port of flower-density.ts and flower-placement.ts; cards use source pixel art.</summary>
    public sealed class NativeFlowerField : MonoBehaviour
    {
        const int CellsPerChunk=14, MaxSamplesPerField=6000, MaxActiveFlowers=9000;
        const double CellSize=2;
        struct CandidateKey : IEquatable<CandidateKey>
        {
            public int x,z,ordinal;
            public bool Equals(CandidateKey other)=>x==other.x&&z==other.z&&ordinal==other.ordinal;
            public override bool Equals(object other)=>other is CandidateKey key&&Equals(key);
            public override int GetHashCode()=>unchecked((x*73856093)^(z*19349663)^(ordinal*83492791));
        }
        struct RankedCandidate { public CandidateKey candidate; public uint key; }
        PixelWorld world; NativeTerrainField terrain; FlowerFieldSpecData[] specs; ForestNoise noise;
        readonly Dictionary<Vector2Int,GameObject> chunks=new Dictionary<Vector2Int,GameObject>();
        readonly Dictionary<Vector2Int,List<FlowerPoint>> samples=new Dictionary<Vector2Int,List<FlowerPoint>>();
        readonly Dictionary<Vector2Int,List<FlowerPoint>> signatures=new Dictionary<Vector2Int,List<FlowerPoint>>();
        readonly Dictionary<string,HashSet<CandidateKey>> selectedByField=new Dictionary<string,HashSet<CandidateKey>>();
        readonly Dictionary<string,Material> materials=new Dictionary<string,Material>();
        public Func<double,double,bool> Occupied; public Func<bool> SitesChanged; public Func<string> PlacementStateKey; string placementStateKey; bool hasPlacementStateKey,lotusBloom=true,hasLotusBloom;
        Vector2Int last=new Vector2Int(int.MinValue,int.MinValue); Vector3 lastPlayer=new Vector3(float.PositiveInfinity,0,float.PositiveInfinity); int lastRadius=-1; float refreshClock;
        sealed class Batch { public readonly List<Vector3> vertices=new List<Vector3>(),normals=new List<Vector3>(); public readonly List<Vector4> tangents=new List<Vector4>(); public readonly List<Vector2> uv=new List<Vector2>(); public readonly List<Vector4> phase=new List<Vector4>(); public readonly List<Color> colors=new List<Color>(); public readonly List<int> triangles=new List<int>(); }

        public void Initialize(PixelWorld owner)
        {
            world=owner;terrain=owner.Terrain;specs=Content.Json<FlowerFieldData>("flower-fields.json").fields??Array.Empty<FlowerFieldSpecData>();noise=new ForestNoise(unchecked(terrain.Seed^0x6fa7));
        }

        public void Stream(Vector3 player,bool force=false,int radius=2,bool bloomLotus=true)
        {
            if(!hasLotusBloom||lotusBloom!=bloomLotus){hasLotusBloom=true;lotusBloom=bloomLotus;signatures.Clear();force=true;}
            if(SitesChanged?.Invoke()==true){
                foreach(var list in samples.Values)foreach(var point in list)point.occupancyKnown=false;
                force=true;
            }
            string nextState=PlacementStateKey?.Invoke()??string.Empty;if(!hasPlacementStateKey||nextState!=placementStateKey){hasPlacementStateKey=true;placementStateKey=nextState;samples.Clear();signatures.Clear();foreach(var root in chunks.Values)ReleaseChunk(root);chunks.Clear();selectedByField.Clear();last=new Vector2Int(int.MinValue,int.MinValue);lastRadius=-1;lastPlayer=new Vector3(float.PositiveInfinity,0,float.PositiveInfinity);}refreshClock+=Time.deltaTime;
            int worldChunk=Mathf.Max(1,Mathf.RoundToInt((float)(terrain.Settings.tileSize*CellsPerChunk)));
            var center=new Vector2Int(Mathf.FloorToInt(player.x/worldChunk),Mathf.FloorToInt(player.z/worldChunk));
            if(!force&&center==last&&radius==lastRadius&&(player.x==lastPlayer.x&&player.z==lastPlayer.z||
                refreshClock<2&&Hypot(player.x-lastPlayer.x,player.z-lastPlayer.z)<=10))return;
            last=center;lastRadius=radius;lastPlayer=player;refreshClock=0;
            var wanted=new HashSet<Vector2Int>();
            for(int z=-radius;z<=radius;z++)for(int x=-radius;x<=radius;x++)
            {
                var key=center+new Vector2Int(x,z);double minX=key.x*worldChunk,minZ=key.y*worldChunk;
                if(minX>player.x+120||minX+worldChunk<player.x-120||minZ>player.z+120||minZ+worldChunk<player.z-120)continue;
                wanted.Add(key);if(!samples.ContainsKey(key))samples[key]=SampleChunk(key,worldChunk);
            }
            foreach(var key in new List<Vector2Int>(samples.Keys))if(!wanted.Contains(key)){samples.Remove(key);signatures.Remove(key);if(chunks.TryGetValue(key,out var root)){ReleaseChunk(root);chunks.Remove(key);}}

            var active=new List<FlowerPoint>();
            foreach(var list in samples.Values)foreach(var point in list)
            {
                double distance=Hypot(point.x-player.x,point.z-player.z);
                if(distance>120||distance>60&&(point.key&1)!=0)continue;
                if(!point.occupancyKnown){point.occupied=Occupied?.Invoke(point.x,point.z)==true;point.occupancyKnown=true;}
                if(point.occupied)continue;
                point.distance=distance;active.Add(point);
            }
            if(active.Count>MaxActiveFlowers)
            {
                active.Sort((a,b)=>{int d=a.distance.CompareTo(b.distance);if(d!=0)return d;d=a.key.CompareTo(b.key);return d!=0?d:string.CompareOrdinal(a.field.code,b.field.code);});
                active.RemoveRange(MaxActiveFlowers,active.Count-MaxActiveFlowers);
            }
            var visible=new Dictionary<Vector2Int,List<FlowerPoint>>();
            foreach(var point in active)
            {
                var key=new Vector2Int(Mathf.FloorToInt((float)(point.x/worldChunk)),Mathf.FloorToInt((float)(point.z/worldChunk)));
                if(!visible.TryGetValue(key,out var list))visible[key]=list=new List<FlowerPoint>();list.Add(point);
            }
            foreach(var key in wanted)
            {
                if(!visible.TryGetValue(key,out var list)||list.Count==0){if(chunks.TryGetValue(key,out var empty)){ReleaseChunk(empty);chunks.Remove(key);}signatures.Remove(key);continue;}
                // Distance selects flowers at the cap, but must not reorder unchanged meshes.
                list.Sort(CompareFlowers);
                if(signatures.TryGetValue(key,out var old)&&SameFlowers(old,list))continue;
                if(chunks.TryGetValue(key,out var prior)){ReleaseChunk(prior);chunks.Remove(key);}
                chunks[key]=RenderChunk(key,list);signatures[key]=list;
            }
        }

        List<FlowerPoint> SampleChunk(Vector2Int key,int worldChunk)
        {
            var points=new List<FlowerPoint>();int seed=terrain.Seed,minGX=key.x*CellsPerChunk,minGZ=key.y*CellsPerChunk;
            foreach(var spec in specs)
            {
                double centerX=(minGX+CellsPerChunk*.5)*CellSize,centerZ=(minGZ+CellsPerChunk*.5)*CellSize;
                if(Hypot(centerX-spec.cx,centerZ-spec.cz)>spec.edge+worldChunk*.72)continue;
                var selected=SelectedCandidates(spec);
                for(int gz=minGZ;gz<minGZ+CellsPerChunk;gz++)for(int gx=minGX;gx<minGX+CellsPerChunk;gx++)
                {
                    double density=Density(spec,gx*CellSize+1,gz*CellSize+1);if(density<=0)continue;
                    int whole=(int)Math.Floor(density),count=whole+(Hash(seed,gx,gz,0)<density-whole?1:0);
                    for(int k=0;k<count;k++)
                    {
                        double x=(gx+Hash(seed,gx,gz,1+k*6))*CellSize,z=(gz+Hash(seed,gx,gz,2+k*6))*CellSize;
                        double r=Hypot(x-spec.cx,z-spec.cz);uint pointKey=Hash32(seed,gx,gz,k+791);
                        if(!selected.Contains(new CandidateKey{x=gx,z=gz,ordinal=k}))continue;
                        if(r>=spec.edge||!Allowed(spec,x,z))continue;
                        int species=Pick(spec,r,NoiseAt(x/(spec.clusterScale*1.7)+91,z/(spec.clusterScale*1.7)-37));var data=spec.species[species];var art=Content.Art(data.id);if(art==null||!Content.Texture(art.path))continue;
                        double y=(data.id=="nature_moon_lotus"||data.id=="nature_moon_lotus_bud")?terrain.Water(x,z)+.035:terrain.GroundHeight(x,z);
                        points.Add(new FlowerPoint{field=spec,x=x,z=z,y=y+.035,scale=Lerp(data.size[0],data.size[1],Hash(seed,gx,gz,3+k*6)),species=species,phase=Hash(seed,gx,gz,5+k*6)*Math.PI*2,sparkle=Hash(seed,gx,gz,4+k*6)<data.sparkle,key=pointKey});
                    }
                }
            }
            return points;
        }

        HashSet<CandidateKey> SelectedCandidates(FlowerFieldSpecData spec)
        {
            if(selectedByField.TryGetValue(spec.code,out var cached))return cached;
            int seed=terrain.Seed;
            int minGX=(int)Math.Floor((spec.cx-spec.edge)/CellSize),minGZ=(int)Math.Floor((spec.cz-spec.edge)/CellSize);
            int maxGX=(int)Math.Ceiling((spec.cx+spec.edge)/CellSize),maxGZ=(int)Math.Ceiling((spec.cz+spec.edge)/CellSize);
            var ranked=new List<RankedCandidate>();
            for(int gz=minGZ;gz<maxGZ;gz++)for(int gx=minGX;gx<maxGX;gx++)
            {
                double density=Density(spec,gx*CellSize+1,gz*CellSize+1);if(density<=0)continue;
                int whole=(int)Math.Floor(density),count=whole+(Hash(seed,gx,gz,0)<density-whole?1:0);
                for(int k=0;k<count;k++)
                {
                    double x=(gx+Hash(seed,gx,gz,1+k*6))*CellSize,z=(gz+Hash(seed,gx,gz,2+k*6))*CellSize;
                    if(Hypot(x-spec.cx,z-spec.cz)>=spec.edge||!Allowed(spec,x,z))continue;
                    ranked.Add(new RankedCandidate{candidate=new CandidateKey{x=gx,z=gz,ordinal=k},key=Hash32(seed,gx,gz,k+791)});
                }
            }
            if(ranked.Count>MaxSamplesPerField)
            {
                ranked.Sort((a,b)=>{int d=a.key.CompareTo(b.key);if(d!=0)return d;d=a.candidate.z.CompareTo(b.candidate.z);if(d!=0)return d;d=a.candidate.x.CompareTo(b.candidate.x);return d!=0?d:a.candidate.ordinal.CompareTo(b.candidate.ordinal);});
                ranked.RemoveRange(MaxSamplesPerField,ranked.Count-MaxSamplesPerField);
            }
            var selected=new HashSet<CandidateKey>();foreach(var entry in ranked)selected.Add(entry.candidate);selectedByField[spec.code]=selected;return selected;
        }

        // Keep the source UVs for wind and glints. Pack only equal-size, unlit-map sprites.
        const string MeadowPage="meadow-page";
        readonly Dictionary<string,int> meadowSlots=new Dictionary<string,int>();
        Texture2D meadowPage;
        int MeadowSlot(Art art)
        {
            if(meadowSlots.TryGetValue(art.id,out int slot))return slot;
            slot=-1;
            if(art.width==320&&art.height==320&&SystemInfo.maxTextureSize>=1280&&
               (SystemInfo.copyTextureSupport&UnityEngine.Rendering.CopyTextureSupport.Basic)!=0)
            {
                var source=Content.Texture(art.path);
                if(source&&source.width==320&&source.height==320&&(source.format==TextureFormat.RGBA32||source.format==TextureFormat.ARGB32)&&
                   !Content.Texture(art.normal,true)&&!Content.Texture(art.glow))
                {
                    if(!meadowPage)
                    {
                        meadowPage=new Texture2D(1280,1280,source.format,false,false)
                        {name=MeadowPage,filterMode=FilterMode.Point,wrapMode=TextureWrapMode.Clamp};
                        meadowPage.Apply(false,true);
                        var m=new Material(Shader.Find("Fixcel25D/FlowerSprite")){mainTexture=meadowPage};
                        m.SetTexture("_GlowTex",Texture2D.blackTexture);
                        m.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);
                        materials.Add(MeadowPage,m);
                    }
                    if(source.graphicsFormat==meadowPage.graphicsFormat&&pageCount<16)
                    {
                        slot=pageCount++;
                        Graphics.CopyTexture(source,0,0,0,0,320,320,meadowPage,0,0,slot%4*320,slot/4*320);
                    }
                }
            }
            meadowSlots.Add(art.id,slot);
            return slot;
        }
        int pageCount;

        GameObject RenderChunk(Vector2Int key,List<FlowerPoint> points)
        {
            var groups=new Dictionary<string,Batch>();var rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);
            foreach(var point in points)
            {
                var data=point.field.species[point.species];string artId=ArtId(point);var art=Content.Art(artId);int slot=MeadowSlot(art);
                string group=slot<0?artId:MeadowPage;
                if(!groups.TryGetValue(group,out var batch))groups[group]=batch=new Batch();
                double width=point.scale,height=point.scale*art.height/Math.Max(1,art.width),bottom=-height*(1-art.foot),top=height*art.foot;Color tint=Color.white;if(!string.IsNullOrEmpty(data.tint))ColorUtility.TryParseHtmlString(data.tint,out tint);
                var origin=WorldCoordinates.ToUnity(new Vector3((float)point.x,(float)point.y,(float)point.z));int n=batch.vertices.Count;
                batch.vertices.Add(origin+rotation*new Vector3((float)-width*.5f,(float)bottom,0));batch.vertices.Add(origin+rotation*new Vector3((float)width*.5f,(float)bottom,0));batch.vertices.Add(origin+rotation*new Vector3((float)-width*.5f,(float)top,0));batch.vertices.Add(origin+rotation*new Vector3((float)width*.5f,(float)top,0));Vector3 normal=rotation*Vector3.back,tangent=rotation*Vector3.right;for(int i=0;i<4;i++){batch.normals.Add(normal);batch.tangents.Add(new Vector4(tangent.x,tangent.y,tangent.z,-1));}
                batch.uv.AddRange(new[]{new Vector2(0,0),new Vector2(1,0),new Vector2(0,1),new Vector2(1,1)});for(int i=0;i<4;i++){batch.colors.Add(tint);batch.phase.Add(new Vector4((float)point.phase,point.sparkle?1:0,slot,0));}batch.triangles.AddRange(new[]{n,n+2,n+1,n+2,n+3,n+1});
            }
            var root=new GameObject("Native flowers "+key.x+","+key.y);root.transform.SetParent(transform,false);
            foreach(var pair in groups)
            {
                var mesh=new Mesh{indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};mesh.SetVertices(pair.Value.vertices);mesh.SetNormals(pair.Value.normals);mesh.SetTangents(pair.Value.tangents);mesh.SetUVs(0,pair.Value.uv);mesh.SetUVs(1,pair.Value.phase);mesh.SetColors(pair.Value.colors);mesh.SetTriangles(pair.Value.triangles,0);mesh.RecalculateBounds();
                var go=new GameObject(pair.Key);go.transform.SetParent(root.transform,false);go.AddComponent<MeshFilter>().sharedMesh=mesh;go.AddComponent<MeshRenderer>().sharedMaterial=pair.Key==MeadowPage?materials[MeadowPage]:Material(Content.Art(pair.Key));
            }
            return root;
        }

        static int CompareFlowers(FlowerPoint a,FlowerPoint b)
        {
            int order=a.key.CompareTo(b.key);
            if(order!=0)return order;
            order=string.CompareOrdinal(a.field.code,b.field.code);
            if(order!=0)return order;
            order=a.x.CompareTo(b.x);
            return order!=0?order:a.z.CompareTo(b.z);
        }
        static bool SameFlowers(List<FlowerPoint> a,List<FlowerPoint> b)
        {
            if(a.Count!=b.Count)return false;
            for(int i=0;i<a.Count;i++)if(a[i]!=b[i])return false;
            return true;
        }

        string ArtId(FlowerPoint point){string id=point.field.species[point.species].id;return !lotusBloom&&id=="nature_moon_lotus"?"nature_moon_lotus_bud":id;}

        Material Material(Art art)
        {
            if(materials.TryGetValue(art.id,out var found))return found;var shader=Shader.Find("Fixcel25D/FlowerSprite");if(!shader)throw new InvalidOperationException("Missing flower sprite shader.");
            var m=new Material(shader){mainTexture=Content.Texture(art.path)};m.SetTexture("_GlowTex",Content.Texture(art.glow)??Texture2D.blackTexture);var normal=Content.Texture(art.normal,true);m.SetTexture("_NormalTex",normal??Texture2D.normalTexture);m.SetFloat("_HasNormalMap",normal?1:0);m.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);materials[art.id]=m;return m;
        }

        bool Allowed(FlowerFieldSpecData spec,double x,double z)
        {
            if(SilverWatershed.InLake(x,z,1.65)||Hypot((x+200)/38,(z+420)/31)<=1.2)return false;
            double own=Density(spec,x,z);foreach(var other in specs)if(other!=spec&&(other.category??"flowers")== (spec.category??"flowers")&&Hypot(x-other.cx,z-other.cz)<other.edge&&Density(other,x,z)>own)return false;
            double y=terrain.GroundHeight(x,z),water=terrain.Water(x,z);string code=spec.code.Split(':')[0];
            double bridgeEdge=Math.Max(Math.Abs(x-142)-2.55,Math.Abs(z+19)-12);if(Smooth(0,1,bridgeEdge/1.8)==0)return false;
            if(world.Forest.Generator.Definition.VillageClear(terrain,x,z))return false;
            if(FallsVegetation(x,z)==0&&!(code=="L11"&&spec.category=="aquatic"))return false;
            if(terrain.Slope(x,z)>.85||terrain.Biome(x,z,y).id=="taiga"&&code!="L16N")return false;
            if(spec.category=="submerged")return y>=water-5.5&&y<=water-.35&&NoiseAt(x/14+53,z/14-21)>.5;
            if(spec.category=="aquatic")return y>=water-1.2&&y<=water+.05;
            bool moss=spec.category=="understory"&&(code=="L06"||code=="L13b"||code=="L12b");double clearance=moss?3:code=="L01"?6.5:code=="L15"?9:code=="L06"?14:code=="L17"?5:3;
            return y>water+.12&&Hypot(x-spec.cx,z-spec.cz)>clearance;
        }

        double Density(FlowerFieldSpecData s,double x,double z)
        {
            double r=Hypot(x-s.cx,z-s.cz);if(r>=s.edge)return 0;double baseline=r<=s.core?s.corePerTile:r<=s.hero?Lerp(s.corePerTile,s.heroPerTile,Smooth(s.core,s.hero,r)):Lerp(s.heroPerTile,s.edgePerTile,Smooth(s.hero,s.edge,r));
            double patch=Smooth(.3,.7,NoiseAt(x/s.clusterScale,z/s.clusterScale));return Math.Max(0,baseline*((1-s.clusterContrast)+s.clusterContrast*patch*2.4)*(1-Smooth(s.edge*.82,s.edge,r)));
        }
        static double FallsVegetation(double x,double z)
        {
            const double lakeX=224,lakeZ=-236,lakeRadiusX=34,lakeRadiusZ=26,fallsZ=-232,headX=190,lipX=346,outletX=428;
            double side=Math.Abs(z-fallsZ);if(side>=14&&side<24)foreach(int boundary in new[]{260,292,320})if(x>=boundary-7&&x<boundary+7)return 0;
            if(x<headX||x>=outletX)return 1;double center,width;
            if(x<lipX)
            {
                double along=lipX-x,n=(x-lakeX)/lakeRadiusX,lakeWidth=Math.Abs(n)<1?lakeRadiusZ*Math.Sqrt(1-n*n):0;
                double streamWidth=3.8+4.2*(1-Smooth(0,24,along))+.35*Math.Sin(along*.09)*Smooth(14,34,along),join=lakeX+lakeRadiusX-4,t=Clamp((x-join)/(lipX-join));
                center=lakeZ+(fallsZ-lakeZ)*Smooth(join,lipX,x)+4*Math.Sin(t*Math.PI*2)*Smooth(join,join+18,x)*(1-Smooth(lipX-20,lipX,x));width=Math.Max(streamWidth,lakeWidth);
            }
            else {double along=x-lipX;center=fallsZ+Math.Sin(along*.045)*9*Smooth(0,14,along);width=8+10*Math.Sin(Math.Min(1,along/32)*Math.PI)*(1-Smooth(24,52,along))-4*Smooth(30,64,along);}
            return Smooth(width+1,width+5,Math.Abs(z-center));
        }
        static int Pick(FlowerFieldSpecData s,double r,double value){double t=Smooth(s.core,s.edge,r),sum=0;foreach(var p in s.species)sum+=p.weight*(1-t)+p.edgeWeight*t;double roll=Clamp((value-.25)/.5)*sum;for(int i=0;i<s.species.Length;i++){roll-=s.species[i].weight*(1-t)+s.species[i].edgeWeight*t;if(roll<=0)return i;}return s.species.Length-1;}
        double NoiseAt(double x,double z)=>Clamp(.5+noise.Sample(x,z)*.68);
        static double Hash(int seed,int x,int z,int salt)=>Hash32(seed,x,z,unchecked(salt+197))/4294967296.0;
        static void ReleaseChunk(GameObject root){if(!root)return;foreach(var filter in root.GetComponentsInChildren<MeshFilter>())if(filter.sharedMesh)RuntimeObjects.Release(filter.sharedMesh);RuntimeObjects.Release(root);}
        void OnDestroy(){if(meadowPage)RuntimeObjects.Release(meadowPage);foreach(var root in chunks.Values)ReleaseChunk(root);foreach(var m in materials.Values)RuntimeObjects.Release(m);chunks.Clear();samples.Clear();signatures.Clear();selectedByField.Clear();materials.Clear();}
    }
}
