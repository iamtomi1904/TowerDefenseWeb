# Tiếng Chuông Mộc Linh — native C#

Source: `TowerDefenseWeb/src/openworld/puzzles.ts`, `chapter-gameplay.ts`, `chapter-interface.ts`, `story-world.ts`, `adventure-audio.ts`. Web files are unchanged.

The native opening is now connected after owning a house: night knock (20:00–04:00, indoors or near an owned home), ordered guide visits at (24,-68), (52,-78), (40,-90), night guide window 19:00–05:00, then G/E within seven units of Hốc Mộc Linh. The three source melodies use distinct numbered and colored pads. Playback starts after 250ms at 650ms per note, slowing to 950ms after three failures; player input is disabled while demonstrating. Wrong notes reset the cursor and replay the current round. Leaving the hollow beyond 40 units resets unfinished rounds but preserves guide progress and failure count.

Completing the source bell state marks `spirits`, reconciles main04, grants three Ánh Lam seals and three Gọi Mầm seals once, and opens Mầm/light/grow/rune-bench recipes through existing story rewards. Guide/bell counters, completion and knock day are serialized in the native world save. This is the bell projection only; other puzzle state is not claimed implemented.

The guide uses original spirit_wisp map/normal/glow, original fixed camera sprite size/pivot, source material metadata, orbit and five-mote trail. Bell audio recreates the source triangle oscillator, frequencies, exponential pitch/envelope and duration. The full browser audio mixer/preferences are not ported here.

Evidence: `Tools/export-spirit-bells.mjs` generates 24 source traces (538 operations). `SpiritBellsCheck` compares results/messages/state, runs the first-three-quests prerequisite check, then checks night/day/order gating, replay input rejection, wrong-note replay, main04 rewards/unlocks, idempotence and whole-world JSON reload. Starting prerequisites/time and movement are scripted; this does not prove manual walking, mouse/keyboard UI, real elapsed day/night, or all source public/cave/magic gameplay. Slot -1 prevents overwriting user save slots. The guide camera capture omits IMGUI.

Not included: inviting Mộc Linh as a resident, ley-balance simulation, the later main quests, manual UI/art/audio acceptance. Those remain in the full completion plan.

Latest check completed with exit code 0 (`unity-spirit-bells.log`): 24 traces, 538 operations, runtime main04 and full-world reload. The captured guide was visually inspected: its light is mostly obscured by source tree canopy. This visual issue remains open, and no overall artwork/UI acceptance is claimed. The source authored guide coordinates/orbit are retained.
