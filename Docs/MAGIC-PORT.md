# Native magic state and Ánh Lam

The C# SourceMagicState implements the eight source spell definitions, rune/formula knowledge, promotion, mana, cooldowns, timed buffs, rune-pair trials, shield absorption, and bounded restore. Tools/export-magic.mjs invokes the actual web MagicState; it does not duplicate its calculations. Native JSON stores cooldowns as entries rather than a JavaScript object; browser-save migration remains separate work.

Ánh Lam is connected to real commands: Q uses seal_light; the Ấn Văn panel also offers Hỏa + Nhãn stones or an equipped, held, unbroken root_staff at rank 2. Preconditions run before payment. Staff casting consumes one durability. Moon power follows source day phases. A seal can cast a known formula without separately knowing its two runes, as on web.

Consumables and magic share the same buff dictionary. The existing consumable step advances buffs and mana once; the magic step advances cooldowns only. Saves retain mana/rank/knowledge/cooldowns/buffs, then story unlocks are reconciled without granting promotion mana twice. The status display accepts both food and spell buffs.

Active Ánh Lam protects against L13 fog exposure and its stamina/HP pressure; it also disables the source fog penalty to mana recovery. It does not cure poison already contracted. The original six-frame orb uses source size 1.1, 0.6-second formation, 8 fps idle, offset and vertical bob. Its point light uses source color #92e7e1, intensity 9, radius 14, decay 1.5, added separately from village light slots to Lambert and standard object lighting.

Other world spell effects are not exposed as successful commands. Growing plots, binding enemies, bolts, reveal geometry, return gates, temporary bridges, full cast-rune bursts, burning black roots, damage routing to shield, source fog visuals and full game parity remain open. Terrain uses its existing authored color pipeline, so full ground illumination parity is not claimed. Manual gameplay/visual acceptance remains pending.

Validation: Editor MagicCheck compares source command results, payment invocation order, complete state after each operation, restore validation, then native promotion/seal/cooldown/single buff tick/save reload/fog protection. It captures Docs/Previews/unity-light-spell.png for visual inspection. See unity-magic.log and Docs/magic-result.json for the observed result.

Observed result: Unity exited 0 with MAGIC_PASSED operations=1152 restores=30. Native cooldown advances once (5 → 4.9), light duration once (20 → 19.9), and both survive full reload. The inspected capture shows the transparent orb beside the hero. Hero initialization now paints its first composited frame immediately, avoiding a gray uninitialized canvas before LateUpdate in scene previews. This capture does not certify full scene/lighting parity.

Follow-up: Khiên Lá is now exposed as a real native spell command, with original shield strip and the existing incoming moss damage/absorption route. See SHIELD-SPELL-PORT.md. Other target/world spells and complete VFX remain pending.
