using System;
using System.Collections.Generic;
namespace Fixcel25D {
 // Port of openworld/navigation.ts. Doubles and heap tie order preserve authored routes.
 [Serializable] public struct NavPoint { public double x,z; public NavPoint(double x,double z){this.x=x;this.z=z;} }
 public sealed class NavWorld {
  public Func<double,double,double> heightAt;
  public Func<double,double,double,bool> blocked;
  public Func<double,double,bool> preferred;
  public double waterLevel;
  public bool staged;
  // Leave room for the rounded search grid and the last steering step.
  public double arrivalRadius=3;
  public Action refreshObstacles;
  public Func<double,double,bool> explored;
  public Func<double,double,double> waterAt;
  // Use the live deck elevation for both route search and each walking step.
  public static NavWorld Walking(Func<double,double,double> height,Func<double,double,double> water,
   Func<double,double,double,bool> obstacle,Func<double,double,bool> preferred=null){
   return new NavWorld{
    heightAt=height,waterAt=water,preferred=preferred,
    blocked=(x,z,r)=>height(x,z)<=water(x,z)||obstacle(x,z,r)
   };
  }
 }
 public static class SourceNavigation {
  sealed class Node {public NavPoint p;public double g,f;public Node parent;}
  static double Distance(NavPoint a,NavPoint b){double x=a.x-b.x,z=a.z-b.z;return WebMath.Hypot(x,z);}
  static bool Finite(double v)=>!double.IsNaN(v)&&!double.IsInfinity(v);
  public static IEnumerable<bool> Search(NavPoint from,NavPoint to,NavWorld world,Action<List<NavPoint>> finish,double reach=1,int maxNodes=4096){
   if(!Finite(from.x)||!Finite(from.z)||!Finite(to.x)||!Finite(to.z)||!Finite(reach)||reach<0){finish(null);yield break;}
   var heap=new List<Node>();var best=new Dictionary<(double,double),double>();
   double Surface(NavPoint p)=>Math.Max(world.waterAt?.Invoke(p.x,p.z)??world.waterLevel,world.heightAt(p.x,p.z));
   double Heuristic(NavPoint p)=>Math.Max(0,Distance(p,to)-reach);
   void Push(Node n){heap.Add(n);int i=heap.Count-1;while(i>0){int parent=(i-1)>>1;if(heap[parent].f<=n.f)break;heap[i]=heap[parent];i=parent;}heap[i]=n;}
   Node Pop(){var first=heap[0];var last=heap[heap.Count-1];heap.RemoveAt(heap.Count-1);if(heap.Count>0){int i=0;while(i*2+1<heap.Count){int c=i*2+1;if(c+1<heap.Count&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return first;}
   bool Edge(NavPoint a,NavPoint b){int count=Math.Max(1,(int)Math.Ceiling(Distance(a,b)/.2));double h=Surface(a);for(int i=1;i<=count;i++){double x=a.x+(b.x-a.x)*i/count,z=a.z+(b.z-a.z)*i/count,y=Surface(new NavPoint(x,z));if(!Finite(y)||world.explored!=null&&!world.explored(x,z)||world.blocked(x,z,world.staged?.63:.38)||y-h>1.02||h-y>2.6)return false;h=y;}return true;}
   var start=new NavPoint(Math.Floor(from.x+.5),Math.Floor(from.z+.5));Push(new Node{p=start,g=0,f=Heuristic(start)});best[(start.x,start.z)]=0;
   int visited=0;int[,] directions={{1,0},{-1,0},{0,1},{0,-1},{1,1},{1,-1},{-1,1},{-1,-1}};
   while(heap.Count>0&&visited++<maxNodes){yield return true;var n=Pop();if(!best.TryGetValue((n.p.x,n.p.z),out double previous)||n.g!=previous)continue;
    // Only return a partial leg if it makes measurable progress towards a distant pin.
    if(Distance(n.p,to)<=reach+.35||world.staged&&Distance(from,to)>36&&
       Distance(n.p,from)>=28&&Distance(n.p,to)<Distance(from,to)-4){var route=new List<NavPoint>();for(var p=n;p!=null;p=p.parent)route.Add(p.p);route.Reverse();if(route.Count>0&&Distance(route[0],from)<1)route.RemoveAt(0);finish(route);yield break;}
    for(int i=0;i<8;i++){int dx=directions[i,0],dz=directions[i,1];var next=new NavPoint(n.p.x+dx,n.p.z+dz);if(Distance(next,from)>64)continue;if(!Edge(n.p,next)||(dx!=0&&dz!=0&&(!Edge(n.p,new NavPoint(next.x,n.p.z))||!Edge(n.p,new NavPoint(n.p.x,next.z)))))continue;
     double g=n.g+Math.Sqrt(dx*dx+dz*dz)+Math.Max(0,Surface(next)-Surface(n.p))*.7+(world.preferred!=null&&!world.preferred(next.x,next.z)?2:0);
     var key=(next.x,next.z);if(best.TryGetValue(key,out previous)&&g>=previous)continue;best[key]=g;Push(new Node{p=next,g=g,f=g+Heuristic(next),parent=n});
    }
   }finish(null);
  }
  public static List<NavPoint> FindRoute(NavPoint from,NavPoint to,NavWorld world,double reach=1,int maxNodes=4096){List<NavPoint> route=null;foreach(var step in Search(from,to,world,r=>route=r,reach,maxNodes)){}return route;}
 }
 public sealed class SourceNavigationJobs {
  public sealed class Result {public string id,key;public List<NavPoint> route;}
  sealed class Job {public string id,key;public IEnumerator<bool> search;public List<NavPoint> route;}
  readonly LinkedList<Job> jobs=new LinkedList<Job>();readonly Dictionary<string,LinkedListNode<Job>> ids=new Dictionary<string,LinkedListNode<Job>>();
  public int Count=>jobs.Count;
  public void Request(string id,string key,NavPoint from,NavPoint to,NavWorld world,double reach=.65,int maxNodes=2500){var job=new Job{id=id,key=key};job.search=SourceNavigation.Search(from,to,world,r=>job.route=r,reach,maxNodes).GetEnumerator();if(ids.TryGetValue(id,out var existing)){existing.Value.search.Dispose();existing.Value=job;}else ids[id]=jobs.AddLast(job);}
  public void Clear(){foreach(var job in jobs)job.search.Dispose();jobs.Clear();ids.Clear();}
  public List<Result> Step(double budget=1.2,Func<double> now=null){if(now==null)now=()=>System.Diagnostics.Stopwatch.GetTimestamp()*1000.0/System.Diagnostics.Stopwatch.Frequency;double start=now();int iterations=0;var ready=new List<Result>();while(jobs.Count>0&&(iterations==0||now()-start<budget)){var job=jobs.First.Value;jobs.RemoveFirst();ids.Remove(job.id);bool pending=job.search.MoveNext();iterations++;if(!pending){job.search.Dispose();ready.Add(new Result{id=job.id,key=job.key,route=job.route});}else ids[job.id]=jobs.AddLast(job);}return ready;}
 }
}
