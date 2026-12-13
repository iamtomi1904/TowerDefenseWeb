using System;
using System.Collections.Generic;
using UnityEngine;
namespace Fixcel25D {
 public class PixelCharacter:MonoBehaviour {
  public string Hero="lam",Action="idle",Weapon;public int Direction,Frame,MovementFrame;public bool UseMovementFrame,WeaponVisible;public Vector3? HeldToolTip=>heldWeapon?heldWeapon.TipWeb:null;NativeHeldWeapon heldWeapon;[NonSerialized]public PixelInventory Inventory;public bool Preview;public string PreviewAction="walk";public readonly Dictionary<string,string> Clothes=new Dictionary<string,string>{{"body","basic_shirt"},{"legs","basic_trousers"},{"feet","basic_boots"}};
  PixelSprite sprite;NativeHeroSwimRing swimRing;Texture2D canvas;CharacterData data;string last="";readonly Color32[] pixels=new Color32[128*128];readonly Dictionary<string,Color32[]> layers=new Dictionary<string,Color32[]>();
  public void Initialize(string hero,PixelInventory inventory){Hero=hero;Inventory=inventory;data=Content.Json<CharacterData>("characters.json");canvas=new Texture2D(128,128,TextureFormat.RGBA32,false){filterMode=FilterMode.Point};sprite=gameObject.AddComponent<PixelSprite>();sprite.Setup(canvas,3,108f/128);
   var heroMaterial=sprite.Renderer.sharedMaterial;
   heroMaterial.SetFloat("_HeroReveal",1);
   heroMaterial.renderQueue=3999;
   swimRing=gameObject.AddComponent<NativeHeroSwimRing>();swimRing.Initialize();heldWeapon=gameObject.AddComponent<NativeHeldWeapon>();LateUpdate();}
  Color32[] Layer(string id,string action){string key=id+"-"+action;if(!layers.TryGetValue(key,out var p)){var t=Content.Texture("Characters/"+key+".png");p=t?t.GetPixels32():null;layers[key]=p;}return p;}
  void Paint(Color32[] layer,int dx=0,int dy=0,bool atlas=true){if(layer==null)return;int width=atlas?512:128,height=atlas?512:128;for(int y=0;y<128;y++)for(int x=0;x<128;x++){int sx=x+(atlas?Frame*128:0),sy=(atlas?Direction*128:0)+y;var c=layer[(height-1-sy)*width+sx];int tx=x+dx,ty=y+dy;if(c.a==0||tx<0||tx>127||ty<0||ty>127)continue;int i=(127-ty)*128+tx;if(c.a==255)pixels[i]=c;else pixels[i]=Color.Lerp(pixels[i],c,c.a/255f);}}
  public CharacterData AppearanceData=>data;
  public string PreviewWeapon;
  public void DrawPortrait(Rect rect){
   if(!canvas)return;
   if(heldWeapon&&Direction==2)heldWeapon.DrawPortrait(rect);
   GUI.DrawTexture(rect,canvas,ScaleMode.StretchToFill,true);
   if(heldWeapon&&Direction!=2)heldWeapon.DrawPortrait(rect);
  }
  void LateUpdate(){if(!sprite)return;string action=Preview?PreviewAction:Action;Frame=!Preview&&UseMovementFrame?MovementFrame:(int)((Preview?Time.unscaledTime:Time.time)*(action=="idle"?2.5f:action=="run"?13:8))%4;var clothes=new Dictionary<string,string>(Clothes);if(Inventory!=null&&!Preview)foreach(var i in Inventory.EquippedItems){var w=Array.Find(data.wearables,a=>a.id==i.item);if(w!=null)clothes[w.slot]=i.item;}string key=Hero+action+Direction+Frame+string.Join(",",clothes.Values);var heldPose=Array.Find(data.poses,a=>a.action==action&&a.direction==Direction&&a.frame==Frame);heldWeapon.Present(Preview?PreviewWeapon:Weapon,heldPose,action,Direction,Frame,WeaponVisible||Preview);if(key==last)return;last=key;Array.Clear(pixels,0,pixels.Length);Paint(Layer(Hero,action));foreach(var slot in new[]{"feet","legs","body"})if(clothes.TryGetValue(slot,out var id))Paint(Layer(id,action));Paint(Layer(Hero+"-hands",action));var head=Layer(Hero+"-head",Direction.ToString());var pose=heldPose;if(head!=null)Paint(head,pose==null?0:Mathf.RoundToInt(pose.head[0]),pose==null?0:Mathf.RoundToInt(pose.head[1]),false);if(clothes.TryGetValue("head",out var hat))Paint(Layer(hat,action));Paint(Layer(Hero+"-front-"+(clothes.TryGetValue("body",out var body)?body:"none"),action));canvas.SetPixels32(pixels);canvas.Apply(false);}
  public void PresentMovement(SourceHeroMovement movement,float water) {if(!sprite||!swimRing||movement==null)return;UseMovementFrame=true;MovementFrame=movement.Frame;Action=movement.Action;Direction=movement.Direction(movement.position.x+PixelWorld.CameraOffset.x,movement.position.z+PixelWorld.CameraOffset.z);sprite.SetWaterPresentation(movement.isSwimming,water,(float)movement.SpriteLift);swimRing.Present(movement.isSwimming,water);}
  void OnDestroy(){if(canvas)RuntimeObjects.Release(canvas);}
 }
}
