/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Base Hero Class
   ========================================================================== */

export class Hero {
  constructor(name, role, maxHp, maxShield = 0) {
    this.name = name;
    this.role = role;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.maxShield = maxShield;
    this.shield = maxShield;

    this.ultPercent = 0; // 0 to 100
    this.isUltActive = false;

    // Ability Cooldowns (in seconds)
    this.cd1Max = 6.0;
    this.cd1Current = 0;

    this.cd2Max = 10.0;
    this.cd2Current = 0;

    // Status Flags
    this.isDead = false;
    this.isStunned = false;
    this.isInvulnerable = false;
    this.isTimeFrozen = false;
  }

  takeDamage(amount, soundEngine) {
    if (this.isInvulnerable || this.isDead) return 0;

    let remainingDmg = amount;
    // Deplete shield first
    if (this.shield > 0) {
      if (this.shield >= remainingDmg) {
        this.shield -= remainingDmg;
        remainingDmg = 0;
      } else {
        remainingDmg -= this.shield;
        this.shield = 0;
      }
    }

    this.hp = Math.max(0, this.hp - remainingDmg);

    if (this.hp <= 0) {
      this.isDead = true;
    }
    return amount;
  }

  heal(amount) {
    if (this.isDead) return;
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  addUltCharge(amount) {
    if (this.isUltActive) return;
    this.ultPercent = Math.min(100, this.ultPercent + amount);
  }

  updateCooldowns(delta) {
    if (this.cd1Current > 0) {
      this.cd1Current = Math.max(0, this.cd1Current - delta);
    }
    if (this.cd2Current > 0) {
      this.cd2Current = Math.max(0, this.cd2Current - delta);
    }
  }

  canUseAbility1() {
    return !this.isDead && !this.isStunned && !this.isTimeFrozen && this.cd1Current <= 0;
  }

  canUseAbility2() {
    return !this.isDead && !this.isStunned && !this.isTimeFrozen && this.cd2Current <= 0;
  }

  canUseUltimate() {
    return !this.isDead && !this.isStunned && !this.isTimeFrozen && this.ultPercent >= 100 && !this.isUltActive;
  }
}
