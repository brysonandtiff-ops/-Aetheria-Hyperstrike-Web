/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Aegis Hero (Upgraded Meaningful Ultimate)
   ========================================================================== */

import { Hero } from './Hero.js';

export class AegisHero extends Hero {
  constructor() {
    super('AEGIS', 'JUGGERNAUT', 300, 100);
    this.cd1Max = 6.0;  // Holographic Barrier
    this.cd2Max = 8.0;  // Rocket Barrage
    this.weaponName = 'ROCKET CANNON';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('rocket');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('rocket', eyePos.clone().addScaledVector(dir, 1), dir, 0xff3344);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 40);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(85, false);
      this.addUltCharge(15);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitBot.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
      graphics.spawnParticleBurst(hitBot.position, 0xff3344, 15, 10);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('warp');
    this.shield = Math.min(this.maxShield + 100, 200);
    graphics.spawnParticleBurst(physics.position, 0x00aaff, 20, 10);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('slam');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    for (let i = -2; i <= 2; i++) {
      const spreadDir = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), i * 0.15);
      graphics.createProjectileMesh('rocket', eyePos, spreadDir, 0xff3344);
    }

    botManager.applyAreaDamage(eyePos.addScaledVector(dir, 12), 8.0, 70, 'blue', (bot, dmg) => {
      hud.spawnDamageNumber(bot.position, dmg, false, graphics);
      this.addUltCharge(10);
    });
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('AEGIS');
    hud.showAnnouncement('NUCLEAR OVERDRIVE MECH SLAM', 'CRATER SLAM + 12 HOMING MICRO-MISSILES!');

    physics.velocity.y = 22.0; // Leap high into air

    setTimeout(() => {
      soundFX.playAbilitySound('slam');
      graphics.spawnShockwaveRing(physics.position, 0xff3344, 28);
      graphics.spawnParticleBurst(physics.position, 0xff0033, 40, 15);

      botManager.applyAreaDamage(physics.position, 16.0, 140, 'blue', (bot, dmg) => {
        bot.velocity.y = 12; // Knockup enemies
        hud.spawnDamageNumber(bot.position, dmg, true, graphics);
        soundFX.playHitmarker(true);
      });

      this.isUltActive = false;
    }, 800);
  }
}
