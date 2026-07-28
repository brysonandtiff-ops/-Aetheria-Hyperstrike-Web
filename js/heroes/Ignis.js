/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Ignis Hero (Upgraded Meaningful Ultimate)
   ========================================================================== */

import { Hero } from './Hero.js';

export class IgnisHero extends Hero {
  constructor() {
    super('IGNIS', 'ELEMENTALIST', 250, 50);
    this.cd1Max = 5.0;  // Fireball Splash
    this.cd2Max = 8.0;  // Molten Shield
    this.weaponName = 'FLAMETHROWER BEAM';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('plasma');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('laser', eyePos.clone().addScaledVector(dir, 1), dir, 0xff3300);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 40);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(40, false);
      this.addUltCharge(10);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitBot.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
      graphics.spawnParticleBurst(hitBot.position, 0xff5500, 10, 8);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('slam');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();
    const targetPos = eyePos.clone().addScaledVector(dir, 14);

    graphics.spawnShockwaveRing(targetPos, 0xff3300, 10);
    graphics.spawnParticleBurst(targetPos, 0xff7700, 25, 12);

    botManager.applyAreaDamage(targetPos, 7.0, 75, 'blue', (bot, dmg) => {
      hud.spawnDamageNumber(bot.position, dmg, true, graphics);
      this.addUltCharge(14);
    });
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('flight');
    this.shield = Math.min(this.maxShield + 75, this.shield + 75);
    graphics.spawnParticleBurst(physics.position, 0xff5500, 15, 8);
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('IGNIS');
    hud.showAnnouncement('CATACLYSMIC HELLFIRE INFERNO', 'ERUPTING MAGMA PILLARS BURNING ENEMY ARMOR!');

    const pos = physics.position.clone();
    graphics.spawnShockwaveRing(pos, 0xff1100, 28);

    let ticks = 0;
    const interval = setInterval(() => {
      ticks++;
      graphics.spawnParticleBurst(pos, 0xff3300, 25, 15);

      botManager.applyAreaDamage(pos, 22.0, 50, 'blue', (bot, dmg) => {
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
