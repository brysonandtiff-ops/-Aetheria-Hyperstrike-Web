/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Menu & Inventory Manager
   ========================================================================== */

export class MenuManager {
  constructor(onHeroSelectCallback, onDeployCallback, inventoryEngine, soundFX) {
    this.onHeroSelect = onHeroSelectCallback;
    this.onDeploy = onDeployCallback;
    this.inventory = inventoryEngine;
    this.soundFX = soundFX;
    this.selectedHero = 'volt';

    this.mainMenuScreen = document.getElementById('main-menu-screen');
    this.customLobbyModal = document.getElementById('custom-lobby-modal');
    this.inventoryModal = document.getElementById('inventory-modal');
    this.heroSelectModal = document.getElementById('hero-select-modal');
    this.heroesGalleryModal = document.getElementById('heroes-gallery-modal');
    this.scoreboardModal = document.getElementById('scoreboard-modal');
    this.clickToPlayModal = document.getElementById('click-to-play');

    this.setupListeners();
  }

  setupListeners() {
    // 1. Main Menu Navigation Buttons
    const btnPlay = document.getElementById('btn-menu-play');
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        this.mainMenuScreen.classList.add('hidden');
        this.heroSelectModal.classList.remove('hidden');
      });
    }

    const btnInv = document.getElementById('btn-menu-inventory');
    if (btnInv) {
      btnInv.addEventListener('click', () => {
        this.openInventory();
      });
    }

    const btnCloseInv = document.getElementById('btn-close-inventory');
    if (btnCloseInv) {
      btnCloseInv.addEventListener('click', () => {
        this.inventoryModal.classList.add('hidden');
      });
    }

    const btnUpgAtk = document.getElementById('btn-upg-atk');
    if (btnUpgAtk) {
      btnUpgAtk.addEventListener('click', () => {
        if (this.inventory.upgradeSkill('attackPowerLevel', this.soundFX)) {
          this.updateInventoryUI();
        }
      });
    }

    const btnCustom = document.getElementById('btn-menu-custom');
    if (btnCustom) {
      btnCustom.addEventListener('click', () => {
        this.customLobbyModal.classList.remove('hidden');
      });
    }

    const btnCloseLobby = document.getElementById('btn-close-lobby');
    if (btnCloseLobby) {
      btnCloseLobby.addEventListener('click', () => {
        this.customLobbyModal.classList.add('hidden');
      });
    }

    const btnStartCustom = document.getElementById('btn-start-custom-match');
    if (btnStartCustom) {
      btnStartCustom.addEventListener('click', () => {
        this.customLobbyModal.classList.add('hidden');
        this.mainMenuScreen.classList.add('hidden');
        this.heroSelectModal.classList.remove('hidden');
      });
    }

    const btnHeroes = document.getElementById('btn-menu-heroes');
    if (btnHeroes) {
      btnHeroes.addEventListener('click', () => {
        this.heroesGalleryModal.classList.remove('hidden');
      });
    }

    const btnCloseGallery = document.getElementById('btn-close-gallery');
    if (btnCloseGallery) {
      btnCloseGallery.addEventListener('click', () => {
        this.heroesGalleryModal.classList.add('hidden');
      });
    }

    const btnDeploy = document.getElementById('btn-deploy');
    if (btnDeploy) {
      btnDeploy.addEventListener('click', () => {
        this.heroSelectModal.classList.add('hidden');
        this.onDeploy(this.selectedHero);
      });
    }

    // 2. Hero Select Cards
    const heroCards = document.querySelectorAll('#hero-select-modal .hero-card');
    heroCards.forEach(card => {
      card.addEventListener('click', () => {
        heroCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.selectedHero = card.dataset.hero;
        this.onHeroSelect(this.selectedHero);
      });
    });

    // 3. Gallery Cards
    const galleryCards = document.querySelectorAll('.gallery-card');
    galleryCards.forEach(card => {
      card.addEventListener('click', () => {
        galleryCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.updateGalleryDossier(card.dataset.hero);
      });
    });
  }

  openInventory() {
    this.updateInventoryUI();
    this.inventoryModal.classList.remove('hidden');
  }

  updateInventoryUI() {
    document.getElementById('inv-level-val').innerText = `LVL ${this.inventory.level}`;
    document.getElementById('inv-xp-val').innerText = `${this.inventory.xp} / ${this.inventory.level * 100}`;
    document.getElementById('inv-sp-val').innerText = this.inventory.skillPoints;
    document.getElementById('inv-cores-val').innerText = `$${this.inventory.cyberCores}`;
  }

  updateGalleryDossier(heroKey) {
    const nameEl = document.getElementById('dossier-name');
    const roleEl = document.getElementById('dossier-role');
    const hpEl = document.getElementById('dossier-hp');
    const shieldEl = document.getElementById('dossier-shield');
    const weaponEl = document.getElementById('dossier-weapon');

    if (heroKey === 'volt') {
      nameEl.innerText = 'VOLT'; roleEl.innerText = 'ROLE: DUELIST';
      hpEl.innerText = '200 HP'; shieldEl.innerText = '25 HP'; weaponEl.innerText = 'PLASMA KATANA';
    } else if (heroKey === 'chronos') {
      nameEl.innerText = 'CHRONOS'; roleEl.innerText = 'ROLE: CONTROLLER';
      hpEl.innerText = '200 HP'; shieldEl.innerText = '50 HP'; weaponEl.innerText = 'TACHYON RIFLE';
    } else if (heroKey === 'valkyrie') {
      nameEl.innerText = 'VALKYRIE PRIME'; roleEl.innerText = 'ROLE: SUPPORT';
      hpEl.innerText = '200 HP'; shieldEl.innerText = '25 HP'; weaponEl.innerText = 'PHOTON BLASTER';
    } else if (heroKey === 'aegis') {
      nameEl.innerText = 'AEGIS-PRIME'; roleEl.innerText = 'ROLE: JUGGERNAUT';
      hpEl.innerText = '300 HP'; shieldEl.innerText = '100 HP'; weaponEl.innerText = 'ROCKET CANNON';
    } else if (heroKey === 'solaris') {
      nameEl.innerText = 'SOLARIS'; roleEl.innerText = 'ROLE: ELEMENTALIST';
      hpEl.innerText = '200 HP'; shieldEl.innerText = '25 HP'; weaponEl.innerText = 'SUNFLARE BEAM';
    } else if (heroKey === 'zephyr') {
      nameEl.innerText = 'ZEPHYR'; roleEl.innerText = 'ROLE: DUELIST';
      hpEl.innerText = '200 HP'; shieldEl.innerText = '25 HP'; weaponEl.innerText = 'WIND BLADE ARC';
    } else if (heroKey === 'ignis') {
      nameEl.innerText = 'IGNIS'; roleEl.innerText = 'ROLE: ELEMENTALIST';
      hpEl.innerText = '250 HP'; shieldEl.innerText = '50 HP'; weaponEl.innerText = 'FLAMETHROWER BEAM';
    } else if (heroKey === 'nyx') {
      nameEl.innerText = 'NYX'; roleEl.innerText = 'ROLE: INFILTRATOR';
      hpEl.innerText = '175 HP'; shieldEl.innerText = '25 HP'; weaponEl.innerText = 'VOID DAGGER';
    } else if (heroKey === 'titanus') {
      nameEl.innerText = 'TITANUS'; roleEl.innerText = 'ROLE: HEAVY';
      hpEl.innerText = '350 HP'; shieldEl.innerText = '150 HP'; weaponEl.innerText = 'HEAVY GATLING CANNON';
    }
  }

  toggleScoreboard(show) {
    if (show) this.scoreboardModal.classList.remove('hidden');
    else this.scoreboardModal.classList.add('hidden');
  }

  showClickToPlay(show) {
    if (show) this.clickToPlayModal.classList.remove('hidden');
    else this.clickToPlayModal.classList.add('hidden');
  }

  updateScoreboard(playerState, botManager) {
    const blueBody = document.querySelector('#blue-team-table tbody');
    const redBody = document.querySelector('#red-team-table tbody');

    blueBody.innerHTML = `
      <tr>
        <td>${playerState.hero.name}</td>
        <td>PLAYER (YOU)</td>
        <td>${playerState.kills}</td>
        <td>${playerState.deaths}</td>
        <td>${playerState.damage}</td>
        <td>${playerState.healing}</td>
      </tr>
    `;

    let redRows = '';
    botManager.bots.forEach(bot => {
      if (bot.team === 'red') {
        redRows += `
          <tr>
            <td>${bot.heroType.toUpperCase()}</td>
            <td>${bot.id}</td>
            <td>${bot.kills}</td>
            <td>${bot.deaths}</td>
            <td>${bot.damage}</td>
            <td>0</td>
          </tr>
        `;
      }
    });
    redBody.innerHTML = redRows;
  }
}
