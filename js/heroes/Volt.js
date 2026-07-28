/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Volt (Kinetic Assassin) Hero Implementation
   ========================================================================== */

import { Hero } from './Hero.js';

export class VoltHero extends Hero {
  constructor() {
    super('VOLT', 'DUELIST', 250, 0);
    this.cd1Max = 5.0;  // Phase Warp
    this.cd2Max = 8.0;  // Arc Shuriken
    this.weaponName = 'PLASMA KATANA';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('laser');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    // Spawn 3D crescent energy arc
    const projectile = graphics.createProjectileMesh('slash', eyePos.clone().addScaledVector(dir, 1), dir, 0xffd700);

    // Raycast hit check
    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 40);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(45, false);
      this.addUltCharge(12);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitBot.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
      graphics.spawnParticleBurst(hitBot.position, 0xffd700, 8, 8);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('warp');
    const startPos = physics.position.clone();
    const dir = physics.getForwardVector();

    // Spawn decoy clone explosion mesh at start position
    graphics.spawnParticleBurst(startPos, 0x00f3ff, 20, 12);

    // Teleport forward 15 meters
    physics.position.addScaledVector(dir, 15);
    physics.resolveCollisions();

    // Explode decoy after 1 second dealing splash damage
    setTimeout(() => {
      graphics.spawnShockwaveRing(startPos, 0x00f3ff, 8);
      botManager.applyAreaDamage(startPos, 7.0, 80, 'blue', (bot, dmg) => {
        hud.spawnDamageNumber(bot.position, dmg, true, graphics);
        this.addUltCharge(15);
      });
    }, 800);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('warp');
    const pos = physics.position.clone();
    const dir = physics.getForwardVector();

    // Find up to 4 nearby enemy targets
    const enemies = botManager.getEnemiesInRange(pos, 25.0, 'blue');
    enemies.slice(0, 4).forEach((bot, idx) => {
      setTimeout(() => {
        const dmg = bot.takeDamage(55, false);
        this.addUltCharge(10);
        hud.spawnDamageNumber(bot.position, dmg, false, graphics);
        graphics.spawnParticleBurst(bot.position, 0xffd700, 12, 10);
        soundFX.playHitmarker(false);
      }, idx * 150);
    });
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('VOLT');
    hud.showAnnouncement('OVERCLOCK BLADE DANCE', 'STRIKING ALL TARGETS IN RANGE');

    const pos = physics.position.clone();
    const targets = botManager.getEnemiesInRange(pos, 30.0, 'blue');

    let strikeCount = 0;
    const interval = setInterval(() => {
      strikeCount++;
      targets.forEach(bot => {
        if (!bot.isDead) {
          const dmg = bot.takeDamage(75, true);
          hud.spawnDamageNumber(bot.position, dmg, true, graphics);
          graphics.spawnParticleBurst(bot.position, 0xffd700, 15, 14);
          graphics.spawnShockwaveRing(bot.position, 0xff0055, 4);
          soundFX.playHitmarker(true);
        }
      });

      if (strikeCount >= 3) {
        clearInterval(interval);
        this.isUltActive = false;
      }
    }, 250);
  }
}
