# Native story progression

Source: story-chapter.ts, chapter-gameplay.ts, story-interface.ts and tutorial.ts. Native implementation preserves quest definitions, dependencies, event conditions, shard count, tutorial gate, house event and validated restoration of the quest-progression projection. This is not the full StorySave implementation (dream, ley, plants, whispers and puzzle states remain open).

In game: E/G near the beacon opens separate stele/ember dialogues; finish all pages to record the event. E or Space advances pages. The first quest also requires the six tutorial acknowledgements/actions. I → Nhiệm vụ shows the original tutorial and eleven main/fourteen side descriptions. Near Già Lau, E/G opens his dialogue. Owning a house then completes the third quest once dependencies hold. New worlds spawn at original source position2.4,2.4; existing explicit saved positions remain unchanged.

Main reward claims persist in housing claims. Currency/reputation, hints/blueprints and original progress-to-unlock metadata are connected. Later main reward handlers exist but are not accepted as end-to-end gameplay: puzzles, encounters, magic and their event sources still need implementation. Side progression has an idempotent core; earning side completions in gameplay remains unimplemented. No completion buttons grant arbitrary quests.

Legacy native saves with the old ad-hoc main01 flag migrate that single completion to stele+ember events; other invented progress is not inferred. Native story progress is a separate save projection, not a full browser save importer.

## Evidence

unity-story-progress.log exited0:512 fixtures from actual StoryQuests.restore/reconcile, and runtime dialogues → tutorial gate → elder/reputation → house/currency → repeat prevention → JSON save. The house purchase test supplies wallet/reputation; it does not prove the entire gathering/economy path. unity-recipe-gates.log subsequently passed9825 gate comparisons and runtime save checks with the new canonical side state. Manual dialogue layout/portraits are not accepted yet. Full spec and Unity goal remain incomplete.


## Village side quests and smith service

Connected Bà Mơ's blue_bell5+mint_leaf3 donation and Đồng's ore10+charcoal5 donation, repeat denial, canonical SideDone and mana-potion unlock. Completing the smith side quest unlocks paid repair using the original per-item ceil(missing durability/10), minimum1coin. The existing daily smith order is separate.

Fisher delivery UI/state now requires five self-caught carp, one self-caught catfish and their material drops in the bag, then grants the good rod and recipe. Catch counters persist, but the real fishing minigame is not connected yet: test counters are fixtures and do not prove the full fisher quest is playable. CompleteStorySide contains source reward handling for future side event callers, which does not prove those events exist.

Intentional fixes to source assumptions: fisher delivery validates the actual nearby NPC rather than the old40-unit town-center circle (the current source fisher stands100units from center); reward overflow uses actual surface/player height instead of hard-coded y0 so it remains recoverable. Source web files unchanged.

unity-village-side-quests.log exit0:696 actual chapter.smithRepair source cases; runtime herb/smith donations, paid repair, recipe unlocks, bought-fish rejection, injected catch counters → fisher completion and JSON save. Full gathering/fishing loop and manual UI acceptance remain open.


### Fisher loop connected

The previous injected-counter limitation is superseded by FishingGameplayCheck: five carp and one catfish were caught through the native casting/reeling rules from source-generated actual-terrain populations, their drops collected and handed to the actual fisher NPC for the good rod. Test day advancement is scripted; manual UI and full scene resume remain open. See FISHING-PORT.md for exact scope.


## Main04 connected

Native night knock → three ordered nocturnal wisps → timed colored/audio bell replay → main04 rewards/unlocks → whole-world JSON reload now runs. Source 24 traces/538 operations and runtime chain passed, `unity-spirit-bells.log`, exit 0. Guide art retains original map/normal/glow/material, size/pivot/orbit and five motes; canopy occlusion in the captured guide remains a visual defect. Manual UI/audio acceptance, resident invitation and later main quests remain open. Details: SPIRIT-BELLS-PORT.md.


## Tower shard branch connected

Actual summit → ghost clue/rings → cache → ground shard → story pouch/Thạch now works, including save/reload before and after pickup. Signal reveals source discovery cells. 610 source ring operations, 100 summit boundaries and four bit-layout cases plus native command checks passed (`unity-tower-puzzle.log`, exit 0). Source-authored 17 dynamic visual parts gate/update with progress. Night tower readability/rear-cache occlusion, ghost actor, full map UI, remaining diary and shard paths are still open. See TOWER-PUZZLE-PORT.md.
