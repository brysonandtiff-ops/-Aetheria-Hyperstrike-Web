/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Menu & Scoreboard UI Controller
   ========================================================================== */

export class MenuManager {
  constructor(onHeroSelectCallback, onDeployCallback) {
    this.selectedHeroKey = 'volt';

    this.modal = document.getElementById('hero-select-modal');
    this.cards = document.querySelectorAll('.hero-card');
    this.btnDeploy = document.getElementById('btn-deploy');

    this.scoreboardModal = document.getElementById('scoreboard-modal');
    this.blueTableBody = document.querySelector('#blue-team-table tbody');
    this.redTableBody = document.querySelector('#red-team-table tbody');

    this.clickToPlay = document.getElementById('click-to-play');

    this.setupListeners(onHeroSelectCallback, onDeployCallback);
  }

  setupListeners(onHeroSelectCallback, onDeployCallback) {
    this.cards.forEach(card => {
      card.addEventListener('click', () => {
        this.cards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.selectedHeroKey = card.dataset.hero;
        onHeroSelectCallback(this.selectedHeroKey);
      });
    });

    this.btnDeploy.addEventListener('click', () => {
      this.modal.classList.add('hidden');
      onDeployCallback(this.selectedHeroKey);
    });
  }

  toggleScoreboard(show) {
    if (show) {
      this.scoreboardModal.classList.remove('hidden');
    } else {
      this.scoreboardModal.classList.add('hidden');
    }
  }

  updateScoreboard(playerState, botManager) {
    // Populate Blue Team (Player + Blue AI Bots)
    let blueHTML = `
      <tr>
        <td><strong>${playerState.hero.name}</strong></td>
        <td>YOU (PLAYER)</td>
        <td>${playerState.kills}</td>
        <td>${playerState.deaths}</td>
        <td>${playerState.damage}</td>
        <td>${playerState.healing}</td>
      </tr>
    `;

    botManager.bots.filter(b => b.team === 'blue').forEach(bot => {
      blueHTML += `
        <tr>
          <td>${bot.heroType.toUpperCase()}</td>
          <td>BOT (${bot.id})</td>
          <td>${bot.kills}</td>
          <td>${bot.deaths}</td>
          <td>${bot.damageDealt}</td>
          <td>${bot.healingDealt}</td>
        </tr>
      `;
    });
    this.blueTableBody.innerHTML = blueHTML;

    // Populate Red Team (Enemy AI Bots)
    let redHTML = '';
    botManager.bots.filter(b => b.team === 'red').forEach(bot => {
      redHTML += `
        <tr>
          <td>${bot.heroType.toUpperCase()}</td>
          <td>BOT (${bot.id})</td>
          <td>${bot.kills}</td>
          <td>${bot.deaths}</td>
          <td>${bot.damageDealt}</td>
          <td>${bot.healingDealt}</td>
        </tr>
      `;
    });
    this.redTableBody.innerHTML = redHTML;
  }

  showClickToPlay(show) {
    if (show) {
      this.clickToPlay.classList.remove('hidden');
    } else {
      this.clickToPlay.classList.add('hidden');
    }
  }
}
