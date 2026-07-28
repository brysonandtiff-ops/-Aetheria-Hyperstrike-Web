/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Solaris (Radiant Elementalist) Implementation
   ========================================================================== */

import { Hero } from './Hero.js';

export class SolarisHero extends Hero {
  constructor() {
    super('SOLARIS', 'ELEMENTALIST', 225, 50);
    this.cd1Max = 6.0;  // Sunstep Dash
    this.cd2Max = 9.0;  // Prism Laser Wall
    this.weaponName = 'SUNFLARE BEAM';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('laser');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    // Spawn 3D solar beam tracer
    graphics.createProjectileMesh('laser', eyePos.clone().addScaledVector(dir, 1), dir, 0xffaa00);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 50);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(42, false);
      this.addUltCharge(11);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitBot.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
      graphics.spawnParticleBurst(hitBot.position, 0xffaa00, 10, 8);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('warp');
    const startPos = physics.position.clone();
    const dir = physics.getForwardVector();

    // Blinding Sunstep flash at start
    graphics.spawnShockwaveRing(startPos, 0xffff00, 10);
    graphics.spawnParticleBurst(startPos, 0xffaa00, 25, 12);

    // Warp forward 12m
    physics.position.addScaledVector(dir, 12);
    physics.resolveCollisions();

    // Blind & damage nearby enemies at start position
    botManager.applyAreaDamage(startPos, 6.0, 50, 'blue', (bot, dmg) => {
      hud.spawnDamageNumber(bot.position, dmg, false, graphics);
      this.addUltCharge(10);
    });
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('flight');
    const pos = physics.position.clone();
    const dir = physics.getForwardVector();
    const wallPos = pos.clone().addScaledVector(dir, 5);

    // Spawn Prism Laser Wall effect
    graphics.spawnShockwaveRing(wallPos, 0xff8800, 12);
    graphics.spawnParticleBurst(wallPos, 0xffff00, 20, 8);

    // Burn enemies standing near prism wall
    botManager.applyAreaDamage(wallPos, 8.0, 70, 'blue', (bot, dmg) => {
      hud.spawnDamageNumber(bot.position, dmg, true, graphics);
      this.addUltCharge(12);
    });
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('SOLARIS');
    hud.showAnnouncement('SOL INVICTUS', 'ORBITAL SOLAR BEAM DESTRUCTION');

    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();
    const targetPos = eyePos.clone().addScaledVector(dir, 15);
    targetPos.y = 0;

    // Giant vertical orbital sunbeam ring
    graphics.spawnShockwaveRing(targetPos, 0xffff00, 16);
    graphics.spawnParticleBurst(targetPos, 0xff5500, 45, 16);

    let ticks = 0;
    const interval = setInterval(() => {
      ticks++;
      graphics.spawnShockwaveRing(targetPos, 0xff8800, 16);
      botManager.applyAreaDamage(targetPos, 15.0, 45, 'blue', (bot, dmg) => {
        hud.spawnDamageNumber(bot.position, dmg, true, graphics);
        soundFX.playHitmarker(true);
      });

      if (ticks >= 8) {
        clearInterval(interval);
        this.isUltActive = false;
      }
    }, 300);
  }
}
