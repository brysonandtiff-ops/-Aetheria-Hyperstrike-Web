/* ==========================================================================
   AETHERIA: HYPERSTRIKE — Vertical Slice 3
   KILL FEED + KILL CAM + MATCH REPLAY RECORDER
   ========================================================================== */

// ─── Kill Feed ─────────────────────────────────────────────────────────────
export class KillFeed {
  constructor() {
    this.maxEntries = 6;
    this.entryLifetime = 5000;
    this._injectHTML();
  }

  _injectHTML() {
    if (document.getElementById('kill-feed')) return;
    const feed = document.createElement('div');
    feed.id = 'kill-feed';
    feed.className = 'kill-feed-container';
    document.getElementById('ui-layer').appendChild(feed);
  }

  addKill({ killer, victim, weapon, isHeadshot = false, isPlayer = false }) {
    const feed = document.getElementById('kill-feed');
    if (!feed) return;

    const entry = document.createElement('div');
    entry.className = `kill-feed-entry ${isPlayer ? 'kf-player-kill' : 'kf-bot-kill'} ${isHeadshot ? 'kf-headshot' : ''}`;

    const weaponIcons = {
      rifle: '🔫', shotgun: '💥', sniper: '🎯', pistol: '🔫',
      melee: '⚔️', grenade: '💣', ability: '⚡', boss: '👑'
    };
    const icon = weaponIcons[weapon] || '🔫';
    const hsTag = isHeadshot ? '<span class="kf-hs-badge">💀 HEADSHOT</span>' : '';

    entry.innerHTML = `
      <span class="kf-killer ${isPlayer ? 'kf-cyan' : 'kf-red'}">${killer}</span>
      <span class="kf-weapon">${icon}</span>
      <span class="kf-victim ${isPlayer ? 'kf-red' : 'kf-gray'}">${victim}</span>
      ${hsTag}
    `;

    feed.prepend(entry);

    // Animate in
    requestAnimationFrame(() => entry.classList.add('kf-visible'));

    // Remove excess
    while (feed.children.length > this.maxEntries) {
      feed.removeChild(feed.lastChild);
    }

    // Auto-fade
    setTimeout(() => {
      entry.classList.remove('kf-visible');
      setTimeout(() => entry.remove(), 400);
    }, this.entryLifetime);
  }
}

// ─── Match Replay Recorder ──────────────────────────────────────────────────
export class ReplayRecorder {
  constructor() {
    this.frames = [];
    this.recording = false;
    this.maxFrames = 18000; // 5 minutes @ 60fps
    this.frameInterval = null;
    this.killEvents = [];
  }

  start() {
    if (this.recording) return;
    this.frames = [];
    this.killEvents = [];
    this.recording = true;
    this.startTime = performance.now();
    console.log('[REPLAY] Recording started');
  }

  stop() {
    this.recording = false;
    console.log(`[REPLAY] Recording stopped — ${this.frames.length} frames, ${this.killEvents.length} kills captured`);
  }

  recordFrame(gameState) {
    if (!this.recording || this.frames.length >= this.maxFrames) return;
    this.frames.push({
      ts: performance.now() - this.startTime,
      playerPos: { ...gameState.playerPosition },
      playerHealth: gameState.playerHealth,
      botPositions: gameState.botPositions?.map(b => ({ ...b })) ?? [],
      score: { ...gameState.score }
    });
  }

  recordKill(killData) {
    this.killEvents.push({
      ts: performance.now() - (this.startTime || 0),
      ...killData
    });
  }

  exportReplay() {
    const replay = {
      version: '1.0',
      season: 1,
      recordedAt: new Date().toISOString(),
      durationMs: this.frames.length > 0 ? this.frames[this.frames.length - 1].ts : 0,
      killCount: this.killEvents.length,
      kills: this.killEvents,
      frameCount: this.frames.length,
      // Store compressed summary (not raw frames for localStorage)
      summary: {
        maxHealth: 100,
        kills: this.killEvents,
        score: this.frames[this.frames.length - 1]?.score ?? {}
      }
    };
    localStorage.setItem('aetheria_last_replay', JSON.stringify(replay));
    return replay;
  }

  getLastReplay() {
    const saved = localStorage.getItem('aetheria_last_replay');
    return saved ? JSON.parse(saved) : null;
  }
}

// ─── Kill Cam Controller ────────────────────────────────────────────────────
export class KillCam {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.duration = 3000;
    this._injectHTML();
  }

  _injectHTML() {
    if (document.getElementById('killcam-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'killcam-overlay';
    overlay.className = 'killcam-overlay hidden';
    overlay.innerHTML = `
      <div class="killcam-banner">
        <div class="killcam-label">💀 KILL CAM</div>
        <div id="killcam-killer-name" class="killcam-killer"></div>
        <div id="killcam-weapon-name" class="killcam-weapon"></div>
      </div>
      <div class="killcam-timer-bar-wrap">
        <div id="killcam-timer-bar" class="killcam-timer-bar"></div>
      </div>
      <div class="killcam-hint">Respawning in <span id="killcam-countdown">3</span>s...</div>
    `;
    document.getElementById('ui-layer').appendChild(overlay);
  }

  trigger({ killer, weapon, killerPos }) {
    if (this.active) return;
    this.active = true;

    const overlay = document.getElementById('killcam-overlay');
    document.getElementById('killcam-killer-name').textContent = `☠ Killed by: ${killer}`;
    document.getElementById('killcam-weapon-name').textContent = `Weapon: ${weapon}`;
    overlay.classList.remove('hidden');

    // Animate countdown
    let count = 3;
    const bar = document.getElementById('killcam-timer-bar');
    const countdown = document.getElementById('killcam-countdown');
    bar.style.transition = `width ${this.duration}ms linear`;
    requestAnimationFrame(() => { bar.style.width = '0%'; });

    const tick = setInterval(() => {
      count--;
      if (countdown) countdown.textContent = count;
      if (count <= 0) clearInterval(tick);
    }, 1000);

    // Move Three.js camera to killer pos if available
    if (this.scene && killerPos) {
      const camera = this.scene.userData?.camera;
      if (camera) {
        camera.position.set(killerPos.x, killerPos.y + 1.6, killerPos.z);
      }
    }

    setTimeout(() => {
      overlay.classList.add('hidden');
      this.active = false;
      bar.style.width = '100%';
      bar.style.transition = '';
      window.dispatchEvent(new CustomEvent('aetheria:respawn'));
    }, this.duration);
  }
}

// ─── Replay Viewer UI ────────────────────────────────────────────────────────
export class ReplayViewerUI {
  constructor(recorder) {
    this.recorder = recorder;
    this._injectHTML();
    this._bindEvents();
  }

  _injectHTML() {
    const overlay = document.createElement('div');
    overlay.id = 'replay-screen';
    overlay.className = 'modal-overlay hidden';
    overlay.innerHTML = `
      <div class="replay-box glass-panel-heavy">
        <div class="replay-header">
          <h2>🎬 MATCH REPLAY STUDIO</h2>
          <button id="btn-close-replay" class="btn-close-modal">✖ CLOSE</button>
        </div>
        <div class="replay-body" id="replay-body">
          <p class="replay-empty-msg">No replay recorded yet. Play a match first!</p>
        </div>
        <div class="replay-controls">
          <button id="btn-replay-load" class="btn-primary-glow">📂 LOAD LAST REPLAY</button>
          <button id="btn-replay-export" class="btn-menu-secondary">💾 EXPORT REPLAY JSON</button>
        </div>
      </div>
    `;
    document.getElementById('ui-layer').appendChild(overlay);
  }

  _renderReplay(replay) {
    const body = document.getElementById('replay-body');
    body.innerHTML = `
      <div class="replay-meta glass-panel">
        <div><strong>Recorded:</strong> ${new Date(replay.recordedAt).toLocaleString()}</div>
        <div><strong>Duration:</strong> ${(replay.durationMs / 1000).toFixed(1)}s</div>
        <div><strong>Frames Captured:</strong> ${replay.frameCount}</div>
        <div><strong>Total Kills:</strong> ${replay.killCount}</div>
      </div>
      <div class="replay-kills glass-panel">
        <h3>💀 Kill Timeline</h3>
        <div class="replay-kill-list">
          ${replay.kills.length > 0
            ? replay.kills.map(k => `
              <div class="replay-kill-row">
                <span class="rk-time">[${(k.ts / 1000).toFixed(1)}s]</span>
                <span class="rk-killer">${k.killer}</span>
                <span class="rk-icon">⚔</span>
                <span class="rk-victim">${k.victim}</span>
                <span class="rk-weapon">(${k.weapon})</span>
                ${k.isHeadshot ? '<span class="rk-hs">💀 HS</span>' : ''}
              </div>`).join('')
            : '<div class="replay-empty-msg">No kill events recorded.</div>'
          }
        </div>
      </div>
    `;
  }

  _bindEvents() {
    document.getElementById('btn-close-replay')?.addEventListener('click', () =>
      document.getElementById('replay-screen').classList.add('hidden'));

    document.getElementById('btn-replay-load')?.addEventListener('click', () => {
      const replay = this.recorder.getLastReplay();
      if (replay) this._renderReplay(replay);
      else document.getElementById('replay-body').innerHTML = '<p class="replay-empty-msg">No replay found in storage.</p>';
    });

    document.getElementById('btn-replay-export')?.addEventListener('click', () => {
      const replay = this.recorder.exportReplay();
      const blob = new Blob([JSON.stringify(replay, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hyperstrike_replay_${Date.now()}.json`;
      a.click();
    });
  }

  open() {
    document.getElementById('replay-screen').classList.remove('hidden');
  }
}
