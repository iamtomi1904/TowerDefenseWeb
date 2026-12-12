using UnityEngine;
namespace Fixcel25D {public sealed class NativePointClues:MonoBehaviour {
 PixelGame game;GameObject[] cards;Mesh[] meshes;Material[] materials;public int VisibleCount{get;private set;}
 public void Initialize(PixelGame owner){game=owner;var scene=gameObject.AddComponent<ExactScene>();var data=Content.Json<WebSceneReference>("point-clue-template.json");scene.LoadReference(data,false);cards=new GameObject[data.sites.Length];meshes=new Mesh[cards.Length];materials=new Material[cards.Length];for(int i=0;i<cards.Length;i++){cards[i]=scene.CreateDynamicObject(data.sites[i].meshes[0],transform);meshes[i]=cards[i].GetComponent<MeshFilter>().sharedMesh;materials[i]=cards[i].GetComponent<MeshRenderer>().sharedMaterial;}Present();}
 public void Present(){VisibleCount=0;for(int i=0;i<cards.Length;i++){var clue=game.ExplorationClues.points[i];bool visible=!game.OutsideUnavailable&&!game.World.InteriorActive&&WebMath.Hypot(game.Position.x-clue.x,game.Position.z-clue.z)<=85;cards[i].SetActive(visible);if(!visible)continue;VisibleCount++;cards[i].transform.position=WorldCoordinates.ToUnity(new Vector3((float)clue.x,(float)game.World.Terrain.GroundHeight(clue.x,clue.z),(float)clue.z));cards[i].transform.rotation=game.World.Camera.transform.rotation;}}

 void LateUpdate(){if(game!=null&&(game.OutsideUnavailable||game.World.InteriorActive))foreach(var card in cards)if(card)card.SetActive(false);}
 void OnDestroy(){if(meshes!=null)foreach(var mesh in meshes)RuntimeObjects.Release(mesh);if(materials!=null)foreach(var material in materials)RuntimeObjects.Release(material);}
}}
