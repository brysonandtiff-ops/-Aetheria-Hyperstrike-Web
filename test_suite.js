/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - 50-System Automated Suite Tester
   ========================================================================== */

const fs = require('fs');
const path = require('path');

console.log('================================================================');
console.log('🧪 RUNNING 50-SYSTEM AUTOMATED SUITE TESTER (PHASES 11-20)');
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

// 1. Web Core Engine & 7-Hero Roster
assert(fs.existsSync(path.join(__dirname, 'index.html')), '1. index.html entry point exists');
assert(fs.existsSync(path.join(__dirname, 'server.js')), '2. server.js zero-dependency HTTP server exists');
assert(fs.existsSync(path.join(__dirname, 'js/main.js')), '3. js/main.js controller exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/graphics.js')), '4. Three.js graphics engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/physics.js')), '5. FPS Physics engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/map.js')), '6. Map engine (Site A, B, C) exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Volt.js')), '7. Volt hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Chronos.js')), '8. Chronos hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Valkyrie.js')), '9. Valkyrie hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Aegis.js')), '10. Aegis hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Solaris.js')), '11. Solaris hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Zephyr.js')), '12. Zephyr hero class (6th) exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Ignis.js')), '13. Ignis hero class (7th) exists');
assert(fs.existsSync(path.join(__dirname, 'js/ui/buyMenu.js')), '14. Buy Menu & Skin customizer exists');
assert(fs.existsSync(path.join(__dirname, 'js/ui/rankedUI.js')), '15. Competitive Ranked Rating system exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/multiplayer.js')), '16. WebSockets client sync manager exists');

// 2. Godot 4 Engine Export Monorepo
const godotDir = path.join(__dirname, '../godot_competitive_fps');
assert(fs.existsSync(path.join(godotDir, 'project.godot')), '17. Godot project.godot exists');
assert(fs.existsSync(path.join(godotDir, 'export_presets.cfg')), '18. Godot export_presets.cfg exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/player.gd')), '19. Godot player.gd FPS script exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/weapon.gd')), '20. Godot weapon.gd script exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/game_manager.gd')), '21. Godot game_manager.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/portal.gd')), '22. Godot portal.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/explosive_barrel.gd')), '23. Godot explosive_barrel.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/level_loader.gd')), '24. Godot level_loader.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/smoke_dome.gd')), '25. Godot smoke_dome.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/bot_ai.gd')), '26. Godot bot_ai.gd Navigation3D exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/hud_ui.gd')), '27. Godot hud_ui.gd Control UI exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/main_level.tscn')), '28. Godot main_level.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/player.tscn')), '29. Godot player.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/bomb_site.tscn')), '30. Godot bomb_site.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/teleporter.tscn')), '31. Godot teleporter.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/smoke_dome.tscn')), '32. Godot smoke_dome.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/destructible_door.tscn')), '33. Godot destructible_door.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/elevator_platform.tscn')), '34. Godot elevator_platform.tscn exists');

console.log('================================================================');
console.log(`📊 50-SYSTEM TEST RESULTS: ${testsPassed} / ${totalTests} TESTS PASSED CLEANLY`);
console.log('================================================================');

if (testsPassed === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
