using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public SourceMemoryDream MemoryDream{get;private set;}public NativeMemoryScene MemoryScene{get;private set;}public bool InDream=>MemoryScene!=null;MovementSurface dreamOutside;readonly Dictionary<Renderer,bool> dreamRenderers=new Dictionary<Renderer,bool>();Color dreamBackground;readonly Vector4[] memoryLights=new Vector4[8],memoryLightColors=new Vector4[8];
 void InitializeMemoryDream(){MemoryDream=new SourceMemoryDream();MemoryDream.Restore(State.memoryDream);MemoryDream.Left=CompleteMemoryDream;if(MemoryDream.State.active)OpenMemoryDream();}
 public string EnterMemoryDream(){if(InDream)return "Bạn đang ở trong ký ức.";string text=MemoryDream.Enter(Position.x,Position.z,State.day,State.hour,OutsideUnavailable||State.health<=0,StoryProgress.Completed.Contains("main:05_circle"),StoryProgress.Shards.Count,StoryProgress.Completed.Contains("main:09_dream"));if(MemoryDream.State.active){OpenMemoryDream();Save();}Say(text);return text;}
 void OpenMemoryDream(){confirmDreamExit=false;CancelRootBridgePlacement();if(Fishing.Cast!=null)CancelCurrentFishing();MossCombat.Reset();OffensiveSpells.Projectiles.Clear();spellBursts.Clear();castRunes.Clear();dreamOutside=movementSurface;dreamBackground=World.Camera.backgroundColor;dreamRenderers.Clear();foreach(var renderer in World.GetComponentsInChildren<Renderer>(true)){dreamRenderers[renderer]=renderer.enabled;renderer.enabled=false;}MemoryScene=new GameObject("Ký ức Lam Ấn").AddComponent<NativeMemoryScene>();MemoryScene.Initialize();World.InteriorActive=true;movementSurface=new MovementSurface{forest=false,height=MemoryScene.Height,water=(x,z)=>-100};Craft.ActiveRoom="memory";var p=MemoryDream.State.local;PlaceMovement(p[0],p[1]);World.Camera.backgroundColor=new Color(.13f,.09f,.16f);FollowMemoryDream();Loot.UpdateView(0,Position,CurrentLootSpace);Panel=false;}
 void DisposeMemoryDream(){if(!InDream)return;movementSurface=dreamOutside;foreach(var pair in dreamRenderers)if(pair.Key)pair.Key.enabled=pair.Value;dreamRenderers.Clear();RuntimeObjects.Release(MemoryScene.gameObject);MemoryScene=null;World.InteriorActive=false;World.Camera.backgroundColor=dreamBackground;Shader.SetGlobalInt("_FixcelInteriorPointCount",0);Craft.ActiveRoom="";}
 void FollowMemoryDream(){World.Follow(Position);var p=WorldCoordinates.ToUnity(new Vector3(0,8,-5));memoryLights[0]=new Vector4(p.x,p.y,p.z,70);var c=new Color(1,219/255f,153/255f).linear*12;memoryLightColors[0]=new Vector4(c.r,c.g,c.b,1);Shader.SetGlobalVectorArray("_FixcelInteriorPointPosition",memoryLights);Shader.SetGlobalVectorArray("_FixcelInteriorPointColor",memoryLightColors);Shader.SetGlobalInt("_FixcelInteriorPointCount",1);Shader.SetGlobalInt("_FixcelOutdoorPointCount",0);Shader.SetGlobalInt("_FixcelVillageFocusCount",0);}
 void DrawMemoryFrame(){var texture=Content.Texture("memory-frame.png");if(!texture)return;float edge=Mathf.Min(42,Mathf.Min(Screen.width,Screen.height)/8);for(int y=0;y<3;y++)for(int x=0;x<3;x++){if(x==1&&y==1)continue;float dx=x==0?0:x==1?edge:Screen.width-edge,dy=y==0?0:y==1?edge:Screen.height-edge,w=x==1?Screen.width-edge*2:edge,h=y==1?Screen.height-edge*2:edge;float ux=x==0?0:x==1?.3125f:.6875f,uy=y==0?.6875f:y==1?.3125f:0,uw=x==1?.375f:.3125f,uh=y==1?.375f:.3125f;GUI.DrawTextureWithTexCoords(new Rect(dx,dy,w,h),texture,new Rect(ux,uy,uw,uh));}}
 void CompleteMemoryDream(bool completed){var p=MemoryDream.State.returned;DisposeMemoryDream();PlaceMovement(p[0],p[1]);RestoreOutdoorPresentation();if(completed){StoryProgress.Mark("dream");AdvanceStoryProgress();Say("Đường Rễ Sáng mở về phía bắc. Bạn đã hiểu Ấn Nhãn.");}else Say("Bạn tỉnh lại bên bàn đá. Ba Mảnh Ấn vẫn được giữ an toàn.");Save();}
 public void TickMemoryDream(double dt){if(!InDream||Panel)return;MemoryDream.Tick(dt,Position.x,Position.z);if(InDream)FollowMemoryDream();}
 bool confirmDreamExit;
 public bool GuideMemory(int index){
  if(!InDream||Panel||index<0||index>3)return false;
  double x=index==3?0:SourceMemoryDream.Relics[index,0];
  double z=index==3?12:SourceMemoryDream.Relics[index,1];
  var path=new List<NavPoint>();
  // Leave the side platforms along the crossbar before turning onto the spine.
  if(Math.Abs(Position.x)>=3&&Position.z>-14){
   path.Add(new NavPoint(Position.x,-8));
   path.Add(new NavPoint(0,-8));
  }else path.Add(new NavPoint(0,Position.z));
  if(x!=0)path.Add(new NavPoint(0,-8));
  path.Add(new NavPoint(x,z));
  travelNav=TravelWorld();
  travelAction="memory";
  playerTravel.BeginRoute(new MotionPoint(x,0,z),path,CurrentLootSpace);
  return true;
 }
 public void InteractMemoryDream(){
  if(!InDream||Panel)return;
  CancelClickTravel();
  if(WebMath.Hypot(Position.x,Position.z-12)<4){
   confirmDreamExit=true;
   ToggleMemoryMenu();
   return;
  }
  int index=MemoryDream.Interact(Position.x,Position.z);
  if(!InDream)return;
  if(index>=0){Say(MemoryScene.Relics[index].text);Save();}
  else Say("Đến gần dấu tích rồi nhấn G hoặc E.");
 }
 public void ToggleMemoryMenu(){
  if(!InDream)return;
  Panel=!Panel;
  if(!Panel)confirmDreamExit=false;
  Tab="Menu";
 }
 public void StepMemoryWalk(float dt,double x,double z,bool sprint=false,bool jump=false){
  if(!InDream||Panel)return;
  var steer=SteerClickTravel(dt,x,z);
  StepMovement(dt,steer.x,steer.z,sprint&&CanSprintNeeds,jump||steer.jump);
  TickMemoryDream(dt);
 }
 void UpdateMemoryDream(float dt){
  if(Input.GetKeyDown(KeyCode.Escape))ToggleMemoryMenu();
  if(Panel){FollowMemoryDream();return;}
  UpdateMovement(dt);
  if(!InDream)return;
  if(Input.GetKeyDown(KeyCode.G)||Input.GetKeyDown(KeyCode.E))InteractMemoryDream();
  autosave+=dt;if(autosave>=60){Save();autosave=0;}
 }
 void CaptureMemoryDream(){if(MemoryDream==null)return;State.memoryDream=MemoryDream.Snapshot();if(InDream){State.memoryDream.local=new[]{(double)Position.x,(double)Position.z};State.x=(float)State.memoryDream.returned[0];State.z=(float)State.memoryDream.returned[1];}}
 static readonly string[] memoryStops={"Tây","Đông","Bắc","Lối về"};
 void DrawMemoryDream(){
  if(InDream){
   DrawMemoryFrame();
   float w=Mathf.Min(540,Screen.width-24);
   var dream=MemoryDream.State;
   GUILayout.BeginArea(new Rect((Screen.width-w)/2,24,w,100),GUI.skin.box);
   GUILayout.Label($"KÝ ỨC LAM ẤN · {Math.Ceiling(dream.remaining)} giây · {dream.visited.Length}/3 · G / E để tương tác");
   if(!Panel){
    GUILayout.BeginHorizontal();
    for(int i=0;i<memoryStops.Length;i++){
     bool visited=Array.IndexOf(dream.visited,i)>=0;
     if(GUILayout.Button((visited?"Đã nhớ · ":"Đi tới · ")+memoryStops[i]))GuideMemory(i);
    }
    GUILayout.EndHorizontal();
   }
   GUILayout.EndArea();
   if(Time.time<messageUntil)GUI.Box(new Rect((Screen.width-w)/2,Screen.height-100,w,65),Message);
   if(Panel){
    GUILayout.BeginArea(new Rect(Screen.width/2-150,140,300,190),GUI.skin.box);
    GUILayout.Label(confirmDreamExit?"Rời ký ức sẽ đặt lại các dấu tích đã nhớ.":"Ký ức đang tạm dừng");
    if(GUILayout.Button("Tiếp tục"))ToggleMemoryMenu();
    else if(confirmDreamExit){
     if(GUILayout.Button("Xác nhận trở về bàn đá")){ToggleMemoryMenu();MemoryDream.Leave(false);}
    }else{
     if(GUILayout.Button("Lưu ký ức"))Save();
     if(GUILayout.Button("Về màn hình bắt đầu"))ReturnMenu();
    }
    GUILayout.EndArea();
   }
   return;
  }
  if(!Panel&&AtCouncilTable()&&StoneCircle.Nearby(Position.x,Position.z)<0&&GUI.Button(new Rect(12,215,270,34),"E · Bàn Hội Đồng"))OpenCouncilMemory();}
}}
