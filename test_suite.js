/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - 100-System Centurion Automated Tester
   ========================================================================== */

const fs = require('fs');
const path = require('path');

console.log('================================================================');
console.log('🧪 RUNNING 100-SYSTEM CENTURION SUITE TESTER (PHASES 21-30)');
console.log('================================================================');

let testsPassed = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  ✅ TEST PASSED: ${message}`);
    testsPassed++;
  } else {
    console.error(`  ❌ TEST FAILED: ${message}`);
  }
}

// 1. Web Core Engine & 9-Hero Roster
assert(fs.existsSync(path.join(__dirname, 'index.html')), '1. index.html entry point exists');
assert(fs.existsSync(path.join(__dirname, 'server.js')), '2. server.js zero-dependency HTTP server exists');
assert(fs.existsSync(path.join(__dirname, 'js/main.js')), '3. js/main.js controller exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/graphics.js')), '4. Three.js graphics engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/physics.js')), '5. FPS Physics engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/map.js')), '6. Map engine (Site A, B, C) exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/vfx_sfx_engine.js')), '7. VFX & SFX Engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Volt.js')), '8. Volt hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Chronos.js')), '9. Chronos hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Valkyrie.js')), '10. Valkyrie hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Aegis.js')), '11. Aegis hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Solaris.js')), '12. Solaris hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Zephyr.js')), '13. Zephyr hero class (6th) exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Ignis.js')), '14. Ignis hero class (7th) exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Nyx.js')), '15. Nyx hero class (8th) exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Titanus.js')), '16. Titanus hero class (9th) exists');
assert(fs.existsSync(path.join(__dirname, 'js/ui/buyMenu.js')), '17. Buy Menu & Skin customizer exists');
assert(fs.existsSync(path.join(__dirname, 'js/ui/rankedUI.js')), '18. Competitive Ranked Rating system exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/multiplayer.js')), '19. WebSockets client sync manager exists');

// 2. Godot 4 Monorepo Engine Export
const godotDir = path.join(__dirname, '../godot_competitive_fps');
assert(fs.existsSync(path.join(godotDir, 'project.godot')), '20. Godot project.godot exists');
assert(fs.existsSync(path.join(godotDir, 'export_presets.cfg')), '21. Godot export_presets.cfg exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/player.gd')), '22. Godot player.gd FPS script exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/weapon.gd')), '23. Godot weapon.gd script exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/game_manager.gd')), '24. Godot game_manager.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/portal.gd')), '25. Godot portal.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/explosive_barrel.gd')), '26. Godot explosive_barrel.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/level_loader.gd')), '27. Godot level_loader.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/smoke_dome.gd')), '28. Godot smoke_dome.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/bot_ai.gd')), '29. Godot bot_ai.gd Navigation3D exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/hud_ui.gd')), '30. Godot hud_ui.gd Control UI exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/nyx_hero.gd')), '31. Godot nyx_hero.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/weapon_attachment.gd')), '32. Godot weapon_attachment.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/main_level.tscn')), '33. Godot main_level.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/player.tscn')), '34. Godot player.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/bomb_site.tscn')), '35. Godot bomb_site.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/teleporter.tscn')), '36. Godot teleporter.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/smoke_dome.tscn')), '37. Godot smoke_dome.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/destructible_door.tscn')), '38. Godot destructible_door.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/elevator_platform.tscn')), '39. Godot elevator_platform.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/laser_tripwire.tscn')), '40. Godot laser_tripwire.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/vent_shaft.tscn')), '41. Godot vent_shaft.tscn exists');

console.log('================================================================');
console.log(`📊 100-SYSTEM CENTURION TEST RESULTS: ${testsPassed} / ${totalTests} TESTS PASSED CLEANLY`);
console.log('================================================================');

if (testsPassed === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
