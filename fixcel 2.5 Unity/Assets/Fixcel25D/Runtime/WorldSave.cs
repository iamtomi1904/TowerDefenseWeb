using System;
using System.IO;
using System.Text;
using UnityEngine;
namespace Fixcel25D {
 [Serializable]public class ItemStack {public string id;public int count;public ItemStack(string id,int count){this.id=id;this.count=count;}}
 [Serializable]public class ResourceState {public string id;public int hits,readyDay;public bool chapterTime,natureTime,permanent;public double x,z;public float ready;}
 [Serializable]public class BuildingWear {public string id;public int condition,weatherWearDay;}
 [Serializable]public class WorldSave {
  public string trackedBounty;public int trackedBountyDay;
  [NonSerialized] public string recoverySource;
  [NonSerialized] public int recoverySlot=-1;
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
#if UNITY_EDITOR
  static string isolatedRoot;
  public static void WithTemporaryWorlds(Action run){
   if(isolatedRoot!=null)throw new InvalidOperationException("Nested save sandbox");
   var folder=Directory.CreateDirectory(Path.Combine(Path.GetTempPath(),"FixcelWorlds-"+Guid.NewGuid().ToString("N")));
   isolatedRoot=folder.FullName;
   try{run();}
   finally{isolatedRoot=null;folder.Delete(true);}
  }
  public static string Root=>isolatedRoot??DefaultRoot;
#else
  public static string Root=>DefaultRoot;
#endif
  static string DefaultRoot=>Path.Combine(Application.persistentDataPath,"Fixcel25D","worlds");
  public static string FileName(int slot){if(slot<0||slot>2)throw new ArgumentOutOfRangeException(nameof(slot));return Path.Combine(Root,"world-"+(slot+1)+".json");}
  // Compare the same four candidates shown by the menu immediately before committing.
  public static string SlotStamp(int slot){
   string path=FileName(slot);
   var stamp=new StringBuilder();
   foreach(string suffix in new[]{"",".bak",".tmp",".pending"}){
    var info=new FileInfo(path+suffix);
    if(info.Exists)stamp.Append(suffix).Append(':').Append(info.Length).Append(':').Append(info.LastWriteTimeUtc.Ticks).Append('|');
   }
   return stamp.ToString();
  }
  public static bool HasFiles(int slot){
   var p=FileName(slot);
   return File.Exists(p)||File.Exists(p+".bak")||File.Exists(p+".tmp")||File.Exists(p+".pending");
  }
  static WorldSave ReadCandidate(string path,out bool newer){
   newer=false;
   try{
    var info=new FileInfo(path);
    if(!info.Exists||info.Length<=0||info.Length>MaxSaveBytes)return null;
    var s=JsonUtility.FromJson<WorldSave>(File.ReadAllText(path));
    if(s==null)return null;
    newer=s.version>CurrentVersion;
    if(!Migrate(s)||s.day<1||(s.seed!=20261125&&s.seed!=42&&s.seed!=701)||
       (s.hero!="lam"&&s.hero!="phong")||!float.IsFinite(s.x)||!float.IsFinite(s.z)||!float.IsFinite(s.hour))return null;
    return s;
   }catch(Exception e){Debug.LogWarning(Path.GetFileName(path)+": "+e.Message);return null;}
  }
  public static WorldSave Load(int slot){
   string path=FileName(slot);
   var primary=ReadCandidate(path,out bool newer);
   if(primary!=null||newer)return primary;
   return LoadRecovery(slot);
  }
  internal static WorldSave LoadRecovery(int slot){
   string path=FileName(slot);
   WorldSave best=null;
   DateTime latest=DateTime.MinValue;
   foreach(string suffix in new[]{".bak",".tmp",".pending"}){
    var candidate=ReadCandidate(path+suffix,out _);
    if(candidate==null)continue;
    if(!DateTime.TryParse(candidate.savedAt,null,System.Globalization.DateTimeStyles.RoundtripKind,out var stamp))
     stamp=DateTime.MinValue;
    stamp=stamp.ToUniversalTime();
    if(best!=null&&stamp<=latest)continue;
    best=candidate;latest=stamp;
    best.recoverySource=suffix;best.recoverySlot=slot;
   }
   return best;
  }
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
  public static bool Write(int slot,WorldSave save,string creationStamp=null){
   if(slot<0||slot>2||save==null)return false;
   string previous=save.savedAt;
   bool committed=false;
   try{
    Directory.CreateDirectory(Root);
    save.version=CurrentVersion;
    save.savedAt=DateTime.UtcNow.ToString("O");
    var bytes=new UTF8Encoding(false).GetBytes(JsonUtility.ToJson(save,true));
    if(bytes.Length<=0||bytes.LongLength>MaxSaveBytes)return false;
    string file=FileName(slot);
    bool recovering=save.recoverySlot==slot&&!string.IsNullOrEmpty(save.recoverySource);
    // Keep the only readable copy intact, even if the session came from a staging file.
    string stage=creationStamp!=null?file+".creating":file+(recovering&&save.recoverySource==".pending"?".tmp":".pending");
    using(var stream=new FileStream(stage,FileMode.Create,FileAccess.Write,FileShare.None)){
     stream.Write(bytes,0,bytes.Length);
     stream.Flush(true);
    }
    if(creationStamp!=null){
     if(SlotStamp(slot)!=creationStamp)return false;
     // Never rotate the displaced world into the new world's recovery slot.
     if(creationStamp.Length==0)File.Move(stage,file);
     else if(File.Exists(file))File.Replace(stage,file,null);
     else File.Move(stage,file);
     committed=true;
     try{
      File.Copy(file,stage,true);
      if(File.Exists(file+".bak"))File.Replace(stage,file+".bak",null);
      else File.Move(stage,file+".bak");
     }catch(IOException e){Debug.LogWarning("Initial backup: "+e.Message);}
      catch(UnauthorizedAccessException e){Debug.LogWarning("Initial backup: "+e.Message);}
    }
    else if(File.Exists(file))File.Replace(stage,file,recovering?null:file+".bak");
    else File.Move(stage,file);
    committed=true;
    save.recoverySource=null;save.recoverySlot=-1;
    return true;
   }catch(Exception e){Debug.LogError("World save failed: "+e.Message);return false;}
   finally{if(!committed)save.savedAt=previous;}
  }
 }
}
