/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - HUD & Spectator Overlay Manager
   ========================================================================== */

export class HUDManager {
  constructor() {
    this.killfeedContainer = document.getElementById('killfeed-container');
    this.announcementBanner = document.getElementById('announcement-banner');
    this.announcementTitle = document.getElementById('announcement-title');
    this.announcementSub = document.getElementById('announcement-subtitle');
    this.spectatorOverlay = document.getElementById('spectator-hud-overlay');

    this.blueCardsList = document.getElementById('blue-squad-cards');
    this.redCardsList = document.getElementById('red-squad-cards');

    this.isSpectatorActive = false;
  }

  setHeroConfig(hero) {
    document.getElementById('hud-hero-name').innerText = hero.name.toUpperCase();
    document.getElementById('hero-portrait').innerText = hero.avatar;
    document.getElementById('hero-class-tag').innerText = hero.role.toUpperCase();
  }

  toggleSpectatorHUD(active, playerHero, botManager) {
    this.isSpectatorActive = active;
    if (active) {
      this.spectatorOverlay.classList.remove('hidden');
      this.updateSpectatorCards(playerHero, botManager);
    } else {
      this.spectatorOverlay.classList.add('hidden');
    }
  }

  updateSpectatorCards(playerHero, botManager) {
    if (!this.blueCardsList || !this.redCardsList) return;

    let blueHTML = `
      <div class="spec-card">
        <span class="spec-card-name">YOU (${playerHero.name})</span>
        <span class="spec-card-hp">${playerHero.isDead ? 'DEAD' : playerHero.hp + ' HP'}</span>
      </div>
    `;

    let redHTML = '';
    botManager.bots.forEach(bot => {
      const card = `
        <div class="spec-card">
          <span class="spec-card-name">${bot.heroType.toUpperCase()}</span>
          <span class="spec-card-hp">${bot.isDead ? 'DEAD' : Math.ceil(bot.hp) + ' HP'}</span>
        </div>
      `;
      if (bot.team === 'blue') blueHTML += card;
      else redHTML += card;
    });

    this.blueCardsList.innerHTML = blueHTML;
    this.redCardsList.innerHTML = redHTML;
  }

  showAnnouncement(title, subtitle) {
    this.announcementTitle.innerText = title;
    this.announcementSub.innerText = subtitle;
    this.announcementBanner.classList.remove('hidden');
    setTimeout(() => {
      this.announcementBanner.classList.add('hidden');
    }, 3500);
  }

  showSpikeAction(text, percent, visible) {
    const container = document.getElementById('spike-action-bar-container');
    const label = document.getElementById('spike-action-label');
    const fill = document.getElementById('spike-bar-fill');

    if (visible) {
      container.classList.remove('hidden');
      label.innerText = text;
      fill.style.width = `${percent}%`;
    } else {
      container.classList.add('hidden');
    }
  }

  showPOTGBanner(playerName, heroName, visible) {
    const banner = document.getElementById('potg-banner');
    const nameEl = document.getElementById('potg-player-name');
    if (visible) {
      banner.classList.remove('hidden');
      nameEl.innerText = `${playerName} (${heroName})`;
    } else {
      banner.classList.add('hidden');
    }
  }

  addKillfeedEntry(killerName, killerTeam, victimName, victimTeam, weaponName, soundFX) {
    const item = document.createElement('div');
    item.className = 'killfeed-item';
    item.innerHTML = `<span style="color: ${killerTeam === 'blue' ? '#00a2ff' : '#ff3344'}">${killerName}</span> ⚔️ [${weaponName}] ➔ <span style="color: ${victimTeam === 'blue' ? '#00a2ff' : '#ff3344'}">${victimName}</span>`;
    this.killfeedContainer.appendChild(item);
    soundFX.playKillSound();

    setTimeout(() => {
      item.remove();
    }, 4500);
  }

  update(hero, map, botManager, matchState, playerPos, playerYaw, isMoving) {
    document.getElementById('hp-current').innerText = hero.hp;
    document.getElementById('hp-max').innerText = hero.maxHp;
    document.getElementById('health-bar-fill').style.width = `${(hero.hp / hero.maxHp) * 100}%`;
    document.getElementById('shield-bar-fill').style.width = `${(hero.shield / hero.maxShield) * 100}%`;

    document.getElementById('ammo-current').innerText = hero.ammo;
    document.getElementById('weapon-name-label').innerText = hero.weaponName;

    // Ult Wheel
    const ultPct = Math.min(100, Math.floor(hero.ultCharge));
    document.getElementById('ult-percent').innerText = `${ultPct}%`;
    const offset = 264 - (264 * ultPct) / 100;
    document.getElementById('ult-progress-circle').style.strokeDashoffset = offset;

    const ultReady = document.getElementById('ult-ready-glow');
    if (ultPct >= 100) ultReady.classList.remove('hidden');
    else ultReady.classList.add('hidden');

    // Scores & Timer
    document.getElementById('blue-score').innerText = matchState.blueRounds;
    document.getElementById('red-score').innerText = matchState.redRounds;

    const minutes = Math.floor(matchState.roundTime / 60);
    const seconds = Math.floor(matchState.roundTime % 60).toString().padStart(2, '0');
    document.getElementById('round-timer-display').innerText = map.isSpikePlanted ? `SPIKE: ${Math.ceil(matchState.spikeTimer)}s` : `${minutes}:${seconds}`;

    if (this.isSpectatorActive) {
      this.updateSpectatorCards(hero, botManager);
    }
  }
}
