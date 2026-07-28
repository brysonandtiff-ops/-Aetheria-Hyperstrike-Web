/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Bot AI Manager (Red Team vs Blue Squad)
   ========================================================================== */

export class BotAI {
  constructor(id, team, heroType, spawnPos, scene) {
    this.id = id;
    this.team = team; // 'red' or 'blue'
    this.heroType = heroType; // 'volt', 'chronos', 'valkyrie', 'aegis'
    this.position = spawnPos.clone();
    this.velocity = new THREE.Vector3();

    this.maxHp = heroType === 'aegis' ? 500 : (heroType === 'chronos' ? 275 : 250);
    this.hp = this.maxHp;
    this.shield = heroType === 'aegis' ? 200 : 0;
    this.maxShield = this.shield;

    this.isDead = false;
    this.isStunned = false;
    this.isInvulnerable = false;
    this.isTimeFrozen = false;

    // Score Stats
    this.kills = 0;
    this.deaths = 0;
    this.damageDealt = 0;
    this.healingDealt = 0;

    this.shootTimer = Math.random() * 2;
    this.mesh = this.createBotMesh(scene);
  }

  createBotMesh(scene) {
    const group = new THREE.Group();
    const isRed = this.team === 'red';
    const mainColor = isRed ? 0xff3344 : 0x00a2ff;

    // Body Capsule/Box
    const bodyGeom = new THREE.CylinderGeometry(0.7, 0.7, 2.2, 12);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: mainColor,
      roughness: 0.3,
      metalness: 0.7
    });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.position.y = 1.1;
    body.castShadow = true;
    group.add(body);

    // Head Unit (Headshot Crit Box)
    const headGeom = new THREE.SphereGeometry(0.45, 12, 12);
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    const head = new THREE.Mesh(headGeom, headMat);
    head.position.y = 2.4;
    group.add(head);

    group.position.copy(this.position);
    scene.add(group);
    return group;
  }

  takeDamage(amount, isCrit = false) {
    if (this.isInvulnerable || this.isDead) return 0;

    let dmg = isCrit ? amount * 1.5 : amount;
    if (this.shield > 0) {
      if (this.shield >= dmg) {
        this.shield -= dmg;
      } else {
        dmg -= this.shield;
        this.shield = 0;
        this.hp = Math.max(0, this.hp - dmg);
      }
    } else {
      this.hp = Math.max(0, this.hp - dmg);
    }

    if (this.hp <= 0) {
      this.isDead = true;
      this.deaths++;
      this.mesh.visible = false;
    }
    return Math.round(dmg);
  }

  heal(amount) {
    if (this.isDead) return;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.healingDealt += amount;
  }

  respawn(spawnPos) {
    this.position.copy(spawnPos);
    this.hp = this.maxHp;
    this.shield = this.maxShield;
    this.isDead = false;
    this.mesh.visible = true;
    this.mesh.position.copy(this.position);
  }

  update(delta, playerPos, capturePointPos, onBotShootCallback) {
    if (this.isDead || this.isTimeFrozen) return;

    // Movement AI: Move toward capture point (0, 0, 0)
    const targetDir = new THREE.Vector3().subVectors(capturePointPos, this.position).normalize();
    targetDir.y = 0;

    // Add slight random wandering
    targetDir.x += (Math.random() - 0.5) * 0.4;
    targetDir.z += (Math.random() - 0.5) * 0.4;

    const speed = 7.5;
    this.position.x += targetDir.x * speed * delta;
    this.position.z += targetDir.z * speed * delta;

    // Clamp inside arena bounds
    this.position.x = Math.max(-36, Math.min(36, this.position.x));
    this.position.z = Math.max(-36, Math.min(36, this.position.z));
    this.mesh.position.copy(this.position);

    // Shooting AI: Fire at Player or opposing bots if line-of-sight
    this.shootTimer -= delta;
    if (this.shootTimer <= 0) {
      this.shootTimer = 1.2 + Math.random() * 0.8;
      const distToPlayer = this.position.distanceTo(playerPos);
      if (this.team === 'red' && distToPlayer < 35.0) {
        onBotShootCallback(this, playerPos);
      }
    }
  }
}

export class BotManager {
  constructor(scene) {
    this.scene = scene;
    this.bots = [];
    this.initBots();
  }

  initBots() {
    const heroes = ['volt', 'chronos', 'valkyrie', 'aegis'];

    // Spawn 3 Red Enemies
    for (let i = 0; i < 3; i++) {
      const spawn = new THREE.Vector3((i - 1) * 8, 1, -32);
      this.bots.push(new BotAI(`red_${i}`, 'red', heroes[i % 4], spawn, this.scene));
    }

    // Spawn 2 Blue Teammates
    for (let i = 0; i < 2; i++) {
      const spawn = new THREE.Vector3((i === 0 ? -10 : 10), 1, 32);
      this.bots.push(new BotAI(`blue_${i}`, 'blue', heroes[(i + 1) % 4], spawn, this.scene));
    }
  }

  update(delta, playerPos, capturePointPos, onBotShootCallback) {
    this.bots.forEach(bot => {
      bot.update(delta, playerPos, capturePointPos, onBotShootCallback);
    });
  }

  checkRaycastHit(raycaster, targetTeam = 'blue') {
    let closestBot = null;
    let minDistance = Infinity;

    this.bots.forEach(bot => {
      if (!bot.isDead && bot.team === targetTeam) {
        // Simple bounding sphere hit test
        const dist = raycaster.ray.distanceToPoint(bot.position.clone().add(new THREE.Vector3(0, 1.4, 0)));
        if (dist < 1.2) {
          const rayDist = raycaster.ray.origin.distanceTo(bot.position);
          if (rayDist < minDistance) {
            minDistance = rayDist;
            closestBot = bot;
          }
        }
      }
    });

    return closestBot;
  }

  getEnemiesInRange(pos, range, playerTeam = 'blue') {
    return this.bots.filter(b => !b.isDead && b.team !== playerTeam && b.position.distanceTo(pos) <= range);
  }

  getSquadmatesInRange(pos, range, playerTeam = 'blue') {
    return this.bots.filter(b => !b.isDead && b.team === playerTeam && b.position.distanceTo(pos) <= range);
  }

  applyAreaDamage(centerPos, radius, damage, playerTeam, onHitCallback) {
    this.bots.forEach(bot => {
      if (!bot.isDead && bot.team !== playerTeam) {
        const dist = bot.position.distanceTo(centerPos);
        if (dist <= radius) {
          const dmg = bot.takeDamage(damage, false);
          onHitCallback(bot, dmg);
        }
      }
    });
  }

  pullEnemiesToPoint(centerPos, radius, force, playerTeam) {
    this.bots.forEach(bot => {
      if (!bot.isDead && bot.team !== playerTeam) {
        const dist = bot.position.distanceTo(centerPos);
        if (dist <= radius) {
          const pullDir = new THREE.Vector3().subVectors(centerPos, bot.position).normalize();
          bot.position.addScaledVector(pullDir, force * 0.016);
          bot.mesh.position.copy(bot.position);
        }
      }
    });
  }

  freezeEnemiesInArea(centerPos, radius, playerTeam) {
    const frozen = [];
    this.bots.forEach(bot => {
      if (!bot.isDead && bot.team !== playerTeam) {
        if (bot.position.distanceTo(centerPos) <= radius) {
          bot.isTimeFrozen = true;
          frozen.push(bot);
        }
      }
    });
    return frozen;
  }

  respawnAllDead(blueSpawns, redSpawns) {
    let blueIdx = 0, redIdx = 0;
    this.bots.forEach(bot => {
      if (bot.team === 'blue') {
        bot.respawn(blueSpawns[blueIdx++ % blueSpawns.length]);
      } else {
        bot.respawn(redSpawns[redIdx++ % redSpawns.length]);
      }
    });
  }
}
