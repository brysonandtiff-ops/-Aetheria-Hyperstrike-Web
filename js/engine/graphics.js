/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Three.js Graphics Engine (Phase 6)
   ========================================================================== */

export class GraphicsEngine {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });

    this.particles = [];
    this.rainParticles = [];
    this.dynamicEffects = [];
    this.smokeDomes = [];
    this.lights = {};
    this.currentTheme = 'midnight';

    this.init();
  }

  init() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    this.container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x050507);
    this.scene.fog = new THREE.FogExp2(0x050507, 0.015);

    this.setupLighting();
    window.addEventListener('resize', () => this.onWindowResize());
  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0x1a2035, 0.8);
    this.scene.add(ambient);
    this.lights.ambient = ambient;

    const dirLight = new THREE.DirectionalLight(0xffd700, 1.2);
    dirLight.position.set(40, 60, 30);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    this.scene.add(dirLight);
    this.lights.dirLight = dirLight;

    const cyanLight = new THREE.PointLight(0x00f3ff, 2, 40);
    cyanLight.position.set(0, 8, 0);
    this.scene.add(cyanLight);
    this.lights.cyanLight = cyanLight;

    const magLight = new THREE.PointLight(0xff0055, 1.5, 30);
    magLight.position.set(-20, 10, -20);
    this.scene.add(magLight);
    this.lights.magLight = magLight;
  }

  setEnvironmentTheme(theme, soundFX) {
    this.currentTheme = theme;
    if (theme === 'monsoon') {
      this.scene.background = new THREE.Color(0x03060c);
      this.scene.fog.color = new THREE.Color(0x03060c);
      this.scene.fog.density = 0.025;
      this.lights.dirLight.color.setHex(0x5588aa);
      this.initRainParticles();
      if (soundFX) soundFX.toggleRainSound(true);
    } else if (theme === 'blueprint') {
      this.scene.background = new THREE.Color(0x001128);
      this.scene.fog.color = new THREE.Color(0x001128);
      this.scene.fog.density = 0.01;
      this.lights.dirLight.color.setHex(0x00f3ff);
      this.clearRainParticles();
      if (soundFX) soundFX.toggleRainSound(false);
    } else {
      this.scene.background = new THREE.Color(0x050507);
      this.scene.fog.color = new THREE.Color(0x050507);
      this.scene.fog.density = 0.015;
      this.lights.dirLight.color.setHex(0xffd700);
      this.clearRainParticles();
      if (soundFX) soundFX.toggleRainSound(false);
    }
  }

  initRainParticles() {
    this.clearRainParticles();
    const count = 300;
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 80;
      positions[i + 1] = Math.random() * 30;
      positions[i + 2] = (Math.random() - 0.5) * 80;
    }
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0x88ccff, size: 0.25, transparent: true, opacity: 0.6 });
    this.rainMesh = new THREE.Points(geom, mat);
    this.scene.add(this.rainMesh);
  }

  clearRainParticles() {
    if (this.rainMesh) {
      this.scene.remove(this.rainMesh);
      this.rainMesh.geometry.dispose();
      this.rainMesh.material.dispose();
      this.rainMesh = null;
    }
  }

  updateRain(delta) {
    if (!this.rainMesh) return;
    const pos = this.rainMesh.geometry.attributes.position.array;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] -= delta * 35;
      if (pos[i] < 0) pos[i] = 30;
    }
    this.rainMesh.geometry.attributes.position.needsUpdate = true;
  }

  spawnSmokeDome(pos, radius = 6.0, duration = 15.0) {
    const geom = new THREE.SphereGeometry(radius, 24, 24);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x223344,
      transparent: true,
      opacity: 0.85,
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    const dome = new THREE.Mesh(geom, mat);
    dome.position.copy(pos);
    this.scene.add(dome);

    this.smokeDomes.push({ mesh: dome, position: pos.clone(), radius: radius, life: duration });
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  createProjectileMesh(type, pos, dir, colorHex = 0x00f3ff) {
    let geom, mat;
    if (type === 'slash') {
      geom = new THREE.TorusGeometry(0.8, 0.15, 8, 24, Math.PI);
      mat = new THREE.MeshBasicMaterial({ color: colorHex, wireframe: true });
    } else if (type === 'rocket') {
      geom = new THREE.SphereGeometry(0.35, 12, 12);
      mat = new THREE.MeshStandardMaterial({ color: 0xff3344, emissive: 0xff0033, emissiveIntensity: 2 });
    } else {
      geom = new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8);
      geom.rotateX(Math.PI / 2);
      mat = new THREE.MeshBasicMaterial({ color: colorHex });
    }

    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.copy(pos);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    this.scene.add(mesh);
    return mesh;
  }

  spawnParticleBurst(pos, colorHex = 0x00f3ff, count = 12, speed = 10) {
    for (let i = 0; i < count; i++) {
      const geom = new THREE.BoxGeometry(0.12, 0.12, 0.12);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      const p = new THREE.Mesh(geom, mat);
      p.position.copy(pos);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * speed,
        (Math.random() - 0.2) * speed,
        (Math.random() - 0.5) * speed
      );
      this.scene.add(p);
      this.particles.push({ mesh: p, vel: vel, life: 0.35 });
    }
  }

  spawnShockwaveRing(pos, colorHex = 0xffd700, maxRadius = 10) {
    const geom = new THREE.RingGeometry(0.2, 0.6, 32);
    geom.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    const ring = new THREE.Mesh(geom, mat);
    ring.position.copy(pos);
    ring.position.y += 0.1;
    this.scene.add(ring);
    this.dynamicEffects.push({ mesh: ring, maxRadius, currentScale: 1, life: 0.5 });
  }

  render(delta) {
    if (this.currentTheme === 'monsoon') this.updateRain(delta);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.mesh.position.addScaledVector(p.vel, delta);
      p.life -= delta;
      p.mesh.scale.multiplyScalar(0.92);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.dynamicEffects.length - 1; i >= 0; i--) {
      const eff = this.dynamicEffects[i];
      eff.currentScale += delta * 20;
      eff.mesh.scale.set(eff.currentScale, eff.currentScale, eff.currentScale);
      eff.mesh.material.opacity -= delta * 2;
      eff.life -= delta;
      if (eff.life <= 0) {
        this.scene.remove(eff.mesh);
        eff.mesh.geometry.dispose();
        eff.mesh.material.dispose();
        this.dynamicEffects.splice(i, 1);
      }
    }

    for (let i = this.smokeDomes.length - 1; i >= 0; i--) {
      const s = this.smokeDomes[i];
      s.life -= delta;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mesh.material.dispose();
        this.smokeDomes.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
