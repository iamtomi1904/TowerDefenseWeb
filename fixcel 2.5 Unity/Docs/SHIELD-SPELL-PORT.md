# Khiên Lá native command

The native Ấn Văn panel now casts known shield formulas using seal_shield, Mầm+Thạch stones or the same rank-2 equipped/held Root Staff conductor as Ánh Lam. CastLight remains a wrapper over the shared defensive-spell command. Preconditions run before resource payment; costs, duration, cooldown and moon power still come from the already source-compared SourceMagicState.

Shield absorption is the existing damage path: defense and armor wear first, then Magic.Absorb, then remaining HP damage. A new shield replaces the existing strength on a successful recast, as source does. The shared consumable timer advances it once per step and its remaining strength/time persist in the magic save.

The original eight-column leaf-shield strip is shown at source size 3.1×3.1, player offset +0.85 Y, camera-facing, 10 fps. SpellCard now supports a column count with its original six-column default preserved for Ánh Lam. Depleted or expired shields are hidden. The source four-frame break burst and full rune-cast presentation remain pending; manual visual acceptance is not claimed.

Editor ShieldSpellCheck checks actual native seal and rune-pair payment, promotion mana, rejected cooldown payment, partial absorption, overflow, depletion, expiry and whole-world reload. Results: unity-shield-spell.log and Docs/shield-spell-result.json. The full Unity game goal remains incomplete.

Observed run: Unity returned 0 with SHIELD_SPELL_PASSED payment/cooldown/absorb/overflow/expiry/reload.


Vòng ấn, ký tự thi triển và vụ vỡ khiên đã được nối ở nhóm tiếp theo; xem SPELL-VISUALS-PORT.md và spell-visual-result.json. Giới hạn chưa có break của bản ghi phía trên là trạng thái lịch sử.
