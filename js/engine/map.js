/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Map Engine (Phase 7-10 20 Upgrades Expansion)
   ========================================================================== */

export class MapEngine {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.jumpPads = [];
    this.healthPacks = [];
    this.teleporters = [];
    this.barrels = [];
    this.glassPanes = [];
    this.siteA = null;
    this.siteB = null;
    this.siteC = null;
    this.spikeMesh = null;
    this.isSpikePlanted = false;
    this.spikePosition = null;

    this.spawnPoints = {
      blue: [
        new THREE.Vector3(0, 2, 35),
        new THREE.Vector3(-6, 2, 36),
        new THREE.Vector3(6, 2, 36)
      ],
      red: [
        new THREE.Vector3(0, 2, -35),
        new THREE.Vector3(-6, 2, -36),
        new THREE.Vector3(6, 2, -36)
      ]
    };

    this.buildMap();
  }

  buildMap() {
    // 1. Arena Floor
    const floorGeom = new THREE.BoxGeometry(80, 2, 80);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x07090e, roughness: 0.2, metalness: 0.8 });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.position.set(0, -1, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.colliders.push(new THREE.Box3().setFromObject(floor));

    const gridHelper = new THREE.GridHelper(80, 40, 0xffd700, 0x00f3ff);
    gridHelper.position.set(0, 0.05, 0);
    gridHelper.material.opacity = 0.35;
    gridHelper.material.transparent = true;
    this.scene.add(gridHelper);

    // 2. Bomb Sites A, B, and Site C (3-Site Haven Layout Expansion)
    this.buildBombSites();

    // 3. Platforms & Cover
    this.buildPlatformsAndCover();

    // 4. Portals, Barrels, & Destructible Glass (Upgrades 14 & 15)
    this.buildPortalsAndDestructibles();
  }

  buildBombSites() {
    const ringGeom = new THREE.RingGeometry(5.5, 6, 32);
    ringGeom.rotateX(-Math.PI / 2);

    // Site A
    const ringAMat = new THREE.MeshBasicMaterial({ color: 0xff3344, side: THREE.DoubleSide });
    const ringA = new THREE.Mesh(ringGeom, ringAMat);
    ringA.position.set(-25, 6.8, 0);
    this.scene.add(ringA);
    this.siteA = { name: 'SITE A', position: new THREE.Vector3(-25, 6.75, 0), radius: 6.5 };

    // Site B
    const ringBMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, side: THREE.DoubleSide });
    const ringB = new THREE.Mesh(ringGeom, ringBMat);
    ringB.position.set(25, 6.8, 0);
    this.scene.add(ringB);
    this.siteB = { name: 'SITE B', position: new THREE.Vector3(25, 6.75, 0), radius: 6.5 };

    // Site C Expansion (Upgrade 7)
    const ringCMat = new THREE.MeshBasicMaterial({ color: 0x00ff88, side: THREE.DoubleSide });
    const ringC = new THREE.Mesh(ringGeom, ringCMat);
    ringC.position.set(0, 0.15, -12);
    this.scene.add(ringC);
    this.siteC = { name: 'SITE C', position: new THREE.Vector3(0, 0.1, -12), radius: 6.5 };
  }

  buildPlatformsAndCover() {
    const platGeom = new THREE.BoxGeometry(16, 1.5, 12);
    const platMat = new THREE.MeshStandardMaterial({ color: 0x121826, metalness: 0.9, roughness: 0.3 });

    const platWest = new THREE.Mesh(platGeom, platMat);
    platWest.position.set(-25, 6, 0);
    this.scene.add(platWest);
    this.colliders.push(new THREE.Box3().setFromObject(platWest));

    const platEast = new THREE.Mesh(platGeom, platMat);
    platEast.position.set(25, 6, 0);
    this.scene.add(platEast);
    this.colliders.push(new THREE.Box3().setFromObject(platEast));

    const pillarGeom = new THREE.BoxGeometry(3, 8, 3);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a2235, metalness: 0.8 });

    [[-12, -12], [12, -12], [-12, 12], [12, 12]].forEach(([x, z]) => {
      const p = new THREE.Mesh(pillarGeom, pillarMat);
      p.position.set(x, 4, z);
      this.scene.add(p);
      this.colliders.push(new THREE.Box3().setFromObject(p));
    });
  }

  buildPortalsAndDestructibles() {
    // Portals
    const portalGeom = new THREE.TorusGeometry(2.5, 0.2, 16, 32);
    const portalMat = new THREE.MeshStandardMaterial({ color: 0xaa44ff, emissive: 0xaa44ff, emissiveIntensity: 2 });

    const portalNorth = new THREE.Mesh(portalGeom, portalMat);
    portalNorth.position.set(0, 2.5, -28);
    this.scene.add(portalNorth);

    const portalSouth = new THREE.Mesh(portalGeom, portalMat);
    portalSouth.position.set(0, 2.5, 28);
    this.scene.add(portalSouth);

    this.teleporters.push(
      { pos: new THREE.Vector3(0, 1, -28), target: new THREE.Vector3(0, 2, 26), mesh: portalNorth },
      { pos: new THREE.Vector3(0, 1, 28), target: new THREE.Vector3(0, 2, -26), mesh: portalSouth }
    );

    // Destructible Glass Windows (Upgrade 15)
    const glassGeom = new THREE.BoxGeometry(6, 4, 0.3);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x88ccff, transparent: true, opacity: 0.45, roughness: 0.1 });
    const glass = new THREE.Mesh(glassGeom, glassMat);
    glass.position.set(0, 3, 0);
    this.scene.add(glass);
    this.glassPanes.push({ mesh: glass, hp: 30, destroyed: false });

    // Explosive Barrels
    const barrelGeom = new THREE.CylinderGeometry(0.7, 0.7, 1.8, 16);
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0xff3300, emissive: 0xff1100, emissiveIntensity: 1 });

    [new THREE.Vector3(-12, 1, -10), new THREE.Vector3(12, 1, -10), new THREE.Vector3(-12, 1, 10), new THREE.Vector3(12, 1, 10)].forEach((pos, idx) => {
      const mesh = new THREE.Mesh(barrelGeom, barrelMat);
      mesh.position.copy(pos);
      this.scene.add(mesh);
      this.barrels.push({ id: `barrel_${idx}`, position: pos.clone(), mesh: mesh, hp: 40, exploded: false });
    });
  }

  checkTeleporters(entityPos) {
    for (let t of this.teleporters) {
      if (entityPos.distanceTo(t.pos) < 2.5) return t.target.clone();
    }
    return null;
  }

  plantSpike(pos) {
    this.isSpikePlanted = true;
    this.spikePosition = pos.clone();

    const geom = new THREE.OctahedronGeometry(0.8);
    const mat = new THREE.MeshStandardMaterial({ color: 0xff0055, emissive: 0xff0033, emissiveIntensity: 2 });
    this.spikeMesh = new THREE.Mesh(geom, mat);
    this.spikeMesh.position.copy(pos);
    this.scene.add(this.spikeMesh);
  }

  defuseSpike() {
    this.isSpikePlanted = false;
    if (this.spikeMesh) {
      this.scene.remove(this.spikeMesh);
      this.spikeMesh.geometry.dispose();
      this.spikeMesh.material.dispose();
      this.spikeMesh = null;
    }
  }

  update(delta) {
    if (this.isSpikePlanted && this.spikeMesh) {
      this.spikeMesh.rotation.y += delta * 3;
      this.spikeMesh.position.y = this.spikePosition.y + Math.sin(Date.now() * 0.006) * 0.15;
    }

    this.teleporters.forEach(t => {
      t.mesh.rotation.z += delta * 2;
    });
  }
}
