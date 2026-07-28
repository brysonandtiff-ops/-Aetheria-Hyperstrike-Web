/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Chronos (Spatial Strategist) Hero Implementation
   ========================================================================== */

import { Hero } from './Hero.js';

export class ChronosHero extends Hero {
  constructor() {
    super('CHRONOS', 'CONTROLLER', 200, 75);
    this.cd1Max = 8.0;  // Singularity Well
    this.cd2Max = 10.0; // Temporal Rewind
    this.weaponName = 'TACHYON BEAM';
    this.history = [];
  }

  updateHistory(position, hp) {
    this.history.push({ pos: position.clone(), hp: hp, timestamp: Date.now() });
    if (this.history.length > 60) this.history.shift(); // Keep ~3s history at 20fps
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('tachyon');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 60);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    if (hitBot) {
      const dmg = hitBot.takeDamage(32, false);
      this.addUltCharge(8);
      hud.showHitmarker(false);
      hud.spawnDamageNumber(hitBot.position, dmg, false, graphics);
      soundFX.playHitmarker(false);
      graphics.spawnParticleBurst(hitBot.position, 0xaa44ff, 6, 6);
    }
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('blackhole');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();
    const targetPos = eyePos.clone().addScaledVector(dir, 18);

    // Spawn singularity black hole effect
    graphics.spawnShockwaveRing(targetPos, 0xaa44ff, 12);
    graphics.spawnParticleBurst(targetPos, 0x7700ff, 25, 8);

    // Pull all enemies toward target position for 2 seconds
    const pullInterval = setInterval(() => {
      botManager.pullEnemiesToPoint(targetPos, 12.0, 15.0, 'blue');
    }, 100);

    setTimeout(() => {
      clearInterval(pullInterval);
      botManager.applyAreaDamage(targetPos, 8.0, 60, 'blue', (bot, dmg) => {
        hud.spawnDamageNumber(bot.position, dmg, false, graphics);
        this.addUltCharge(12);
      });
    }, 2000);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('rewind');
    if (this.history.length > 0) {
      const pastState = this.history[0]; // ~3 seconds ago
      physics.position.copy(pastState.pos);
      this.hp = Math.max(this.hp, pastState.hp);
      graphics.spawnParticleBurst(physics.position, 0x00f3ff, 20, 10);
    }
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('CHRONOS');
    hud.showAnnouncement('CHRONOS STASIS FIELD', 'FREEZING TIME IN SECTOR');

    const centerPos = physics.position.clone();
    graphics.spawnShockwaveRing(centerPos, 0x00f3ff, 20);

    // Freeze all enemy bots in 25m radius for 5 seconds
    const affectedBots = botManager.freezeEnemiesInArea(centerPos, 25.0, 'blue');

    setTimeout(() => {
      affectedBots.forEach(bot => bot.isTimeFrozen = false);
      this.isUltActive = false;
    }, 5000);
  }
}
