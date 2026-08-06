/* ==========================================================================
   AETHERIA: HYPERSTRIKE — Vertical Slice 5
   CLAN / GUILD WAR SYSTEM
   ========================================================================== */

const CLAN_EMBLEMS = ['🦅', '🐺', '🐉', '🦁', '🌑', '⚡', '💀', '🔥', '🌊', '🌌'];
const CLAN_TAGS = ['AETHER', 'NEXUS', 'VOID', 'NOVA', 'APEX', 'TITAN', 'GHOST', 'CYBER', 'IRON', 'DELTA'];

function generateNPCClan(i) {
  return {
    id: `npc_clan_${i}`,
    name: `${CLAN_TAGS[i % CLAN_TAGS.length]} ORDER`,
    emblem: CLAN_EMBLEMS[i % CLAN_EMBLEMS.length],
    tag: `[${CLAN_TAGS[i % CLAN_TAGS.length].slice(0, 3)}]`,
    prestige: Math.floor(Math.random() * 5000) + 1000,
    wins: Math.floor(Math.random() * 80) + 20,
    losses: Math.floor(Math.random() * 30) + 5,
    members: Array.from({ length: Math.floor(Math.random() * 8) + 3 }, (_, j) => ({
      name: `OPERATIVE_${j + 1}`,
      role: j === 0 ? 'Leader' : j === 1 ? 'Officer' : 'Member',
      elo: Math.floor(Math.random() * 2000) + 1000,
    })),
    territory: Math.floor(Math.random() * 6),
    isNPC: true,
  };
}

export class ClanEngine {
  constructor() {
    this.MAX_CLAN_SIZE = 20;
    this.npcClans = Array.from({ length: 9 }, (_, i) => generateNPCClan(i));
    this._load();
  }

  _load() {
    const saved = localStorage.getItem('aetheria_clan');
    if (saved) {
      this.playerClan = JSON.parse(saved);
    } else {
      this.playerClan = null;
    }
  }

  _save() {
    if (this.playerClan) {
      localStorage.setItem('aetheria_clan', JSON.stringify(this.playerClan));
    } else {
      localStorage.removeItem('aetheria_clan');
    }
  }

  createClan({ name, emblem, tag }) {
    if (this.playerClan) return { ok: false, msg: 'Already in a clan. Leave first.' };
    if (!name || name.length < 3) return { ok: false, msg: 'Clan name must be at least 3 characters.' };
    this.playerClan = {
      id: `player_clan_${Date.now()}`,
      name, emblem: emblem || '⚡', tag: tag || `[${name.slice(0, 3).toUpperCase()}]`,
      prestige: 0, wins: 0, losses: 0,
      territory: 0,
      members: [{ name: 'YOU ★', role: 'Leader', elo: 1200 }],
      isNPC: false,
    };
    this._save();
    return { ok: true, clan: this.playerClan };
  }

  leaveClan() {
    this.playerClan = null;
    this._save();
  }

  recruitMember(memberName) {
    if (!this.playerClan) return { ok: false, msg: 'Not in a clan.' };
    if (this.playerClan.members.length >= this.MAX_CLAN_SIZE) return { ok: false, msg: 'Clan is full (20/20).' };
    const already = this.playerClan.members.find(m => m.name === memberName);
    if (already) return { ok: false, msg: 'Member already in clan.' };
    const member = { name: memberName, role: 'Member', elo: Math.floor(Math.random() * 1500) + 800 };
    this.playerClan.members.push(member);
    this._save();
    return { ok: true, member };
  }

  kickMember(memberName) {
    if (!this.playerClan) return { ok: false, msg: 'Not in a clan.' };
    const idx = this.playerClan.members.findIndex(m => m.name === memberName && m.role !== 'Leader');
    if (idx === -1) return { ok: false, msg: 'Member not found or is leader.' };
    this.playerClan.members.splice(idx, 1);
    this._save();
    return { ok: true };
  }

  declareWar(targetClanId) {
    if (!this.playerClan) return { ok: false, msg: 'Not in a clan.' };
    const target = this.npcClans.find(c => c.id === targetClanId);
    if (!target) return { ok: false, msg: 'Target clan not found.' };
    // Simulate war outcome based on prestige difference
    const myPower = this.playerClan.prestige + this.playerClan.members.length * 100;
    const theirPower = target.prestige + target.members.length * 80;
    const winChance = myPower / (myPower + theirPower);
    const won = Math.random() < winChance;
    const prestigeGain = won ? 250 : -50;
    const territoryChange = won ? 1 : 0;

    this.playerClan.prestige = Math.max(0, this.playerClan.prestige + prestigeGain);
    this.playerClan.territory += territoryChange;
    if (won) {
      this.playerClan.wins++;
      target.losses++;
      target.territory = Math.max(0, target.territory - 1);
    } else {
      this.playerClan.losses++;
      target.wins++;
    }
    this._save();

    return { ok: true, won, prestigeGain, target, myPower, theirPower };
  }

  getClanRanking() {
    const all = [...this.npcClans];
    if (this.playerClan) all.push(this.playerClan);
    return all.sort((a, b) => b.prestige - a.prestige);
  }

  getWinRate() {
    if (!this.playerClan) return '0.0';
    const total = this.playerClan.wins + this.playerClan.losses;
    return total === 0 ? '0.0' : ((this.playerClan.wins / total) * 100).toFixed(1);
  }
}

// ─── Clan UI Controller ──────────────────────────────────────────────────────
export class ClanUI {
  constructor(engine) {
    this.engine = engine;
    this._injectHTML();
    this._bindEvents();
  }

  _clanCardHTML(clan, rank) {
    const isPlayer = !clan.isNPC;
    return `
      <div class="clan-card glass-panel ${isPlayer ? 'clan-player-card' : ''}">
        <div class="clan-rank">#${rank}</div>
        <div class="clan-emblem">${clan.emblem}</div>
        <div class="clan-info">
          <div class="clan-name">${clan.tag} ${clan.name} ${isPlayer ? '<span class="clan-you-badge">(YOU)</span>' : ''}</div>
          <div class="clan-stats">
            <span>⭐ ${clan.prestige} Prestige</span>
            <span>W:${clan.wins} L:${clan.losses}</span>
            <span>🏴 ${clan.territory} Territories</span>
            <span>👥 ${clan.members.length}</span>
          </div>
        </div>
        ${!isPlayer ? `<button class="btn-declare-war btn-danger-sm" data-clanid="${clan.id}">⚔️ DECLARE WAR</button>` : ''}
      </div>`;
  }

  _injectHTML() {
    const overlay = document.createElement('div');
    overlay.id = 'clan-screen';
    overlay.className = 'modal-overlay hidden';
    overlay.innerHTML = `
      <div class="clan-box glass-panel-heavy">
        <div class="clan-header">
          <h2>🛡️ CLAN WARS</h2>
          <button id="btn-close-clan" class="btn-close-modal">✖ CLOSE</button>
        </div>

        <!-- Tabs -->
        <div class="bp-tabs">
          <button class="bp-tab active" data-ctab="my-clan">🛡️ MY CLAN</button>
          <button class="bp-tab" data-ctab="ranking">🏆 RANKING</button>
          <button class="bp-tab" data-ctab="war-map">🗺️ WAR MAP</button>
        </div>

        <!-- My Clan -->
        <div id="clan-tab-my-clan" class="bp-tab-content">
          <div id="my-clan-panel"></div>
        </div>

        <!-- Ranking -->
        <div id="clan-tab-ranking" class="bp-tab-content hidden">
          <div id="clan-ranking-list"></div>
        </div>

        <!-- War Map -->
        <div id="clan-tab-war-map" class="bp-tab-content hidden">
          <div class="war-map-container">
            <canvas id="war-map-canvas" width="500" height="300"></canvas>
            <div id="war-map-legend" class="war-map-legend glass-panel"></div>
          </div>
        </div>

        <!-- War Result Ceremony -->
        <div id="war-result-ceremony" class="rank-ceremony hidden">
          <div id="war-result-text" class="rank-ceremony-text"></div>
          <div id="war-result-detail" class="rank-ceremony-elo"></div>
        </div>
      </div>
    `;
    document.getElementById('ui-layer').appendChild(overlay);
  }

  _renderMyClan() {
    const e = this.engine;
    const panel = document.getElementById('my-clan-panel');
    if (!panel) return;
    if (!e.playerClan) {
      panel.innerHTML = `
        <div class="clan-create-panel glass-panel">
          <h3>You are not in a clan.</h3>
          <div class="clan-form">
            <input id="clan-create-name" type="text" placeholder="Clan Name (min 3 chars)" class="clan-input" />
            <input id="clan-create-tag" type="text" placeholder="Tag e.g. [ACE]" class="clan-input" />
            <select id="clan-create-emblem" class="clan-input">
              ${CLAN_EMBLEMS.map(e => `<option value="${e}">${e}</option>`).join('')}
            </select>
            <button id="btn-create-clan" class="btn-primary-glow">🛡️ CREATE CLAN</button>
          </div>
        </div>`;
      document.getElementById('btn-create-clan')?.addEventListener('click', () => {
        const name = document.getElementById('clan-create-name').value.trim();
        const tag = document.getElementById('clan-create-tag').value.trim() || `[${name.slice(0, 3).toUpperCase()}]`;
        const emblem = document.getElementById('clan-create-emblem').value;
        const result = e.createClan({ name, emblem, tag });
        if (result.ok) this._refresh();
        else alert(result.msg);
      });
    } else {
      const c = e.playerClan;
      panel.innerHTML = `
        <div class="my-clan-display">
          <div class="my-clan-hero glass-panel">
            <div class="clan-emblem-big">${c.emblem}</div>
            <div>
              <div class="clan-name-big">${c.tag} ${c.name}</div>
              <div class="clan-stats-big">
                <span>⭐ ${c.prestige} Prestige</span>
                <span>W:${c.wins} L:${c.losses}</span>
                <span>🏴 ${c.territory} Territories</span>
                <span>WR: ${e.getWinRate()}%</span>
              </div>
            </div>
          </div>

          <div class="clan-members-panel glass-panel">
            <h3>👥 CLAN ROSTER (${c.members.length}/${e.MAX_CLAN_SIZE})</h3>
            <div class="clan-members-list">
              ${c.members.map(m => `
                <div class="clan-member-row">
                  <span class="cm-role ${m.role === 'Leader' ? 'cm-leader' : ''}">${m.role}</span>
                  <span class="cm-name">${m.name}</span>
                  <span class="cm-elo">${m.elo} ELO</span>
                  ${m.role !== 'Leader' ? `<button class="btn-kick-member btn-danger-sm" data-member="${m.name}">KICK</button>` : ''}
                </div>`).join('')}
            </div>
            <div class="clan-recruit-row">
              <input id="recruit-name-input" type="text" placeholder="Recruit by name..." class="clan-input" />
              <button id="btn-recruit" class="btn-primary-glow">+ RECRUIT</button>
            </div>
            <button id="btn-leave-clan" class="btn-danger-sm" style="margin-top:12px">🚪 LEAVE CLAN</button>
          </div>
        </div>`;
      // Bind kick buttons
      document.querySelectorAll('.btn-kick-member').forEach(btn => {
        btn.addEventListener('click', () => {
          e.kickMember(btn.dataset.member);
          this._refresh();
        });
      });
      document.getElementById('btn-recruit')?.addEventListener('click', () => {
        const name = document.getElementById('recruit-name-input').value.trim();
        const result = e.recruitMember(name || `OPERATIVE_${Date.now()}`);
        if (!result.ok) alert(result.msg);
        this._refresh();
      });
      document.getElementById('btn-leave-clan')?.addEventListener('click', () => {
        if (confirm('Leave your clan?')) { e.leaveClan(); this._refresh(); }
      });
    }
  }

  _renderRanking() {
    const ranking = this.engine.getClanRanking();
    const list = document.getElementById('clan-ranking-list');
    if (list) list.innerHTML = ranking.map((c, i) => this._clanCardHTML(c, i + 1)).join('');

    // Bind war buttons
    document.querySelectorAll('.btn-declare-war').forEach(btn => {
      btn.addEventListener('click', () => {
        const result = this.engine.declareWar(btn.dataset.clanid);
        if (!result.ok) { alert(result.msg); return; }
        this._showWarCeremony(result);
        this._refresh();
      });
    });
  }

  _renderWarMap() {
    const canvas = document.getElementById('war-map-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const clans = this.engine.getClanRanking().slice(0, 10);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw hexagonal territory grid
    const hexSize = 42;
    const cols = 5, rows = 3;
    const hexPositions = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = 60 + c * (hexSize * 1.75) + (r % 2) * hexSize * 0.88;
        const y = 60 + r * (hexSize * 1.5);
        hexPositions.push({ x, y, clan: clans[r * cols + c] });
      }
    }

    hexPositions.forEach(({ x, y, clan }) => {
      if (!clan) return;
      ctx.beginPath();
      for (let a = 0; a < 6; a++) {
        const angle = Math.PI / 180 * (60 * a - 30);
        const px = x + hexSize * 0.9 * Math.cos(angle);
        const py = y + hexSize * 0.9 * Math.sin(angle);
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = !clan.isNPC ? 'rgba(0,243,255,0.25)' : 'rgba(255,50,50,0.15)';
      ctx.strokeStyle = !clan.isNPC ? '#00f3ff' : '#ff4444';
      ctx.lineWidth = 2;
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(clan.emblem, x, y + 6);
      ctx.font = '9px Rajdhani, monospace';
      ctx.fillStyle = '#aaa';
      ctx.fillText(clan.name.slice(0, 8), x, y + 22);
    });

    // Legend
    const legend = document.getElementById('war-map-legend');
    if (legend) {
      legend.innerHTML = `
        <div><span style="color:#00f3ff">■</span> Your Territory</div>
        <div><span style="color:#ff4444">■</span> Enemy Territory</div>
        <div style="margin-top:8px;font-size:11px">Hover territories to see clan info.<br>Click RANKING tab to Declare War!</div>
      `;
    }
  }

  _showWarCeremony(result) {
    const el = document.getElementById('war-result-ceremony');
    const txt = document.getElementById('war-result-text');
    const detail = document.getElementById('war-result-detail');
    el.classList.remove('hidden');
    txt.textContent = result.won ? `🏆 WAR WON vs ${result.target.emblem} ${result.target.name}!` : `💀 WAR LOST vs ${result.target.emblem} ${result.target.name}`;
    txt.style.color = result.won ? '#ffd700' : '#ff4444';
    detail.textContent = result.won
      ? `+${result.prestigeGain} Prestige | +1 Territory Captured`
      : `${result.prestigeGain} Prestige | No territory gained`;
    setTimeout(() => el.classList.add('hidden'), 4000);
  }

  _refresh() {
    const activeTab = document.querySelector('.bp-tab.active[data-ctab]')?.dataset.ctab || 'my-clan';
    this._renderMyClan();
    this._renderRanking();
    this._renderWarMap();
  }

  _bindEvents() {
    document.getElementById('btn-close-clan')?.addEventListener('click', () =>
      document.getElementById('clan-screen').classList.add('hidden'));

    document.querySelectorAll('.bp-tab[data-ctab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.bp-tab[data-ctab]').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.bp-tab-content').forEach(c => c.classList.add('hidden'));
        tab.classList.add('active');
        document.getElementById(`clan-tab-${tab.dataset.ctab}`).classList.remove('hidden');
      });
    });
  }

  open() {
    this._refresh();
    document.getElementById('clan-screen').classList.remove('hidden');
  }
}
