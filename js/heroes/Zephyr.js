/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Zephyr Hero (Upgraded Meaningful Ultimate)
   ========================================================================== */

import { Hero } from './Hero.js';

export class ZephyrHero extends Hero {
  constructor() {
    super('ZEPHYR', 'DUELIST', 200, 25);
    this.cd1Max = 4.0;
    this.cd2Max = 6.0;
    this.weaponName = 'WIND BLADE ARC';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('laser');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('slash', eyePos.clone().addScaledVector(dir, 1), dir, 0x00ffcc);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 45);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(48, false);
      this.addUltCharge(12);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitBot.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
      graphics.spawnParticleBurst(hitBot.position, 0x00ffcc, 10, 8);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('warp');
    const dir = physics.getForwardVector();
    physics.position.addScaledVector(dir, 16);
    physics.resolveCollisions();
    graphics.spawnParticleBurst(physics.position, 0x00ffcc, 20, 10);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('flight');
    physics.velocity.y = 18.0;
    physics.isGrounded = false;
    graphics.spawnShockwaveRing(physics.position, 0x00ffcc, 8);
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('ZEPHYR');
    hud.showAnnouncement('RAGING HYPER TORNADO VORTEX', 'SPINNING ALL ENEMIES INTO MID-AIR CYCLONE!');

    const pos = physics.position.clone();
    graphics.spawnShockwaveRing(pos, 0x00ffcc, 26);

    let count = 0;
    const interval = setInterval(() => {
      count++;
      botManager.applyAreaDamage(pos, 22.0, 55, 'blue', (bot, dmg) => {
        bot.velocity.y = 14; // Lift into air cyclone
        hud.spawnDamageNumber(bot.position, dmg, true, graphics);
        soundFX.playHitmarker(true);
      });

      if (count >= 7) {
        clearInterval(interval);
        this.isUltActive = false;
      }
    }, 350);
  }
}
