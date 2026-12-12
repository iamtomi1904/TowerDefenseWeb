using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 public bool TryForageWildlife(){if(OutsideUnavailable||State.health<=0)return false;var found=FishView.Population.Forage(Position.x,Position.y,Position.z,State.day);if(found==null)return false;Loot.Model.Spawn(found.drops,found.x,found.y,found.z,"outside");Animate("gather");PresentMovement();Say(found.name+" · vật liệu rơi · R để nhặt. Không làm hại con vật.");Save();return true;}
 void DrawWildlifeForagePrompt(){if(Panel||OutsideUnavailable||State.health<=0||Fishing?.Cast!=null||Loot.Model.Nearest(Position.x,Position.y,Position.z,"outside")!=null)return;var found=FishView.Population.ForageSource(Position.x,Position.y,Position.z,State.day);if(found==null)return;GUILayout.BeginArea(new Rect(Screen.width/2-210,Screen.height-150,420,30),GUI.skin.box);GUILayout.Label(found.species=="animal_owl"?"R · Nhặt lông rụng dưới cây":"R · Kiểm tra tổ cút rừng");GUILayout.EndArea();}
}}
