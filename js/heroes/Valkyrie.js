/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Valkyrie Prime (Bio-Photonic Medic) Implementation
   ========================================================================== */

import { Hero } from './Hero.js';

export class ValkyrieHero extends Hero {
  constructor() {
    super('VALKYRIE PRIME', 'SUPPORT', 200, 50);
    this.cd1Max = 4.0;  // Hyper-Wings Flight
    this.cd2Max = 7.0;  // Nanite Aegis
    this.weaponName = 'PHOTON BEAM & BLASTER';
    this.isFlyingMode = false;
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('plasma');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    // Check hit on friendly bots to heal
    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 40);
    const hitFriendly = botManager.checkRaycastHit(raycaster, 'red'); // friendly team is 'blue', so search squad
    const hitEnemy = botManager.checkRaycastHit(raycaster, 'blue');

    if (hitEnemy) {
      const dmg = hitEnemy.takeDamage(35, false);
      this.addUltCharge(10);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitEnemy.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
      graphics.spawnParticleBurst(hitEnemy.position, 0x00ff88, 8, 8);
    } else {
      // Heal friendly squadmates in range
      const allies = botManager.getSquadmatesInRange(physics.position, 15.0, 'blue');
      allies.forEach(ally => {
        ally.heal(25);
        this.addUltCharge(8);
        graphics.spawnParticleBurst(ally.position, 0x00ff88, 4, 4);
      });
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('flight');
    const dir = physics.getForwardVector();
    physics.velocity.copy(dir.multiplyScalar(22.0));
    physics.velocity.y = 12.0; // Launch upward
    this.isFlyingMode = true;

    graphics.spawnParticleBurst(physics.position, 0x00ffaa, 15, 8);
    setTimeout(() => { this.isFlyingMode = false; }, 3000);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('flight');
    // Shield self and nearby allies
    this.shield = Math.min(this.maxShield + 100, this.shield + 100);
    const allies = botManager.getSquadmatesInRange(physics.position, 12.0, 'blue');
    allies.forEach(ally => {
      ally.shield = Math.min(ally.maxShield + 100, ally.shield + 100);
      graphics.spawnParticleBurst(ally.position, 0x00f3ff, 10, 6);
    });
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('VALKYRIE');
    hud.showAnnouncement('SUPERNOVA ASCENSION', 'CELESTIAL HEALING SURGE');

    // Launch player into sky & trigger golden supernova heal
    physics.velocity.y = 20.0;
    const centerPos = physics.position.clone();

    graphics.spawnShockwaveRing(centerPos, 0x00ffaa, 30);
    graphics.spawnParticleBurst(centerPos, 0xffd700, 40, 15);

    // Fully heal player and all squadmates + 3s invulnerability
    this.hp = this.maxHp;
    this.isInvulnerable = true;

    const allies = botManager.getSquadmatesInRange(centerPos, 35.0, 'blue');
    allies.forEach(ally => {
      ally.hp = ally.maxHp;
      ally.isInvulnerable = true;
    });

    setTimeout(() => {
      this.isInvulnerable = false;
      allies.forEach(ally => ally.isInvulnerable = false);
      this.isUltActive = false;
    }, 4000);
  }
}
