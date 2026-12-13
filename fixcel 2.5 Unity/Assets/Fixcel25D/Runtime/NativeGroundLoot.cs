using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeGroundLoot:MonoBehaviour {
  public Action ResourcePickedUp,QuestPickedUp;public Func<string,bool> QuestPickup;public Func<double,double,bool> FloatingAt;public GroundLoot Model{get;private set;}GroundLootCatalog catalog;PixelInventory bag;Mesh iconMesh,ringMesh;Material ringMaterial;GameObject rings;double elapsed;readonly Dictionary<string,View> views=new Dictionary<string,View>();readonly Dictionary<string,Material> materials=new Dictionary<string,Material>();readonly List<GroundLootItem> candidates=new List<GroundLootItem>(),local=new List<GroundLootItem>();readonly List<string> removing=new List<string>();string visibleSpace;
  readonly HashSet<string> visibleIds=new HashSet<string>();
  readonly List<Fly> flights=new List<Fly>();public int FlyingCount=>flights.Count;sealed class Fly{public GameObject root;public Vector3 start;public double age;}
  sealed class View{public GameObject root,sprite;public double born;}
  public void Initialize(PixelInventory bag){this.bag=bag;catalog=Content.Json<GroundLootCatalog>("ground-loot.json");Model=new GroundLoot(catalog);iconMesh=new Mesh();iconMesh.vertices=new[]{new Vector3(-.475f,-.475f,0),new Vector3(.475f,-.475f,0),new Vector3(-.475f,.475f,0),new Vector3(.475f,.475f,0)};iconMesh.uv=new[]{Vector2.zero,Vector2.right,Vector2.up,Vector2.one};iconMesh.triangles=new[]{0,2,1,2,3,1};iconMesh.RecalculateBounds();rings=new GameObject("Ground loot rings");rings.transform.SetParent(transform,false);ringMesh=new Mesh{indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};rings.AddComponent<MeshFilter>().sharedMesh=ringMesh;ringMaterial=new Material(Shader.Find("Fixcel25D/LootRing"));rings.AddComponent<MeshRenderer>().sharedMaterial=ringMaterial;}
  public int Pickup(Vector3 p,string space="outside",string id=null){var item=id==null?Model.Nearest(p.x,p.y,p.z,space):Model.Items.Find(a=>a.id==id&&a.space==space&&Math.Sqrt((a.x-p.x)*(a.x-p.x)+(a.z-p.z)*(a.z-p.z))<=2.8&&Math.Abs(a.y-p.y)<.8);if(item==null)return 0;if(!string.IsNullOrEmpty(item.quest)){if(QuestPickup==null||!QuestPickup(item.quest))return 0;CollectVisual(item.id);Model.Remove(item.id);QuestPickedUp?.Invoke();return 1;}if(item.HasGear){if(bag.Count(item.gear.id)>0||bag.Find(item.gear.uid)!=null||bag.Used>=bag.UsableCapacity)return 0;if(bag.Add(item.gear.id,1,item.gear.durability,item.gear.uid)!=1)return 0;CollectVisual(item.id);Model.Remove(item.id);return 1;}if(string.IsNullOrEmpty(item.resource))return 0;int accepted=Math.Min(item.amount,bag.Room(item.resource));if(accepted<=0)return 0;int received=bag.Add(item.resource,accepted);if(received>0){CollectVisual(item.id);ResourcePickedUp?.Invoke();}item.amount-=received;if(item.amount<=0)Model.Remove(item.id);return received;}
  public string Discard(string uid,int amount,Vector3 player,string space="outside"){var item=bag.Find(uid);if(item==null||amount<1)return "Số lượng không hợp lệ.";double x=player.x+.7,z=player.z+.7;if(bag.IsGear(item)){if(!bag.CanDiscardGear(uid))return "Gửi bớt đồ trước khi vứt túi đeo đang sử dụng.";var gear=new LootGear{uid=item.uid,id=item.item,durability=item.durability};bag.RemoveUid(uid,1);Model.SpawnGear(gear,x,player.y,z,space);var dropped=Model.Items[Model.Items.Count-1];dropped.playerDropped=true;if(FloatingAt!=null&&FloatingAt(x,z))dropped.floatRemaining=2;return "Đã vứt "+bag.Catalog.Name(gear.id)+" xuống đất, có thể nhặt lại.";}if(amount>item.count)return "Không đủ vật phẩm để vứt.";string resource=item.item;bag.RemoveUid(uid,amount);Model.Spawn(new[]{new Ingredient{id=resource,count=amount}},x,player.y,z,space);foreach(var dropped in Model.Items)if(dropped.space==space&&dropped.resource==resource&&Math.Sqrt((dropped.x-x)*(dropped.x-x)+(dropped.z-z)*(dropped.z-z))<2){dropped.playerDropped=true;if(FloatingAt!=null&&FloatingAt(dropped.x,dropped.z))dropped.floatRemaining=2;}return "Đã vứt "+amount+" "+bag.Catalog.Name(resource)+" xuống đất.";}
  public int Tick(float dt,Vector3 player,string space="outside",bool autoPickup=true){if(!autoPickup){UpdateView(dt,player,space);return 0;}Model.Step(dt);int picked=0;candidates.Clear();candidates.AddRange(Model.Items);foreach(var item in candidates){if(item.autoDelay>0)continue;double d=Math.Sqrt((item.x-player.x)*(item.x-player.x)+(item.z-player.z)*(item.z-player.z));if(item.playerDropped){if(item.space==space&&d>3.5)item.playerDropped=false;continue;}if(item.space!=space||d>2.2||Math.Abs(item.y-player.y)>=.8)continue;picked+=Pickup(player,space,item.id);}UpdateView(dt,player,space);return picked;}
  public void UpdateView(float dt,Vector3 player,string space="outside"){
   if(visibleSpace!=space){
    foreach(var flight in flights){
     flight.root.SetActive(false);
     RuntimeObjects.Release(flight.root);
    }
    flights.Clear();
    visibleSpace=space;
   }
   rings.GetComponent<MeshRenderer>().enabled=true;elapsed+=dt;var target=WorldCoordinates.ToUnity(new Vector3(player.x,player.y+.8f,player.z));for(int i=flights.Count-1;i>=0;i--){var flight=flights[i];flight.age+=dt;float t=(float)Math.Min(1,flight.age/.24),ease=t*t*(3-2*t);flight.root.transform.position=Vector3.Lerp(flight.start,target,ease)+Vector3.up*Mathf.Sin(t*Mathf.PI)*.5f;flight.root.transform.localScale=Vector3.one*(1-t*.8f);flight.root.transform.rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);if(t>=1){RuntimeObjects.Release(flight.root);flights.RemoveAt(i);}}
   // Loot stays at its spawn point. Rebuild the ring mesh only on membership changes.
   int previousCount=visibleIds.Count;
   bool changed=false;
   local.Clear();
   foreach(var item in Model.Items){
    if(item.space!=space)continue;
    double dx=item.x-player.x,dz=item.z-player.z;
    if(dx*dx+dz*dz>=3600)continue;
    local.Add(item);
    if(!visibleIds.Contains(item.id))changed=true;
   }
   if(changed||previousCount!=local.Count){
    visibleIds.Clear();
    foreach(var item in local)visibleIds.Add(item.id);
    removing.Clear();
    foreach(var pair in views)if(!visibleIds.Contains(pair.Key))removing.Add(pair.Key);
    foreach(var id in removing){
     views[id].root.SetActive(false);
     RuntimeObjects.Release(views[id].root);
     views.Remove(id);
    }
    BuildRings();
   }
   foreach(var item in local){
    if(!views.TryGetValue(item.id,out var v)){string key=!string.IsNullOrEmpty(item.quest)?item.quest:item.HasGear?item.gear.id:item.resource;var art=Array.Find(catalog.icons,a=>a.id==key);if(art==null||string.IsNullOrEmpty(art.path))continue;var texture=Content.Texture(art.path);if(!texture)throw new InvalidOperationException("Missing exported loot icon "+art.path);if(!materials.TryGetValue(art.path,out var material)){material=new Material(Shader.Find("Fixcel25D/LootIcon"));material.mainTexture=texture;materials[art.path]=material;}var root=new GameObject(item.id);root.transform.SetParent(transform,false);var sprite=new GameObject(key);sprite.transform.SetParent(root.transform,false);sprite.AddComponent<MeshFilter>().sharedMesh=iconMesh;sprite.AddComponent<MeshRenderer>().sharedMaterial=material;v=new View{root=root,sprite=sprite,born=elapsed};views[item.id]=v;}v.sprite.GetComponent<MeshRenderer>().enabled=true;v.root.transform.position=WorldCoordinates.ToUnity(new Vector3((float)item.x,(float)item.y,(float)item.z));double age=elapsed-v.born,phase=long.Parse(item.id.Substring(5))*1.31,y=.35+(age<.45?Math.Sin(age/.45*Math.PI)*.7:Math.Sin(elapsed*2.5+phase)*.06);if(item.floatRemaining>0)y=.35+1.8*Math.Sin(Math.PI*item.floatRemaining/2);v.sprite.transform.localPosition=new Vector3(0,(float)y,0);v.sprite.transform.rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);}}
  void CollectVisual(string id){if(!views.TryGetValue(id,out var view))return;var root=new GameObject("Collected loot");root.transform.SetParent(transform,false);root.transform.position=view.sprite.transform.position;root.transform.rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);root.AddComponent<MeshFilter>().sharedMesh=iconMesh;root.AddComponent<MeshRenderer>().sharedMaterial=view.sprite.GetComponent<MeshRenderer>().sharedMaterial;flights.Add(new Fly{root=root,start=root.transform.position});}
  void BuildRings(){var vertices=new List<Vector3>();var triangles=new List<int>();foreach(var item in local)for(int i=0;i<20;i++){int n=vertices.Count;double a=i*Math.PI*2/20,b=(i+1)*Math.PI*2/20;foreach(var p in new[]{new Vector2((float)(Math.Cos(a)*.27),(float)(Math.Sin(a)*.27)),new Vector2((float)(Math.Cos(a)*.32),(float)(Math.Sin(a)*.32)),new Vector2((float)(Math.Cos(b)*.27),(float)(Math.Sin(b)*.27)),new Vector2((float)(Math.Cos(b)*.32),(float)(Math.Sin(b)*.32))})vertices.Add(new Vector3((float)item.x+p.x,(float)item.y+.04f,-(float)item.z+p.y));triangles.AddRange(new[]{n,n+2,n+1,n+2,n+3,n+1});}ringMesh.Clear();ringMesh.SetVertices(vertices);ringMesh.SetTriangles(triangles,0);ringMesh.RecalculateBounds();}
  void OnDestroy(){foreach(var m in materials.Values)RuntimeObjects.Release(m);RuntimeObjects.Release(iconMesh);RuntimeObjects.Release(ringMesh);RuntimeObjects.Release(ringMaterial);}
 }
}
