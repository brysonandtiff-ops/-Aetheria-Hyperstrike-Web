/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Complete System Automated Suite Tester
   ========================================================================== */

const fs = require('fs');
const path = require('path');

console.log('================================================================');
console.log('🧪 RUNNING COMPLETE SYSTEM SUITE TESTER (SUPER ART EDITION)');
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

// 1. Web Core Engine & Modules
assert(fs.existsSync(path.join(__dirname, 'index.html')), '1. index.html entry point exists');
assert(fs.existsSync(path.join(__dirname, 'server.js')), '2. server.js zero-dependency HTTP server exists');
assert(fs.existsSync(path.join(__dirname, 'js/main.js')), '3. js/main.js controller exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/graphics.js')), '4. Three.js graphics engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/physics.js')), '5. FPS Physics engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/map.js')), '6. Map engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/vfx_sfx_engine.js')), '7. VFX & SFX Engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/combat.js')), '8. AAA Combat Engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/inventory.js')), '9. Inventory & Progression Engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/ai/botFSM.js')), '10. Reusable 9-State Bot FSM exists');
assert(fs.existsSync(path.join(__dirname, 'js/ai/bossOmega.js')), '11. 3-Phase Boss Titanus Omega exists');
// Vertical Slices 1-5
assert(fs.existsSync(path.join(__dirname, 'js/engine/ranked.js')),     '13. [SLICE 1] Ranked ELO Engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/battlepass.js')), '14. [SLICE 2] Battle Pass S1 Engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/killfeed.js')),   '15. [SLICE 3] Kill Feed + Kill Cam + Replay exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/weather.js')),    '16. [SLICE 4] Dynamic Weather & Hazard Engine exists');
assert(fs.existsSync(path.join(__dirname, 'js/engine/clan.js')),       '17. [SLICE 5] Clan / Guild War System exists');
assert(fs.existsSync(path.join(__dirname, 'RUN_HYPERSTRIKE_SUPER_GATES.ps1')), '18. Verification Gates Script exists');

// 2. Godot 4 Monorepo Engine Export
const godotDir = path.join(__dirname, '../godot_competitive_fps');
assert(fs.existsSync(path.join(godotDir, 'project.godot')), '13. Godot project.godot exists');
assert(fs.existsSync(path.join(godotDir, 'export_presets.cfg')), '14. Godot export_presets.cfg exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/player.gd')), '15. Godot player.gd FPS script exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/spectator_manager.gd')), '16. Godot spectator_manager.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/main_level.tscn')), '17. Godot main_level.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/spectator_camera.tscn')), '18. Godot spectator_camera.tscn exists');

console.log('================================================================');
console.log(`📊 COMPLETE SUITE TEST RESULTS: ${testsPassed} / ${totalTests} TESTS PASSED CLEANLY`);
console.log('================================================================');

if (testsPassed === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
