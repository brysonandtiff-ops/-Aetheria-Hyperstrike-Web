/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Master Controller (Super Art Release)
   ========================================================================== */

import { SoundFX } from './audio/soundFX.js';
import { GraphicsEngine } from './engine/graphics.js';
import { MapEngine } from './engine/map.js';
import { PhysicsEngine } from './engine/physics.js';
import { VFXSFXEngine } from './engine/vfx_sfx_engine.js';
import { CombatEngine } from './engine/combat.js';
import { InventoryEngine } from './engine/inventory.js';
import { BossTitanusOmega } from './ai/bossOmega.js';
import { TextureGenerator } from './engine/texture_generator.js';
import { VoltHero } from './heroes/Volt.js';
import { ChronosHero } from './heroes/Chronos.js';
import { ValkyrieHero } from './heroes/Valkyrie.js';
import { AegisHero } from './heroes/Aegis.js';
import { SolarisHero } from './heroes/Solaris.js';
import { ZephyrHero } from './heroes/Zephyr.js';
import { IgnisHero } from './heroes/Ignis.js';
import { NyxHero } from './heroes/Nyx.js';
import { TitanusHero } from './heroes/Titanus.js';
import { BotManager } from './ai/botManager.js';
import { HUDManager } from './ui/hud.js';
import { MenuManager } from './ui/menu.js';
import { BuyShopManager } from './ui/buyMenu.js';
import { RankedManager } from './ui/rankedUI.js';
import { MultiplayerManager } from './engine/multiplayer.js';

class GameController {
  constructor() {
    this.soundFX = new SoundFX();
    this.graphics = new GraphicsEngine('game-container');
    this.map = new MapEngine(this.graphics.scene);
    this.physics = new PhysicsEngine(this.graphics.camera, this.map);
    this.vfxEngine = new VFXSFXEngine(this.graphics.scene, this.soundFX);
    this.combatEngine = new CombatEngine(this.graphics.scene, this.graphics.camera, this.soundFX, this.vfxEngine);
    this.inventory = new InventoryEngine();

    this.hud = new HUDManager();
    this.botManager = new BotManager(this.graphics.scene);
    this.boss = new BossTitanusOmega(this.graphics.scene, new THREE.Vector3(0, 0, -45));
    this.rankedManager = new RankedManager();
    this.multiplayer = new MultiplayerManager(this.graphics.scene);

    this.buyShop = new BuyShopManager(
      (itemType, cost) => this.onWeaponPurchased(itemType),
      (skinColor) => this.onSkinChanged(skinColor)
    );

    this.heroes = {
      volt: new VoltHero(),
      chronos: new ChronosHero(),
      valkyrie: new ValkyrieHero(),
      aegis: new AegisHero(),
      solaris: new SolarisHero(),
      zephyr: new ZephyrHero(),
      ignis: new IgnisHero(),
      nyx: new NyxHero(),
      titanus: new TitanusHero()
    };
    this.activeHeroKey = 'volt';
    this.hero = this.heroes[this.activeHeroKey];

    this.playerState = {
      hero: this.hero,
      kills: 0,
      deaths: 0,
      damage: 0,
      healing: 0
    };

    this.matchState = {
      currentRound: 1,
      blueRounds: 0,
      redRounds: 0,
      roundActive: false,
      isBuyPhase: true,
      roundTime: 105.0,
      spikeTimer: 45.0,
      gameOver: false,
      potgActive: false,
      deathCamActive: false,
      spectatorActive: false
    };

    this.spikePlantProgress = 0;
    this.keysPressed = {};
    this.isPointerLocked = false;
    this.lastTime = performance.now();

    this.menu = new MenuManager(
      (heroKey) => this.onHeroPreviewSelect(heroKey),
      (heroKey) => this.onMatchDeploy(heroKey),
      this.inventory,
      this.soundFX
    );

    this.setupInputs();
    this.setupThemeMatrixSelect();
    this.setupChatBox();
  }

  setupChatBox() {
    const chatInput = document.getElementById('chat-input');
    const chatLog = document.getElementById('chat-messages-log');

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Enter') {
        if (document.activeElement === chatInput) {
          const text = chatInput.value.trim();
          if (text) {
            const msgEl = document.createElement('div');
            msgEl.className = 'chat-msg user-msg';
            msgEl.innerText = `[ALL] PLAYER: ${text}`;
            chatLog.appendChild(msgEl);
            chatLog.scrollTop = chatLog.scrollHeight;
            chatInput.value = '';
          }
          chatInput.blur();
          if (this.matchState.roundActive) this.requestPointerLock();
        } else {
          document.exitPointerLock();
          chatInput.focus();
        }
      }
    });
  }

  setupThemeMatrixSelect() {
    const themeSelect = document.getElementById('theme-select');
    themeSelect.addEventListener('change', (e) => {
      this.graphics.setEnvironmentTheme(e.target.value, this.soundFX);
    });
  }

  onSkinChanged(skinColor) {
    if (skinColor === 'purple') this.laserColorHex = 0xaa44ff;
    else if (skinColor === 'gold') this.laserColorHex = 0xffd700;
    else if (skinColor === 'green') this.laserColorHex = 0x00ff88;
    else this.laserColorHex = 0x00f3ff;
  }

  onWeaponPurchased(itemType) {
    if (itemType === 'heavy_armor') {
      this.hero.shield = 50;
      this.hero.maxShield = 50;
    } else {
      this.hero.weaponName = itemType.toUpperCase();
    }
  }

  onHeroPreviewSelect(heroKey) {
    this.activeHeroKey = heroKey;
    this.hero = this.heroes[this.activeHeroKey];
    this.playerState.hero = this.hero;
    this.hud.setHeroConfig(this.hero);
  }

  onMatchDeploy(heroKey) {
    this.soundFX.init();
    this.onHeroPreviewSelect(heroKey);
    this.startMatch();
    this.requestPointerLock();
  }

  setupInputs() {
    window.addEventListener('keydown', (e) => {
      this.keysPressed[e.code] = true;

      if (e.code === 'KeyB') {
        document.exitPointerLock();
        this.buyShop.toggleShop(true);
        return;
      }

      if (e.code === 'KeyI') {
        document.exitPointerLock();
        this.menu.openInventory();
        return;
      }

      if (e.code === 'KeyF') {
        this.physics.triggerWeaponInspect();
        this.soundFX.playHitmarker(false);
        return;
      }

      if (e.code === 'F8') {
        this.matchState.spectatorActive = !this.matchState.spectatorActive;
        this.hud.toggleSpectatorHUD(this.matchState.spectatorActive, this.hero, this.botManager);
        this.hud.showAnnouncement('BROADCAST SPECTATOR HUD', this.matchState.spectatorActive ? 'OBSERVER MODE ACTIVE' : 'COMBAT HUD RESTORED');
        return;
      }

      if (e.code === 'KeyZ') {
        this.hud.showAnnouncement('TACTICAL PING MARKER', 'ENEMY SPOTTED AT B SITE');
        this.soundFX.playAbilitySound('warp');
        return;
      }

      if (!this.matchState.roundActive) return;

      if (e.code === 'KeyQ') {
        this.hero.useUltimate(this.physics, this.graphics, this.soundFX, this.botManager, this.hud);
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.hero.useAbility1(this.physics, this.graphics, this.soundFX, this.botManager, this.hud);
      } else if (e.code === 'Space') {
        this.physics.jump();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        this.menu.updateScoreboard(this.playerState, this.botManager);
        this.menu.toggleScoreboard(true);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysPressed[e.code] = false;
      if (e.code === 'Tab') {
        this.menu.toggleScoreboard(false);
      }
    });

    window.addEventListener('mousedown', (e) => {
      if (!this.isPointerLocked && !this.matchState.gameOver) {
        this.requestPointerLock();
        return;
      }
      if (e.button === 0) {
        this.hero.usePrimaryFire(this.physics, this.graphics, this.soundFX, this.botManager, this.hud);
        this.combatEngine.registerHit(this.physics.position.clone().addScaledVector(this.physics.getForwardVector(), 8), 45, Math.random() < 0.35);
        
        if (this.boss && !this.boss.isDead) {
          this.boss.takeDamage(45, this.soundFX, this.vfxEngine, this.hud);
          this.inventory.addXP(25, this.soundFX, this.hud);
        }
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked) {
        this.physics.handleMouseMove(e.movementX, e.movementY);
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = (document.pointerLockElement === document.body);
    });
  }

  requestPointerLock() {
    document.body.requestPointerLock().catch(() => {});
  }

  startMatch() {
    this.matchState.currentRound = 1;
    this.matchState.blueRounds = 0;
    this.matchState.redRounds = 0;
    this.matchState.gameOver = false;
    this.startRound();
  }

  startRound() {
    this.matchState.roundActive = true;
    this.matchState.isBuyPhase = true;
    this.matchState.roundTime = 105.0;
    this.map.defuseSpike();

    this.hero.hp = this.hero.maxHp;
    this.hero.shield = this.hero.maxShield;
    this.hero.isDead = false;
    this.physics.position.set(0, 2, 35);
    this.physics.velocity.set(0, 0, 0);

    this.botManager.respawnAllDead(this.map.spawnPoints.blue, this.map.spawnPoints.red);
    this.soundFX.speakVoice(`Round ${this.matchState.currentRound}. Fight.`);

    setTimeout(() => {
      this.matchState.isBuyPhase = false;
      this.hud.showAnnouncement('SEARCH & DESTROY', 'PLANT THE SPIKE AT SITE A, B, OR C');
    }, 15000);

    if (!this.loopStarted) {
      this.loopStarted = true;
      requestAnimationFrame((t) => this.gameLoop(t));
    }
  }

  gameLoop(time) {
    const delta = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;

    if (this.matchState.roundActive) {
      const isFlying = (this.hero.isFlyingMode === true);
      const isMoving = this.keysPressed['KeyW'] || this.keysPressed['KeyS'] || this.keysPressed['KeyA'] || this.keysPressed['KeyD'];
      this.physics.update(delta, this.keysPressed, isFlying);

      this.vfxEngine.update(delta);
      this.combatEngine.update(delta);
      this.hero.updateCooldowns(delta);
      this.map.update(delta);

      if (this.boss) {
        this.boss.update(delta, this.physics.position, this.soundFX, this.vfxEngine);
      }

      this.botManager.update(delta, this.physics.position, this.map.siteA.position, (bot, targetPos) => {
        const dist = bot.position.distanceTo(this.physics.position);
        if (dist < 28.0) {
          this.hero.takeDamage(18, this.soundFX);
          this.soundFX.playGunshot('plasma');
        }
      });

      this.hud.update(
        this.hero,
        this.map,
        this.botManager,
        this.matchState,
        this.physics.position,
        this.physics.yaw,
        isMoving
      );
    }

    this.graphics.render(delta);
    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new GameController();
});
