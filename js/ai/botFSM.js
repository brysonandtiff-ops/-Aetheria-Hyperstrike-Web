/* ==========================================================================
   AETHERIA: HYPERSTRIKE - Reusable 9-State Enemy AI FSM (Phase 4)
   ========================================================================== */

export const AIState = {
  IDLE: 'IDLE',
  PATROL: 'PATROL',
  ALERT: 'ALERT',
  CHASE: 'CHASE',
  ATTACK: 'ATTACK',
  RECOVER: 'RECOVER',
  STAGGER: 'STAGGER',
  DEATH: 'DEATH',
  RETURN: 'RETURN'
};

export class BotFSM {
  constructor(botMesh, heroType, team) {
    this.mesh = botMesh;
    this.heroType = heroType;
    this.team = team;

    this.currentState = AIState.PATROL;
    this.staggerTimer = 0.0;
    this.recoverTimer = 0.0;
    this.patrolIndex = 0;

    this.patrolWaypoints = [
      new THREE.Vector3(-25, 2, -20), // Site A
      new THREE.Vector3(25, 2, -20),  // Site B
      new THREE.Vector3(0, 2, -45)    // Site C
    ];

    this.lastKnownPlayerPos = new THREE.Vector3();
  }

  updateFSM(delta, botData, playerPos, onAttackCallback) {
    if (botData.isDead) {
      this.currentState = AIState.DEATH;
      return;
    }

    const distToPlayer = this.mesh.position.distanceTo(playerPos);

    // Stagger Override
    if (this.staggerTimer > 0) {
      this.currentState = AIState.STAGGER;
      this.staggerTimer -= delta;
      return;
    }

    // State Transitions
    switch (this.currentState) {
      case AIState.IDLE:
        if (distToPlayer < 30.0) this.currentState = AIState.ALERT;
        else if (Math.random() < 0.02) this.currentState = AIState.PATROL;
        break;

      case AIState.PATROL:
        this.advancePatrol(delta);
        if (distToPlayer < 28.0) this.currentState = AIState.CHASE;
        break;

      case AIState.ALERT:
        this.mesh.lookAt(playerPos.x, this.mesh.position.y, playerPos.z);
        if (distToPlayer < 24.0) this.currentState = AIState.CHASE;
        break;

      case AIState.CHASE:
        this.moveTowards(playerPos, delta, 7.5);
        if (distToPlayer < 20.0) this.currentState = AIState.ATTACK;
        else if (distToPlayer > 40.0) this.currentState = AIState.RETURN;
        break;

      case AIState.ATTACK:
        this.mesh.lookAt(playerPos.x, this.mesh.position.y, playerPos.z);
        if (botData.hp < botData.maxHp * 0.35) {
          this.currentState = AIState.RECOVER;
          this.recoverTimer = 3.0;
        } else if (distToPlayer > 25.0) {
          this.currentState = AIState.CHASE;
        } else {
          onAttackCallback(botData, playerPos);
        }
        break;

      case AIState.RECOVER:
        this.recoverTimer -= delta;
        // Retreat away from player
        const retreatDir = this.mesh.position.clone().sub(playerPos).normalize();
        this.mesh.position.addScaledVector(retreatDir, delta * 6.0);
        if (this.recoverTimer <= 0) this.currentState = AIState.CHASE;
        break;

      case AIState.RETURN:
        const targetWaypoint = this.patrolWaypoints[this.patrolIndex];
        this.moveTowards(targetWaypoint, delta, 5.0);
        if (this.mesh.position.distanceTo(targetWaypoint) < 3.0) {
          this.currentState = AIState.PATROL;
        }
        break;
    }
  }

  triggerStagger(durationSec = 0.8) {
    this.staggerTimer = durationSec;
    this.currentState = AIState.STAGGER;
  }

  advancePatrol(delta) {
    const target = this.patrolWaypoints[this.patrolIndex];
    this.moveTowards(target, delta, 4.5);
    if (this.mesh.position.distanceTo(target) < 3.0) {
      this.patrolIndex = (this.patrolIndex + 1) % this.patrolWaypoints.length;
    }
  }

  moveTowards(targetPos, delta, speed) {
    const dir = targetPos.clone().sub(this.mesh.position);
    dir.y = 0;
    if (dir.lengthSq() > 0.01) {
      dir.normalize();
      this.mesh.position.addScaledVector(dir, speed * delta);
      this.mesh.lookAt(targetPos.x, this.mesh.position.y, targetPos.z);
    }
  }
}
