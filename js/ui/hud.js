/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Tactical HUD & Minimap Radar
   ========================================================================== */

export class HUDManager {
  constructor() {
    this.blueScoreEl = document.getElementById('blue-score');
    this.redScoreEl = document.getElementById('red-score');
    this.roundTimerDisplay = document.getElementById('round-timer-display');
    this.roundIndicator = document.getElementById('round-indicator');
    this.objStatusText = document.getElementById('objective-status-text');

    this.hudHeroName = document.getElementById('hud-hero-name');
    this.heroPortrait = document.getElementById('hero-portrait');
    this.heroClassTag = document.getElementById('hero-class-tag');
    this.hpBarFill = document.getElementById('health-bar-fill');
    this.shieldBarFill = document.getElementById('shield-bar-fill');
    this.hpCurrent = document.getElementById('hp-current');
    this.hpMax = document.getElementById('hp-max');

    this.ultPercentText = document.getElementById('ult-percent');
    this.ultProgressCircle = document.getElementById('ult-progress-circle');
    this.ultReadyGlow = document.getElementById('ult-ready-glow');

    this.abil1Icon = document.getElementById('abil-1-icon');
    this.abil1CdOverlay = document.getElementById('abil-1-cd-overlay');
    this.abil1CdText = document.getElementById('abil-1-cd-text');
    this.abil1Name = document.getElementById('abil-1-name');

    this.abil2Icon = document.getElementById('abil-2-icon');
    this.abil2CdOverlay = document.getElementById('abil-2-cd-overlay');
    this.abil2CdText = document.getElementById('abil-2-cd-text');
    this.abil2Name = document.getElementById('abil-2-name');

    this.weaponNameLabel = document.getElementById('weapon-name-label');
    this.ammoCurrent = document.getElementById('ammo-current');

    this.killfeedContainer = document.getElementById('killfeed-container');
    this.damageLayer = document.getElementById('damage-numbers-layer');
    this.hitmarker = document.getElementById('hitmarker');
    this.crosshair = document.getElementById('crosshair');
    this.banner = document.getElementById('announcement-banner');
    this.bannerTitle = document.getElementById('announcement-title');
    this.bannerSubtitle = document.getElementById('announcement-subtitle');

    this.potgBanner = document.getElementById('potg-banner');
    this.potgPlayerName = document.getElementById('potg-player-name');

    this.spikeContainer = document.getElementById('spike-action-bar-container');
    this.spikeFill = document.getElementById('spike-bar-fill');
    this.spikeLabel = document.getElementById('spike-action-label');

    // Minimap Radar Canvas
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');

    this.recentKills = [];
  }

  setHeroConfig(hero) {
    this.hudHeroName.innerText = hero.name;
    this.weaponNameLabel.innerText = hero.weaponName || 'VANDAL RIFLE';
    this.hpMax.innerText = hero.maxHp + hero.maxShield;

    if (hero.name === 'VOLT') {
      this.heroPortrait.innerText = '⚡';
      this.heroClassTag.innerText = 'DUELIST';
      this.abil1Icon.innerText = '⚡';
      this.abil1Name.innerText = 'PHASE WARP';
      this.abil2Icon.innerText = '🌀';
      this.abil2Name.innerText = 'ARC SHURIKEN';
    } else if (hero.name === 'CHRONOS') {
      this.heroPortrait.innerText = '⌛';
      this.heroClassTag.innerText = 'CONTROLLER';
      this.abil1Icon.innerText = '🕳️';
      this.abil1Name.innerText = 'SINGULARITY';
      this.abil2Icon.innerText = '↺';
      this.abil2Name.innerText = 'REWIND';
    } else if (hero.name === 'VALKYRIE PRIME') {
      this.heroPortrait.innerText = '🪽';
      this.heroClassTag.innerText = 'SUPPORT';
      this.abil1Icon.innerText = '🪽';
      this.abil1Name.innerText = 'HYPER-WINGS';
      this.abil2Icon.innerText = '🛡️';
      this.abil2Name.innerText = 'AEGIS SHIELD';
    } else if (hero.name === 'AEGIS-PRIME') {
      this.heroPortrait.innerText = '🛡️';
      this.heroClassTag.innerText = 'JUGGERNAUT';
      this.abil1Icon.innerText = '💥';
      this.abil1Name.innerText = 'GRAV-SLAM';
      this.abil2Icon.innerText = '🛡️';
      this.abil2Name.innerText = 'TITAN FORTIFY';
    } else if (hero.name === 'SOLARIS') {
      this.heroPortrait.innerText = '☀️';
      this.heroClassTag.innerText = 'ELEMENTALIST';
      this.abil1Icon.innerText = '✨';
      this.abil1Name.innerText = 'SUNSTEP';
      this.abil2Icon.innerText = '🧱';
      this.abil2Name.innerText = 'PRISM WALL';
    }
  }

  update(hero, mapEngine, botManager, matchState, playerPos, playerYaw, isMoving) {
    // Health & Shield Bars
    const totalMax = hero.maxHp + hero.maxShield;
    const hpPct = (hero.hp / totalMax) * 100;
    const shieldPct = (hero.shield / totalMax) * 100;

    this.hpBarFill.style.width = `${hpPct}%`;
    this.shieldBarFill.style.width = `${shieldPct}%`;
    this.shieldBarFill.style.left = `${hpPct}%`;
    this.hpCurrent.innerText = Math.round(hero.hp + hero.shield);

    // Crosshair bloom on movement
    if (isMoving) {
      this.crosshair.classList.add('moving');
    } else {
      this.crosshair.classList.remove('moving');
    }

    // Ultimate Wheel
    const pct = Math.round(hero.ultPercent);
    this.ultPercentText.innerText = `${pct}%`;
    const circLen = 264;
    const offset = circLen - (circLen * pct / 100);
    this.ultProgressCircle.style.strokeDashoffset = offset;

    if (pct >= 100) this.ultReadyGlow.classList.remove('hidden');
    else this.ultReadyGlow.classList.add('hidden');

    // Abilities Cooldowns
    if (hero.cd1Current > 0) {
      const cdPct = (hero.cd1Current / hero.cd1Max) * 100;
      this.abil1CdOverlay.style.height = `${cdPct}%`;
      this.abil1CdText.innerText = hero.cd1Current.toFixed(1);
    } else {
      this.abil1CdOverlay.style.height = `0%`;
      this.abil1CdText.innerText = '';
    }

    if (hero.cd2Current > 0) {
      const cdPct = (hero.cd2Current / hero.cd2Max) * 100;
      this.abil2CdOverlay.style.height = `${cdPct}%`;
      this.abil2CdText.innerText = hero.cd2Current.toFixed(1);
    } else {
      this.abil2CdOverlay.style.height = `0%`;
      this.abil2CdText.innerText = '';
    }

    // Round Timer & Score
    this.blueScoreEl.innerText = matchState.blueRounds;
    this.redScoreEl.innerText = matchState.redRounds;

    const mins = Math.floor(matchState.roundTime / 60);
    const secs = Math.floor(matchState.roundTime % 60);
    this.roundTimerDisplay.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    if (matchState.isBuyPhase) {
      this.roundIndicator.innerText = `ROUND ${matchState.currentRound} / 12 (BUY PHASE)`;
    } else {
      this.roundIndicator.innerText = `ROUND ${matchState.currentRound} / 12 (SEARCH & DESTROY)`;
    }

    // Draw Minimap Radar
    this.drawMinimap(playerPos, playerYaw, mapEngine, botManager);
  }

  drawMinimap(playerPos, playerYaw, mapEngine, botManager) {
    const ctx = this.minimapCtx;
    const w = 138, h = 138;
    ctx.clearRect(0, 0, w, h);

    const scale = 1.6;
    const centerX = w / 2;
    const centerY = h / 2;

    // Helper map to canvas coords
    const toCanvas = (worldPos) => {
      const dx = (worldPos.x - playerPos.x) * scale;
      const dz = (worldPos.z - playerPos.z) * scale;
      return { x: centerX + dx, y: centerY + dz };
    };

    // Draw Bomb Sites A & B
    if (mapEngine.siteA) {
      const posA = toCanvas(mapEngine.siteA.position);
      ctx.fillStyle = '#ff3344';
      ctx.font = '10px Orbitron';
      ctx.fillText('A', posA.x - 3, posA.y + 3);
    }
    if (mapEngine.siteB) {
      const posB = toCanvas(mapEngine.siteB.position);
      ctx.fillStyle = '#00f3ff';
      ctx.font = '10px Orbitron';
      ctx.fillText('B', posB.x - 3, posB.y + 3);
    }

    // Draw AI Bots (Blue Teammates vs Red Enemies)
    botManager.bots.forEach(bot => {
      if (!bot.isDead) {
        const pt = toCanvas(bot.position);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = bot.team === 'blue' ? '#00a2ff' : '#ff3344';
        ctx.fill();
      }
    });

    // Draw Player Dot & Vision Cone
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(-playerYaw);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 18, -Math.PI / 4, Math.PI / 4);
    ctx.fillStyle = 'rgba(0, 243, 255, 0.2)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#00f3ff';
    ctx.fill();
    ctx.restore();
  }

  showSpikeAction(label, progressPct, show = true) {
    if (show) {
      this.spikeLabel.innerText = label;
      this.spikeFill.style.width = `${progressPct}%`;
      this.spikeContainer.classList.remove('hidden');
    } else {
      this.spikeContainer.classList.add('hidden');
    }
  }

  showHitmarker(isCrit = false) {
    this.hitmarker.className = isCrit ? 'active crit' : 'active';
    setTimeout(() => { this.hitmarker.className = ''; }, 100);
  }

  spawnDamageNumber(worldPos, damage, isCrit, graphics) {
    const vector = worldPos.clone().project(graphics.camera);
    const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-(vector.y * 0.5) + 0.5) * window.innerHeight;

    const el = document.createElement('div');
    el.className = isCrit ? 'dmg-num crit' : 'dmg-num';
    el.innerText = isCrit ? `${damage}!` : damage;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;

    this.damageLayer.appendChild(el);
    setTimeout(() => el.remove(), 750);
  }

  addKillfeedEntry(killerName, killerTeam, victimName, victimTeam, weapon, soundFX) {
    const entry = document.createElement('div');
    entry.className = 'killfeed-item';
    entry.innerHTML = `
      <span class="kf-killer-${killerTeam}">${killerName}</span>
      <span class="kf-weapon">[${weapon}]</span>
      <span class="kf-victim-${victimTeam}">${victimName}</span>
    `;
    this.killfeedContainer.prepend(entry);
    if (this.killfeedContainer.children.length > 5) {
      this.killfeedContainer.lastElementChild.remove();
    }
    setTimeout(() => entry.remove(), 4000);

    if (killerName === 'PLAYER') {
      const now = Date.now();
      this.recentKills = this.recentKills.filter(t => now - t < 4000);
      this.recentKills.push(now);
      const multikillCount = this.recentKills.length;

      if (multikillCount === 2) {
        this.showAnnouncement('DOUBLE KILL!', 'TWO ELIMINATIONS');
        if (soundFX) soundFX.playMultikillAnnouncer(2);
      } else if (multikillCount === 3) {
        this.showAnnouncement('TRIPLE KILL!', 'THREEFOLD DESTRUCTION');
        if (soundFX) soundFX.playMultikillAnnouncer(3);
      } else if (multikillCount >= 4) {
        this.showAnnouncement('ACE / TEAM WIPE!', 'ACE ELIMINATION');
        if (soundFX) soundFX.playMultikillAnnouncer(4);
      }
    }
  }

  showAnnouncement(title, subtitle) {
    this.bannerTitle.innerText = title;
    this.bannerSubtitle.innerText = subtitle;
    this.banner.classList.remove('hidden');
    setTimeout(() => { this.banner.classList.add('hidden'); }, 2500);
  }

  showPOTGBanner(playerName, heroName, show = true) {
    if (show) {
      this.potgPlayerName.innerText = `${playerName} (${heroName})`;
      this.potgBanner.classList.remove('hidden');
    } else {
      this.potgBanner.classList.add('hidden');
    }
  }
}
