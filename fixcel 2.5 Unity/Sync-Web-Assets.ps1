$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    foreach ($script in @('Tools/export-standard-core.mjs', 'Tools/export-standard-reference.mjs', 'Tools/export-sprite-focus-reference.mjs', 'Tools/export-web.mjs', 'Tools/export-flower-fields.mjs', 'Tools/export-character-layers.mjs', 'Tools/export-terrain-reference.mjs', 'Tools/export-terrain-mesh-reference.mjs', 'Tools/export-forest-reference.mjs', 'Tools/export-forest-materials.mjs', 'Tools/export-understory-reference.mjs', 'Tools/export-water-reference.mjs', 'Tools/export-falls-shaders.mjs', 'Tools/export-falls-reference.mjs', 'Tools/export-lake-plants-reference.mjs', 'Tools/export-moon-plants-reference.mjs', 'Tools/export-moon-sparkles-reference.mjs', 'Tools/export-lake-insects-reference.mjs', 'Tools/export-moon-insects-reference.mjs', 'Tools/export-lake-petals-reference.mjs', 'Tools/export-moon-petals-reference.mjs', 'Tools/export-lake-light-reference.mjs', 'Tools/export-silver-stag-reference.mjs', 'Tools/export-ground-loot-reference.mjs', 'Tools/export-equipment-reference.mjs', 'Tools/export-atmosphere-reference.mjs', 'Tools/export-weather-reference.mjs', 'Tools/export-village-poses-reference.mjs', 'Tools/export-navigation-reference.mjs', 'Tools/export-village-streets.mjs', 'Tools/export-village-music-reference.mjs', 'Tools/export-village-social-reference.mjs', 'Tools/export-village-motion-reference.mjs', 'Tools/export-fountain-reference.mjs', 'Tools/export-lambert-reference.mjs', 'Tools/export-sky-reference.mjs', 'Tools/export-ground-textures.mjs', 'Tools/export-ground-shader.mjs', 'Tools/export-scene-geometry.mjs', 'Tools/export-civic-light-reference.mjs', 'Tools/export-outdoor-points-reference.mjs', 'Tools/export-movement-reference.mjs', 'Tools/export-source-blending.mjs', 'Tools/export-beacon-flame.mjs', 'Tools/export-carried-ember.mjs', 'Tools/export-tower-visuals.mjs', 'Tools/export-landmark-glow.mjs', 'Tools/export-moon-gate.mjs', 'Tools/export-mother-tree.mjs', 'Tools/export-mother-particles.mjs', 'Tools/export-old-bridge-reference.mjs', 'Tools/export-old-bridge.mjs', 'Tools/export-falls-access.mjs', 'Tools/export-meadow-swarm.mjs', 'Tools/export-firefly.mjs', 'Tools/export-exploration-clues.mjs', 'Tools/export-petrified-garden.mjs', 'Tools/export-garden-effects.mjs', 'Tools/export-garden-mythic.mjs', 'Tools/export-landmark-mythic.mjs', 'Tools/export-mythic-structures.mjs', 'Tools/export-floating-puzzle.mjs', 'Tools/export-beaver-dam.mjs', 'Tools/export-beaver-cave-scene.mjs', 'Tools/export-wolf-cave-scene.mjs', 'Tools/export-wolf-mouth.mjs', 'Tools/export-cave-difficulty.mjs', 'Tools/export-hunter-world.mjs', 'Tools/export-npc-schedule.mjs', 'Tools/export-npc-care.mjs', 'Tools/export-village-guard.mjs', 'Tools/export-fish-population.mjs', 'Tools/export-wildlife-art.mjs', 'Tools/export-wildlife-population.mjs', 'Tools/export-wildlife-hunting.mjs', 'Tools/export-arrow-view.mjs', 'Tools/export-bow-action.mjs', 'Tools/export-creature-population.mjs', 'Tools/export-mud-trails.mjs', 'Tools/export-danger-safety.mjs', 'Tools/export-stag-melee.mjs', 'Tools/export-wildlife-forage.mjs', 'Tools/export-terrain-foraging.mjs', 'Tools/export-farming.mjs', 'Tools/export-farm-visuals.mjs', 'Tools/export-farm-infrastructure.mjs', 'Tools/export-farm-work.mjs', 'Tools/export-resident-visuals.mjs', 'Tools/export-resident-work-targets.mjs', 'Tools/export-farm-land.mjs', 'Tools/export-chapter-harvest.mjs', 'Tools/export-pointer-targets.mjs', 'Tools/export-nature-harvest.mjs', 'Tools/export-public-agriculture.mjs', 'Tools/export-public-farm-work.mjs', 'Tools/export-ranch-production.mjs', 'Tools/export-public-economy.mjs', 'Tools/export-public-farm-visuals.mjs', 'Tools/export-ranch-visual-motion.mjs', 'Tools/export-public-resident-work.mjs', 'Tools/export-public-recruit.mjs', 'Tools/export-public-donations.mjs', 'Tools/export-clinic-use.mjs', 'Tools/export-farm-market.mjs', 'Tools/export-blueprints.mjs', 'Tools/export-construction.mjs', 'Tools/export-construction-visuals.mjs', 'Tools/export-dynamic-houses.mjs', 'Tools/export-village-house-replacements.mjs', 'Tools/export-village-upgrade-clearance.mjs', 'Tools/export-construction-placement.mjs')) {
        & node --disable-warning=ExperimentalWarning $script
        if ($LASTEXITCODE -ne 0) { throw ('Export failed: ' + $script) }
    }
} finally { Pop-Location }






































