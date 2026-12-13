using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 SourceGrow growRules;GrowPlot pendingGrowPlot;bool pendingGrowOrigin;
 void InitializeGrow(){selectedGrowId=null;explicitPlot=null;State.originPlant=SourceOriginPlant.Restore(State.originPlant);growRules=new SourceGrow();growRules.Restore(State.grownPlots);}
 string selectedGrowId;
 GrowPlot explicitPlot;
 readonly System.Collections.Generic.List<GrowPlot> nearbyGrow=new System.Collections.Generic.List<GrowPlot>();
 string PrepareGrow(Vector3 target){
  if(OutsideUnavailable)return "Gọi Mầm cần một cây ngoài trời.";
  pendingGrowOrigin=explicitPlot==null&&growRules.IsOrigin(State.originPlant,true,Position.x,Position.z,target.x,target.z);
  pendingGrowPlot=explicitPlot??Farm.At(target.x,target.z);
  return growRules.Block(State.originPlant,pendingGrowOrigin,pendingGrowPlot,State.day,Position.x,Position.z);
 }
 public SpellCast CastGrowPlot(string id,string mode="seal"){
  if(id==null||!Farm.Plots.TryGetValue(id,out var plot))
   return new SpellCast{message="Không còn luống đã chọn."};
  explicitPlot=plot;
  try{return CastGrow(new Vector3((float)plot.x,(float)plot.y,(float)plot.z),mode);}
  finally{explicitPlot=null;}
 }
 void DrawGrowTargets(){
  if(OutsideUnavailable){GUILayout.Label("Ra ngoài trời để dùng Gọi Mầm.");return;}
  var plant=State.originPlant;
  if(plant==null&&StoryProgress.Completed.Contains("main:10_heart")&&GUILayout.Button("Gieo Hạt Khởi Nguyên tại đây"))PlantOrigin();
  bool origin=plant!=null&&WebMath.Hypot(Position.x-plant.x,Position.z-plant.z)<6;
  nearbyGrow.Clear();
  foreach(var p in Farm.Plots.Values)
   if(!string.IsNullOrEmpty(p.seed)&&p.growth<1&&WebMath.Hypot(Position.x-p.x,Position.z-p.z)<=6)nearbyGrow.Add(p);
  int count=nearbyGrow.Count+(origin?1:0);
  if(count==0){GUILayout.Label("Đến gần Hạt Khởi Nguyên hoặc cây đang lớn trong 6 bước.");return;}
  int index=origin&&selectedGrowId==null?0:-1;
  for(int i=0;i<nearbyGrow.Count;i++)if(nearbyGrow[i].id==selectedGrowId)index=i+(origin?1:0);
  if(index<0)index=0;
  if(count>1){
   GUILayout.BeginHorizontal();
   if(GUILayout.Button("Trước"))index=(index+count-1)%count;
   GUILayout.Label($"Cây {index+1}/{count}");
   if(GUILayout.Button("Sau"))index=(index+1)%count;
   GUILayout.EndHorizontal();
  }
  var plot=origin&&index==0?null:nearbyGrow[index-(origin?1:0)];
  selectedGrowId=plot?.id;
  if(plot==null){
   GUILayout.Label($"Hạt Khởi Nguyên · {Math.Min(3,plant.wateredDays.Length)}/3 ngày");
   if(plant.awake||plant.wateredDays.Length>=3){GUILayout.Label(plant.awake?"Cây đã thức tỉnh.":"Chờ đêm xuống từ 19 giờ.");return;}
  }else GUILayout.Label($"{Farm.Definition(plot.seed)?.name} · ({plot.x:0}, {plot.z:0}) · {plot.growth:P0}");
  string blocked=growRules.Block(plant,plot==null,plot,State.day,Position.x,Position.z);
  if(blocked!=null){GUILayout.Label(blocked);return;}
  void Use(string mode){
   if(plot!=null)CastGrowPlot(plot.id,mode);
   else CastGrow(new Vector3((float)plant.x,Position.y,(float)plant.z),mode);
  }
  GUILayout.BeginHorizontal();
  if(GUILayout.Button("Đá Ấn Gọi Mầm"))Use("seal");
  if(GUILayout.Button("Ghép Mầm + Thủy"))Use("pair");
  if(GUILayout.Button("Gậy Rễ"))Use("staff");
  GUILayout.EndHorizontal();
 }
 void ApplyGrow(Vector3 target){growRules.Apply(State.originPlant,pendingGrowOrigin,pendingGrowPlot,State.day,Position.x,Position.z,LeyBalance.Change);State.grownPlots=growRules.Snapshot();spellBursts.Emit("grow-burst",8,3.8f,3.8f,target+Vector3.up,.8);}
 public SpellCast CastGrow(Vector3 target,string mode="seal")=>CastNativeSpell("grow",mode,target);
}}
