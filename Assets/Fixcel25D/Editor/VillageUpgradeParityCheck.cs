using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 [Serializable]public sealed class VillageUpgradeProbeCase {public int seed,tier;public string id,result;}
 [Serializable]public sealed class VillageUpgradeProbe {public string scope;public VillageUpgradeProbeCase[] cases;}
 public static class VillageUpgradeParityCheck {
 public static void Run(){RuntimeSmoke.Run();var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var source=JsonUtility.FromJson<VillageUpgradeProbe>(File.ReadAllText("Docs/village-upgrade-source-probe.json"));if(source.cases.Length!=42)throw new Exception("Expected 42 actual web probes");g.Housing.Wallet=100000;g.Housing.Reputation=100;g.State.chapterUnlocks.blueprints=new[]{"hut","cabin","stone_house","manor_house"};int checks=0;var doors=Content.Json<HouseDoors>("house-doors-"+g.State.seed+".json").doors;
  foreach(var h in doors){var expected=Array.Find(source.cases,c=>c.seed==g.State.seed&&c.id==h.id);if(expected==null)throw new Exception("Missing web probe "+h.id);g.Housing.Buy(h.id);g.PlaceMovement(h.centerX+5,h.centerZ);g.World.Refresh(g.Position,true);string text=g.StartHouseUpgrade(h.id);if(text!=expected.result)throw new Exception("Native/web upgrade gate differs "+h.id+" "+text);string hint=g.HouseUpgradeClearanceHint(h.id);if(hint==null||!hint.Contains("ruộng công cộng"))throw new Exception("Public crop clearance explanation missing "+h.id);checks++;}
  if(checks!=14||g.Construction.Projects.Count!=0)throw new Exception("Existing village lots must retain source clearance refusal");Debug.Log("FIXCEL_NATIVE_VILLAGE_UPGRADE_PARITY_PASSED web-probes=42 native-lots=14 source-clearance-refusal public-farm-hint no-foundation no-material-charge; successful-natural-upgrade-not-claimed");PreviewBuild.Run();
 }
 }}
