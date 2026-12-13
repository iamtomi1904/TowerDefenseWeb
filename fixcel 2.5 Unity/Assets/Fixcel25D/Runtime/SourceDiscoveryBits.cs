using System;using System.Collections.Generic;using System.Text.RegularExpressions;
namespace Fixcel25D {
 [Serializable]public sealed class DiscoveryChunk {public string key,data;}
 [Serializable]public sealed class DiscoverySave {public int version=2;public DiscoveryChunk[] chunks;public MapPin[] pins,poi;public MapPin target;}
 [Serializable]public sealed class MapPin {public string id,label,kind;public double x,z;public MapPin Copy()=>(MapPin)MemberwiseClone();}
 // Exploration.reveal/seen/region byte layout. Pins and map UI are separate.
 public sealed class SourceDiscoveryBits {
  public readonly List<MapPin> Pins=new List<MapPin>();public readonly Dictionary<string,MapPin> Poi=new Dictionary<string,MapPin>();readonly Dictionary<string,int> versions=new Dictionary<string,int>();
  readonly Dictionary<string,byte[]> bits=new Dictionary<string,byte[]>();public int Count{get;private set;}public int Revision{get;private set;}
  static (string,int) Locate(int gx,int gz){int rx=(int)Math.Floor(gx/64d),rz=(int)Math.Floor(gz/64d);return(rx+","+rz,(gz-rz*64)*64+gx-rx*64);}
  static bool Finite(double x)=>!double.IsNaN(x)&&!double.IsInfinity(x);
  void Add(int gx,int gz){var (key,i)=Locate(gx,gz);if(!bits.TryGetValue(key,out var bytes))bits[key]=bytes=new byte[512];int mask=1<<(i&7);if((bytes[i>>3]&mask)!=0)return;bytes[i>>3]|=(byte)mask;Count++;Revision++;versions[key]=(versions.TryGetValue(key,out var version)?version:0)+1;}
  public void Reveal(double x,double z,double radius=36){if(!Finite(x)||!Finite(z)||!Finite(radius)||Math.Abs(x)>=1e6||Math.Abs(z)>=1e6||radius<=0)return;radius=Math.Min(512,radius);int gx=(int)Math.Floor(x/8),gz=(int)Math.Floor(z/8),r=(int)Math.Ceiling(radius/8);for(int a=-r;a<=r;a++)for(int b=-r;b<=r;b++)if(WebMath.Hypot(a,b)*8<=radius)Add(gx+a,gz+b);}
  public bool Seen(double x,double z){if(!Finite(x)||!Finite(z)||Math.Abs(x)>512000000||Math.Abs(z)>512000000)return false;var (key,i)=Locate((int)Math.Floor(x/8),(int)Math.Floor(z/8));return bits.TryGetValue(key,out var bytes)&&(bytes[i>>3]&(1<<(i&7)))!=0;}
  public bool Region(int rx,int rz,out byte[] bytes,out int version){string key=rx+","+rz;version=versions.TryGetValue(key,out var v)?v:1;return bits.TryGetValue(key,out bytes);}
  static bool ValidPin(MapPin p)=>p!=null&&p.id!=null&&p.id.Length<100&&p.label!=null&&p.label.Length<=80&&Finite(p.x)&&Finite(p.z)&&Math.Abs(p.x)<1e6&&Math.Abs(p.z)<1e6&&Array.IndexOf(new[]{"pin","town","cave","ruin","camp","waystone","well","landmark"},p.kind)>=0;
  public bool Discover(MapPin p){if(!ValidPin(p)||Poi.ContainsKey(p.id))return false;Poi[p.id]=p.Copy();Revision++;return true;}
  public MapPin Target{get;private set;}
  public void ClearTarget()=>Target=null;
  public bool Track(double x,double z,string label,string pinId=null){
   if(pinId!=null){
    var pin=Pins.Find(p=>p.id==pinId);
    if(pin==null)return false;
    Target=pin.Copy();
   }else{
    if(string.IsNullOrWhiteSpace(label))label="Mục tiêu";
    var point=new MapPin{id="",kind="landmark",x=x,z=z,label=label.Substring(0,Math.Min(80,label.Length))};
    if(!ValidPin(point))return false;
    Target=point;
   }
   return true;
  }
  public bool TrackWaystone(WaystoneSite site,string label){
   if(site==null||site.kind!="waystone"||string.IsNullOrEmpty(site.id)||site.id.Length>=100)return false;
   if(!Track(site.x,site.z,label))return false;
   Target.kind="waystone";
   Target.id=site.id;
   return true;
  }
  public bool RenamePin(string id,string name){
   var pin=Pins.Find(p=>p.id==id);
   if(pin==null||string.IsNullOrWhiteSpace(name))return false;
   name=name.Trim();
   if(name.Length>80||name.IndexOfAny(new[]{'<','>','\r','\n'})>=0)return false;
   pin.label=name;
   if(Target?.kind=="pin"&&Target.id==id)Target.label=name;
   Revision++;
   return true;
  }
  string UniquePinId(){
   int index=Pins.Count;
   string id;
   do{id="pin:"+Revision+":"+index++;}while(Pins.Exists(p=>p.id==id));
   return id;
  }
  public bool AddPin(double x,double z,string label="Địa điểm đã ghim"){if(Pins.Count>=32||!Seen(x,z))return false;Pins.Add(new MapPin{id=UniquePinId(),x=x,z=z,kind="pin",label=label.Substring(0,Math.Min(80,label.Length))});Revision++;return true;}
  public bool RemovePin(string id){int i=Pins.FindIndex(p=>p.id==id);if(i<0)return false;if(Target?.kind=="pin"&&Target.id==id)ClearTarget();Pins.RemoveAt(i);Revision++;return true;}
  public DiscoverySave Snapshot(){var chunks=new List<DiscoveryChunk>();foreach(var pair in bits)chunks.Add(new DiscoveryChunk{key=pair.Key,data=Convert.ToBase64String(pair.Value)});var pins=Pins.ConvertAll(p=>p.Copy()).ToArray();var poi=new List<MapPin>();foreach(var p in Poi.Values)poi.Add(p.Copy());return new DiscoverySave{target=Target?.Copy(),chunks=chunks.ToArray(),pins=pins,poi=poi.ToArray()};}
  public void Restore(DiscoverySave s){ClearTarget();bits.Clear();versions.Clear();Pins.Clear();Poi.Clear();Count=0;Revision++;if(s?.version!=2||s.chunks==null)return;int n=0;foreach(var c in s.chunks){if(n++>=8192)break;if(c==null||!Regex.IsMatch(c.key??"",@"^-?\d{1,6},-?\d{1,6}$")||!Regex.IsMatch(c.data??"",@"^[A-Za-z0-9+/]{683}=$"))continue;byte[] bytes;try{bytes=Convert.FromBase64String(c.data);}catch{continue;}if(bytes.Length!=512)continue;bits[c.key]=bytes;versions[c.key]=1;}foreach(var bytes in bits.Values)foreach(byte value in bytes)for(int i=0;i<8;i++)Count+=(value>>i)&1;int pinIndex=0;foreach(var p in s.pins??Array.Empty<MapPin>()){if(pinIndex++>=32)break;if(ValidPin(p)){
   var pin=p.Copy();
   if(string.IsNullOrEmpty(pin.id)||Pins.Exists(other=>other.id==pin.id))pin.id=UniquePinId();
   Pins.Add(pin);
  }}
  if(ValidPin(s.target)&&s.target.kind=="waystone")Target=s.target.Copy();
  else if(ValidPin(s.target))Track(s.target.x,s.target.z,s.target.label,s.target.kind=="pin"?s.target.id:null);
  int poiCount=0;foreach(var p in s.poi??Array.Empty<MapPin>()){if(poiCount++>=50000)break;if(ValidPin(p))Poi[p.id]=p.Copy();}}
 }
}
