/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Advanced VFX, SFX & Animation Engine
   ========================================================================== */

export class VFXSFXEngine {
  constructor(scene, soundFX) {
    this.scene = scene;
    this.soundFX = soundFX;
    this.activeVFX = [];
  }

  // 1. Orbital Laser Beam VFX (Solaris / Ignis Ultimates)
  spawnOrbitalLaserBeam(pos, colorHex = 0xffd700, duration = 3.0) {
    const geom = new THREE.CylinderGeometry(2.5, 2.5, 60, 32, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const beam = new THREE.Mesh(geom, mat);
    beam.position.copy(pos);
    beam.position.y += 30;
    this.scene.add(beam);

    this.activeVFX.push({ mesh: beam, life: duration, maxLife: duration, type: 'beam' });
    this.soundFX.playAbilitySound('blackhole');
  }

  // 2. Gravitational Singularity Vortex Swirl (Chronos / Zephyr Ultimates)
  spawnVortexSwirl(pos, colorHex = 0xaa44ff, radius = 8.0, duration = 4.0) {
    const particleCount = 60;
    const group = new THREE.Group();

    for (let i = 0; i < particleCount; i++) {
      const geom = new THREE.SphereGeometry(0.2, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
      const p = new THREE.Mesh(geom, mat);
      const angle = (i / particleCount) * Math.PI * 2;
      p.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 4, Math.sin(angle) * radius);
      group.add(p);
    }

    group.position.copy(pos);
    this.scene.add(group);

    this.activeVFX.push({ mesh: group, life: duration, maxLife: duration, type: 'vortex', radius: radius });
    this.soundFX.playAbilitySound('warp');
  }

  // 3. Multi-Ring Shockwave Blast VFX
  spawnMultiRingShockwave(pos, colorHex = 0x00f3ff, duration = 1.0) {
    const group = new THREE.Group();

    for (let r = 1; r <= 3; r++) {
      const geom = new THREE.RingGeometry(0.2 * r, 0.6 * r, 32);
      geom.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(geom, mat);
      group.add(ring);
    }

    group.position.copy(pos);
    group.position.y += 0.2;
    this.scene.add(group);

    this.activeVFX.push({ mesh: group, life: duration, maxLife: duration, type: 'shockwave' });
    this.soundFX.playAbilitySound('slam');
  }

  update(delta) {
    for (let i = this.activeVFX.length - 1; i >= 0; i--) {
      const vfx = this.activeVFX[i];
      vfx.life -= delta;
      const progress = 1 - (vfx.life / vfx.maxLife);

      if (vfx.type === 'beam') {
        vfx.mesh.rotation.y += delta * 4;
        vfx.mesh.material.opacity = (vfx.life / vfx.maxLife) * 0.85;
      } else if (vfx.type === 'vortex') {
        vfx.mesh.rotation.y += delta * 6;
        vfx.mesh.scale.multiplyScalar(0.99);
      } else if (vfx.type === 'shockwave') {
        const scale = 1 + progress * 25;
        vfx.mesh.scale.set(scale, scale, scale);
        vfx.mesh.children.forEach(child => {
          child.material.opacity = 1 - progress;
        });
      }

      if (vfx.life <= 0) {
        this.scene.remove(vfx.mesh);
        this.activeVFX.splice(i, 1);
      }
    }
  }
}
