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
// ── Vertical Slices 1-5 ────────────────────────────────────────────────────
import { RankedEngine, RankedUIController } from './engine/ranked.js';
import { BattlePassEngine, BattlePassUI } from './engine/battlepass.js';
import { KillFeed, ReplayRecorder, KillCam, ReplayViewerUI } from './engine/killfeed.js';
import { WeatherEngine, WeatherControlPanel } from './engine/weather.js';
import { ClanEngine, ClanUI } from './engine/clan.js';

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
    // ── Vertical Slices 1-5 ─────────────────────────────────────────────────
    this.ranked = new RankedEngine();
    this.rankedUI = new RankedUIController(this.ranked);
    this.battlePass = new BattlePassEngine();
    this.battlePassUI = new BattlePassUI(this.battlePass);
    this.killFeed = new KillFeed();
    this.replayRecorder = new ReplayRecorder();
    this.killCam = new KillCam(this.graphics.scene);
    this.replayUI = new ReplayViewerUI(this.replayRecorder);
    this.weather = new WeatherEngine(this.graphics.scene, this.graphics.renderer);
    this.weatherPanel = new WeatherControlPanel(this.weather);
    this.clan = new ClanEngine();
    this.clanUI = new ClanUI(this.clan);
    this._wireSliceMenuButtons();
    this._wireSliceEvents();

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
      // ── New Slice Hotkeys ─────────────────────────────────────────────────
      if (e.code === 'KeyR') {
        document.exitPointerLock();
        this.rankedUI.open();
        return;
      }
      if (e.code === 'KeyP') {
        document.exitPointerLock();
        this.battlePassUI.open();
        return;
      }
      if (e.code === 'KeyY') {
        document.exitPointerLock();
        this.replayUI.open();
        return;
      }
      if (e.code === 'KeyG') {
        document.exitPointerLock();
        this.weatherPanel.open();
        return;
      }
      if (e.code === 'KeyN') {
        document.exitPointerLock();
        this.clanUI.open();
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
      this.weather.update(delta, {
          x: this.physics.position?.x ?? 0,
          y: this.physics.position?.y ?? 0,
          z: this.physics.position?.z ?? 0
        });
      // Replay frame recording
      this.replayRecorder.recordFrame({
        playerPosition: this.physics.position,
        playerHealth: this.hero.health,
        botPositions: this.botManager.bots?.map(b => ({ x: b.position.x, y: b.position.y, z: b.position.z })) ?? [],
        score: { blue: this.matchState.blueRounds, red: this.matchState.redRounds }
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

  // ── Vertical Slice Menu Button Wiring ────────────────────────────────────
  _wireSliceMenuButtons() {
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bind('btn-menu-ranked',    () => { document.getElementById('main-menu-screen')?.classList.add('hidden'); this.rankedUI.open(); });
    bind('btn-menu-battlepass',() => { document.getElementById('main-menu-screen')?.classList.add('hidden'); this.battlePassUI.open(); });
    bind('btn-menu-replay',    () => { document.getElementById('main-menu-screen')?.classList.add('hidden'); this.replayUI.open(); });
    bind('btn-menu-weather',   () => { document.getElementById('main-menu-screen')?.classList.add('hidden'); this.weatherPanel.open(); });
    bind('btn-menu-clan',      () => { document.getElementById('main-menu-screen')?.classList.add('hidden'); this.clanUI.open(); });
  }

  // ── Vertical Slice Global Event Listeners ─────────────────────────────────
  _wireSliceEvents() {
    // Kill happened (dispatched by botManager or combat on each kill)
    window.addEventListener('aetheria:kill', (ev) => {
      const d = ev.detail;
      this.killFeed.addKill(d);
      this.replayRecorder.recordKill(d);
      this.battlePass.progressChallenge('daily_kills', 1);
      this.battlePass.progressChallenge('weekly_kills', 1);
      if (d.isHeadshot) this.battlePass.progressChallenge('daily_headshot', 1);
      this.ranked.processMatch(true);   // small perf award per kill (optional)
    });

    // Player death → trigger kill cam
    window.addEventListener('aetheria:player_death', (ev) => {
      const d = ev.detail;
      this.killCam.trigger({ killer: d.killerName || 'ENEMY', weapon: d.weapon || 'rifle', killerPos: d.killerPos });
    });

    // Respawn from kill cam
    window.addEventListener('aetheria:respawn', () => {
      this.hero.health = this.hero.maxHealth;
      this.hud?.updateHealth?.(this.hero.health, this.hero.maxHealth);
    });

    // Environmental damage ticks (acid rain, lightning)
    window.addEventListener('aetheria:env_damage', (ev) => {
      if (!this.matchState.roundActive) return;
      const dmg = ev.detail.amount;
      this.hero.takeDamage(dmg, this.soundFX);
      this.hud?.showAnnouncement?.(`☠️ ${ev.detail.source}`, `-${dmg} HP`);
    });

    // Match won → process ranked & battle pass
    window.addEventListener('aetheria:match_won', () => {
      const result = this.ranked.processMatch(true);
      this.battlePass.addXP(2000);
      this.battlePass.progressChallenge('daily_win', 1);
      this.battlePass.progressChallenge('weekly_mvp', 1);
      this.replayRecorder.stop();
      this.replayRecorder.exportReplay();
    });

    // Match start → begin recording
    window.addEventListener('aetheria:match_start', () => {
      this.replayRecorder.start();
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new GameController();
});
