# Native fishing

The native C# fishing loop is now connected to naturally generated fish, source sprite atlases and the Lão Chài delivery flow. Full game/spec completion is still open.

## Rules and world integration

SourceFishing ports fishing.ts: original Mulberry32 counter seed, quality clamp, wait/bite2.2-second reel window, cancellation, copied cast points and validated save restore. Four fish species use the original wildlife cell RNG (including the full25-species selection order), habitat suitability, authored lake/bridge residents, healthy-fish movement/activity, drops and respawn days. Fish-only live/dormant populations persist separately; this is not a full port/importer of Wildlife or damaged/aggressive fauna.

Clicking water with a held rod selects source-range fish, checks bank/depth and nine line-of-sight samples, pays grub/grass seed and stamina. R reels during a bite; moving, changing rod or a fish leaving the line range cancels. Catching consumes rod durability, creates original loot and increments real species counters used by the fisher quest. World saves retain selected held item, fish population, cast/counter, inventory and catch counters. Cave restrictions await the cave subsystem. The current ward adapter uses initial source clearing areas; dynamic boss/plant ward integration remains open.

## Presentation and controls

Hold a fishing rod in the inventory/hotbar; click water near a fish, wait for the bite and press R or Kéo cần. Thu dây cancels. Original fish atlases/extents/frame directions are used. Bobber and line follow fishing-view.ts dimensions/bob. Held weapon maps are exported from actual weaponFrame (57 entries), rather than inventory icon art; character hand sockets, grip/rotation,1.4-unit quad and rod tip follow character.ts/hero-poses.ts. Casts face their target and use fish_cast/fish poses. Fishing controls suppress clicks through to the world and hide while the main panel is open.

Fish lighting currently reuses the existing night/fog sprite shader; the original fish/held-material normal-map BRDF and manual UI/animation acceptance are not proven. The inspected render Docs/Previews/unity-fishing-bite.png shows the actual scene/rod/line, not the IMGUI overlay.

## Evidence

- unity-fishing-state.log:20 source traces /720 operations and active-cast JSON persistence, exit0.
- unity-fish-population.log:6 source spawn scenarios,36 movement snapshots, source catch drops and population JSON restore, exit0. Controlled worlds cover generation/movement arithmetic, not all real terrain biomes.
- unity-fishing-gameplay.log:6 catches from naturally spawned actual-terrain fish (5carp+1catfish), bait and rod wear, source hand-socket rod visible, loot pickup and Lão Chài quest → good rod, exit0. No fish/catch counters were injected. Day advancement was scripted to exercise respawns; the test does not certify long real-time waiting or mouse/keyboard UI interaction. Full scene reload with an active cast and all manual zoom/night/shore cases remain to verify.

The old note that no live fishing loop exists is superseded. Remaining work includes broader fauna/combat, full material fidelity, manual acceptance and full-game integration; these are not marked complete by the fishing checks.
