/* ==========================================================================
   AETHERIA: HYPERSTRIKE - 3-Phase Boss Encounter "TITANUS OMEGA" (Phase 9)
   ========================================================================== */

export class BossTitanusOmega {
  constructor(scene, position) {
    this.scene = scene;
    this.maxHp = 1000;
    this.hp = 1000;
    this.phase = 1;
    this.isDead = false;

    this.position = position.clone();
    this.createBossMesh();
  }

  createBossMesh() {
    const group = new THREE.Group();

    // Main Body
    const torsoGeo = new THREE.CylinderGeometry(2.5, 2.0, 6.0, 16);
    const torsoMat = new THREE.MeshStandardMaterial({
      color: 0x111522,
      metalness: 0.95,
      roughness: 0.15,
      emissive: 0xff0055,
      emissiveIntensity: 0.4
    });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 3.0;
    group.add(torso);

    // Glowing Core Orb
    const coreGeo = new THREE.SphereGeometry(1.2, 16, 16);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(0, 3.5, 1.2);
    group.add(core);
    this.coreMesh = core;

    group.position.copy(this.position);
    this.mesh = group;
    this.scene.add(this.mesh);
  }

  takeDamage(amount, soundFX, vfxEngine, hud) {
    if (this.isDead) return;

    this.hp = Math.max(0, this.hp - amount);
    const hpPct = (this.hp / this.maxHp) * 100;

    // Phase Transitions
    if (this.phase === 1 && hpPct <= 66) {
      this.phase = 2;
      this.coreMesh.material.color.setHex(0x00f3ff);
      soundFX.speakVoice('TITANUS OMEGA PHASE 2: PLASMA SHIELD ENGAGED!');
      hud.showAnnouncement('BOSS PHASE 2', 'PLASMA SHIELD & LASER TRIPWIRES ACTIVATED');
      vfxEngine.spawnMultiRingShockwave(this.mesh.position, 0x00f3ff, 3.0);
    } else if (this.phase === 2 && hpPct <= 33) {
      this.phase = 3;
      this.coreMesh.material.color.setHex(0xff0055);
      soundFX.speakVoice('TITANUS OMEGA PHASE 3: ENRAGED ORBITAL OVERDRIVE!');
      hud.showAnnouncement('BOSS PHASE 3 (ENRAGED)', 'CATACLYSMIC ORBITAL LASER BARRAGE');
      vfxEngine.spawnOrbitalLaserBeam(this.mesh.position, 0xff0055, 4.0);
    }

    if (this.hp <= 0) {
      this.isDead = true;
      this.scene.remove(this.mesh);
      soundFX.speakVoice('TITANUS OMEGA DESTROYED! VICTORY!');
      hud.showAnnouncement('BOSS DEFEATED!', 'TITANUS OMEGA ELIMINATED (+500 XP)');
    }
  }

  update(delta, playerPos, soundFX, vfxEngine) {
    if (this.isDead) return;

    this.mesh.lookAt(playerPos.x, this.mesh.position.y, playerPos.z);

    // Phase 3 Orbital Lasers
    if (this.phase === 3 && Math.random() < 0.03) {
      vfxEngine.spawnOrbitalLaserBeam(playerPos, 0xffd700, 2.0);
      soundFX.playGunshot('plasma');
    }
  }
}
