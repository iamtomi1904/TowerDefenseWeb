# Vòng Ấn source visuals

45 source meshes per seed are now stateful rather than frozen into static batches: seven menhirs plus seven carved runes, a dawn shadow, midnight mist, table, seven elemental sockets, three shard sockets, three wisps and fifteen trailing motes. Metadata is matched by original geometry hash and world matrix for all three seeds, not by image filename alone. The original PNGs, UVs, foundations and sizes are retained.

CircleVisualPose follows the actual final StoryWorld.update result. It includes the source final billboard pass, which keeps painted silhouettes facing the fixed camera after state animation. Menhirs rise at midnight; their painted faces remain camera-aligned. Rune pulse, material glow, solved/shard/final-chapter conditions, dawn 05:00–07:00 clue, midnight 23:30–00:30 mist and three orbiting wisps with five motes each are connected. Authored vertex colors on all seven carved-rune meshes are preserved. Outside the 140-unit preview radius or indoors, their geometry is not updated.

Source comparisons cover 32 hour/progress combinations (1,440 part states). Visibility, emission, tint and opacity are checked for every part; world matrices are checked for visible parts. Source hidden objects retain historical transforms, so hidden matrix contents are not asserted by the stateless pose calculator; the native renderer similarly skips geometry writes while hidden. The observed maximum visible matrix difference is recorded in Docs/circle-visuals-result.json. Native dawn and midnight captures additionally check component counts and shard visibility.

The captures are Docs/Previews/unity-circle-dawn.png and unity-circle-midnight.png. Existing foreground foliage obscures part of the front edge; this is not manual acceptance of the full site composition. Slime ambush combat/rendering, stone hum/note audio, full source lighting/occlusion and playable completion remain outstanding. This change does not complete L06, G08 or the full Unity port.

Follow-up: native moss ambush rendering and combat are now connected; see MOSS-COMBAT-PORT.md. The full L06 acceptance limitations above remain for sound, occlusion and manual gameplay.

Follow-up: source stone hum/sequence notes and the foreground reveal mechanism are now connected. See STONE-AUDIO-PORT.md and SOURCE-FOCUS-PORT.md. The original L06 arch before/after capture confirms the previously hidden hero becomes visible through the source dither; this is not all-site manual or full-game acceptance.
