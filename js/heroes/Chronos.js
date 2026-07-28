/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Chronos Hero (Upgraded Meaningful Ultimate)
   ========================================================================== */

import { Hero } from './Hero.js';

export class ChronosHero extends Hero {
  constructor() {
    super('CHRONOS', 'CONTROLLER', 200, 50);
    this.cd1Max = 5.0;
    this.cd2Max = 8.0;
    this.weaponName = 'TACHYON RIFLE';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('plasma');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('bullet', eyePos.clone().addScaledVector(dir, 1), dir, 0xaa44ff);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 45);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const isHeadshot = Math.random() < 0.25;
      const dmg = hitBot.takeDamage(isHeadshot ? 70 : 35, isHeadshot);
      this.addUltCharge(isHeadshot ? 14 : 7);
      hud.showHitmarker(isHeadshot);
      hud.spawnDamageNumber(hitBot.position, dmg, isHeadshot, graphics);
      soundFX.playHitmarker(isHeadshot);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('blackhole');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();
    const targetPos = eyePos.addScaledVector(dir, 15);

    graphics.spawnShockwaveRing(targetPos, 0xaa44ff, 12);
    botManager.applyAreaDamage(targetPos, 8.0, 40, 'blue', (bot, dmg) => {
      bot.velocity.multiplyScalar(0.2); // Slow enemies
      hud.spawnDamageNumber(bot.position, dmg, false, graphics);
    });
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('warp');
    this.hp = Math.min(this.maxHp, this.hp + 60);
    physics.position.set(0, 2, 35);
    graphics.spawnParticleBurst(physics.position, 0xaa44ff, 20, 10);
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('CHRONOS');
    hud.showAnnouncement('TEMPORAL STASIS BLACK HOLE', 'PULLING & FREEZING ALL ENEMIES IN VORTEX!');

    const centerPos = new THREE.Vector3(0, 2, 0);
    graphics.spawnShockwaveRing(centerPos, 0xaa44ff, 30);

    botManager.bots.forEach(bot => {
      if (bot.team === 'red' && !bot.isDead) {
        bot.isTimeFrozen = true;
        bot.position.set(0, 3, 0); // Pull to black hole center
      }
    });

    setTimeout(() => {
      botManager.bots.forEach(bot => {
        if (bot.team === 'red') bot.isTimeFrozen = false;
      });
      this.isUltActive = false;
    }, 5000);
  }
}
