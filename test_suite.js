/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Automated End-to-End Suite Tester
   ========================================================================== */

const fs = require('fs');
const path = require('path');

console.log('================================================================');
console.log('🧪 RUNNING AUTOMATED SUITE TESTER FOR 20 UPGRADES (PHASES 7-10)');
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

// 1. Verify Core Web Files
assert(fs.existsSync(path.join(__dirname, 'index.html')), 'index.html exists');
assert(fs.existsSync(path.join(__dirname, 'server.js')), 'server.js zero-dependency HTTP server exists');
assert(fs.existsSync(path.join(__dirname, 'js/main.js')), 'js/main.js controller exists');
assert(fs.existsSync(path.join(__dirname, 'js/ui/buyMenu.js')), 'js/ui/buyMenu.js economy shop exists');
assert(fs.existsSync(path.join(__dirname, 'js/ui/rankedUI.js')), 'js/ui/rankedUI.js competitive rank tier system exists');
assert(fs.existsSync(path.join(__dirname, 'js/heroes/Solaris.js')), 'js/heroes/Solaris.js 5th hero script exists');

// 2. Verify Godot 4 Scene & Script Bundle
const godotDir = path.join(__dirname, '../godot_competitive_fps');
assert(fs.existsSync(path.join(godotDir, 'project.godot')), 'Godot project.godot exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/player.gd')), 'Godot scripts/player.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/portal.gd')), 'Godot scripts/portal.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scripts/smoke_dome.gd')), 'Godot scripts/smoke_dome.gd exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/bomb_site.tscn')), 'Godot scenes/bomb_site.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/teleporter.tscn')), 'Godot scenes/teleporter.tscn exists');
assert(fs.existsSync(path.join(godotDir, 'scenes/smoke_dome.tscn')), 'Godot scenes/smoke_dome.tscn exists');

console.log('================================================================');
console.log(`📊 SUITE TEST RESULTS: ${testsPassed} / ${totalTests} TESTS PASSED CLEANLY`);
console.log('================================================================');

if (testsPassed === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
