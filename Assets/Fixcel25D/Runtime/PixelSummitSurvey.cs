using System;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 public bool AtSummitSurvey(){if(!Running||OutsideUnavailable||State.health<=0)return false;var site=Array.Find(World.Sites,s=>s.code=="L12");return site!=null&&WebMath.Hypot(Position.x-site.x,Position.z-site.z)<=5&&Math.Abs(Position.y-World.Terrain.GroundHeight(Position.x,Position.z))<=.65;}
 public string SurveySummit(){if(!AtSummitSurvey())return "Đứng cạnh kính ngắm trên đỉnh Vọng Phong.";State.summitSurveyed=true;foreach(var code in new[]{"L15","L13b","L21"}){var site=Array.Find(World.Sites,s=>s.code==code);if(site!=null)AddUnlock(ref State.chapterUnlocks.hints,site.id);}Save();return "Đã đánh dấu Cây Mẹ, Đền Chìm và Cổng Nguyệt. Mở bản đồ (M) để xem.";}
 void DrawSummitSurvey(){GUILayout.Label("Kính cổ Núi Vọng Phong",title);GUILayout.Label("Đứng yên bên kính để lắng nghe tiếng gió. Quan sát từ đỉnh núi để đánh dấu các địa danh xa.",label);if(GUILayout.Button(State.summitSurveyed?"Quan sát lại các địa danh":"Quan sát qua kính cổ"))Say(SurveySummit());}
}}
