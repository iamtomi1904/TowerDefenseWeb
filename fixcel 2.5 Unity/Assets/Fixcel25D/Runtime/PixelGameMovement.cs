using System;using System.Collections.Generic;using UnityEngine;using Fixcel25D.WorldGeneration;
namespace Fixcel25D {
 public partial class PixelGame {
  public SourceHeroMovement Movement {get;private set;}
  MovementSurface movementSurface;SourceTowerTraversal movementTower;readonly List<MotionCircle> movementColliders=new List<MotionCircle>(),storyWorldColliders=new List<MotionCircle>(),moonGardenColliders=new List<MotionCircle>();int moonGardenColliderSeed=int.MinValue;
  void AppendMoonGardenColliders(List<MotionCircle> target,double x,double z,double range){if(moonGardenColliderSeed!=World.Info.seed){moonGardenColliderSeed=World.Info.seed;moonGardenColliders.Clear();foreach(var p in MoonGardenPlants.Available(World.Terrain)){double radius=p.kind=="moon-wall"?2.4:p.kind=="moon-beast"?1.1:p.kind=="silver-lake-ruin"?1.5:.65;if(p.kind=="white-pear"||p.kind=="moon-willow"||p.kind=="silver-lake-ruin"||p.kind=="moon-beast"||p.kind=="moon-wall"||p.kind=="moon-lamp")moonGardenColliders.Add(new MotionCircle{x=p.x,z=p.z,radius=radius});}}foreach(var c in moonGardenColliders)if(Math.Abs(c.x-x)<=range+c.radius&&Math.Abs(c.z-z)<=range+c.radius)target.Add(c);}
  void AppendHandcraftedSiteColliders(List<MotionCircle> target){foreach(var s in World.Sites){if(s.kind=="circle"){var points=StoneCircle?.Definitions?.points??Array.Empty<MenhirPoint>();for(int i=0;i<points.Length;i++){var p=points[i];target.Add(new MotionCircle{x=p.x,z=p.z,radius=.65});if(i==1||i==5)foreach(double offset in new[]{-1.2,1.2})target.Add(new MotionCircle{x=p.x+offset,z=p.z,radius=.65});}target.Add(new MotionCircle{x=s.x,z=s.z,radius=1.1});}if(s.kind=="hollow"||s.kind=="well"||s.kind=="mother")target.Add(new MotionCircle{x=s.x,z=s.z+(s.kind=="hollow"?-1:0),radius=s.kind=="mother"?2.5:s.kind=="hollow"?1.5:1.54});if(s.kind=="waterfall"&&!FallsEffectState.Reversed(State.hour))foreach(double offset in new[]{-1.2,0,1.2})target.Add(new MotionCircle{x=s.x+offset,z=s.z-1.7,radius=.78});if(s.kind=="tower")foreach(double offset in new[]{-2,2})target.Add(new MotionCircle{x=s.x+offset,z=s.z-3,radius=1});if((s.kind=="gate"||s.kind=="moon")&&!(s.code=="L16E"&&StoryProgress?.Completed.Contains("main:11_second_light")==true))foreach(double side in new[]{-1,1})target.Add(new MotionCircle{x=s.x+side*(s.kind=="moon"?5.1:2.7),z=s.z,radius=s.kind=="moon"?.68:.6});}}
  bool NearOwnedHome(double x,double z){worldSafety??=Content.Json<DangerSafetyData>("danger-safety.json");foreach(var h in houseDoors?.doors??Array.Empty<HouseDoor>())if((Housing?.Owns(h.id)==true||Array.Exists(State?.dynamicHomes??Array.Empty<HouseDoor>(),v=>v.id==h.id))&&WebMath.Hypot(x-h.centerX,z-h.centerZ)<7*worldSafety.Scale(h.tier))return true;return false;}
  void AppendStoryWorldColliders(List<MotionCircle> target,double x,double z,double range=7){storyWorldColliders.Clear();World.SilverLake.AppendColliders(storyWorldColliders);AppendMoonGardenColliders(storyWorldColliders,x,z,range);AppendHandcraftedSiteColliders(storyWorldColliders);if(StoryProgress?.SideDone.Contains("side:bridge")==true)for(double railX=-2.2;railX<=2.2;railX+=4.4)for(double railZ=-11.7;railZ<=11.7;railZ+=.8)storyWorldColliders.Add(new MotionCircle{x=SourceOldBridge.X+railX,z=SourceOldBridge.Z+railZ,radius=.25});foreach(var node in World.Data.resources){if(node.tool!="pick"&&node.kind!="nature_dead_tree_swamp")continue;resources.TryGetValue(node.id,out var state);if(!SourceChapterResourceTime.Available(node,state,State.day,State.hour))continue;storyWorldColliders.Add(new MotionCircle{x=node.x,z=node.z,radius=node.tier==2?.75:.45});}foreach(var c in storyWorldColliders)if(!NearOwnedHome(c.x,c.z)&&Math.Abs(c.x-x)<=range+c.radius&&Math.Abs(c.z-z)<=range+c.radius)target.Add(c);}
  void InitializeMovement(double x,double z) {
   dodgeRemaining=0;
   State.dodgeCooldown=double.IsFinite(State.dodgeCooldown)?Math.Clamp(State.dodgeCooldown,0d,3d):0;
   playerTravel=new SourcePlayerTravel();
   movementTower=new SourceTowerTraversal(Content.Json<TowerTraversalData>("tower-traversal.json"));
   movementSurface=new MovementSurface{height=(px,pz)=>World.Terrain.Height(px,pz),water=(px,pz)=>World.Terrain.Water(px,pz)};
   movementSurface.safeMove=(from,to)=>movementTower.SafeMove(from,to,World.Terrain.GroundHeight(movementTower.Data.x,movementTower.Data.z));
   Movement=new SourceHeroMovement(Content.Json<MovementDefinition>("movement-definition.json"));PlaceMovement(x,z);
  }
  public void PlaceMovement(double x,double z){CancelClickTravel();Movement.Place(x,z,movementSurface);PresentMovement();}
  void PresentMovement(){
   if(Catalog==null||Catalog.Rules==null||!Hero||Movement==null||movementSurface==null||movementSurface.water==null||World==null||World.Terrain==null){
    Debug.LogError("Movement presentation skipped: game, hero, movement, surface, or terrain is not initialized.",this);return;
   }
   var rule=Catalog.Rules.Gear(Held);Hero.Weapon=rule!=null&&(rule.slot=="tool"||rule.slot=="weapon")?Held:null;Hero.WeaponVisible=Movement.actionTime>0||Movement.usingTool;var p=Movement.position;
   Hero.transform.position=WorldCoordinates.ToUnity(new Vector3((float)p.x,(float)p.y,(float)p.z));Hero.PresentMovement(Movement,(float)movementSurface.water(p.x,p.z));
  }
  double dodgeRemaining;
  public bool TryDodge(double x,double z){
   if(Panel||InDream||State.health<=0||Movement.isSwimming||State.dodgeCooldown>0||
      dodgeRemaining>0||State.stamina<20||x*x+z*z<=.01)return false;
   State.stamina-=20;
   State.dodgeCooldown=3;
   dodgeRemaining=.22;
   State.invulnerableRemaining=Mathf.Max(State.invulnerableRemaining,.22f);
   return true;
  }
  string DodgeStatus(){
   if(dodgeRemaining>0)return "Đang né";
   if(State.dodgeCooldown>0)return $"Né · {Math.Ceiling(State.dodgeCooldown*10)/10:0.0}s";
   if(Movement.isSwimming)return "Không thể né khi bơi";
   return State.stamina<20?"Né · cần 20 thể lực":"X · Né";
  }
  void UpdateMovement(float dt) {
   double x=(Input.GetKey(KeyCode.A)||Input.GetKey(KeyCode.LeftArrow)?1:0)-(Input.GetKey(KeyCode.D)||Input.GetKey(KeyCode.RightArrow)?1:0);
   double z=(Input.GetKey(KeyCode.W)||Input.GetKey(KeyCode.UpArrow)?1:0)-(Input.GetKey(KeyCode.S)||Input.GetKey(KeyCode.DownArrow)?1:0);
   double length=WebMath.Hypot(x,z);if(length>1){x/=length;z/=length;}
   if(InDream){StepMemoryWalk(dt,x,z,Input.GetKey(KeyCode.LeftShift),Input.GetKeyDown(KeyCode.Space));return;}
   var steer=SteerClickTravel(dt,x,z);
   if(Input.GetKeyDown(KeyCode.X))TryDodge(steer.x,steer.z);
   StepMovement(dt,steer.x,steer.z,Input.GetKey(KeyCode.LeftShift)&&CanSprintNeeds,Input.GetKeyDown(KeyCode.Space)||steer.jump);
  }
  public void StepMovement(double dt,double inputX,double inputZ,bool sprint,bool jump) {
   movementColliders.Clear();if(InDream){}else if(InCave){foreach(var c in ActiveVaultWalls())movementColliders.Add(new MotionCircle{x=c.x,z=c.z,radius=c.radius});}else if(Indoors)movementColliders.AddRange(Interior.Colliders);else {AppendPlacedPillarColliders(movementColliders);World.Forest.AppendNearbyColliders(Movement.position.x,Movement.position.z,movementColliders,World.Hidden);AppendStoryWorldColliders(movementColliders,Movement.position.x,Movement.position.z);
   if(landmarkView!=null)foreach(var site in landmarkView.Sites)movementColliders.Add(new MotionCircle{x=site.x,z=site.z,radius=site.kind=="well"?1.4:.85});foreach(var c in World.Exact.Reference.colliders)movementColliders.Add(new MotionCircle{x=c.x,z=c.z,radius=c.radius});}
   Movement.movementFactor=(!InDream&&dodgeRemaining>0?2.6:1)*Bag.Stats.moveFactor*(rotMud>0?.6:1)*SurvivalMovementFactor*(!OutsideUnavailable&&Movement.grounded&&!Movement.isSwimming&&(playerRoads.Contains(Position.x,Position.y,Position.z)||OnPlacedRoad(Position))?1.2:1);sprint&=CanSprintNeeds;
   Movement.swimExhausted=State.stamina<=1;Movement.usingTool=Fishing?.Cast!=null;
   Movement.Tick(dt,inputX,inputZ,Math.PI/4,sprint,jump,movementSurface,movementColliders);
   if(!InDream&&dt>0&&double.IsFinite(dt)){
    double elapsed=Math.Min(dt,.1);
    dodgeRemaining=Math.Max(0,dodgeRemaining-elapsed);
    State.dodgeCooldown=Math.Max(0,State.dodgeCooldown-elapsed);
   }
   PresentMovement();
  }
 }
}
