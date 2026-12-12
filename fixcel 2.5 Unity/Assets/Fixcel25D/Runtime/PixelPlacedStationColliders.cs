using System;using System.Collections.Generic;
namespace Fixcel25D{public partial class PixelGame{
 InteriorFurnitureVisuals outdoorCollisionTemplates;
 public void AppendPlacedPillarColliders(List<MotionCircle> target){if(OutsideUnavailable)return;AppendDynamicHomeColliders(target);outdoorCollisionTemplates??=Content.Json<InteriorFurnitureVisuals>("outdoor-stations.json");foreach(var station in Craft.Stations){if(station.unavailable||!string.IsNullOrEmpty(station.room))continue;var template=Array.Find(outdoorCollisionTemplates.entries,e=>e.kind==station.kind&&(station.kind=="irrigation_canal"?e.canalMask==0&&!e.canalWet:e.rotation==((station.rotation%4+4)%4)&&(station.kind!="pen_gate"||e.gateOpen==station.gateOpen)));if(template==null)continue;foreach(var c in template.colliders??Array.Empty<WebCollider>())target.Add(new MotionCircle{x=station.x+c.x,z=station.z+c.z,radius=c.radius});}}
}}

