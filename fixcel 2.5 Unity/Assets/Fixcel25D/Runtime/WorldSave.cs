using System;
using System.IO;
using System.Text;
using UnityEngine;
namespace Fixcel25D {
 [Serializable]public class ItemStack {public string id;public int count;public ItemStack(string id,int count){this.id=id;this.count=count;}}
 [Serializable]public class ResourceState {public string id;public int hits,readyDay;public bool chapterTime,natureTime,permanent;public double x,z;public float ready;}
 [Serializable]public class BuildingWear {public string id;public int condition,weatherWearDay;}
 [Serializable]public class WorldSave {
  public BuildingWear[] buildingWear;
  public CellarVisit cellarVisit;public HouseDoor[] dynamicHomes;public ConstructionSave construction;public PublicEconomySave publicEconomy;public RanchProductionSave privateRanch;public NatureHarvestCycle[] harvestCycles;public BeeSwarmSave beeSwarm;public TerrainForageDay[] terrainForaging;public MudPatch[] mudTrails;public double mudRemaining;public CreaturePopulationSave creaturePopulation;public int version=2,seed=20261125,day=1;public string hero="lam",name="Rừng Khởi Nguyên";public float x=2.4f,y,z=2.4f,hour=8,health=100,hunger=100,thirst=100,stamina=100,mana=50;
  public SettlementSave settlement;public RootGuardianSave rootGuardian;public RootLampsSave rootLamps;public MemoryDreamSave memoryDream;public RotSave rotEncounter;public PurifySave purifyPillars;public WaystonesSave waystones;public GateAnchor[] gateAnchors=Array.Empty<GateAnchor>();public OriginPlantSave originPlant;public GrowPlot[] growPlots=Array.Empty<GrowPlot>();public GrownPlotDay[] grownPlots=Array.Empty<GrownPlotDay>();public double fogExposure;public LeyBalanceSave leyBalance;
  public CaughtFirefly[] caughtFireflies=Array.Empty<CaughtFirefly>();public int fireflies;public string[] inspectedClues=Array.Empty<string>();public CrystalCaveSave wolfCave;public bool hunterTrail;public CrystalCaveSave beaverCave;public string damChoice;public FloatingPuzzleSave floatingPuzzle;public int[] petrified=Array.Empty<int>();public int[] whispers=Array.Empty<int>();public int whisperDay;public bool summitSurveyed;public bool meadowInsight;public bool fallsChest;public int[] constellationDays=Array.Empty<int>();public double elapsed=-1;public int needsVersion;public bool exhausted;
  public CrystalCaveSave rootCave;public RootMuralSave rootMural;public CrystalCaveSave crystalCave;public LeyAwakeningSave leyAwakening;public MirrorSave lakeMirror;public EelSave eelEncounter;public AlphaWolfSave alphaWolfEncounter;public RootBridgeSave rootBridge;public CircleSave stoneCircle;public MagicSave magic;public ConsumableSave consumables;public int carriedWater;public double dodgeCooldown;public float bodyTemperature=37,poisonRemaining,torchRemaining,invulnerableRemaining;public string deathReason="";
  public TowerPuzzleSave towerPuzzle;public DiscoverySave discovery;public string[] discoveredSites=Array.Empty<string>();public string[] journalPages=Array.Empty<string>();public string[] lootedSites=Array.Empty<string>();
  public SpiritBellSave spiritBells;public int knockDay;
  public string held;public FishPopulationSave fishPopulation;public FishingSave fishing;public QuestProgressSave questProgress;public string[] tutorialDone=Array.Empty<string>();public int realmLevel,carpCatches,catfishCatches;public ChapterUnlockState chapterUnlocks=new ChapterUnlockState();public HouseOwnershipState housing;public InteriorHouseState[] interiors;public InteriorVisit interiorVisit;public string weather="clear";public double weatherRemaining=180;public uint weatherRng=20261125;public CharacterProgress progress;public long nextGearId=2;public GroundLootItem[] groundItems;public StagSnapshot silverStags;public InventorySlot[] bagSlots;public string[] hotbar;public EquipmentBinding[] equipment;public ItemStack[] inventory;public PlacedStation[] stations;public CraftJob[] craftJobs;public ResourceState[] resources;public string[] completedQuests=Array.Empty<string>();public string savedAt;
 }
 public static class Saves {
  const long MaxSaveBytes=64L*1024*1024;
  const int CurrentVersion=2;
  public static string Root=>Path.Combine(Application.persistentDataPath,"Fixcel25D","worlds");
  public static string FileName(int slot){if(slot<0||slot>2)throw new ArgumentOutOfRangeException(nameof(slot));return Path.Combine(Root,"world-"+(slot+1)+".json");}
  public static bool HasFiles(int slot){var p=FileName(slot);return File.Exists(p)||File.Exists(p+".bak")||File.Exists(p+".tmp");}
  public static WorldSave Load(int slot){var p=FileName(slot);foreach(var f in new[]{p,p+".bak",p+".tmp"})try{if(!File.Exists(f))continue;var info=new FileInfo(f);if(info.Length<=0||info.Length>MaxSaveBytes){Debug.LogWarning("World save ignored because its size is outside the supported range: "+Path.GetFileName(f));continue;}var s=JsonUtility.FromJson<WorldSave>(File.ReadAllText(f));if(s==null)continue;if(!Migrate(s))continue;return s;}catch(Exception e){Debug.LogWarning(e.Message);}return null;}
  static bool Migrate(WorldSave s){
   // Early JSON saves can deserialize a missing version as zero; they use the v1 layout.
   if(s.version==0)s.version=1;
   if(s.version>CurrentVersion||s.version<1)return false;
   if(s.version==1){
    // v2 adds canonical defaults for fields introduced after the original save shape.
    s.version=2;
   }
   // Normalize every supported save so partially written/older field sets remain safe.
   s.gateAnchors??=Array.Empty<GateAnchor>();s.growPlots??=Array.Empty<GrowPlot>();s.grownPlots??=Array.Empty<GrownPlotDay>();
   s.caughtFireflies??=Array.Empty<CaughtFirefly>();s.inspectedClues??=Array.Empty<string>();s.petrified??=Array.Empty<int>();s.whispers??=Array.Empty<int>();s.constellationDays??=Array.Empty<int>();
   s.discoveredSites??=Array.Empty<string>();s.journalPages??=Array.Empty<string>();s.lootedSites??=Array.Empty<string>();s.tutorialDone??=Array.Empty<string>();s.completedQuests??=Array.Empty<string>();
   s.chapterUnlocks??=new ChapterUnlockState();s.chapterUnlocks.solvedPuzzles??=Array.Empty<string>();s.chapterUnlocks.blueprints??=Array.Empty<string>();s.chapterUnlocks.hints??=Array.Empty<string>();s.chapterUnlocks.sideDone??=Array.Empty<string>();s.chapterUnlocks.recipes??=Array.Empty<string>();s.chapterUnlocks.runes??=Array.Empty<string>();s.chapterUnlocks.spells??=Array.Empty<string>();
   if(s.questProgress!=null){if(s.questProgress.version==0)s.questProgress.version=1;if(s.questProgress.version!=1)return false;s.questProgress.events??=Array.Empty<string>();s.questProgress.completed??=Array.Empty<string>();s.questProgress.sideDone??=Array.Empty<string>();s.questProgress.shards??=Array.Empty<int>();}
   return s.version==CurrentVersion;
  }
  public static bool Write(int slot,WorldSave save){if(slot<0)return false;try{Directory.CreateDirectory(Root);save.version=CurrentVersion;save.savedAt=DateTime.UtcNow.ToString("O");var json=JsonUtility.ToJson(save,true);var bytes=new UTF8Encoding(false).GetBytes(json);if(bytes.Length<=0||bytes.LongLength>MaxSaveBytes){Debug.LogError("World save refused because its serialized size is outside the supported range.");return false;}var file=FileName(slot);File.WriteAllBytes(file+".tmp",bytes);if(File.Exists(file))File.Replace(file+".tmp",file,file+".bak");else File.Move(file+".tmp",file);return true;}catch(Exception e){Debug.LogError("World save failed; the previous save was left in place when possible. "+e.Message);return false;}}
 }
}







