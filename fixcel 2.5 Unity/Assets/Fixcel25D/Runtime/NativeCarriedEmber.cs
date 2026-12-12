using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeCarriedEmber:MonoBehaviour {
  PixelGame game;GameObject root;ExactScene templates;Mesh mesh;Material material;Quaternion templateFacing;
  public GameObject Root=>root;public bool Visible=>root&&root.activeInHierarchy;public Vector3 WebPosition=>root?WorldCoordinates.ToWeb(root.transform.position):Vector3.zero;
  public static Vector3 Position(Vector3 hero,Quaternion webFacing){var basis=Matrix4x4.Rotate(webFacing);return new Vector3(hero.x+basis[0,0]*.28f+basis[0,2]*.16f,hero.y+.82f,hero.z+basis[2,0]*.28f+basis[2,2]*.16f);}
  public void Initialize(PixelGame owner){game=owner;templates=gameObject.AddComponent<ExactScene>();var data=Content.Json<WebSceneReference>("carried-ember-template.json");templates.LoadReference(data,false);var source=data.sites[0].meshes[0];templateFacing=NativeGroundedBuilding.Matrix(source.matrix).rotation;root=new GameObject("Tàn Lửa · original carried ember");root.transform.SetParent(transform,false);var card=templates.CreateDynamicObject(source,root.transform);mesh=card.GetComponent<MeshFilter>().sharedMesh;material=card.GetComponent<MeshRenderer>().sharedMaterial;Present();}
  public void Present(){if(!root)return;bool visible=!game.OutsideUnavailable&&game.StoryProgress!=null&&game.StoryProgress.Completed.Contains("main:01_ember");root.SetActive(visible);if(!visible)return;var facing=NativeBeaconFlame.WebFacing(game.World.Camera.transform.rotation);root.transform.position=WorldCoordinates.ToUnity(Position(game.Position,facing));var flip=Matrix4x4.Scale(new Vector3(1,1,-1));root.transform.rotation=(flip*Matrix4x4.Rotate(facing*Quaternion.Inverse(templateFacing))*flip).rotation;}
  void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}

