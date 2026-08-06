/* ==========================================================================
   AETHERIA: HYPERSTRIKE — Vertical Slice 2
   BATTLE PASS SEASON 1 — 50-Tier Progression with Daily / Weekly Challenges
   ========================================================================== */

const SEASON_1_REWARDS = [
  // Free Track (every tier)
  { tier: 1,  track: 'free',    type: 'xp',       label: '+500 XP Boost',         icon: '⚡' },
  { tier: 2,  track: 'premium', type: 'title',     label: 'Title: "Initiate"',     icon: '🎖️' },
  { tier: 3,  track: 'free',    type: 'cores',     label: '100 Cyber Cores',       icon: '💠' },
  { tier: 4,  track: 'premium', type: 'skin',      label: 'Skin: CYBER WRAITH',    icon: '🥷' },
  { tier: 5,  track: 'free',    type: 'spray',     label: 'Spray: "HEADSHOT"',     icon: '💢' },
  { tier: 6,  track: 'premium', type: 'cores',     label: '200 Cyber Cores',       icon: '💠' },
  { tier: 7,  track: 'free',    type: 'xp',        label: '+750 XP Boost',         icon: '⚡' },
  { tier: 8,  track: 'premium', type: 'skin',      label: 'Skin: VOID PHANTOM',    icon: '👻' },
  { tier: 9,  track: 'free',    type: 'title',     label: 'Title: "Storm Caller"', icon: '⛈️' },
  { tier: 10, track: 'premium', type: 'emote',     label: 'Emote: VICTORY PULSE',  icon: '💃' },
  { tier: 11, track: 'free',    type: 'cores',     label: '150 Cyber Cores',       icon: '💠' },
  { tier: 12, track: 'premium', type: 'skin',      label: 'Skin: GOLD OPERATIVE',  icon: '⭐' },
  { tier: 13, track: 'free',    type: 'xp',        label: '+1000 XP Boost',        icon: '⚡' },
  { tier: 14, track: 'premium', type: 'card',      label: 'Player Card: "APEX"',   icon: '🃏' },
  { tier: 15, track: 'free',    type: 'spray',     label: 'Spray: "OVERKILL"',     icon: '🔥' },
  { tier: 16, track: 'premium', type: 'skin',      label: 'Skin: NEON PHANTOM',    icon: '🌈' },
  { tier: 17, track: 'free',    type: 'cores',     label: '300 Cyber Cores',       icon: '💠' },
  { tier: 18, track: 'premium', type: 'emote',     label: 'Emote: CYBER STOMP',    icon: '💥' },
  { tier: 19, track: 'free',    type: 'title',     label: 'Title: "Warlord"',      icon: '⚔️' },
  { tier: 20, track: 'premium', type: 'skin',      label: 'Skin: TITAN ARMOR S1',  icon: '🛡️' },
  { tier: 21, track: 'free',    type: 'xp',        label: '+1500 XP Boost',        icon: '⚡' },
  { tier: 22, track: 'premium', type: 'skin',      label: 'Skin: ARCTIC GHOST',    icon: '❄️' },
  { tier: 23, track: 'free',    type: 'cores',     label: '250 Cyber Cores',       icon: '💠' },
  { tier: 24, track: 'premium', type: 'spray',     label: 'Spray: "DOMINATOR"',    icon: '🏆' },
  { tier: 25, track: 'free',    type: 'skin',      label: 'Skin: CHROME BLADE',    icon: '🗡️' },
  { tier: 26, track: 'premium', type: 'emote',     label: 'Emote: HEADBANG',       icon: '🤘' },
  { tier: 27, track: 'free',    type: 'title',     label: 'Title: "Apex Predator"',icon: '🦅' },
  { tier: 28, track: 'premium', type: 'skin',      label: 'Skin: INFERNO EDGE',    icon: '🔥' },
  { tier: 29, track: 'free',    type: 'cores',     label: '400 Cyber Cores',       icon: '💠' },
  { tier: 30, track: 'premium', type: 'skin',      label: 'Skin: RADIANT FORM S1', icon: '✨' },
  { tier: 31, track: 'free',    type: 'xp',        label: '+2000 XP Boost',        icon: '⚡' },
  { tier: 32, track: 'premium', type: 'card',      label: 'Player Card: "LEGEND"', icon: '🃏' },
  { tier: 33, track: 'free',    type: 'spray',     label: 'Spray: "WARLORD"',      icon: '💀' },
  { tier: 34, track: 'premium', type: 'skin',      label: 'Skin: OBSIDIAN WRAITH', icon: '🌑' },
  { tier: 35, track: 'free',    type: 'title',     label: 'Title: "Grand Master"', icon: '👑' },
  { tier: 36, track: 'premium', type: 'emote',     label: 'Emote: THRONE SIT',     icon: '🪑' },
  { tier: 37, track: 'free',    type: 'cores',     label: '500 Cyber Cores',       icon: '💠' },
  { tier: 38, track: 'premium', type: 'skin',      label: 'Skin: VOID REAPER',     icon: '💜' },
  { tier: 39, track: 'free',    type: 'title',     label: 'Title: "Eternal"',      icon: '♾️' },
  { tier: 40, track: 'premium', type: 'skin',      label: 'Skin: GOLD TITAN MKII', icon: '🏆' },
  { tier: 41, track: 'free',    type: 'xp',        label: '+3000 XP Boost',        icon: '⚡' },
  { tier: 42, track: 'premium', type: 'spray',     label: 'Spray: "ASCENDED"',     icon: '🌟' },
  { tier: 43, track: 'free',    type: 'cores',     label: '600 Cyber Cores',       icon: '💠' },
  { tier: 44, track: 'premium', type: 'skin',      label: 'Skin: DIVINE NOVA',     icon: '🌠' },
  { tier: 45, track: 'free',    type: 'title',     label: 'Title: "Transcendent"', icon: '🌌' },
  { tier: 46, track: 'premium', type: 'emote',     label: 'Emote: GALAXYBRAIN',    icon: '🧠' },
  { tier: 47, track: 'free',    type: 'cores',     label: '750 Cyber Cores',       icon: '💠' },
  { tier: 48, track: 'premium', type: 'skin',      label: 'Skin: CELESTIAL BLADE', icon: '⚡' },
  { tier: 49, track: 'free',    type: 'title',     label: 'Title: "RADIANT ONE"',  icon: '✨' },
  { tier: 50, track: 'premium', type: 'skin',      label: '🏆 SEASON 1 CHAMPION SKIN: "AETHERIAN GOD"', icon: '👑' },
];

const DAILY_CHALLENGES = [
  { id: 'daily_kills',    label: 'Get 10 Eliminations in any mode',    xp: 800,  current: 0, goal: 10  },
  { id: 'daily_headshot', label: 'Land 5 headshots',                   xp: 500,  current: 0, goal: 5   },
  { id: 'daily_win',      label: 'Win 1 competitive match',            xp: 1500, current: 0, goal: 1   },
];

const WEEKLY_CHALLENGES = [
  { id: 'weekly_kills',   label: 'Get 50 Eliminations this week',      xp: 5000, current: 0, goal: 50  },
  { id: 'weekly_mvp',     label: 'Be MVP 3 times',                     xp: 4000, current: 0, goal: 3   },
  { id: 'weekly_boss',    label: 'Defeat TITANUS OMEGA 2 times',       xp: 8000, current: 0, goal: 2   },
  { id: 'weekly_playtime',label: 'Play for 60 minutes total',          xp: 3000, current: 0, goal: 60  },
];

export class BattlePassEngine {
  constructor() {
    this.XP_PER_TIER = 1000;
    this._load();
  }

  _load() {
    const saved = localStorage.getItem('aetheria_battlepass');
    if (saved) {
      const d = JSON.parse(saved);
      this.tier = d.tier;
      this.xp = d.xp;
      this.isPremium = d.isPremium;
      this.claimed = new Set(d.claimed);
      this.dailies = d.dailies || JSON.parse(JSON.stringify(DAILY_CHALLENGES));
      this.weeklies = d.weeklies || JSON.parse(JSON.stringify(WEEKLY_CHALLENGES));
      this.lastDaily = d.lastDaily || null;
    } else {
      this.tier = 1;
      this.xp = 0;
      this.isPremium = false;
      this.claimed = new Set();
      this.dailies = JSON.parse(JSON.stringify(DAILY_CHALLENGES));
      this.weeklies = JSON.parse(JSON.stringify(WEEKLY_CHALLENGES));
      this.lastDaily = null;
    }
  }

  _save() {
    localStorage.setItem('aetheria_battlepass', JSON.stringify({
      tier: this.tier, xp: this.xp, isPremium: this.isPremium,
      claimed: [...this.claimed],
      dailies: this.dailies, weeklies: this.weeklies, lastDaily: this.lastDaily
    }));
  }

  addXP(amount) {
    this.xp += amount;
    let tiersGained = 0;
    while (this.xp >= this.XP_PER_TIER && this.tier < 50) {
      this.xp -= this.XP_PER_TIER;
      this.tier++;
      tiersGained++;
    }
    if (this.tier >= 50) this.xp = 0;
    this._save();
    return tiersGained;
  }

  // Claim a tier reward
  claimReward(tier) {
    const key = `t${tier}`;
    if (this.claimed.has(key)) return false;
    const reward = SEASON_1_REWARDS.find(r => r.tier === tier);
    if (!reward) return false;
    if (reward.track === 'premium' && !this.isPremium) return false;
    if (tier > this.tier) return false;
    this.claimed.add(key);
    if (reward.type === 'cores') {
      const cores = parseInt(reward.label) || 100;
      // Emit event for inventory to pick up
      window.dispatchEvent(new CustomEvent('aetheria:cores', { detail: { amount: cores } }));
    }
    this._save();
    return true;
  }

  upgradeToPremium() {
    this.isPremium = true;
    this._save();
  }

  progressChallenge(id, amount = 1) {
    const ch = [...this.dailies, ...this.weeklies].find(c => c.id === id);
    if (!ch || ch.current >= ch.goal) return false;
    ch.current = Math.min(ch.current + amount, ch.goal);
    if (ch.current >= ch.goal) {
      this.addXP(ch.xp);
    }
    this._save();
    return true;
  }

  getProgressPct() {
    return Math.min((this.xp / this.XP_PER_TIER) * 100, 100).toFixed(1);
  }

  getRewards() { return SEASON_1_REWARDS; }
}

// ─── Battle Pass UI Controller ────────────────────────────────────────────────
export class BattlePassUI {
  constructor(engine) {
    this.engine = engine;
    this._injectHTML();
    this._bindEvents();
  }

  _tierHTML(reward) {
    const e = this.engine;
    const key = `t${reward.tier}`;
    const claimed = e.claimed.has(key);
    const unlocked = reward.tier <= e.tier;
    const canClaim = unlocked && !claimed && (reward.track === 'free' || e.isPremium);
    const isPrem = reward.track === 'premium';

    return `
      <div class="bp-tier ${isPrem ? 'bp-premium' : 'bp-free'} ${claimed ? 'bp-claimed' : ''} ${unlocked ? 'bp-unlocked' : ''}">
        <div class="bp-tier-num">T${reward.tier}</div>
        <div class="bp-tier-icon">${reward.icon}</div>
        <div class="bp-tier-label">${reward.label}</div>
        ${canClaim ? `<button class="btn-claim-bp" data-tier="${reward.tier}">CLAIM</button>` : ''}
        ${claimed ? '<div class="bp-claimed-badge">✓</div>' : ''}
        ${isPrem && !e.isPremium && !claimed ? '<div class="bp-locked-badge">🔒 PREMIUM</div>' : ''}
      </div>`;
  }

  _challengeHTML(c, type) {
    const pct = Math.min((c.current / c.goal) * 100, 100);
    const done = c.current >= c.goal;
    return `
      <div class="challenge-row ${done ? 'challenge-done' : ''}">
        <span class="challenge-label">${c.label}</span>
        <span class="challenge-xp">+${c.xp} XP</span>
        <div class="challenge-bar-wrap"><div class="challenge-bar" style="width:${pct}%"></div></div>
        <span class="challenge-prog">${c.current}/${c.goal}</span>
        ${done ? '<span class="challenge-check">✓ COMPLETE</span>' : ''}
      </div>`;
  }

  _injectHTML() {
    const e = this.engine;
    const overlay = document.createElement('div');
    overlay.id = 'battlepass-screen';
    overlay.className = 'modal-overlay hidden';
    overlay.innerHTML = `
      <div class="bp-box glass-panel-heavy">
        <div class="bp-header">
          <h2 class="bp-title">🏆 BATTLE PASS — SEASON 1</h2>
          <div class="bp-header-right">
            <div class="bp-tier-badge">TIER <span id="bp-cur-tier">${e.tier}</span> / 50</div>
            ${!e.isPremium ? `<button id="btn-buy-premium" class="btn-premium-buy">⭐ GET PREMIUM (1000 Cores)</button>` : `<div class="premium-badge">⭐ PREMIUM</div>`}
            <button id="btn-close-bp" class="btn-close-modal">✖ CLOSE</button>
          </div>
        </div>

        <!-- XP Progress -->
        <div class="bp-xp-bar-wrap">
          <div id="bp-xp-bar" class="bp-xp-bar" style="width:${e.getProgressPct()}%"></div>
          <span id="bp-xp-label" class="bp-xp-label">${e.xp} / 1000 XP to next tier</span>
        </div>

        <!-- Tab Nav -->
        <div class="bp-tabs">
          <button class="bp-tab active" data-tab="rewards">🎁 REWARDS</button>
          <button class="bp-tab" data-tab="daily">📅 DAILY</button>
          <button class="bp-tab" data-tab="weekly">📆 WEEKLY</button>
        </div>

        <!-- Rewards Grid -->
        <div id="bp-tab-rewards" class="bp-tab-content">
          <div class="bp-rewards-grid" id="bp-rewards-grid">
            ${SEASON_1_REWARDS.map(r => this._tierHTML(r)).join('')}
          </div>
        </div>

        <!-- Daily Challenges -->
        <div id="bp-tab-daily" class="bp-tab-content hidden">
          <div class="challenges-panel" id="daily-challenges">
            ${e.dailies.map(c => this._challengeHTML(c, 'daily')).join('')}
          </div>
          <button id="btn-sim-daily" class="btn-primary-glow" style="margin-top:16px">⚡ SIMULATE DAILY PROGRESS</button>
        </div>

        <!-- Weekly Challenges -->
        <div id="bp-tab-weekly" class="bp-tab-content hidden">
          <div class="challenges-panel" id="weekly-challenges">
            ${e.weeklies.map(c => this._challengeHTML(c, 'weekly')).join('')}
          </div>
          <button id="btn-sim-weekly" class="btn-primary-glow" style="margin-top:16px">📆 SIMULATE WEEKLY PROGRESS</button>
        </div>
      </div>
    `;
    document.getElementById('ui-layer').appendChild(overlay);
  }

  _refresh() {
    const e = this.engine;
    const grid = document.getElementById('bp-rewards-grid');
    if (grid) grid.innerHTML = SEASON_1_REWARDS.map(r => this._tierHTML(r)).join('');
    const xpBar = document.getElementById('bp-xp-bar');
    if (xpBar) xpBar.style.width = `${e.getProgressPct()}%`;
    const xpLabel = document.getElementById('bp-xp-label');
    if (xpLabel) xpLabel.textContent = `${e.xp} / 1000 XP to next tier`;
    const curTier = document.getElementById('bp-cur-tier');
    if (curTier) curTier.textContent = e.tier;
    const daily = document.getElementById('daily-challenges');
    if (daily) daily.innerHTML = e.dailies.map(c => this._challengeHTML(c)).join('');
    const weekly = document.getElementById('weekly-challenges');
    if (weekly) weekly.innerHTML = e.weeklies.map(c => this._challengeHTML(c)).join('');
    // Re-bind claim buttons
    document.querySelectorAll('.btn-claim-bp').forEach(btn => {
      btn.addEventListener('click', () => {
        e.claimReward(parseInt(btn.dataset.tier));
        this._refresh();
      });
    });
  }

  _bindEvents() {
    document.getElementById('btn-close-bp')?.addEventListener('click', () =>
      document.getElementById('battlepass-screen').classList.add('hidden'));

    document.getElementById('btn-buy-premium')?.addEventListener('click', () => {
      this.engine.upgradeToPremium();
      this._refresh();
    });

    // Tabs
    document.querySelectorAll('.bp-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.bp-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.bp-tab-content').forEach(c => c.classList.add('hidden'));
        tab.classList.add('active');
        document.getElementById(`bp-tab-${tab.dataset.tab}`).classList.remove('hidden');
      });
    });

    document.getElementById('btn-sim-daily')?.addEventListener('click', () => {
      const ch = this.engine.dailies[Math.floor(Math.random() * this.engine.dailies.length)];
      this.engine.progressChallenge(ch.id, 3);
      this._refresh();
    });
    document.getElementById('btn-sim-weekly')?.addEventListener('click', () => {
      const ch = this.engine.weeklies[Math.floor(Math.random() * this.engine.weeklies.length)];
      this.engine.progressChallenge(ch.id, 10);
      this._refresh();
    });
  }

  open() {
    this._refresh();
    document.getElementById('battlepass-screen').classList.remove('hidden');
  }
}
