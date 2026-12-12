# Food, medicines and carried water — native C#

Source: `food.ts`, `AdventureSession.eat/useConsumable/refill/heal`, `SurvivalState.drink`, `ChapterGameplay.use/tick` and `MagicState.tick` in the web source. Web files are unchanged.

## Connected behavior

The inventory use button and consumable quick slots now use the actual source definitions: sixteen foods, six chapter consumables, bandage/antidote/torch/clean water and the glass bottle. Food checks exactly the stats that meal can restore before consuming. Hunger/stamina/HP gains, warm-milk wording, refusal messages and resource payment come from the source rules. Unsupported materials stay unconsumed.

Honey, mana potion, lotus soup and rot antidote retain separate timed buffs and source no-stacking checks. Honey restores stamina over 30 seconds, lotus soup restores mana and warms toward 37 degrees, potion restores mana, and rot antidote clears poison and keeps its protection flag. Mushroom poisoning, bandage HP, plain antidote, torch duration and clean-water hydration are connected. Buff timing and mana regeneration use the source tick order/caps, ley proximity and moon multiplier. Main04 rank promotion adds the source 15 mana once; new worlds start with source 50 mana and old placeholder mana is bounded to the current source maximum.

A bottle is not consumed by drinking. It holds three portions; refill spends available clean-water resources, drinking restores 40 thirst, and removing the bottle clears carried water on the next gameplay tick. H uses cooked mushrooms or rests inside an owned house under the currently supported source branch. Consumable effects/status timers and carried water persist in native saves.

Poison can now reduce HP to zero. Needs updates stop while dead, and the death UI provides the source default beacon recovery: full max HP, hunger/thirst at least 50, stamina 100, poison cleared, two-second invulnerability state and position (2.4,2.4), without item loss. Full bed/waystone-selected respawn, future projectile/combat cleanup and death animation remain part of later systems.

## Evidence

`Tools/export-consumables.mjs` exercises the actual source methods. Fixtures explicitly initialize `activeHomestead.stock/assign`, rather than adding unknown fields to legacy supplies. `unity-consumables.log` finished with exit code 0:

- 348 actual-source use cases matched messages, consumed counts, resulting needs and buff metadata.
- 36 source refill cases matched.
- 920 actual `ChapterGameplay.tick` steps matched the consumable buff/mana portion, including expiration, ley proximity and full moon.
- The native command flow checked full-stat refusal, meal gains, quick-slot consumption, honey non-stacking/recovery, refill/drink, active-buff and bottle whole-world reload, bottle removal, poisoning and default beacon recovery.

See `Docs/consumables-result.json`. Slot -1 prevents touching user save slots. Starting resources/needs and elapsed ticks are scripted; manual UI/keyboard acceptance is not claimed.

## Remaining scope

This is not full survival parity. The source hunger/thirst/stamina, temperature pressure, passive recovery and exhaustion/movement kernels are now connected with targeted evidence; see SURVIVAL-NEEDS-PORT.md for limits. Full magic/spell/ward/hazard integration remains incomplete. Dream pause, balanced-settlement bonus and spell-light fog protection are not implemented by this consumable projection. Torch duration/state is connected; its actual portable light/flame/held-art presentation is still missing. Raw-water interaction and Kháng Mục fog pressure protection are now connected; see ENVIRONMENT-HAZARDS-PORT.md. Bed/waystone respawn selection remains open. The native wrapper still uses existing float need fields, while source-comparison kernel contexts/buff timers use doubles; long-duration whole-session numeric parity is not proven. Invalid legacy browser/native scalar-save compatibility also remains part of the wider save audit. Full G07 and the whole game remain incomplete.
