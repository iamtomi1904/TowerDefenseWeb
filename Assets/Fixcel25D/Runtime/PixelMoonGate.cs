using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 NativeMoonGate moonGateView;static readonly string[] MoonConstellations={"Cánh Chim","Hạt Giống","Ngọn Đèn"};
 void InitializeMoonGate(){var days=new List<int>();foreach(int day in State.constellationDays??Array.Empty<int>())if(day>=0&&day<=100000000&&!days.Contains(day))days.Add(day);State.constellationDays=days.ToArray();moonGateView=World.gameObject.AddComponent<NativeMoonGate>();moonGateView.Initialize(this);}
 public bool AtMoonGate()=>Running&&!OutsideUnavailable&&State.health>0&&WebMath.Hypot(Position.x+200,Position.z+420)<=7;
 public string ObserveMoonGate(){if(!AtMoonGate())return "Đến Cổng Nguyệt.";if(!LunarRules.FullMoon(State.day,State.hour))return "Chòm sao chỉ hiện trong đêm trăng tròn.";int key=Math.Max(0,State.day-(State.hour<6?1:0));if(Array.IndexOf(State.constellationDays,key)>=0)return "Bạn đã ghi chòm sao của đêm này.";if(StoryProgress.SideDone.Contains("side:moongate"))return "Ba chòm sao đã nằm trong nhật ký. Chưa đến lúc đi qua cổng…";var days=new List<int>(State.constellationDays){key};State.constellationDays=days.ToArray();if(days.Count>=3)CompleteStorySide("side:moongate");moonGateView.Present(World.Exact.RealmArtTime);Save();return MoonConstellations[Math.Min(2,days.Count-1)]+" · "+days.Count+"/3 đêm. Chưa đến lúc đi qua cổng…";}
 void DrawMoonGate(){
  GUILayout.Label("Cổng Nguyệt",title);
  bool full=LunarRules.FullMoon(State.day,State.hour);
  GUILayout.Label(full?"Ánh trăng xuyên qua vòng đá. Giữa những ngôi sao thấp thoáng bóng Thiên Đảo.":"Hoa văn bạc vẫn sáng dịu, nhưng bên trong vòng đá chỉ là không khí. Hãy trở lại trong đêm trăng tròn, từ 19 giờ đến trước 5 giờ.",label);
  GUILayout.Label("Người Gieo Hạt từng dùng cổng này để lên Thiên Đảo. Chỉ đi qua được khi có đủ sáu Hạt Nguyên ở Chương 7.",label);
  GUILayout.Label("Thu hái quanh cổng: Liềm Nguyệt cắt Hoa Ánh Trăng và cỏ ban đêm; rung nhẹ Lê Trắng. Bình Nguyệt hứng nhựa liễu, tách cánh sen lúc 22:00–02:00 đêm trăng tròn. Cuốc sắt khai thác Đá Ánh Trăng.",label);
  for(int i=0;i<Math.Min(3,State.constellationDays.Length);i++)GUILayout.Label(MoonConstellations[i]+" · đêm "+State.constellationDays[i]);
  if(!StoryProgress.SideDone.Contains("side:moongate"))GUILayout.Label("Ghi đủ ba chòm sao ở ba đêm trăng tròn khác nhau để nhận Lông Vũ Vàng, mở khóa dệt Lụa Nguyệt và chế tác trang phục quý.",label);
  bool enabled=GUI.enabled;int key=Math.Max(0,State.day-(State.hour<6?1:0));GUI.enabled=enabled&&full&&Array.IndexOf(State.constellationDays,key)<0&&State.constellationDays.Length<3;
  if(GUILayout.Button("Ghi chòm sao · "+State.constellationDays.Length+"/3"))Say(ObserveMoonGate());
  GUI.enabled=enabled;
  if(StoryProgress.SideDone.Contains("side:moongate"))GUILayout.Label("Đã ghi đủ ba chòm sao và nhận Lông Vũ Vàng.",label);
 }
}}
