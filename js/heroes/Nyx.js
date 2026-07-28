/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Nyx (Shadow Infiltrator) Implementation
   ========================================================================== */

import { Hero } from './Hero.js';

export class NyxHero extends Hero {
  constructor() {
    super('NYX', 'INFILTRATOR', 175, 25);
    this.cd1Max = 5.0;  // Shadow Step Teleport
    this.cd2Max = 7.0;  // Decoy Clone
    this.weaponName = 'VOID DAGGER';
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('katana');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('slash', eyePos.clone().addScaledVector(dir, 1), dir, 0xaa00ff);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 35);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const isHeadshot = Math.random() < 0.4;
      const dmg = hitBot.takeDamage(isHeadshot ? 110 : 55, isHeadshot);
      this.addUltCharge(isHeadshot ? 16 : 8);
      hud.showHitmarker(isHeadshot);
      hud.spawnDamageNumber(hitBot.position, dmg, isHeadshot, graphics);
      soundFX.playHitmarker(isHeadshot);
      graphics.spawnParticleBurst(hitBot.position, 0xaa00ff, 12, 10);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('warp');
    const dir = physics.getForwardVector();
    physics.position.addScaledVector(dir, 18);
    physics.resolveCollisions();
    graphics.spawnParticleBurst(physics.position, 0xaa00ff, 25, 12);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('shuriken');
    hud.showAnnouncement('SHADOW DECOY CLONE', 'DEPLOYED DECOY DISTRACTING BOT TARGETING');
    graphics.spawnParticleBurst(physics.position, 0xaa00ff, 15, 8);
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('NYX');
    hud.showAnnouncement('SHADOW REALM DOMAIN', 'INVISIBILITY + 110 DMG CRITICAL VOID SLASHES!');

    graphics.spawnShockwaveRing(physics.position, 0xaa00ff, 24);

    setTimeout(() => {
      this.isUltActive = false;
    }, 7000);
  }
}
