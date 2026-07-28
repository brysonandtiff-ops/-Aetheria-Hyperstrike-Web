/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Valkyrie Hero (Upgraded Meaningful Ultimate)
   ========================================================================== */

import { Hero } from './Hero.js';

export class ValkyrieHero extends Hero {
  constructor() {
    super('VALKYRIE', 'SUPPORT', 200, 25);
    this.cd1Max = 3.0;  // Hyper-Wings Flight
    this.cd2Max = 6.0;  // Nanite Shield
    this.weaponName = 'PHOTON BLASTER';
    this.isFlyingMode = false;
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('laser');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    graphics.createProjectileMesh('laser', eyePos.clone().addScaledVector(dir, 1), dir, 0x00ffaa);

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 45);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const isHeadshot = Math.random() < 0.2;
      const dmg = hitBot.takeDamage(isHeadshot ? 64 : 32, isHeadshot);
      this.addUltCharge(isHeadshot ? 12 : 6);
      hud.showHitmarker(isHeadshot);
      hud.spawnDamageNumber(hitBot.position, dmg, isHeadshot, graphics);
      soundFX.playHitmarker(isHeadshot);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('flight');
    this.isFlyingMode = !this.isFlyingMode;
    physics.velocity.y = 12.0;
    hud.showAnnouncement('HYPER-WINGS FLIGHT', this.isFlyingMode ? '3D FLIGHT ACTIVATED [SPACE / C]' : 'FLIGHT LANDED');
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('warp');
    this.shield = Math.min(this.maxShield + 50, 100);
    graphics.spawnParticleBurst(physics.position, 0x00ffaa, 15, 8);
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('VALKYRIE');
    hud.showAnnouncement('SUPERNOVA ASCENSION', 'FULL SQUAD HP RESTORED + DAMAGE BOOST + FLIGHT!');

    this.hp = this.maxHp;
    this.shield = this.maxShield;
    this.isFlyingMode = true;
    physics.velocity.y = 16.0;

    graphics.spawnShockwaveRing(physics.position, 0x00ffaa, 25);
    graphics.spawnParticleBurst(physics.position, 0x00ffaa, 30, 12);

    setTimeout(() => {
      this.isUltActive = false;
      this.isFlyingMode = false;
    }, 10000);
  }
}
