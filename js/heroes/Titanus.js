/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Titanus (Cybernetic Heavy) Implementation
   ========================================================================== */

import { Hero } from './Hero.js';

export class TitanusHero extends Hero {
  constructor() {
    super('TITANUS', 'JUGGERNAUT', 350, 150);
    this.cd1Max = 6.0;  // Shield Wall Barrier
    this.cd2Max = 9.0;  // Ground Slam Stun
    this.weaponName = 'HEAVY GATLING CANNON';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('plasma');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('bullet', eyePos.clone().addScaledVector(dir, 1), dir, 0xffaa00);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 40);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(42, false);
      this.addUltCharge(10);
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
    this.shield = Math.min(this.maxShield + 100, 250);
    graphics.spawnParticleBurst(physics.position, 0xffaa00, 20, 10);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('slam');
    const targetPos = physics.position.clone().addScaledVector(physics.getForwardVector(), 8);

    graphics.spawnShockwaveRing(targetPos, 0xffaa00, 14);
    botManager.applyAreaDamage(targetPos, 9.0, 80, 'blue', (bot, dmg) => {
      bot.velocity.y = 8;
      hud.spawnDamageNumber(bot.position, dmg, true, graphics);
    });
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('TITANUS');
    hud.showAnnouncement('FORTRESS MODE OVERDRIVE', '500 HP SHIELD + UNLIMITED AMMO GATLING BARRAGE!');

    this.shield = 250;
    graphics.spawnShockwaveRing(physics.position, 0xffff00, 30);

    setTimeout(() => {
      this.isUltActive = false;
    }, 10000);
  }
}
