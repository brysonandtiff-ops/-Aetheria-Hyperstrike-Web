/* ==========================================================================
   AETHERIA: HYPERSTRIKE — Vertical Slice 4
   DYNAMIC WEATHER & ENVIRONMENTAL HAZARD ENGINE
   ========================================================================== */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

export const WEATHER_PRESETS = {
  CLEAR: {
    name: 'CLEAR',
    icon: '☀️',
    fogDensity: 0.0008,
    fogColor: 0x0a0a1a,
    ambientIntensity: 0.6,
    skyColor: '#050507',
    particleCount: 0,
    hazard: null,
    windSpeed: 0,
  },
  ACID_RAIN: {
    name: 'ACID RAIN',
    icon: '☠️',
    fogDensity: 0.008,
    fogColor: 0x1a2a00,
    ambientIntensity: 0.3,
    skyColor: '#0d1f00',
    particleCount: 2000,
    particleColor: 0x7fff00,
    hazard: { type: 'damage', damagePerSecond: 3, label: '☠️ ACID RAIN — 3 DPS' },
    windSpeed: 0.08,
  },
  SANDSTORM: {
    name: 'SANDSTORM',
    icon: '🌪️',
    fogDensity: 0.025,
    fogColor: 0x3a2a00,
    ambientIntensity: 0.2,
    skyColor: '#1a0f00',
    particleCount: 3000,
    particleColor: 0xc8a040,
    hazard: { type: 'visibility', visibilityRadius: 15, label: '🌪️ SANDSTORM — VISIBILITY -70%' },
    windSpeed: 0.14,
  },
  BLIZZARD: {
    name: 'BLIZZARD',
    icon: '❄️',
    fogDensity: 0.018,
    fogColor: 0x8aaabb,
    ambientIntensity: 0.25,
    skyColor: '#0a1520',
    particleCount: 4000,
    particleColor: 0xddeeff,
    hazard: { type: 'speed', speedMult: 0.65, label: '❄️ BLIZZARD — MOVEMENT -35%' },
    windSpeed: 0.18,
  },
  LIGHTNING_STORM: {
    name: 'LIGHTNING STORM',
    icon: '⚡',
    fogDensity: 0.006,
    fogColor: 0x1a1a3a,
    ambientIntensity: 0.35,
    skyColor: '#05050f',
    particleCount: 800,
    particleColor: 0xaaaaff,
    hazard: { type: 'lightning', strikeInterval: 5000, strikeDmg: 20, label: '⚡ LIGHTNING STORM — RANDOM STRIKES 20 DMG' },
    windSpeed: 0.06,
  },
};

export class WeatherEngine {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.currentWeather = WEATHER_PRESETS.CLEAR;
    this.particleSystem = null;
    this.particleVelocities = [];
    this.lightningTimer = 0;
    this.transitionProgress = 1;
    this.targetWeather = WEATHER_PRESETS.CLEAR;
    this.lightningMesh = null;
    this._hazardDamageTimer = 0;
    this._injectHUD();
    this._buildLightningMesh();
  }

  _injectHUD() {
    if (document.getElementById('weather-hud')) return;
    const el = document.createElement('div');
    el.id = 'weather-hud';
    el.className = 'weather-hud glass-panel';
    el.innerHTML = `
      <div id="weather-icon" class="weather-icon"></div>
      <div id="weather-name" class="weather-name"></div>
      <div id="weather-hazard" class="weather-hazard hidden"></div>
    `;
    document.getElementById('ui-layer').appendChild(el);
    this._updateHUD();
  }

  _updateHUD() {
    const w = this.currentWeather;
    const icon = document.getElementById('weather-icon');
    const name = document.getElementById('weather-name');
    const hazard = document.getElementById('weather-hazard');
    if (icon) icon.textContent = w.icon;
    if (name) name.textContent = w.name;
    if (hazard) {
      if (w.hazard) {
        hazard.textContent = w.hazard.label;
        hazard.classList.remove('hidden');
      } else {
        hazard.classList.add('hidden');
      }
    }
  }

  _buildParticleSystem(preset) {
    if (this.particleSystem) {
      this.scene.remove(this.particleSystem);
      this.particleSystem.geometry.dispose();
      this.particleSystem.material.dispose();
      this.particleSystem = null;
      this.particleVelocities = [];
    }
    if (!preset.particleCount) return;

    const count = preset.particleCount;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const RANGE = 80;

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * RANGE;
      positions[i * 3 + 1] = Math.random() * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * RANGE;
      this.particleVelocities.push({
        x: (Math.random() - 0.5) * preset.windSpeed,
        y: -(Math.random() * 0.05 + 0.02),
        z: (Math.random() - 0.5) * preset.windSpeed * 0.5,
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: preset.particleColor || 0xffffff,
      size: preset.name === 'BLIZZARD' ? 0.15 : 0.07,
      transparent: true, opacity: 0.75, sizeAttenuation: true,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });

    this.particleSystem = new THREE.Points(geo, mat);
    this.scene.add(this.particleSystem);
  }

  _buildLightningMesh() {
    const geo = new THREE.CylinderGeometry(0.04, 0.04, 25, 4);
    const mat = new THREE.MeshBasicMaterial({ color: 0xaaaaff, transparent: true, opacity: 0 });
    this.lightningMesh = new THREE.Mesh(geo, mat);
    this.lightningMesh.visible = false;
    this.scene.add(this.lightningMesh);
  }

  _triggerLightningStrike(playerPos) {
    const x = playerPos.x + (Math.random() - 0.5) * 20;
    const z = playerPos.z + (Math.random() - 0.5) * 20;
    this.lightningMesh.position.set(x, 8, z);
    this.lightningMesh.material.opacity = 1;
    this.lightningMesh.visible = true;

    // Screen flash
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;background:#aaaaff;opacity:0.4;pointer-events:none;z-index:9999;transition:opacity 0.3s';
    document.body.appendChild(flash);
    setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 300); }, 80);

    // Proximity damage
    const dist = Math.sqrt(Math.pow(playerPos.x - x, 2) + Math.pow(playerPos.z - z, 2));
    if (dist < 8) {
      window.dispatchEvent(new CustomEvent('aetheria:env_damage', {
        detail: { amount: this.currentWeather.hazard?.strikeDmg || 20, source: 'LIGHTNING' }
      }));
    }

    setTimeout(() => { this.lightningMesh.material.opacity = 0; this.lightningMesh.visible = false; }, 200);
  }

  setWeather(key) {
    const preset = WEATHER_PRESETS[key];
    if (!preset) return;

    this.targetWeather = preset;
    this.transitionProgress = 0;

    // Apply fog & scene color
    if (this.scene.fog) {
      this.scene.fog.density = preset.fogDensity;
      this.scene.fog.color.setHex(preset.fogColor);
    } else {
      this.scene.fog = new THREE.FogExp2(preset.fogColor, preset.fogDensity);
    }
    if (this.scene.background) {
      this.scene.background.setStyle(preset.skyColor);
    }

    this.currentWeather = preset;
    this._buildParticleSystem(preset);
    this._updateHUD();
    this.lightningTimer = 0;

    // Dispatch to game state for hazard effects
    window.dispatchEvent(new CustomEvent('aetheria:weather', { detail: preset }));
    console.log(`[WEATHER] Transitioned to: ${preset.name}`);
  }

  // Call this in your main game loop: weather.update(delta, playerPosition)
  update(delta, playerPosition = { x: 0, y: 0, z: 0 }) {
    // Animate particles
    if (this.particleSystem) {
      const pos = this.particleSystem.geometry.attributes.position.array;
      const RANGE = 80;
      for (let i = 0; i < this.particleVelocities.length; i++) {
        const v = this.particleVelocities[i];
        pos[i * 3]     += v.x;
        pos[i * 3 + 1] += v.y;
        pos[i * 3 + 2] += v.z;
        if (pos[i * 3 + 1] < -1) {
          pos[i * 3]     = (Math.random() - 0.5) * RANGE + playerPosition.x;
          pos[i * 3 + 1] = 25;
          pos[i * 3 + 2] = (Math.random() - 0.5) * RANGE + playerPosition.z;
        }
      }
      this.particleSystem.geometry.attributes.position.needsUpdate = true;
    }

    const w = this.currentWeather;

    // Lightning strike logic
    if (w.hazard?.type === 'lightning') {
      this.lightningTimer += delta * 1000;
      if (this.lightningTimer >= w.hazard.strikeInterval) {
        this._triggerLightningStrike(playerPosition);
        this.lightningTimer = 0;
      }
    }

    // Acid rain damage tick
    if (w.hazard?.type === 'damage') {
      this._hazardDamageTimer += delta * 1000;
      if (this._hazardDamageTimer >= 1000) {
        window.dispatchEvent(new CustomEvent('aetheria:env_damage', {
          detail: { amount: w.hazard.damagePerSecond, source: 'ACID_RAIN' }
        }));
        this._hazardDamageTimer = 0;
      }
    }
  }
}

// ─── Weather Control Panel UI ─────────────────────────────────────────────────
export class WeatherControlPanel {
  constructor(weatherEngine) {
    this.engine = weatherEngine;
    this._injectHTML();
    this._bindEvents();
  }

  _injectHTML() {
    const overlay = document.createElement('div');
    overlay.id = 'weather-panel';
    overlay.className = 'modal-overlay hidden';
    overlay.innerHTML = `
      <div class="weather-box glass-panel-heavy">
        <div class="weather-panel-header">
          <h2>🌩️ WEATHER & HAZARD CONTROL</h2>
          <button id="btn-close-weather" class="btn-close-modal">✖ CLOSE</button>
        </div>
        <p class="weather-desc">Select a weather condition. Environmental hazards affect all players in the match.</p>
        <div class="weather-presets-grid">
          ${Object.entries(WEATHER_PRESETS).map(([key, w]) => `
            <button class="weather-preset-btn glass-panel" data-weather="${key}">
              <div class="wp-icon">${w.icon}</div>
              <div class="wp-name">${w.name}</div>
              ${w.hazard ? `<div class="wp-hazard-label">${w.hazard.label}</div>` : '<div class="wp-hazard-label">No Hazard</div>'}
            </button>
          `).join('')}
        </div>
        <div class="weather-active-status glass-panel">
          <strong>ACTIVE:</strong> <span id="weather-active-name"></span>
        </div>
      </div>
    `;
    document.getElementById('ui-layer').appendChild(overlay);
    this._refreshActive();
  }

  _refreshActive() {
    const el = document.getElementById('weather-active-name');
    if (el) el.textContent = `${this.engine.currentWeather.icon} ${this.engine.currentWeather.name}`;
  }

  _bindEvents() {
    document.getElementById('btn-close-weather')?.addEventListener('click', () =>
      document.getElementById('weather-panel').classList.add('hidden'));

    document.querySelectorAll('.weather-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.engine.setWeather(btn.dataset.weather);
        document.querySelectorAll('.weather-preset-btn').forEach(b => b.classList.remove('wp-active'));
        btn.classList.add('wp-active');
        this._refreshActive();
      });
    });
  }

  open() {
    document.getElementById('weather-panel').classList.remove('hidden');
  }
}
