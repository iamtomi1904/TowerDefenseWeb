using UnityEditor;
using UnityEngine;

namespace Fixcel25D.Editor {
 [CustomEditor(typeof(PixelGame))]
 public sealed class PixelGameBootstrapEditor:UnityEditor.Editor {
  public override void OnInspectorGUI(){
   EditorGUILayout.HelpBox("Scene này là bootstrap C#: địa hình và giao diện chỉ được tạo lúc chạy. Dùng nút bên dưới để xem game trong tab Game.",MessageType.Info);
   if(EditorApplication.isPlaying){
    if(GUILayout.Button("Dừng game"))EditorApplication.isPlaying=false;
   }else if(GUILayout.Button("▶ Mở Game và chạy Rừng Khởi Nguyên",GUILayout.Height(34))){
    EditorApplication.ExecuteMenuItem("Window/General/Game");
    EditorApplication.isPlaying=true;
   }
   EditorGUILayout.Space(6);
   EditorGUILayout.LabelField("Runtime",EditorStyles.boldLabel);
   using(new EditorGUI.DisabledScope(true)){
    var game=(PixelGame)target;
    EditorGUILayout.LabelField("Trạng thái",game.Running?"Đang chạy":"Đang chờ Play Mode");
    if(game.Running)EditorGUILayout.LabelField("Seed",game.State!=null?game.State.seed.ToString():"—");
   }
   EditorGUILayout.Space(6);
   DrawDefaultInspector();
  }
 }
}
