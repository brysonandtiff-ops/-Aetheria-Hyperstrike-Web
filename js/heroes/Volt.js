/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Volt Hero (Upgraded Meaningful Ultimate)
   ========================================================================== */

import { Hero } from './Hero.js';

export class VoltHero extends Hero {
  constructor() {
    super('VOLT', 'DUELIST', 200, 25);
    this.cd1Max = 4.0;
    this.cd2Max = 6.0;
    this.weaponName = 'PLASMA KATANA';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('katana');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    const color = this.isUltActive ? 0xffd700 : 0x00f3ff;
    graphics.createProjectileMesh('slash', eyePos.clone().addScaledVector(dir, 1), dir, color);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, this.isUltActive ? 50 : 35);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmgAmount = this.isUltActive ? 95 : 45;
      const isHeadshot = Math.random() < 0.35;
      const finalDmg = hitBot.takeDamage(isHeadshot ? dmgAmount * 2 : dmgAmount, isHeadshot);

      this.addUltCharge(isHeadshot ? 15 : 8);
      hud.showHitmarker(isHeadshot);
      hud.spawnDamageNumber(hitBot.position, finalDmg, isHeadshot, graphics);
      soundFX.playHitmarker(isHeadshot);
      graphics.spawnParticleBurst(hitBot.position, color, 12, 10);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('warp');
    const dir = physics.getForwardVector();
    const startPos = physics.position.clone();

    physics.position.addScaledVector(dir, 14);
    physics.resolveCollisions();

    graphics.spawnParticleBurst(startPos, 0x00f3ff, 15, 8);
    graphics.spawnParticleBurst(physics.position, 0x00f3ff, 20, 12);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('shuriken');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('bullet', eyePos, dir, 0x00f3ff);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 40);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(60, false);
      this.addUltCharge(10);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitBot.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
    }
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('VOLT');
    hud.showAnnouncement('OVERCLOCK BLADE DANCE', '100% ATTACK SPEED + 2.0x SPEED + 95 DMG SLASHES!');

    physics.moveSpeed = 28.0; // Double movement speed
    const pos = physics.position.clone();
    graphics.spawnShockwaveRing(pos, 0xffd700, 20);

    setTimeout(() => {
      this.isUltActive = false;
      physics.moveSpeed = 14.0;
    }, 8000);
  }
}
