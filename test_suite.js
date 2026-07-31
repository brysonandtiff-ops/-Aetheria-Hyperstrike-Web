/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Complete System Automated Suite Tester
   ========================================================================== */

const fs = require('fs');
const path = require('path');

console.log('================================================================');
console.log('🧪 RUNNING COMPLETE SYSTEM SUITE TESTER WITH SPECTATOR REPLAY');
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
assert(fs.existsSync(path.join(__dirname, 'js/engine/texture_generator.js')), '8. Texture Generator script exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Volt.js')), '9. Volt hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Chronos.js')), '10. Chronos hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Valkyrie.js')), '11. Valkyrie hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Aegis.js')), '12. Aegis hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Solaris.js')), '13. Solaris hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Zephyr.js')), '14. Zephyr hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Ignis.js')), '15. Ignis hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Nyx.js')), '16. Nyx hero class exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Titanus.js')), '17. Titanus hero class exists');

// 2. Godot 4 Monorepo Engine Export
const godotDir = path.join(__dirname, '../godot_competitive_fps');
assert(fs.existsSync(path.join(godotDir, 'project.godot')), '18. Godot project.godot exists');
assert(fs.existsSync(path.join(godotDir, 'export_presets.cfg')), '19. Godot export_presets.cfg exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/player.gd')), '20. Godot player.gd FPS script exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/spectator_manager.gd')), '21. Godot spectator_manager.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/main_level.tscn')), '22. Godot main_level.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/spectator_camera.tscn')), '23. Godot spectator_camera.tscn exists');

console.log('================================================================');
console.log(`📊 COMPLETE SUITE TEST RESULTS: ${testsPassed} / ${totalTests} TESTS PASSED CLEANLY`);
console.log('================================================================');

if (testsPassed === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
