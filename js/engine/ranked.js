/* ==========================================================================
   AETHERIA: HYPERSTRIKE — Vertical Slice 1
   RANKED ELO MATCHMAKING ENGINE
   ========================================================================== */

export class RankedEngine {
  constructor() {
    this.K_FACTOR = 32;
    this.PLACEMENT_MATCHES = 5;

    this.TIERS = [
      { name: 'BRONZE',    min: 0,    max: 999,  color: '#cd7f32', icon: '🥉' },
      { name: 'SILVER',    min: 1000, max: 1499, color: '#c0c0c0', icon: '🥈' },
      { name: 'GOLD',      min: 1500, max: 1999, color: '#ffd700', icon: '🥇' },
      { name: 'PLATINUM',  min: 2000, max: 2499, color: '#00f3ff', icon: '💠' },
      { name: 'DIAMOND',   min: 2500, max: 2999, color: '#b9f2ff', icon: '💎' },
      { name: 'MASTER',    min: 3000, max: 3499, color: '#e040fb', icon: '👑' },
      { name: 'GRANDMASTER', min: 3500, max: 3999, color: '#ff6b00', icon: '🔥' },
      { name: 'RADIANT',   min: 4000, max: 9999, color: '#fffb00', icon: '✨' },
    ];

    this.leaderboard = [];
    this._load();
  }

  _load() {
    const saved = localStorage.getItem('aetheria_ranked');
    if (saved) {
      const d = JSON.parse(saved);
      this.elo = d.elo;
      this.wins = d.wins;
      this.losses = d.losses;
      this.placements = d.placements;
      this.season = d.season || 1;
    } else {
      this.elo = 1000;
      this.wins = 0;
      this.losses = 0;
      this.placements = 0;
      this.season = 1;
    }
    this._generateLeaderboard();
  }

  _save() {
    localStorage.setItem('aetheria_ranked', JSON.stringify({
      elo: this.elo, wins: this.wins, losses: this.losses,
      placements: this.placements, season: this.season
    }));
  }

  _generateLeaderboard() {
    const names = [
      'VOIDRUNNER', 'NEXUS_ACE', 'PLASMA_WOLF', 'DELTA_GHOST',
      'AETHER_STRIKE', 'CRIMSON_SYN', 'ZERO_PROTOCOL', 'KIRA_NOVA',
      'SHADOW_BYTE', 'TITAN_REX'
    ];
    this.leaderboard = names.map((name, i) => ({
      name, elo: 4200 - i * 180 + Math.floor(Math.random() * 80),
      wins: 80 - i * 6, losses: 20 + i * 4
    }));
    // Insert player
    this.leaderboard.push({ name: 'YOU ★', elo: this.elo, wins: this.wins, losses: this.losses, isPlayer: true });
    this.leaderboard.sort((a, b) => b.elo - a.elo);
  }

  getTier(elo = this.elo) {
    return this.TIERS.find(t => elo >= t.min && elo <= t.max) || this.TIERS[0];
  }

  // Expected win probability (Elo formula)
  _expectedScore(playerElo, opponentElo) {
    return 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  }

  processMatch(won, opponentElo = null) {
    const oppElo = opponentElo ?? (this.elo + (Math.random() * 400 - 200));
    const expected = this._expectedScore(this.elo, oppElo);
    const actual = won ? 1 : 0;
    const delta = Math.round(this.K_FACTOR * (actual - expected));
    const oldElo = this.elo;
    const oldTier = this.getTier(oldElo);

    this.elo = Math.max(0, this.elo + delta);
    if (won) this.wins++;
    else this.losses++;
    this.placements = Math.min(this.placements + 1, this.PLACEMENT_MATCHES);

    const newTier = this.getTier(this.elo);
    const tierChanged = oldTier.name !== newTier.name;
    const promoted = tierChanged && this.elo > oldElo;
    const demoted  = tierChanged && this.elo < oldElo;

    this._generateLeaderboard();
    this._save();

    return { delta, oldElo, newElo: this.elo, won, promoted, demoted, oldTier, newTier };
  }

  // Simulate a quick bot match for testing
  simulateMatch() {
    return this.processMatch(Math.random() > 0.45);
  }

  getWinRate() {
    const total = this.wins + this.losses;
    return total === 0 ? 0 : ((this.wins / total) * 100).toFixed(1);
  }
}

// ─── Ranked UI Controller ────────────────────────────────────────────────────
export class RankedUIController {
  constructor(engine) {
    this.engine = engine;
    this._injectHTML();
    this._bindEvents();
  }

  _injectHTML() {
    const overlay = document.createElement('div');
    overlay.id = 'ranked-screen';
    overlay.className = 'modal-overlay hidden';
    overlay.innerHTML = `
      <div class="ranked-box glass-panel-heavy">
        <div class="ranked-header">
          <h2 class="ranked-title">⚡ RANKED COMPETITIVE</h2>
          <button id="btn-close-ranked" class="btn-close-modal">✖ CLOSE</button>
        </div>

        <div class="ranked-body">
          <!-- My Rank Panel -->
          <div class="my-rank-panel glass-panel">
            <div id="rank-tier-icon" class="rank-tier-icon"></div>
            <div id="rank-tier-name" class="rank-tier-name"></div>
            <div id="rank-elo-val" class="rank-elo-val"></div>
            <div class="rank-progress-wrap">
              <div id="rank-progress-bar" class="rank-progress-bar"></div>
            </div>
            <div class="rank-stats-row">
              <span id="rank-wins">W: 0</span>
              <span id="rank-losses">L: 0</span>
              <span id="rank-winrate">WR: 0%</span>
            </div>
            <button id="btn-simulate-match" class="btn-primary-glow" style="margin-top:16px;">⚔ SIMULATE RANKED MATCH</button>
          </div>

          <!-- Leaderboard -->
          <div class="ranked-leaderboard glass-panel">
            <h3>🏆 SEASON 1 LEADERBOARD</h3>
            <table id="ranked-lb-table">
              <thead><tr><th>#</th><th>PLAYER</th><th>TIER</th><th>ELO</th><th>W/L</th></tr></thead>
              <tbody id="ranked-lb-body"></tbody>
            </table>
          </div>
        </div>

        <!-- Rank Ceremony Overlay -->
        <div id="rank-ceremony" class="rank-ceremony hidden">
          <div id="rank-ceremony-text" class="rank-ceremony-text"></div>
          <div id="rank-ceremony-elo" class="rank-ceremony-elo"></div>
        </div>
      </div>
    `;
    document.getElementById('ui-layer').appendChild(overlay);
    this._refresh();
  }

  _refresh() {
    const e = this.engine;
    const tier = e.getTier();
    const nextTier = e.TIERS[Math.min(e.TIERS.indexOf(tier) + 1, e.TIERS.length - 1)];
    const progress = ((e.elo - tier.min) / (tier.max - tier.min + 1)) * 100;

    document.getElementById('rank-tier-icon').textContent = tier.icon;
    document.getElementById('rank-tier-icon').style.color = tier.color;
    document.getElementById('rank-tier-name').textContent = tier.name;
    document.getElementById('rank-tier-name').style.color = tier.color;
    document.getElementById('rank-elo-val').textContent = `${e.elo} ELO`;
    document.getElementById('rank-progress-bar').style.width = `${Math.min(progress, 100)}%`;
    document.getElementById('rank-progress-bar').style.background = `linear-gradient(90deg, ${tier.color}, #fff)`;
    document.getElementById('rank-wins').textContent = `W: ${e.wins}`;
    document.getElementById('rank-losses').textContent = `L: ${e.losses}`;
    document.getElementById('rank-winrate').textContent = `WR: ${e.getWinRate()}%`;

    // Leaderboard
    const tbody = document.getElementById('ranked-lb-body');
    tbody.innerHTML = e.leaderboard.slice(0, 12).map((p, i) => {
      const t = e.getTier(p.elo);
      return `<tr class="${p.isPlayer ? 'lb-player-row' : ''}">
        <td>${i + 1}</td>
        <td>${p.name}</td>
        <td style="color:${t.color}">${t.icon} ${t.name}</td>
        <td>${p.elo}</td>
        <td>${p.wins}/${p.losses}</td>
      </tr>`;
    }).join('');
  }

  _showCeremony(result) {
    const el = document.getElementById('rank-ceremony');
    const txt = document.getElementById('rank-ceremony-text');
    const elo = document.getElementById('rank-ceremony-elo');
    el.classList.remove('hidden');

    if (result.promoted) {
      txt.textContent = `🎉 RANK UP! ${result.newTier.icon} ${result.newTier.name}`;
      txt.style.color = result.newTier.color;
    } else if (result.demoted) {
      txt.textContent = `📉 RANK DOWN — ${result.newTier.icon} ${result.newTier.name}`;
      txt.style.color = '#ff4444';
    } else {
      txt.textContent = result.won ? '⚡ VICTORY!' : '💀 DEFEAT';
      txt.style.color = result.won ? '#00f3ff' : '#ff4444';
    }

    elo.textContent = `${result.oldElo} ELO → ${result.newElo} ELO  (${result.delta >= 0 ? '+' : ''}${result.delta})`;
    setTimeout(() => el.classList.add('hidden'), 3500);
    this._refresh();
  }

  _bindEvents() {
    document.getElementById('btn-close-ranked')?.addEventListener('click', () => {
      document.getElementById('ranked-screen').classList.add('hidden');
    });
    document.getElementById('btn-simulate-match')?.addEventListener('click', () => {
      const result = this.engine.simulateMatch();
      this._showCeremony(result);
    });
  }

  open() {
    this._refresh();
    document.getElementById('ranked-screen').classList.remove('hidden');
  }
}
