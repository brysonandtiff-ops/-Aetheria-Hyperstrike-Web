/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Main Controller with Chat & Texture Studio
   ========================================================================== */

import { SoundFX } from './audio/soundFX.js';
import { GraphicsEngine } from './engine/graphics.js';
import { MapEngine } from './engine/map.js';
import { PhysicsEngine } from './engine/physics.js';
import { VFXSFXEngine } from './engine/vfx_sfx_engine.js';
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

    this.hud = new HUDManager();
    this.botManager = new BotManager(this.graphics.scene);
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
    this.laserColorHex = 0x00f3ff;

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
      deathCamActive: false
    };

    this.spikePlantProgress = 0;
    this.keysPressed = {};
    this.isPointerLocked = false;
    this.lastTime = performance.now();
    this.camAngle = 0;
    this.killerPos = new THREE.Vector3();

    this.menu = new MenuManager(
      (heroKey) => this.onHeroPreviewSelect(heroKey),
      (heroKey) => this.onMatchDeploy(heroKey)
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

      if (e.code === 'KeyF') {
        this.physics.triggerWeaponInspect();
        this.soundFX.playHitmarker(false);
        return;
      }

      if (e.code === 'KeyZ') {
        this.hud.showAnnouncement('TACTICAL PING MARKER', 'ENEMY SPOTTED AT B SITE');
        this.soundFX.playAbilitySound('warp');
        return;
      }

      if (e.code === 'KeyP') {
        this.hud.showAnnouncement('TACTICAL TIMEOUT', '30 SECOND TIMEOUT REQUESTED');
        this.soundFX.playVictoryFanfare();
        return;
      }

      if (e.code === 'F8') {
        this.hud.showAnnouncement('SPECTATOR OBSERVER MODE', 'FREE-CAM OVERVIEW ENGAGED');
        document.exitPointerLock();
        return;
      }

      if (e.code === 'KeyG') {
        this.hero.weaponName = 'OPERATOR AWP (PICKUP)';
        this.soundFX.playAbilitySound('warp');
        this.hud.showAnnouncement('WEAPON PICKED UP', 'EQUIPPED GROUND OPERATOR AWP');
        return;
      }

      if (e.code === 'KeyN') {
        this.hud.showAnnouncement('COMBAT LOG ANALYTICS', 'ROUND DAMAGE DEALT: 340 HP | RECEIVED: 45 HP');
        this.soundFX.playVictoryFanfare();
        return;
      }

      if (e.code === 'KeyC') {
        const dir = this.physics.getForwardVector();
        const smokePos = this.physics.position.clone().addScaledVector(dir, 15);
        this.graphics.spawnSmokeDome(smokePos, 6.0, 15.0);
        this.vfxEngine.spawnVortexSwirl(smokePos, 0x224466, 6.0, 15.0);
        this.hud.showAnnouncement('SMOKE ORB DEPLOYED', 'BLOCKING ENEMY LINE OF SIGHT');
        return;
      }

      if (e.code === 'KeyV') {
        const dir = this.physics.getForwardVector();
        const flashPos = this.physics.position.clone().addScaledVector(dir, 12);
        this.vfxEngine.spawnMultiRingShockwave(flashPos, 0xffffff, 1.2);
        this.hud.showAnnouncement('FLASHBANG DETONATED', 'BLINDING ENEMIES IN RADIUS');
        return;
      }

      if (!this.matchState.roundActive) return;

      if (e.code === 'KeyQ') {
        this.hero.useUltimate(this.physics, this.graphics, this.soundFX, this.botManager, this.hud);
        if (this.activeHeroKey === 'solaris' || this.activeHeroKey === 'ignis') {
          this.vfxEngine.spawnOrbitalLaserBeam(this.physics.position.clone().addScaledVector(this.physics.getForwardVector(), 18), 0xffd700, 3.5);
        } else if (this.activeHeroKey === 'chronos' || this.activeHeroKey === 'zephyr' || this.activeHeroKey === 'nyx') {
          this.vfxEngine.spawnVortexSwirl(new THREE.Vector3(0, 2, 0), 0xaa00ff, 8.0, 5.0);
        } else {
          this.vfxEngine.spawnMultiRingShockwave(this.physics.position, 0x00f3ff, 1.5);
        }
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.hero.useAbility1(this.physics, this.graphics, this.soundFX, this.botManager, this.hud);
      } else if (e.code === 'Space') {
        this.physics.jump();
      } else if (e.code === 'KeyH') {
        document.exitPointerLock();
        document.getElementById('hero-select-modal').classList.remove('hidden');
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
      } else if (e.button === 2 && this.hero.useSecondaryFire) {
        this.hero.useSecondaryFire(true);
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 2 && this.hero.useSecondaryFire) {
        this.hero.useSecondaryFire(false);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked) {
        this.physics.handleMouseMove(e.movementX, e.movementY);
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = (document.pointerLockElement === document.body);
      if (!this.isPointerLocked && this.matchState.roundActive && !this.matchState.potgActive && !this.matchState.deathCamActive) {
        this.menu.showClickToPlay(true);
      } else {
        this.menu.showClickToPlay(false);
      }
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
    this.matchState.potgActive = false;
    this.matchState.deathCamActive = false;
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

    this.hud.showAnnouncement(`ROUND ${this.matchState.currentRound} CHAT & TEXTURES`, 'PRESS [ENTER] TO CHAT | 9 HERO OPERATIVES');
    this.soundFX.playVictoryFanfare();
    this.soundFX.speakVoice(`Round ${this.matchState.currentRound}. In-Game Chat Active.`);

    setTimeout(() => {
      this.matchState.isBuyPhase = false;
      this.hud.showAnnouncement('SEARCH & DESTROY', 'PLANT THE SPIKE AT SITE A, B, OR C');
      this.soundFX.speakVoice("Search and Destroy. Plant the Spike at Site A, B, or C.");
    }, 15000);

    if (!this.loopStarted) {
      this.loopStarted = true;
      requestAnimationFrame((t) => this.gameLoop(t));
    }
  }

  checkSpikePlanting(delta) {
    if (this.keysPressed['KeyE']) {
      const pos = this.physics.position;
      const nearSiteA = pos.distanceTo(this.map.siteA.position) < this.map.siteA.radius;
      const nearSiteB = pos.distanceTo(this.map.siteB.position) < this.map.siteB.radius;
      const nearSiteC = pos.distanceTo(this.map.siteC.position) < this.map.siteC.radius;

      if ((nearSiteA || nearSiteB || nearSiteC) && !this.map.isSpikePlanted) {
        this.spikePlantProgress += delta * 25;
        this.hud.showSpikeAction('PLANTING SPIKE...', this.spikePlantProgress, true);

        if (this.spikePlantProgress >= 100) {
          const siteName = nearSiteA ? 'SITE A' : (nearSiteB ? 'SITE B' : 'SITE C');
          const plantPos = nearSiteA ? this.map.siteA.position : (nearSiteB ? this.map.siteB.position : this.map.siteC.position);
          this.map.plantSpike(plantPos);
          this.hud.showSpikeAction('', 0, false);
          this.hud.showAnnouncement('SPIKE PLANTED!', `PLANTED AT ${siteName}`);
          this.soundFX.playKillSound();
          this.soundFX.speakVoice(`Spike planted at ${siteName}`);
          this.matchState.spikeTimer = 45.0;
        }
        return;
      }
    }

    this.spikePlantProgress = 0;
    this.hud.showSpikeAction('', 0, false);
  }

  updateMatchObjective(delta) {
    this.matchState.roundTime -= delta;

    if (this.map.isSpikePlanted) {
      this.matchState.spikeTimer -= delta;
      if (this.matchState.spikeTimer <= 0) {
        this.endRound('blue');
      }
    } else if (this.matchState.roundTime <= 0) {
      this.endRound('red');
    }
  }

  endRound(winnerTeam) {
    this.matchState.roundActive = false;
    if (winnerTeam === 'blue') {
      this.matchState.blueRounds++;
      this.buyShop.addRoundRewards(true);
      this.rankedManager.addMatchResult(true);
      this.hud.showAnnouncement('ROUND WON!', 'ATTACKERS ELIMINATED DEFENDERS');
      this.soundFX.playVictoryFanfare();
      this.soundFX.speakVoice("Round Won.");
    } else {
      this.matchState.redRounds++;
      this.buyShop.addRoundRewards(false);
      this.rankedManager.addMatchResult(false);
      this.hud.showAnnouncement('ROUND LOST', 'DEFENDERS WIN ROUND');
      this.soundFX.speakVoice("Round Lost.");
    }

    if (this.matchState.blueRounds >= 7) {
      setTimeout(() => { this.triggerPOTGReplay('PLAYER', this.hero.name); }, 2500);
    } else if (this.matchState.redRounds >= 7) {
      setTimeout(() => { this.triggerPOTGReplay('RED BOT', 'AEGIS-PRIME'); }, 2500);
    } else {
      setTimeout(() => {
        this.matchState.currentRound++;
        this.startRound();
      }, 4000);
    }
  }

  triggerPOTGReplay(playerName, heroName) {
    this.matchState.gameOver = true;
    this.matchState.potgActive = true;
    document.exitPointerLock();

    this.hud.showPOTGBanner(playerName, heroName, true);
    this.soundFX.playVictoryFanfare();
    this.soundFX.speakVoice("Match Complete. Play of the Match.");

    setTimeout(() => {
      this.hud.showPOTGBanner('', '', false);
      document.getElementById('hero-select-modal').classList.remove('hidden');
    }, 7000);
  }

  triggerDeathCam(killerBot) {
    this.matchState.deathCamActive = true;
    this.killerPos.copy(killerBot.position);
    this.soundFX.speakVoice("Eliminated.");

    setTimeout(() => {
      this.matchState.deathCamActive = false;
      this.hero.hp = this.hero.maxHp;
      this.hero.isDead = false;
      this.physics.position.set(0, 2, 35);
    }, 3000);
  }

  gameLoop(time) {
    const delta = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;

    if (this.matchState.roundActive) {
      const isFlying = (this.hero.isFlyingMode === true);
      const isMoving = this.keysPressed['KeyW'] || this.keysPressed['KeyS'] || this.keysPressed['KeyA'] || this.keysPressed['KeyD'];
      this.physics.update(delta, this.keysPressed, isFlying);

      this.multiplayer.sendMove(this.physics.position, this.physics.yaw);
      this.vfxEngine.update(delta);

      const warpTarget = this.map.checkTeleporters(this.physics.position);
      if (warpTarget) {
        this.physics.position.copy(warpTarget);
        this.soundFX.playAbilitySound('warp');
        this.vfxEngine.spawnVortexSwirl(this.physics.position, 0xaa44ff, 4.0, 1.5);
      }

      this.checkSpikePlanting(delta);
      this.hero.updateCooldowns(delta);
      this.map.update(delta);
      this.updateMatchObjective(delta);

      this.botManager.update(delta, this.physics.position, this.map.siteA.position, (bot, targetPos) => {
        const dist = bot.position.distanceTo(this.physics.position);
        if (dist < 28.0) {
          const dmg = this.hero.takeDamage(18, this.soundFX);
          this.soundFX.playGunshot('plasma');
          if (this.hero.isDead && !this.matchState.deathCamActive) {
            this.playerState.deaths++;
            this.hud.addKillfeedEntry(bot.id, 'red', 'PLAYER', 'blue', bot.heroType.toUpperCase(), this.soundFX);
            this.triggerDeathCam(bot);
          }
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
    } else if (this.matchState.deathCamActive) {
      this.camAngle += delta * 1.5;
      this.graphics.camera.position.x = this.killerPos.x + Math.sin(this.camAngle) * 6;
      this.graphics.camera.position.z = this.killerPos.z + Math.cos(this.camAngle) * 6;
      this.graphics.camera.position.y = this.killerPos.y + 3;
      this.graphics.camera.lookAt(this.killerPos);
    } else if (this.matchState.potgActive) {
      this.camAngle += delta * 0.8;
      const camRadius = 24.0;
      this.graphics.camera.position.x = Math.sin(this.camAngle) * camRadius;
      this.graphics.camera.position.z = Math.cos(this.camAngle) * camRadius;
      this.graphics.camera.position.y = 8.0;
      this.graphics.camera.lookAt(new THREE.Vector3(0, 2, 0));
    }

    this.graphics.render(delta);
    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new GameController();
});
