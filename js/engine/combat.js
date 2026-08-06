/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Advanced AAA Combat Engine (Phase 3)
   ========================================================================== */

export class CombatEngine {
  constructor(scene, camera, soundFX, vfxEngine) {
    this.scene = scene;
    this.camera = camera;
    this.soundFX = soundFX;
    this.vfxEngine = vfxEngine;

    this.comboCount = 0;
    this.comboTimer = 0.0;
    this.maxComboResetTime = 2.5;

    this.hitStopTimer = 0.0;
    this.screenShakeIntensity = 0.0;
    this.chargeAttackHoldTime = 0.0;
    this.isCharging = false;

    this.lockedTarget = null;
    this.impactParticles = [];

    this.setupDamageNumbersLayer();
  }

  setupDamageNumbersLayer() {
    this.damageLayer = document.getElementById('damage-numbers-layer');
    if (!this.damageLayer) {
      this.damageLayer = document.createElement('div');
      this.damageLayer.id = 'damage-numbers-layer';
      document.body.appendChild(this.damageLayer);
    }
  }

  triggerHitStop(durationSec = 0.06) {
    this.hitStopTimer = durationSec;
  }

  triggerScreenShake(intensity = 0.3) {
    this.screenShakeIntensity = intensity;
  }

  registerHit(victimPos, damageAmount, isCrit = false, victimBot = null) {
    this.comboCount++;
    this.comboTimer = this.maxComboResetTime;

    this.triggerHitStop(isCrit ? 0.08 : 0.04);
    this.triggerScreenShake(isCrit ? 0.45 : 0.2);
    this.spawnImpactSparks(victimPos, isCrit ? 0xffd700 : 0x00f3ff, isCrit ? 20 : 10);
    this.spawnDamageNumber(damageAmount, isCrit, victimPos);

    if (victimBot) {
      victimBot.triggerStagger(isCrit ? 1.2 : 0.6);
    }

    if (this.comboCount % 3 === 0) {
      this.soundFX.speakVoice(`${this.comboCount} COMBO!`);
    } else {
      this.soundFX.playHitmarker(isCrit);
    }
  }

  spawnDamageNumber(amount, isCrit, worldPos) {
    const screenPos = worldPos.clone();
    screenPos.project(this.camera);

    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;

    const numEl = document.createElement('div');
    numEl.className = `dmg-num ${isCrit ? 'crit' : ''}`;
    numEl.innerText = `${isCrit ? 'CRIT ' : ''}${Math.round(amount)}`;
    numEl.style.left = `${x}px`;
    numEl.style.top = `${y}px`;

    this.damageLayer.appendChild(numEl);

    setTimeout(() => {
      numEl.remove();
    }, 750);
  }

  spawnImpactSparks(position, colorHex, particleCount = 12) {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
      positions.push(position.x, position.y + 0.5, position.z);
      velocities.push(
        (Math.random() - 0.5) * 12,
        Math.random() * 8 + 2,
        (Math.random() - 0.5) * 12
      );
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: colorHex,
      size: 0.25,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending
    });

    const pSystem = new THREE.Points(geometry, material);
    pSystem.userData = { velocities, life: 0.4 };
    this.scene.add(pSystem);
    this.impactParticles.push(pSystem);
  }

  update(delta) {
    // 1. Combo Timer Decay
    if (this.comboCount > 0) {
      this.comboTimer -= delta;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }

    // 2. Screen Shake decay
    if (this.screenShakeIntensity > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.screenShakeIntensity;
      this.camera.position.y += (Math.random() - 0.5) * this.screenShakeIntensity;
      this.screenShakeIntensity = Math.max(0, this.screenShakeIntensity - delta * 2.0);
    }

    // 3. Update Impact Sparks
    for (let i = this.impactParticles.length - 1; i >= 0; i--) {
      const p = this.impactParticles[i];
      p.userData.life -= delta;
      if (p.userData.life <= 0) {
        this.scene.remove(p);
        p.geometry.dispose();
        p.material.dispose();
        this.impactParticles.splice(i, 1);
        continue;
      }

      const positions = p.geometry.attributes.position.array;
      const vels = p.userData.velocities;
      for (let j = 0; j < vels.length / 3; j++) {
        positions[j * 3] += vels[j * 3] * delta;
        positions[j * 3 + 1] += vels[j * 3 + 1] * delta;
        positions[j * 3 + 2] += vels[j * 3 + 2] * delta;
      }
      p.geometry.attributes.position.needsUpdate = true;
      p.material.opacity = p.userData.life / 0.4;
    }
  }
}
