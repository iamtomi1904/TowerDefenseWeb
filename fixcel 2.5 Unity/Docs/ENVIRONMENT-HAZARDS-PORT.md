# Rot fog and raw source water

Source: `ChapterGameplay.fogAt/protectedFog/environment/fogWarning/restore` and `AdventureSession.drinkFromSource/update`. Web files remain unchanged.

## Connected behavior

Sương Mục uses the authored L13 radius and disappears when the source `rot` event is present. Outdoors without protection, it accumulates exposure, refreshes poison to at least eight seconds at twenty seconds, and resets exposure. Energy is the minimum of stamina before chapter/consumable effects and after needs: the fog cancels intervening regeneration, then spends four stamina/second. The fraction of the frame not paid by stamina costs two HP/second. Indoors, outside the area or protected, exposure resets and pressure stops. Fog death retains the source Sương Mục cause before generic needs death handling.

The main update captures the pre-effects stamina and applies fog after needs but before the death/passive-recovery checks. Kháng Mục's existing consumable buff protects the player, including after save/reload. Native saves retain the source exposure counter with finite 0–20 restore validation. The HUD shows the source countdown when exposed; this is not certification of the full source fog overlay/art.

The inventory now exposes the raw-water action. It follows the source twelve sample points at radius 2.5, global water level and <=1.5 vertical reach; thirst >=99 refuses. Drinking adds 25 thirst, subtracts two HP with the source one-HP immediate floor, and adds thirty seconds of poison capped at 120. It does not spend a resource and is deliberately distinct from safe carried water. The raw-water poison is not prevented by Kháng Mục, as in the source; a normal antidote cures it.

## Evidence

`Tools/export-environment-hazards.mjs` executes actual source methods; indoor context is supplied through a fixture-only getter override, without editing source. `unity-environment-hazards.log` finished with exit code 0:

- Thirty fog traces / 180 steps matched stamina/HP/poison/exposure/warning/death cause, across exposure boundaries, protection, cleared fog, indoors and outside the area.
- 180 raw-water cases matched source messages and values across death/indoors/thirst/height/water-sample boundaries.
- Native real-terrain commands checked dry swamp pressure, blocked regeneration, empty-energy pressure, exposure poisoning, Kháng Mục protection, exposure/buff whole-world reload, drinking at a real exterior water point and curing that poison.

`Docs/environment-hazards-result.json` records the scope. Tests use slot -1 with scripted needs/positions/resources; no player save slot is touched.

## Remaining scope

The source protection predicate also supports Ánh Lam; the full spell/light buff has not been connected, so this adapter currently recognizes Kháng Mục only. Boss flood, mud trails, bee swarms, hostile combat/cave hazards and their VFX remain unported. Source local-water/global-water behavior is preserved rather than redesigned; headwater raw drinking has the same reach limitation as the current web method. Full hazard/session float parity and manual GUI/visual playthrough are not proven. G07/G08/G09 and the complete game remain open.
