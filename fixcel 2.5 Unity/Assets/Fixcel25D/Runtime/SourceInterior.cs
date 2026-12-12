using System;
using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable] public sealed class InteriorTier {public int tier,beds;public double width,depth;}
 [Serializable] public sealed class InteriorFootprintDefinition {public string kind;public double width,depth;}
 [Serializable] public sealed class InteriorDefinition {public string[] resources;public InteriorTier[] tiers;public InteriorFootprintDefinition[] footprints;}
 [Serializable] public struct InteriorCell {public double x,z;public InteriorCell(double x,double z){this.x=x;this.z=z;}}
 [Serializable] public struct InteriorRect {public double x,z,width,depth;}
 [Serializable] public sealed class InteriorFurniture {public string id,kind;public double x,z;public int rotation;public ItemStack[] storage;}
 // Native port of interior-grid.ts and the existing HomesteadState placement rules.
 // Exterior coordinates must never be passed into this local one-unit grid.
 public sealed partial class SourceInterior {
  public readonly InteriorDefinition Definition;public readonly string Id;public int Tier=1;public bool ResidentDwelling,CellarRoom;public bool Inside {get;private set;}public InteriorCell Local {get;private set;}=new InteriorCell(0,4);
  public readonly List<InteriorFurniture> Objects=new List<InteriorFurniture>();long nextId=1;
  public SourceInterior(InteriorDefinition definition,string id){Definition=definition??throw new ArgumentNullException(nameof(definition));Id=id??throw new ArgumentNullException(nameof(id));}
  public static bool Finite(double v)=>!double.IsNaN(v)&&!double.IsInfinity(v);
  static double Round(double v)=>Math.Floor(v+.5); // Math.Round uses banker's rounding, unlike JavaScript.
  InteriorTier Layout=>Array.Find(Definition.tiers,t=>t.tier==Tier)??throw new InvalidOperationException("Invalid interior tier");
  public double Width=>CellarRoom?16:ResidentDwelling?20:Layout.width;
  public double Depth=>CellarRoom?12:ResidentDwelling?16:Layout.depth;
  public int BedCapacity=>ResidentDwelling?4:Layout.beds;
  public InteriorRect Footprint(string kind,double rotation=0){var def=Array.Find(Definition.footprints,d=>d.kind==kind);double w=def?.width??2,d=def?.depth??2;return Finite(rotation)&&Math.Abs(Round(rotation)%2)>0?new InteriorRect{width=d,depth=w}:new InteriorRect{width=w,depth=d};}
  public InteriorRect Snap(string kind,double x,double z,double rotation=0){var f=Footprint(kind,rotation);f.x=Math.Floor(x-f.width/2+.5)+f.width/2;f.z=Math.Floor(z-f.depth/2+.5)+f.depth/2;return f;}
  public static bool Overlap(InteriorRect a,InteriorRect b)=>Math.Abs(a.x-b.x)<(a.width+b.width)/2-.001&&Math.Abs(a.z-b.z)<(a.depth+b.depth)/2-.001;
  public InteriorCell[] Cells(string kind,double x,double z,double rotation=0){var f=Footprint(kind,rotation);var cells=new InteriorCell[(int)(f.width*f.depth)];for(int i=0;i<cells.Length;i++)cells[i]=new InteriorCell(x-f.width/2+.5+i%f.width,z-f.depth/2+.5+Math.Floor(i/f.width));return cells;}
  public bool PartitionAt(double x,double z)=>Tier==4&&!ResidentDwelling&&!CellarRoom&&((Math.Abs(Math.Abs(x)-2)<1&&Math.Abs(Math.Abs(z)-7)>1.8)||Math.Abs(z)<1&&Math.Abs(x)>3);
  public bool CellarAccess(double x,double z)=>Tier==4&&!CellarRoom&&!ResidentDwelling&&WebMath.Hypot(x-(Width/2-4),z-(Depth/2-4))<2.8;
  public bool CanPlaceLegacy(double x,double z,string ignoreId=null){if(PartitionAt(x,z)||CellarAccess(x,z)||!Finite(x)||!Finite(z)||Math.Abs(x)>=Width/2-1.5||Math.Abs(z)>=Depth/2-1.5||Math.Abs(x)<2&&z>Depth/2-4||Objects.Count>=100&&string.IsNullOrEmpty(ignoreId))return false;foreach(var o in Objects)if(o.id!=ignoreId&&WebMath.Hypot(o.x-x,o.z-z)<2.8)return false;return true;}
  public bool CanPlace(string kind,double x,double z,string ignoreId=null,double rotation=0){if(!Finite(x)||!Finite(z)||Objects.Count>=100&&string.IsNullOrEmpty(ignoreId))return false;var box=Snap(kind,x,z,rotation);if(Math.Abs(box.x)+box.width/2>Width/2-1||Math.Abs(box.z)+box.depth/2>Depth/2-1)return false;if(Overlap(box,new InteriorRect{x=0,z=Depth/2-2,width=4,depth=4}))return false;foreach(var c in Cells(kind,box.x,box.z,rotation))if(PartitionAt(c.x,c.z)||CellarAccess(c.x,c.z))return false;int beds=0;foreach(var o in Objects){if(o.id==ignoreId)continue;var other=Footprint(o.kind,o.rotation);other.x=o.x;other.z=o.z;if(Overlap(box,other))return false;if(o.kind=="bed")beds++;}return kind!="bed"||beds<BedCapacity;}
  public InteriorFurniture Place(string kind,double x,double z,double rotation=0){if(!CanPlace(kind,x,z,null,rotation))return null;var p=Snap(kind,x,z,rotation);var o=new InteriorFurniture{id=Id+":object:"+nextId++,kind=kind,x=p.x,z=p.z,rotation=Finite(rotation)?(int)((Round(rotation)%4+4)%4):0,storage=kind=="chest"?Array.Empty<ItemStack>():null};Objects.Add(o);return o;}
  public InteriorCell Enter(){Inside=true;Local=new InteriorCell(0,Depth/2-2.2);return Local;}
  public void Leave(){Inside=false;}
  public bool CanExit(double x,double z)=>WebMath.Hypot(x,z-(Depth/2-1))<=4;
  public List<MotionCircle> Colliders(){var result=new List<MotionCircle>();for(double x=-Width/2;x<=Width/2;x+=.6)foreach(double z in new[]{-Depth/2,Depth/2})result.Add(new MotionCircle{x=x,z=z,radius=.45});for(double z=-Depth/2;z<=Depth/2;z+=.6)foreach(double x in new[]{-Width/2,Width/2})result.Add(new MotionCircle{x=x,z=z,radius=.45});if(Tier==4&&!CellarRoom){bool Occupied(double x,double z)=>Objects.Exists(o=>WebMath.Hypot(o.x-x,o.z-z)<1.8);foreach(double x in new[]{-2d,2d})for(double z=-Depth/2+.6;z<Depth/2-1;z+=.6)if(Math.Abs(Math.Abs(z)-7)>1.8&&!Occupied(x,z))result.Add(new MotionCircle{x=x,z=z,radius=.35});for(double x=-Width/2+.6;x<Width/2-.6;x+=.6)if(Math.Abs(x)>3&&!Occupied(x,0))result.Add(new MotionCircle{x=x,z=0,radius=.35});}foreach(var o in Objects)foreach(var c in Cells(o.kind,o.x,o.z,o.rotation))result.Add(new MotionCircle{x=c.x,z=c.z,radius=.46});return result;}
  public static MovementSurface LocalSurface()=>new MovementSurface{forest=false,height=(x,z)=>0,water=(x,z)=>-10};
 }
}