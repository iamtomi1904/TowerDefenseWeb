using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public SpellCast CastGate(string mode="seal")=>CastNativeSpell("gate",mode);
 void ApplyGate(){var outside=InCave?caveReturn:Indoors?interiorReturn:Position;var destination=SourceGate.Destination(outside.x,outside.z,Waystones.GateAnchors());TeleportTo((float)destination.x,(float)destination.z);spellBursts.Emit("gate",12,2.5f,4.2f,Position+Vector3.up*1.9f,1);}
}}
