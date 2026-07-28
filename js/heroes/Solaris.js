/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Solaris Hero (Upgraded Meaningful Ultimate)
   ========================================================================== */

import { Hero } from './Hero.js';

export class SolarisHero extends Hero {
  constructor() {
    super('SOLARIS', 'ELEMENTALIST', 200, 25);
    this.cd1Max = 4.0;  // Sunstep Flash-Dash
    this.cd2Max = 7.0;  // Prism Laser Wall
    this.weaponName = 'SUNFLARE BEAM';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('laser');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('laser', eyePos.clone().addScaledVector(dir, 1), dir, 0xffaa00);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 45);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const isHeadshot = Math.random() < 0.3;
      const dmg = hitBot.takeDamage(isHeadshot ? 80 : 40, isHeadshot);
      this.addUltCharge(isHeadshot ? 14 : 7);
      hud.showHitmarker(isHeadshot);
      hud.spawnDamageNumber(hitBot.position, dmg, isHeadshot, graphics);
      soundFX.playHitmarker(isHeadshot);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('warp');
    const dir = physics.getForwardVector();
    physics.position.addScaledVector(dir, 16);
    physics.resolveCollisions();
    graphics.spawnParticleBurst(physics.position, 0xffaa00, 20, 10);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('shuriken');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();
    const targetPos = eyePos.addScaledVector(dir, 12);

    graphics.spawnShockwaveRing(targetPos, 0xffaa00, 10);
    botManager.applyAreaDamage(targetPos, 6.0, 50, 'blue', (bot, dmg) => {
      hud.spawnDamageNumber(bot.position, dmg, false, graphics);
    });
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('SOLARIS');
    hud.showAnnouncement('SOL INVICTUS ORBITAL BEAM', 'SUMMONING MASSIVE GOLDEN ORBITAL LASER STRIKE!');

    const targetPos = physics.position.clone().addScaledVector(physics.getForwardVector(), 18);
    graphics.spawnShockwaveRing(targetPos, 0xffd700, 32);

    let count = 0;
    const interval = setInterval(() => {
      count++;
      graphics.spawnParticleBurst(targetPos, 0xffff00, 20, 12);

      botManager.applyAreaDamage(targetPos, 14.0, 60, 'blue', (bot, dmg) => {
        hud.spawnDamageNumber(bot.position, dmg, true, graphics);
        soundFX.playHitmarker(true);
      });

      if (count >= 8) {
        clearInterval(interval);
        this.isUltActive = false;
      }
    }, 350);
  }
}
