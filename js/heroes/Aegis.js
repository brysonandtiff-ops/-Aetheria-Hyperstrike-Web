/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Aegis-Prime (Fortress Vanguard) Implementation
   ========================================================================== */

import { Hero } from './Hero.js';

export class AegisHero extends Hero {
  constructor() {
    super('AEGIS-PRIME', 'JUGGERNAUT', 500, 200);
    this.cd1Max = 7.0;  // Graviton Slam
    this.cd2Max = 9.0;  // Titan Fortify
    this.weaponName = 'HEAVY ROCKET CANNON';

    this.isShieldDeployed = false;
    this.shieldHp = 3000;
    this.maxShieldHp = 3000;
  }

  usePrimaryFire(physics, graphics, soundFX, botManager, hud) {
    if (this.isDead || this.isStunned || this.isTimeFrozen) return;

    soundFX.playGunshot('rocket');
    const eyePos = physics.camera.position.clone();
    const dir = physics.getForwardVector();

    // Spawn 3D Rocket mesh
    const rocketMesh = graphics.createProjectileMesh('rocket', eyePos.clone().addScaledVector(dir, 1), dir);

    // Calculate impact point
    const raycaster = new THREE.Raycaster(eyePos, dir, 0, 80);
    const hitBot = botManager.checkRaycastHit(raycaster, 'blue');
    const targetPos = hitBot ? hitBot.position.clone() : eyePos.clone().addScaledVector(dir, 40);

    // Splash damage explosion
    graphics.spawnParticleBurst(targetPos, 0xff3344, 20, 12);
    graphics.spawnShockwaveRing(targetPos, 0xff8800, 5);

    botManager.applyAreaDamage(targetPos, 5.0, 65, 'blue', (bot, dmg) => {
      hud.spawnDamageNumber(bot.position, dmg, false, graphics);
      this.addUltCharge(14);
      soundFX.playHitmarker(false);
    });
  }

  useSecondaryFire(isPressed) {
    this.isShieldDeployed = isPressed && this.shieldHp > 0;
  }

  useAbility1(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility1()) return;
    this.cd1Current = this.cd1Max;

    soundFX.playAbilitySound('slam');
    // Leap 30ft upward and forward
    const dir = physics.getForwardVector();
    physics.velocity.copy(dir.multiplyScalar(18.0));
    physics.velocity.y = 16.0;

    // Slam shockwave upon landing after 0.75s
    setTimeout(() => {
      const landPos = physics.position.clone();
      soundFX.playAbilitySound('slam');
      graphics.spawnShockwaveRing(landPos, 0xff0055, 14);
      graphics.spawnParticleBurst(landPos, 0xffd700, 30, 14);

      botManager.applyAreaDamage(landPos, 8.0, 95, 'blue', (bot, dmg) => {
        bot.velocity.y = 10; // Knockup effect
        hud.spawnDamageNumber(bot.position, dmg, true, graphics);
        this.addUltCharge(18);
        soundFX.playHitmarker(true);
      });
    }, 750);
  }

  useAbility2(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseAbility2()) return;
    this.cd2Current = this.cd2Max;

    soundFX.playAbilitySound('slam');
    this.shield = Math.min(this.maxShield + 150, this.shield + 150);
    graphics.spawnParticleBurst(physics.position, 0x00f3ff, 15, 8);
  }

  useUltimate(physics, graphics, soundFX, botManager, hud) {
    if (!this.canUseUltimate()) return;
    this.ultPercent = 0;
    this.isUltActive = true;

    soundFX.playUltimateVoice('AEGIS');
    hud.showAnnouncement('NUCLEAR OVERDRIVE', 'HOMING MICRO-MISSILE BARRAGE');

    const centerPos = physics.position.clone();
    graphics.spawnShockwaveRing(centerPos, 0xff0055, 25);

    // Launch barrage of micro missiles for 6 seconds
    let count = 0;
    const interval = setInterval(() => {
      count++;
      soundFX.playGunshot('rocket');
      botManager.applyAreaDamage(physics.position, 20.0, 35, 'blue', (bot, dmg) => {
        hud.spawnDamageNumber(bot.position, dmg, false, graphics);
        graphics.spawnParticleBurst(bot.position, 0xff3344, 10, 10);
      });

      if (count >= 12) {
        clearInterval(interval);
        this.isUltActive = false;
      }
    }, 500);
  }
}
