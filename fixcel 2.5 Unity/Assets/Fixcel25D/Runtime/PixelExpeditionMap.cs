using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  sealed class MapTile {public Texture2D texture;public int revision,rx,rz,cursor;public byte[] mask;public Color32[] raster;}
  readonly Dictionary<string,MapTile> mapTiles=new Dictionary<string,MapTile>();readonly HashSet<string> discoveredSites=new HashSet<string>(),mapShownWaystones=new HashSet<string>();readonly List<Vector3> mapDistrictLabels=new List<Vector3>();MapConfiguration mapConfig;MapBuildings mapBuildings;MapDistricts mapDistricts;GUIStyle mapDistrictLabelStyle;Texture2D grayLandmarkIcons;WaystoneSite mapReveal;float mapRevealStarted,outdoorDiscoveryWait;double mapX,mapZ,mapSpan=192;bool mapPins,mapPlaces=true,mapLey=true,mapDragging,mapMoved,mapFullPreview;Vector2 mapDragStart;double mapDragX,mapDragZ;Vector2 mapListScroll;
  static readonly byte[] FullMapMask=CreateFullMapMask();
  void ResetJournalView(){

   journalPage=0;
   Array.Clear(journalScroll,0,journalScroll.Length);
  }
  bool HunterTrailKnown=>State?.hunterTrail==true&&Array.IndexOf(State.questProgress?.sideDone??State.chapterUnlocks?.sideDone??Array.Empty<string>(),"side:hunter_lost")<0;
  void CenterMapAt(double x,double z){mapFullPreview=false;mapX=x;mapZ=z;mapSpan=192;mapDragging=false;}
  void CenterMapAtSite(string code){var site=Array.Find(World.Sites,s=>s.code==code);if(site!=null)CenterMapAt(site.x,site.z);}
  static byte[] CreateFullMapMask(){var mask=new byte[512];for(int i=0;i<mask.Length;i++)mask[i]=255;return mask;}
  public string[] DiscoveredSites=>new List<string>(discoveredSites).ToArray();
  void InitializeExpeditionMap(){editingPin=null;ResetJournalView();DisposeMapTiles();mapConfig=Content.Json<MapConfiguration>("map-config.json");mapBuildings=Content.Json<MapBuildings>("map-buildings-"+State.seed+".json");mapDistricts=Content.Json<MapDistricts>("map-districts.json");discoveredSites.Clear();mapShownWaystones.Clear();mapDistrictLabels.Clear();mapReveal=null;outdoorDiscoveryWait=0;foreach(var id in State.discoveredSites??Array.Empty<string>())if(Array.Exists(World.Sites,s=>s.id==id))discoveredSites.Add(id);mapFullPreview=false;mapSpan=192;CenterExpeditionMap();}
  void DisposeMapTiles(){foreach(var tile in mapTiles.Values)RuntimeObjects.Release(tile.texture);mapTiles.Clear();RuntimeObjects.Release(grayLandmarkIcons);grayLandmarkIcons=null;}
  Texture2D GrayscaleMapIcons(Texture2D source){if(!source)return null;if(grayLandmarkIcons)return grayLandmarkIcons;var input=source.GetPixels32();for(int i=0;i<input.Length;i++){var p=input[i];byte gray=(byte)Mathf.Clamp(Mathf.RoundToInt(p.r*.2126f+p.g*.7152f+p.b*.0722f),0,255);input[i]=new Color32(gray,gray,gray,p.a);}grayLandmarkIcons=new Texture2D(source.width,source.height,TextureFormat.RGBA32,false){name="Grayscale discovered-place map icons",filterMode=FilterMode.Point,wrapMode=TextureWrapMode.Clamp};grayLandmarkIcons.SetPixels32(input);grayLandmarkIcons.Apply(false,true);return grayLandmarkIcons;}
  void ShowFullMapPreview(){var bounds=World?.Info;if(bounds==null||bounds.width<=0||bounds.height<=0||bounds.tile<=0){mapX=0;mapZ=0;mapSpan=1440;return;}double width=bounds.width*bounds.tile,height=bounds.height*bounds.tile;mapX=bounds.minX+width*.5;mapZ=bounds.minZ+height*.5;mapSpan=Math.Max(width,height);}
  public void CenterExpeditionMap(){var p=InCave?caveReturn:Indoors?interiorReturn:Position;mapX=p.x;mapZ=p.z;mapDragging=false;}
  void BeginMapWaystoneReveal(){mapReveal=null;if(Waystones==null||Waystones.Activated.Count==0)return;var p=InCave?caveReturn:Indoors?interiorReturn:Position;double nearest=double.PositiveInfinity;foreach(var site in Waystones.Activated.Values){if(mapShownWaystones.Contains(site.id))continue;double d=WebMath.Hypot(site.x-p.x,site.z-p.z);if(d<nearest){nearest=d;mapReveal=site;}}if(mapReveal!=null){mapShownWaystones.Add(mapReveal.id);mapRevealStarted=Time.unscaledTime;}}
  public void UpdateOutdoorDiscovery(float dt){worldSitesView?.Present();if(OutsideUnavailable)return;int before=Discovery.Count/32;Discovery.Reveal(Position.x,Position.z);Bag.GainXp((Discovery.Count/32-before)*2);outdoorDiscoveryWait-=Mathf.Max(0,dt);if(outdoorDiscoveryWait>0)return;outdoorDiscoveryWait=.75f;bool added=false;if(World?.Terrain!=null)foreach(var town in World.Terrain.Towns.Around(Position.x,Position.z))if(World.Terrain.TownEligible(town)&&WebMath.Hypot(town.x-Position.x,town.z-Position.z)<40)if(Discovery.Discover(new MapPin{id=town.id,x=town.x,z=town.z,label="Thị trấn",kind="town"})){Discovery.Reveal(town.x,town.z,120);added=true;}if(landmarkView!=null)foreach(var landmark in landmarkView.Sites)if(WebMath.Hypot(landmark.x-Position.x,landmark.z-Position.z)<40)added|=Discovery.Discover(new MapPin{id=landmark.id,x=landmark.x,z=landmark.z,label=landmark.kind=="waystone"?"Trụ dịch chuyển":"Giếng nước",kind=landmark.kind});if(worldSitesView!=null)foreach(var site in worldSitesView.Sites)if(WebMath.Hypot(site.x-Position.x,site.z-Position.z)<40)added|=Discovery.Discover(new MapPin{id=site.id,x=site.x,z=site.z,label=site.kind=="ruin"?"Phế tích":"Trại cũ",kind="landmark"});foreach(var site in World.Sites)if(WebMath.Hypot(site.x-Position.x,site.z-Position.z)<=site.areaRadius&&discoveredSites.Add(site.id)){Discovery.Discover(new MapPin{id=site.id,x=site.x,z=site.z,label=site.name,kind="landmark"});added=true;}if(added){State.discoveredSites=DiscoveredSites;Save();}}
  bool MapSeen(double x,double z)=>mapFullPreview&&TestMode||Discovery.Seen(x,z);
  Texture2D MapRegion(int rx,int rz){byte[] bytes;int revision;if(mapFullPreview&&TestMode){bytes=FullMapMask;revision=int.MinValue;}else if(!Discovery.Region(rx,rz,out bytes,out revision))return null;string key=rx+","+rz;if(mapTiles.TryGetValue(key,out var tile)&&tile.revision==revision)return tile.texture;if(Event.current!=null&&Event.current.type!=EventType.Repaint)return tile?.texture;if(tile==null){if(mapTiles.Count>=64){string first=null;foreach(var pair in mapTiles){first=pair.Key;break;}RuntimeObjects.Release(mapTiles[first].texture);mapTiles.Remove(first);}tile=new MapTile{texture=new Texture2D(64,64,TextureFormat.RGBA32,false){filterMode=FilterMode.Point,wrapMode=TextureWrapMode.Clamp}};mapTiles[key]=tile;}tile.rx=rx;tile.rz=rz;tile.mask=(byte[])bytes.Clone();tile.raster=new Color32[4096];tile.cursor=0;for(int i=0;i<4096;i++)if((bytes[i>>3]&(1<<(i&7)))!=0)tile.raster[i]=new Color32(83,123,70,255);UploadMapTile(tile);tile.revision=revision;return tile.texture;}
  static void UploadMapTile(MapTile tile){var flipped=new Color32[4096];for(int z=0;z<64;z++)Array.Copy(tile.raster,z*64,flipped,(63-z)*64,64);tile.texture.SetPixels32(flipped);tile.texture.Apply(false,false);}
  void TickMapBuilder(){if(!Running||mapConfig==null)return;long start=System.Diagnostics.Stopwatch.GetTimestamp();bool preview=mapFullPreview&&TestMode;double budget=System.Diagnostics.Stopwatch.Frequency*(preview ? .01 : .002);int built=0,limit=preview ? 512 : 96;foreach(var tile in mapTiles.Values){bool dirty=false;while(tile.cursor<4096){int i=tile.cursor++;if((tile.mask[i>>3]&(1<<(i&7)))!=0){tile.raster[i]=SourceMapRaster.Sample(i,tile.rx,tile.rz,World.Terrain,mapConfig);dirty=true;built++;}if(built>=limit||System.Diagnostics.Stopwatch.GetTimestamp()-start>=budget){if(dirty)UploadMapTile(tile);return;}}if(dirty)UploadMapTile(tile);}}
  string editingPin,pinDraft;
  public bool AddExplorationPin(double x,double z){
   if(!Discovery.AddPin(Math.Floor(x+.5),Math.Floor(z+.5))){
    Say(Discovery.Pins.Count>=32?"Đã đủ 32 ghim. Xóa một ghim để thêm mới.":"Chỉ ghim được vùng đã khám phá.");
    return false;
   }
   Save();
   return true;
  }
  void EndPinEdit(){editingPin=null;GUI.FocusControl(null);editingField=false;}
  public bool RemoveExplorationPin(string id){bool accepted=Discovery.RemovePin(id);if(accepted)Save();return accepted;}
  void MapLine(Vector2 a,Vector2 b,Color color,float width){var old=GUI.matrix;var tint=GUI.color;GUI.color=color;var delta=b-a;GUIUtility.RotateAroundPivot(Mathf.Atan2(delta.y,delta.x)*Mathf.Rad2Deg,a);GUI.DrawTexture(new Rect(a.x,a.y-width*.5f,delta.magnitude,width),Texture2D.whiteTexture);GUI.matrix=old;GUI.color=tint;}
  void DrawMapDistrictLabel(string text,float x,float y,float size){if(size<2||mapDistrictLabelStyle==null)return;var measured=mapDistrictLabelStyle.CalcSize(new GUIContent(text));float width=Math.Min(150,Mathf.Ceil(measured.x)+8);if(x-width*.5f<0||x+width*.5f>size||y<0||y+13>size)return;foreach(var old in mapDistrictLabels)if(Math.Abs(old.x-x)<(old.z+width)/2+3&&Math.Abs(old.y-y)<16)return;mapDistrictLabels.Add(new Vector3(x,y,width));var rect=new Rect(x-width*.5f,y,width,13);var tint=GUI.color;GUI.color=new Color(.08f,.16f,.13f,.92f);GUI.DrawTexture(rect,Texture2D.whiteTexture);GUI.color=new Color(.9f,.87f,.76f);GUI.Label(rect,text,mapDistrictLabelStyle);GUI.color=tint;}
  void MapInput(Rect area){var e=Event.current;Vector2 point=e.mousePosition;if(e.type==EventType.MouseDown&&area.Contains(point)){if(e.button==0){mapDragging=true;mapMoved=false;mapDragStart=point;mapDragX=mapX;mapDragZ=mapZ;e.Use();}else if(e.button==1){AddExplorationPin(mapX+(point.x-area.x)/area.width*mapSpan-mapSpan/2,mapZ+(point.y-area.y)/area.height*mapSpan-mapSpan/2);e.Use();}}
   if(e.type==EventType.MouseDrag&&mapDragging){var delta=point-mapDragStart;if(delta.magnitude>4)mapMoved=true;if(mapMoved){mapX=mapDragX-delta.x/area.width*mapSpan;mapZ=mapDragZ-delta.y/area.height*mapSpan;}e.Use();}
   if(e.type==EventType.MouseUp&&mapDragging){if(!mapMoved&&mapPins&&area.Contains(point))AddExplorationPin(mapX+(point.x-area.x)/area.width*mapSpan-mapSpan/2,mapZ+(point.y-area.y)/area.height*mapSpan-mapSpan/2);mapDragging=false;e.Use();}
   if(e.type==EventType.ScrollWheel&&area.Contains(point)){var view=SourceMapRaster.Zoom(mapX,mapZ,mapSpan,mapSpan*(e.delta.y>0?1.25:.8),(point.x-area.x)/area.width,(point.y-area.y)/area.height);mapX=view.x;mapZ=view.z;mapSpan=view.span;e.Use();}
   if(e.type==EventType.KeyDown&&!editingField){bool used=true;double d=mapSpan*.2;if(e.keyCode==KeyCode.LeftArrow)mapX-=d;else if(e.keyCode==KeyCode.RightArrow)mapX+=d;else if(e.keyCode==KeyCode.UpArrow)mapZ-=d;else if(e.keyCode==KeyCode.DownArrow)mapZ+=d;else if(e.keyCode==KeyCode.Home){mapFullPreview=false;CenterExpeditionMap();}else if(e.keyCode==KeyCode.Equals||e.keyCode==KeyCode.Plus||e.keyCode==KeyCode.KeypadPlus)mapSpan=SourceMapRaster.Zoom(mapX,mapZ,mapSpan,mapSpan*.8,.5,.5).span;else if(e.keyCode==KeyCode.Minus||e.keyCode==KeyCode.KeypadMinus)mapSpan=SourceMapRaster.Zoom(mapX,mapZ,mapSpan,mapSpan*1.25,.5,.5).span;else used=false;if(used)e.Use();}}
  void DrawMapCanvas(Rect area){MapInput(area);if(mapDistrictLabelStyle==null)mapDistrictLabelStyle=new GUIStyle(GUI.skin.label){fontSize=10,alignment=TextAnchor.MiddleCenter,wordWrap=false,padding=new RectOffset(0,0,0,0)};GUI.BeginClip(area);float size=area.width,scale=(float)(size/mapSpan);double minX=mapX-mapSpan/2,minZ=mapZ-mapSpan/2;Vector2 Point(double x,double z)=>new Vector2((float)((x-minX)*scale),(float)((z-minZ)*scale));var previous=GUI.color;GUI.color=new Color(17/255f,31/255f,32/255f);GUI.DrawTexture(new Rect(0,0,size,size),Texture2D.whiteTexture);GUI.color=previous;
   for(int rz=(int)Math.Floor(minZ/512);rz<=Math.Floor((minZ+mapSpan)/512);rz++)for(int rx=(int)Math.Floor(minX/512);rx<=Math.Floor((minX+mapSpan)/512);rx++){var texture=MapRegion(rx,rz);if(texture){var point=Point(rx*512d,rz*512d);GUI.DrawTexture(new Rect(point.x,point.y,512*scale,512*scale),texture,ScaleMode.StretchToFill,true);}}
   void Symbol(double x,double z,string kind,bool force=false){if(!force&&!MapSeen(x,z))return;var p=Point(x,z);if(p.x<8||p.y<8||p.x>size-8||p.y>size-8)return;var texture=Content.Texture("map-ui/"+kind+".png")??Content.Texture("map-ui/landmark.png");if(texture)GUI.DrawTexture(new Rect(p.x-8,p.y-9,16,18),texture);}
   if(mapPlaces&&512/mapSpan>=1.3f&&mapDistricts?.entries!=null){mapDistrictLabels.Clear();var actualKinds=new HashSet<string>();if(mapBuildings?.entries!=null)foreach(var building in mapBuildings.entries)actualKinds.Add(building.kind);var replacements=new Dictionary<string,string>{{"market","village_market"},{"medicine","herbal_clinic"},{"warehouse","central_warehouse"},{"forge","forge"},{"mill","windmill"},{"yard","dining_hall"},{"moon_church","church"},{"explorers","adventurer_guild"},{"garrison","barracks"}};foreach(var district in mapDistricts.entries){if(district==null||district.radius<=0)continue;bool seen=MapSeen(district.x-80,district.z);double r=district.radius;foreach(var dx in new[]{-r,r})foreach(var dz in new[]{-r,r})seen&=MapSeen(district.x-80+dx,district.z+dz);if(!seen)continue;if(replacements.TryGetValue(district.id,out var actual)&&actualKinds.Contains(actual))continue;var center=Point(district.x-80,district.z);float radius=(float)(r*scale);if(center.x+radius<0||center.x-radius>size||center.y+radius<0||center.y-radius>size)continue;Color fill=district.kind=="farm"?new Color(155/255f,139/255f,76/255f,128/255f):district.kind=="pen"?new Color(197/255f,169/255f,119/255f,128/255f):district.kind=="trade"?new Color(197/255f,130/255f,81/255f,112/255f):new Color(168/255f,185/255f,159/255f,85/255f);GUI.color=fill;GUI.DrawTexture(new Rect(center.x-radius,center.y-radius,radius*2,radius*2),Texture2D.whiteTexture);GUI.color=new Color(224/255f,197/255f,140/255f);var a=new Vector2(center.x-radius,center.y-radius);var b=new Vector2(center.x+radius,center.y-radius);var c=new Vector2(center.x+radius,center.y+radius);var d=new Vector2(center.x-radius,center.y+radius);MapLine(a,b,GUI.color,1);MapLine(b,c,GUI.color,1);MapLine(c,d,GUI.color,1);MapLine(d,a,GUI.color,1);GUI.color=previous;Symbol(district.x-80,district.z,district.kind=="farm"?"farm":district.kind=="pen"?"pen":"town",true);string name=district.name??district.id;int sep=name.IndexOf('·');if(sep>=0)name=name.Substring(0,sep).Trim();DrawMapDistrictLabel(name,center.x,center.y+radius+1,size);}}
   if(mapPlaces&&512/mapSpan>=1.3)foreach(var b in mapBuildings.entries){bool seen=MapSeen(b.x,b.z);foreach(var dx in new[]{-.5,.5})foreach(var dz in new[]{-.5,.5})seen&=MapSeen(b.x+b.width*dx,b.z+b.depth*dz);if(!seen)continue;var p=Point(b.x,b.z);GUI.color=new Color(.66f,.74f,.59f,.37f);GUI.DrawTexture(new Rect(p.x-(float)b.width*scale/2,p.y-(float)b.depth*scale/2,(float)b.width*scale,(float)b.depth*scale),Texture2D.whiteTexture);GUI.color=previous;Symbol(b.x,b.z,b.symbol);}
   if(mapPlaces&&512/mapSpan>=1.3)foreach(var house in houseDoors.doors)if(house.id.StartsWith("town:origin:")&&MapSeen(house.centerX,house.centerZ)){var p=Point(house.centerX,house.centerZ);GUI.color=new Color(.68f,.43f,.31f);GUI.DrawTexture(new Rect(p.x-3,p.y-2,6,5),Texture2D.whiteTexture);GUI.color=new Color(.94f,.84f,.66f);GUI.DrawTexture(new Rect(p.x-2,p.y+2,4,3),Texture2D.whiteTexture);GUI.color=previous;}
   if(mapLey&&(mapFullPreview&&TestMode||StoryProgress.Events.Contains("ember")))for(int i=1;i<mapConfig.ley.Length;i++){var a=Array.Find(World.Sites,s=>s.code==mapConfig.ley[i-1]);var b=Array.Find(World.Sites,s=>s.code==mapConfig.ley[i]);if(a==null||b==null)continue;int count=(int)Math.Ceiling(WebMath.Hypot(b.x-a.x,b.z-a.z)/8);for(int n=0;n<count;n++){double t=(double)n/count,u=(double)(n+1)/count,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,tx=a.x+(b.x-a.x)*u,tz=a.z+(b.z-a.z)*u;if(MapSeen(x,z)&&MapSeen(tx,tz))MapLine(Point(x,z),Point(tx,tz),new Color(.62f,.95f,.93f,.6f),1.5f);}}
   foreach(var poi in Discovery.Poi.Values)if(poi.kind!="landmark"||!Array.Exists(World.Sites,s=>s.id==poi.id))Symbol(poi.x,poi.z,poi.kind);
   if(mapPlaces){var atlas=Content.Texture("map-ui/landmark-icons.png");foreach(var site in World.Sites){bool hint=Array.IndexOf(State.chapterUnlocks.hints??Array.Empty<string>(),site.id)>=0,discovered=discoveredSites.Contains(site.id);if(!(mapFullPreview&&TestMode)&&!discovered&&!hint&&site.code!="L01"||!hint&&!MapSeen(site.x,site.z))continue;var p=Point(site.x,site.z);if(p.x<12||p.y<12||p.x>size-12||p.y>size-12)continue;int index;if(!int.TryParse(site.code.Substring(1,2),out index))continue;var icon=discovered||mapFullPreview&&TestMode?atlas:GrayscaleMapIcons(atlas);if(icon)GUI.DrawTextureWithTexCoords(new Rect(p.x-12,p.y-12,24,24),icon,new Rect((index-1)*16f/icon.width,0,16f/icon.width,1));if(new Rect(p.x-12,p.y-12,24,24).Contains(Event.current.mousePosition))GUI.Label(new Rect(p.x+14,p.y-10,230,24),site.name);}}
   if(journalTarget.HasValue){
    var target=journalTarget.Value;
    var center=Point(target.x,target.y);
    var gold=new Color(1f,.8f,.32f);
    if(center.x>=18&&center.y>=18&&center.x<=size-18&&center.y<=size-18){
     var dx=Vector2.right*16;
     var dy=Vector2.up*16;
     MapLine(center-dx,center-dy,gold,2);
     MapLine(center-dy,center+dx,gold,2);
     MapLine(center+dx,center+dy,gold,2);
     MapLine(center+dy,center-dx,gold,2);
    }
   }
   if(HunterTrailKnown){var p=Point(270,300);if(p.x>=8&&p.y>=8&&p.x<=size-8&&p.y<=size-8){GUI.color=new Color(.20f,.13f,.09f);GUI.DrawTexture(new Rect(p.x-8,p.y-8,16,16),Texture2D.whiteTexture);GUI.color=new Color(1f,.72f,.35f);GUI.Label(new Rect(p.x-6,p.y-10,16,18),"!");GUI.color=previous;}}
   foreach(var pin in Discovery.Pins)Symbol(pin.x,pin.z,"pin");foreach(var home in houseDoors.doors)if(Housing.Owns(home.id))Symbol(home.centerX,home.centerZ,"home");var hero=InCave?caveReturn:Indoors?interiorReturn:Position;Symbol(hero.x,hero.z,"player");GUI.color=new Color(.09f,.16f,.15f);GUI.DrawTexture(new Rect(8,8,32,48),Texture2D.whiteTexture);GUI.color=new Color(.94f,.87f,.69f);GUI.Label(new Rect(17,10,24,24),"B");MapLine(new Vector2(24,27),new Vector2(24,50),GUI.color,2);MapLine(new Vector2(24,27),new Vector2(19,35),GUI.color,2);MapLine(new Vector2(24,27),new Vector2(29,35),GUI.color,2);int units=mapSpan>=768?100:mapSpan>=384?50:mapSpan>=192?25:10;float length=(float)(units/mapSpan*size);MapLine(new Vector2(20,size-20),new Vector2(20+length,size-20),GUI.color,2);GUI.Label(new Rect(20,size-43,90,24),units+" bước");GUI.color=previous;var moon=Content.Texture("map-ui/moon-phases.png");int phase=SourceLunarHarvest.Phase(State.day,State.hour);if(moon)GUI.DrawTextureWithTexCoords(new Rect(size-34,8,24,24),moon,new Rect(phase*24f/moon.width,0,24f/moon.width,1));if(mapReveal!=null){float t=Time.unscaledTime-mapRevealStarted;if(t>=1)mapReveal=null;else if(t>=0&&Event.current.type==EventType.Repaint){double radius=t*60;var color=new Color(.5f,.83f,1,1-t);for(int i=0;i<48;i++){double a=i*Math.PI*2/48,b=(i+1)*Math.PI*2/48;MapLine(Point(mapReveal.x+Math.Cos(a)*radius,mapReveal.z+Math.Sin(a)*radius),Point(mapReveal.x+Math.Cos(b)*radius,mapReveal.z+Math.Sin(b)*radius),color,2);}}}GUI.EndClip();}
  double MapArrivalRadius(MapPin pin){
   // The central root collider extends 2.5 units. Già Lau can speak within 10.
   foreach(var site in World.Sites)
    if(site.code=="L15"&&WebMath.Hypot(pin.x-site.x,pin.z-site.z)<.5)return 5;
   return 3;
  }
  bool WalkingTower=>ClickTravelDestination.HasValue&&(travelAction=="tower-up"||travelAction=="tower-down");
  int NearbyTread(){
   if(OutsideUnavailable||State.health<=0||movementTower==null)return -1;
   var d=movementTower.Data;
   if(WebMath.Hypot(Position.x-d.x,Position.z-d.z)>11)return -1;
   double ground=World.Terrain.GroundHeight(d.x,d.z);
   int nearest=-1;double best=double.PositiveInfinity;
   for(int i=0;i<d.steps.Length;i++){
    var t=d.steps[i];
    double gap=WebMath.Hypot(Position.x-t.x,Position.z-t.z);
    if(gap>(i==0?2.8:1.65)||Math.Abs(Position.y-ground-t.rise)>.52||gap>=best)continue;
    nearest=i;best=gap;
   }
   return nearest;
  }
  public bool FollowTowerStairs(bool up){
   int start=NearbyTread();
   if(start<0)return false;
   var d=movementTower.Data;
   int end=up?d.steps.Length-1:0;
   if(start==end)return false;
   var path=new List<NavPoint>();
   for(int i=start;;i+=up?1:-1){
    var t=d.steps[i];
    path.Add(new NavPoint(t.x,t.z));
    if(i==end)break;
   }
   var last=d.steps[end];
   travelAction=up?"tower-up":"tower-down";
   travelNav=TravelWorld();
   playerTravel.BeginRoute(new MotionPoint(last.x,World.Terrain.GroundHeight(d.x,d.z)+last.rise,last.z),path,CurrentLootSpace);
   Panel=false;
   Say(up?"Đang lên Tháp Canh Đổ · WASD để dừng":"Đang xuống chân tháp · WASD để dừng");
   return true;
  }
  double trackedPinX,trackedPinZ;
  bool WalkingToPin=>(travelAction=="map-pin"||travelAction=="tower-entry")&&ClickTravelDestination.HasValue;
  bool showVillageList;
  void VillageMapList(){
   if(!Array.Exists(houseDoors.doors,h=>Discovery.Seen(h.centerX+h.offsetX,h.centerZ+h.offsetZ))&&!Array.Exists(villageEndpoints.services,n=>Discovery.Seen(n.x,n.z)))return;
   if(GUILayout.Button(showVillageList?"Bến Lau   −":"Bến Lau · Dịch vụ và nhà   +"))showVillageList=!showVillageList;
   if(!showVillageList)return;
   void Row(double x,double z,string label){
    if(Discovery.Seen(x,z)&&GUILayout.Button(label)&&Discovery.Track(x,z,label))CenterMapAt(x,z);
   }
   foreach(var n in villageEndpoints.services)Row(n.x,n.z,n.name);
   foreach(var h in houseDoors.doors)
    if(h.profile!="cellar")Row(h.centerX+h.offsetX,h.centerZ+h.offsetZ,h.label+" · "+h.centerX+", "+h.centerZ);
  }
  bool TryInteractTrackedVillage(){
   var pin=Discovery.Target;
   if(pin==null||OutsideUnavailable||State.health<=0)return false;
   var h=houseDoors.Near(Position);
   if(h!=null&&WebMath.Hypot(pin.x-h.centerX-h.offsetX,pin.z-h.centerZ-h.offsetZ)<.01)return ToggleInterior();
   foreach(var n in villageEndpoints.services){
    if(WebMath.Hypot(pin.x-n.x,pin.z-n.z)>=.01||WebMath.Hypot(Position.x-n.x,Position.z-n.z)>=4)continue;
    if(!VillageNpcAvailable(n)){Say(n.name+" đang đóng cửa.");return true;}
    selectedVillageNpc=n.id;
    return TryOpenVillageCommerce();
   }
   return false;
  }
  bool IsTowerPin(MapPin pin)=>pin!=null&&WebMath.Hypot(pin.x-movementTower.Data.x,pin.z-movementTower.Data.z)<.5;
  public bool WalkToTrackedPin(){
   var pin=Discovery.Target;
   if(pin==null||State.health<=0||OutsideUnavailable||!Discovery.Seen(pin.x,pin.z))return false;
   bool tower=IsTowerPin(pin);
   if(tower&&AtTowerSummit()){Panel=false;Say("Đã ở đỉnh Tháp Canh Đổ.");return true;}
   if(tower&&NearbyTread()>=0)return FollowTowerStairs(true);
   var foot=movementTower.Data.steps[0];
   var door=DoorForPin(pin);
   var destination=door==Mouth.None?new NavPoint(pin.x,pin.z):DoorPoint(door);
   double x=tower?foot.x:destination.x,z=tower?foot.z:destination.z;
   if(!Discovery.Seen(x,z)){Say(tower?"Cần khám phá chân tháp trước.":"Cần khám phá cửa hang trước.");return false;}
   BeginClickTravel(new MotionPoint(x,World.Height((float)x,(float)z),z),tower?"tower-entry":"map-pin");
   trackedPinX=pin.x;trackedPinZ=pin.z;
   travelNav.staged=true;
   travelNav.arrivalRadius=tower?1.65:MapArrivalRadius(pin);
   travelNav.waterAt=movementSurface.water;
   var cells=new Dictionary<(int,int),bool>();
   travelNav.explored=(x,z)=>{
    var cell=((int)Math.Floor(x/8),(int)Math.Floor(z/8));
    if(!cells.TryGetValue(cell,out bool known))cells[cell]=known=Discovery.Seen(x,z);
    return known;
   };
   Panel=false;
   Say("Đi tới "+pin.label+" · dùng phím di chuyển để dừng.");
   return true;
  }
  void DrawTrackedDestination(){
   int tread=NearbyTread();
   if(WalkingTower){
    if(GUILayout.Button("Dừng đi cầu thang"))CancelClickTravel();
   }else if(tread>=0){
    if(tread<movementTower.Data.steps.Length-1&&GUILayout.Button("Lên tháp · Thiên Cầu"))FollowTowerStairs(true);
    if(tread>0&&GUILayout.Button("Xuống chân tháp"))FollowTowerStairs(false);
   }
   if(WalkingToPin&&GUILayout.Button("Dừng đi theo bản đồ"))CancelClickTravel();
   var target=Discovery.Target;
   if(target!=null){
    GUILayout.Label("Đang theo dõi · "+target.label,label);
    if(GUILayout.Button("Xem đích"))CenterMapAt(target.x,target.z);
    if(!OutsideUnavailable&&State.health>0&&Discovery.Seen(target.x,target.z)){
     if(GUILayout.Button($"Đi tới đích · {WebMath.Hypot(target.x-Position.x,target.z-Position.z):0} bước"))WalkToTrackedPin();
    }else GUILayout.Label("Cần khám phá điểm đến ngoài trời.");
    if(GUILayout.Button("Xóa dấu chỉ đường")){
     if(WalkingToPin)CancelClickTravel();
     Discovery.ClearTarget();
    }
   }
  }
  void DrawMapNavigation(){
   DrawWaystoneMapList();
   GUILayout.Label($"Ghim · {Discovery.Pins.Count}/32");
   foreach(var pin in Discovery.Pins.ToArray()){
    if(editingPin==pin.id){
     GUI.SetNextControlName("AdventureText");
     pinDraft=GUILayout.TextField(pinDraft,80);
     GUILayout.BeginHorizontal();
     if(GUILayout.Button("Lưu tên")){
      if(Discovery.RenamePin(pin.id,pinDraft)){EndPinEdit();Save();}
      else Say("Nhập tên ghim, không dùng dấu < hoặc >.");
     }
     if(GUILayout.Button("Hủy"))EndPinEdit();
     GUILayout.EndHorizontal();
     continue;
    }
    GUILayout.BeginHorizontal();
    if(GUILayout.Button(pin.label+" ("+pin.x+", "+pin.z+")")){
     Discovery.Track(pin.x,pin.z,pin.label,pin.id);
     CenterMapAt(pin.x,pin.z);
    }
    if(GUILayout.Button("Sửa",GUILayout.Width(46))){editingPin=pin.id;pinDraft=pin.label;}
    if(GUILayout.Button("×",GUILayout.Width(30)))RemoveExplorationPin(pin.id);
    GUILayout.EndHorizontal();
   }
  }
  GUIStyle bearingLabel;
  void DrawTargetBearing(){
   var target=Discovery?.Target;
   if(target==null||OutsideUnavailable||Panel||State.health<=0||Event.current.type!=EventType.Repaint)return;
   var p=Position;
   var door=DoorForPin(target);
   var destination=door==Mouth.None?new NavPoint(target.x,target.z):DoorPoint(door);
   double dx=destination.x-p.x,dz=destination.z-p.z;
   double remaining=WebMath.Hypot(dx,dz);
   int distance=(int)Math.Ceiling(remaining);
   bool atGoal=door!=Mouth.None?AtDoor(door):IsTowerPin(target)?AtTowerSummit():remaining<MapArrivalRadius(target);
   if((WalkingToPin||WalkingTower)&&playerTravel.NextTurn(Movement.position) is NavPoint turn){
    dx=turn.x-p.x;dz=turn.z-p.z;
   }
   // Project a horizontal vector through the same camera as the terrain, ignoring elevation.
   var local=World.Camera.transform.InverseTransformDirection(WorldCoordinates.ToUnity(new Vector3((float)dx,0,(float)dz)));
   var dir=new Vector2(local.x,-local.y).normalized;
   float width=Mathf.Min(310,Screen.width*.43f);
   var rect=new Rect(Screen.width-width-12,CurrentTutorial!=null&&Screen.width>=850?175:12,width,48);
   var center=new Vector2(rect.x+23,rect.center.y);
   var tint=GUI.color;
   GUI.color=new Color(.035f,.095f,.085f,.88f);
   GUI.DrawTexture(rect,Texture2D.whiteTexture);
   GUI.color=tint;
   Color gold=new Color(1,.83f,.42f);
   if(atGoal){
    MapLine(center+new Vector2(-9,0),center+new Vector2(-3,6),gold,3);
    MapLine(center+new Vector2(-3,6),center+new Vector2(10,-7),gold,3);
   }else{
    var side=new Vector2(-dir.y,dir.x);
    var tip=center+dir*13;
    MapLine(center-dir*10,tip,gold,3);
    MapLine(tip,center+side*8,gold,3);
    MapLine(tip,center-side*8,gold,3);
   }
   bearingLabel??=new GUIStyle(GUI.skin.label){richText=false,wordWrap=false,clipping=TextClipping.Clip};
   GUI.Label(new Rect(rect.x+44,rect.y+2,width-48,22),target.label,bearingLabel);
   GUI.Label(new Rect(rect.x+44,rect.y+22,width-48,22),(atGoal?"Gần đích":distance+" bước")+(WalkingToPin?(playerTravel.Planning?" · Đang tìm đường":" · Đang đi · WASD dừng"):" · M mở bản đồ"),bearingLabel);
  }
  bool showSurfaceInCave;
  readonly HashSet<int> exploredCave=new HashSet<int>();
  readonly HashSet<int> caveRoute=new HashSet<int>();
  int surveyCell=-1;
  IReadOnlyList<CaveBlocker> surveyedWalls;
  void BeginCaveSurvey(){
   caveMapNotice=null;showSurfaceInCave=false;
   surveyCell=-1;
   exploredCave.Clear();
   caveRoute.Clear();
   var layout=CrystalCave.Layout;
   foreach(int k in caveState.exploredCells??Array.Empty<int>())if(layout.Contains(k))exploredCave.Add(k);
   SurveyCavePosition();
  }
  void StoreCaveSurvey(){
   caveState.exploredCells=new int[exploredCave.Count];
   exploredCave.CopyTo(caveState.exploredCells);
  }
  static int CaveCell(int n,double x,double z)=>((int)Math.Floor(z/2)+n/2)*n+(int)Math.Floor(x/2)+n/2;
  void SurveyCavePosition(){
   var layout=CrystalCave.Layout;
   int n=layout.size;
   int cell=CaveCell(n,Position.x,Position.z);
   var walls=ActiveVaultWalls();
   if((cell==surveyCell&&surveyedWalls==walls)||!layout.Contains(cell))return;
   surveyedWalls=walls;
   surveyCell=cell;
   // Flood only through open neighbours, so a thin wall hides the room beyond.
   TraceCave(layout,cell,exploredCave,caveRoute,walls,Movement.definition.colliderRadius);
  }
  static void TraceCave(SourceCaveLayout layout,int cell,HashSet<int> known,HashSet<int> route,IReadOnlyList<CaveBlocker> walls=null,double radius=.42,int destination=-1,List<NavPoint> path=null){
   int n=layout.size,exit=CaveCell(n,layout.entry.x,layout.entry.z);
   if(path!=null){
    path.Clear();
    if(!known.Contains(destination))return;
    exit=destination;
   }
   var queue=new Queue<int>();
   var parent=new Dictionary<int,int>();
   route.Clear();
   known.Add(cell);
   parent[cell]=-1;
   queue.Enqueue(cell);
   int[] offsets={-1,1,-n,n};
   for(int depth=0;queue.Count>0;depth++){
    for(int left=queue.Count;left>0;left--){
     int here=queue.Dequeue();
     foreach(int offset in offsets){
      int next=here+offset;
      if(Math.Abs(next%n-here%n)>1||parent.ContainsKey(next)||!layout.Contains(next))continue;
      if((path!=null||depth>=3)&&!known.Contains(next))continue;
      if(walls!=null&&walls.Count>0){
       double x=(here%n-n/2)*2+1,z=(here/n-n/2)*2+1;
       double dx=next%n-here%n,dz=next/n-here/n;
       bool blocked=false;
       for(int i=0;i<walls.Count;i++){
        var b=walls[i];
        double t=Math.Max(0,Math.Min(2,(b.x-x)*dx+(b.z-z)*dz));
        if(WebMath.Hypot(x+t*dx-b.x,z+t*dz-b.z)<b.radius+radius){blocked=true;break;}
       }
       if(blocked)continue;
      }
      known.Add(next);
      parent[next]=here;
      queue.Enqueue(next);
     }
    }
   }
   if(parent.ContainsKey(exit))for(int k=exit;k>=0;k=parent[k]){
    route.Add(k);
    if(path!=null)path.Add(new NavPoint((k%n-n/2)*2+1,(k/n-n/2)*2+1));
   }
   path?.Reverse();
  }
  string caveMapNotice;
  void TravelToSurveyCell(int destination){
   if(!InCave||State.health<=0)return;
   var layout=CrystalCave.Layout;
   var path=new List<NavPoint>();
   TraceCave(layout,surveyCell,exploredCave,new HashSet<int>(),ActiveVaultWalls(),Movement.definition.colliderRadius,destination,path);
   if(path.Count==0){caveMapNotice="Chọn ô đã khám phá có đường thông từ vị trí hiện tại.";return;}
   var end=path[path.Count-1];
   var target=new MotionPoint(end.x,CrystalCave.Floor.Height(end.x,end.z),end.z);
   CancelClickTravel();
   travelAction="survey";
   travelNav=TravelWorld();
   playerTravel.BeginRoute(target,path,CurrentLootSpace);
   caveMapNotice=null;
   Panel=false;
   Say("Đang đi theo sơ đồ hang · dùng phím di chuyển để dừng.");
  }
  void DrawCaveSurvey(){
   var layout=CrystalCave.Layout;
   string name=wolfCaveMode?"Hang Sói":beaverCaveMode?"Hang Hải Ly":rootCaveMode?"Hang Rễ Cổ":"Hang Pha Lê";
   GUILayout.Label(name+" · "+exploredCave.Count+"/"+layout.Cells.Count+" ô đã khám phá",title);
   GUILayout.Label("Vàng · vị trí của bạn     Lam · cửa hang     Ngọc · đường về cửa     Cam · tương tác     Tím · tài nguyên     Trắng · đồ rơi",label);
   float side=Mathf.Clamp(Mathf.Min(Screen.width-100,Screen.height-360),120,550);
   GUILayout.BeginHorizontal();
   if(GUILayout.Button("Đi về cửa hang"))TravelToSurveyCell(CaveCell(layout.size,layout.entry.x,layout.entry.z));
   if(travelAction=="survey"&&ClickTravelDestination.HasValue&&GUILayout.Button("Dừng đi"))CancelClickTravel();
   GUILayout.Label(caveMapNotice??"Nhấp vào ô đã biết để đi tới.",label);
   GUILayout.EndHorizontal();
   var rect=GUILayoutUtility.GetRect(side,side,GUILayout.ExpandWidth(true));
   var mouse=Event.current;
   if(mouse.type==EventType.MouseDown&&mouse.button==0&&rect.Contains(mouse.mousePosition)){
    int size=layout.size;
    var local=(mouse.mousePosition-rect.center)*size/Mathf.Min(rect.width,rect.height);
    int x=Mathf.FloorToInt(local.x)+size/2,z=Mathf.FloorToInt(local.y)+size/2;
    mouse.Use();
    if(x>=0&&x<size&&z>=0&&z<size)TravelToSurveyCell(z*size+x);
   }
   if(Event.current.type==EventType.Repaint){
    int n=layout.size;
    float unit=Mathf.Min(rect.width,rect.height)/n;
    var mid=rect.center;
    var old=GUI.color;
    GUI.color=new Color(.05f,.09f,.13f);
    GUI.DrawTexture(rect,Texture2D.whiteTexture);
    void Tile(int k,Color color,float scale){
     GUI.color=color;
     float size=scale*unit;
     GUI.DrawTexture(new Rect(mid.x+(k%n-n/2+.5f)*unit-size/2,mid.y+(k/n-n/2+.5f)*unit-size/2,size,size),Texture2D.whiteTexture);
    }
    foreach(int k in exploredCave)Tile(k,new Color(.44f,.51f,.55f),.96f);
    foreach(int k in caveRoute)Tile(k,new Color(.32f,.96f,.71f),.53f);
    void Mark(double x,double z,Color color,float scale){
     int k=CaveCell(n,x,z);
     if(exploredCave.Contains(k))Tile(k,color,scale);
    }
    var gold=new Color(1,.65f,.12f);
    if(rootCaveMode){
     for(int i=0;i<RootMural.Points.Length;i++){
      var p=RootMural.Points[i];
      bool done=i==3?State.day<RootMural.ResinReadyDay:RootMural.Lit[i];
      Mark(p.x,p.z,done?Color.gray:gold,1.1f);
     }
    }else if(wolfCaveMode&&!StoryProgress.SideDone.Contains("side:hunter_lost")){
     var p=CrystalCave.Wolf.Details.points[0];
     Mark(p.x,p.z,gold,1.1f);
    }else if(CrystalCave.Room!=null&&!CrystalPuzzle.Solved){
     for(int i=0;i<4;i++){
      var p=SourceCrystalVault.WorldCell(CrystalCave.Room,SourceCrystalPuzzle.MirrorCells[i,0],SourceCrystalPuzzle.MirrorCells[i,1]);
      Mark(p.x,p.z,gold,1.1f);
     }
    }
    foreach(var node in CrystalDeposits.Nodes)
     if(CrystalDeposits.Available(node.id,State.day))Mark(node.x,node.z,new Color(.82f,.54f,1),.85f);
    foreach(var drop in Loot.Model.Items)
     if(drop.space==CrystalCaveSpace)Mark(drop.x,drop.z,Color.white,.8f);
    foreach(var b in ActiveVaultWalls()){
     if(!exploredCave.Contains(CaveCell(n,b.x,b.z)))continue;
     GUI.color=new Color(.18f,.09f,.12f);
     GUI.DrawTexture(new Rect(mid.x+((float)b.x*.5f-.12f)*unit,mid.y+((float)b.z*.5f-.12f)*unit,.24f*unit,.24f*unit),Texture2D.whiteTexture);
    }
    var entry=layout.entry;
    int door=CaveCell(n,entry.x,entry.z);
    if(exploredCave.Contains(door))Tile(door,Color.cyan,1.65f);
    if(travelAction=="survey"&&ClickTravelDestination.HasValue){
     var goal=ClickTravelDestination.Value;
     Mark(goal.x,goal.z,new Color(1,.36f,.56f),1.25f);
    }
    if(surveyCell>=0)Tile(surveyCell,Color.yellow,1.12f);
    GUI.color=old;
   }
   GUILayout.Label(WebMath.Hypot(Position.x-layout.entry.x,Position.z-layout.entry.z)<=4?"Đã gần cửa · đóng bản đồ và nhấn E để ra ngoài.":caveRoute.Count>0?"Đường về cửa qua "+(caveRoute.Count-1)+" ô.":"Chưa ghi nhận đường liên tục tới cửa hang.",label);
  }
  void DrawExpeditionMap(){
   if(InCave){
    if(GUILayout.Button(showSurfaceInCave?"Xem sơ đồ hang":"Xem bản đồ mặt đất"))showSurfaceInCave=!showSurfaceInCave;
    if(!showSurfaceInCave){DrawCaveSurvey();return;}
   }
   GUILayout.Label(mapFullPreview&&TestMode?"Toàn bản đồ · chỉ xem, không lưu":"Dấu chân trong rừng",title);GUILayout.BeginHorizontal();if(GUILayout.Button("Gần")){mapFullPreview=false;mapSpan=96;}if(GUILayout.Button("Vùng")){mapFullPreview=false;mapSpan=192;}if(GUILayout.Button("Xa")){mapFullPreview=false;mapSpan=384;}if(GUILayout.Button("Về người chơi")){mapFullPreview=false;CenterExpeditionMap();}if(TestMode&&GUILayout.Button(mapFullPreview?"Thoát toàn bản đồ":"Toàn rừng · xem thử")){mapFullPreview=!mapFullPreview;if(mapFullPreview)ShowFullMapPreview();else mapSpan=192;}mapPins=GUILayout.Toggle(mapPins,"Ghim");mapPlaces=GUILayout.Toggle(mapPlaces,"Địa danh");mapLey=GUILayout.Toggle(mapLey,"Linh Mạch");GUILayout.EndHorizontal();if(HunterTrailKnown||State.summitSurveyed){GUILayout.BeginHorizontal();if(HunterTrailKnown&&GUILayout.Button("Dấu vết Khải"))CenterMapAt(270,300);if(State.summitSurveyed){if(GUILayout.Button("Tầm nhìn · Cây Mẹ"))CenterMapAtSite("L15");if(GUILayout.Button("Đền Chìm"))CenterMapAtSite("L13b");if(GUILayout.Button("Cổng Nguyệt"))CenterMapAtSite("L21");}GUILayout.EndHorizontal();}GUILayout.BeginHorizontal();float size=Mathf.Max(96,Mathf.Min(512,Screen.height-250,Screen.width-340));var area=GUILayoutUtility.GetRect(size,size,GUILayout.Width(size),GUILayout.Height(size));DrawMapCanvas(area);GUILayout.BeginVertical(GUILayout.Width(260));DrawTrackedDestination();mapListScroll=GUILayout.BeginScrollView(mapListScroll);GUILayout.Label(SourceLunarHarvest.Calendar(State.day,State.hour),label);VillageMapList();GUILayout.Label(mapFullPreview&&TestMode?"Địa danh · toàn bản đồ":"Địa danh đã biết");foreach(var site in World.Sites)if(mapFullPreview&&TestMode||discoveredSites.Contains(site.id)||Array.IndexOf(State.chapterUnlocks.hints??Array.Empty<string>(),site.id)>=0){if(GUILayout.Button((discoveredSites.Contains(site.id)?"✓ ":mapFullPreview&&TestMode?"◉ ":"○ ")+site.code+" · "+site.name)){CenterMapAt(site.x,site.z);Discovery.Track(site.x,site.z,site.name);}if(TestMode&&GUILayout.Button("Đến xem · "+site.code))Teleport(site);}GUILayout.Space(8);DrawMapNavigation();GUILayout.EndScrollView();GUILayout.EndVertical();GUILayout.EndHorizontal();var p=InCave?caveReturn:Indoors?interiorReturn:Position;GUILayout.Label(JournalMoons[LunarRules.Phase(State.day)]+" · "+Mathf.RoundToInt(p.x)+", "+Mathf.RoundToInt(p.z)+" · Khung "+Math.Round(mapSpan)+" × "+Math.Round(mapSpan)+" · "+Discovery.Count+" ô đã khám phá");GUILayout.Label("Kéo hoặc phím mũi tên để di chuyển · cuộn / + / - để phóng · Home về người chơi · chuột phải ghim ô đã khám phá.");}
 }
}



