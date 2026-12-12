using UnityEngine;
namespace Fixcel25D {public sealed class NativeWolfMouth:MonoBehaviour {
 PixelGame game;GameObject mouth;Mesh mesh;Material material;
 public void Initialize(PixelGame owner){game=owner;var scene=gameObject.AddComponent<ExactScene>();var reference=Content.Json<WebSceneReference>("wolf-mouth-"+game.State.seed+".json");scene.LoadReference(reference,false);mouth=scene.CreateDynamicObject(reference.sites[0].meshes[0],transform);mesh=mouth.GetComponent<MeshFilter>().sharedMesh;material=mouth.GetComponent<MeshRenderer>().sharedMaterial;mouth.transform.position=WorldCoordinates.ToUnity(new Vector3(270,(float)game.World.Terrain.Height(270,300),300));Present();}
 public void Present(){mouth.SetActive(!game.OutsideUnavailable&&!game.World.InteriorActive&&WebMath.Hypot(game.Position.x-270,game.Position.z-300)<150);}
 void LateUpdate(){if(game!=null&&(game.OutsideUnavailable||game.World.InteriorActive))mouth.SetActive(false);}
 void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
}}
