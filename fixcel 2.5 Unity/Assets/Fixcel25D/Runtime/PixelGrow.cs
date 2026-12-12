using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 SourceGrow growRules;GrowPlot pendingGrowPlot;bool pendingGrowOrigin;
 void InitializeGrow(){State.originPlant=SourceOriginPlant.Restore(State.originPlant);growRules=new SourceGrow();growRules.Restore(State.grownPlots);}
 string PrepareGrow(Vector3 target){pendingGrowOrigin=growRules.IsOrigin(State.originPlant,!OutsideUnavailable,Position.x,Position.z,target.x,target.z);string key=Math.Floor(target.x/2)+":"+Math.Floor(target.z/2);pendingGrowPlot=Array.Find(State.growPlots??Array.Empty<GrowPlot>(),p=>p.id==key);return growRules.Block(State.originPlant,pendingGrowOrigin,pendingGrowPlot,State.day,Position.x,Position.z);}
 void ApplyGrow(Vector3 target){growRules.Apply(State.originPlant,pendingGrowOrigin,pendingGrowPlot,State.day,Position.x,Position.z,LeyBalance.Change);State.grownPlots=growRules.Snapshot();spellBursts.Emit("grow-burst",8,3.8f,3.8f,target+Vector3.up,.8);}
 public SpellCast CastGrow(Vector3 target,string mode="seal")=>CastNativeSpell("grow",mode,target);
}}
