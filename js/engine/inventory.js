/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Inventory, Loot & Progression Engine (Phase 8)
   ========================================================================== */

export const Rarity = {
  COMMON: { name: 'COMMON', color: '#aaaaaa' },
  RARE: { name: 'RARE', color: '#00a2ff' },
  EPIC: { name: 'EPIC', color: '#aa44ff' },
  LEGENDARY: { name: 'LEGENDARY', color: '#ffd700' }
};

export class InventoryEngine {
  constructor() {
    this.xp = 0;
    this.level = 1;
    this.skillPoints = 0;
    this.cyberCores = 150;

    this.items = [
      { id: 'vandal_prime', name: 'VANDAL PRIME RIFLE', rarity: Rarity.LEGENDARY, type: 'WEAPON', damageBonus: 25 },
      { id: 'nano_armor', name: 'NANO SHIELD ARMOR', rarity: Rarity.EPIC, type: 'ARMOR', shieldBonus: 50 },
      { id: 'health_injector', name: 'MED-KIT INJECTOR', rarity: Rarity.RARE, type: 'CONSUMABLE', healAmount: 75 }
    ];

    this.skillTree = {
      attackPowerLevel: 1,
      movementSpeedLevel: 1,
      cooldownReductionLevel: 1
    };

    this.loadFromStorage();
  }

  addXP(amount, soundFX, hud) {
    this.xp += amount;
    const requiredXP = this.level * 100;

    if (this.xp >= requiredXP) {
      this.xp -= requiredXP;
      this.level++;
      this.skillPoints += 2;
      this.cyberCores += 100;
      soundFX.speakVoice(`LEVEL UP! REACHED LEVEL ${this.level}`);
      hud.showAnnouncement('LEVEL UP!', `REACHED LEVEL ${this.level} (+2 SKILL POINTS)`);
    }
    this.saveToStorage();
  }

  addItem(item) {
    this.items.push(item);
    this.saveToStorage();
  }

  upgradeSkill(skillName, soundFX) {
    if (this.skillPoints > 0 && this.skillTree[skillName] !== undefined) {
      this.skillPoints--;
      this.skillTree[skillName]++;
      soundFX.playVictoryFanfare();
      this.saveToStorage();
      return true;
    }
    return false;
  }

  saveToStorage() {
    try {
      const data = {
        xp: this.xp,
        level: this.level,
        skillPoints: this.skillPoints,
        cyberCores: this.cyberCores,
        items: this.items,
        skillTree: this.skillTree
      };
      localStorage.setItem('hyperstrike_progression', JSON.stringify(data));
    } catch (e) {}
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem('hyperstrike_progression');
      if (raw) {
        const data = JSON.parse(raw);
        this.xp = data.xp || 0;
        this.level = data.level || 1;
        this.skillPoints = data.skillPoints || 0;
        this.cyberCores = data.cyberCores || 150;
        this.items = data.items || this.items;
        this.skillTree = data.skillTree || this.skillTree;
      }
    } catch (e) {}
  }
}
