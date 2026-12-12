using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class HouseMeshIndex {public string site;public int index;}
 [Serializable]public sealed class VillageHouseReplacement {public string id;public double baseY;public HouseMeshIndex[] meshes;public WebCollider[] colliders;}
 [Serializable]public sealed class VillageHouseReplacements {public VillageHouseReplacement[] entries;}
 public partial class PixelGame {
 VillageHouseReplacements villageHouseReplacementData;readonly HashSet<string> replacedVillageHomes=new HashSet<string>();
 VillageHouseReplacement VillageHouseReplacementFor(string id){villageHouseReplacementData??=Content.Json<VillageHouseReplacements>("village-house-replacements-"+State.seed+".json");return Array.Find(villageHouseReplacementData.entries,e=>e.id==id);}
 double HouseBaseY(HouseDoor h)=>!Array.Exists(State.dynamicHomes??Array.Empty<HouseDoor>(),d=>d.id==h.id)&&VillageHouseReplacementFor(h.id) is VillageHouseReplacement original?original.baseY:h.y-HouseArt(h.tier,h.rotation).doorY;
 void ReplaceOriginalVillageHome(string id){var original=VillageHouseReplacementFor(id);if(original==null||!replacedVillageHomes.Add(id))return;var sites=new HashSet<string>();foreach(var part in original.meshes){var site=Array.Find(World.Exact.Reference.sites,s=>s.id==part.site);if(site==null||part.index<0||part.index>=site.meshes.Length)throw new InvalidOperationException("Missing source house part "+id);site.meshes[part.index].runtimeOwned=true;sites.Add(part.site);}var colliders=new List<WebCollider>(World.Exact.Reference.colliders);foreach(var c in original.colliders){int index=colliders.FindIndex(v=>Math.Abs(v.x-c.x)<.0001&&Math.Abs(v.z-c.z)<.0001&&Math.Abs(v.radius-c.radius)<.0001);if(index>=0)colliders.RemoveAt(index);}World.Exact.Reference.colliders=colliders.ToArray();foreach(string site in sites)World.Exact.RebuildSite(site);}
 }
}
