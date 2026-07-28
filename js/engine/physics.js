/* ==========================================================================
   AETHERIA: HYPERSTRIKE - FPS Movement & Collision Physics Engine
   ========================================================================== */

export class PhysicsEngine {
  constructor(camera, mapEngine) {
    this.camera = camera;
    this.map = mapEngine;

    this.position = new THREE.Vector3(0, 2, 35);
    this.velocity = new THREE.Vector3();
    this.yaw = 0;
    this.pitch = 0;

    this.isGrounded = false;
    this.canDoubleJump = true;

    // Movement Params
    this.moveSpeed = 14.0;
    this.jumpForce = 12.0;
    this.gravity = -28.0;

    this.playerRadius = 0.8;
    this.playerHeight = 1.8;

    this.camera.position.copy(this.position);
    this.camera.position.y += 1.4; // Eye level offset
  }

  // Pointer Lock Mouse Aim Handler
  handleMouseMove(movementX, movementY, sensitivity = 0.0022) {
    this.yaw -= movementX * sensitivity;
    this.pitch -= movementY * sensitivity;

    // Clamp vertical look angle (-89 deg to +89 deg)
    const maxPitch = Math.PI / 2 - 0.05;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

    this.updateCameraRotation();
  }

  updateCameraRotation() {
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.x = this.pitch;
    euler.y = this.yaw;
    this.camera.quaternion.setFromEuler(euler);
  }

  getForwardVector() {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    return dir.normalize();
  }

  getRightVector() {
    const dir = new THREE.Vector3(1, 0, 0);
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    return dir.normalize();
  }

  // Process movement keys
  update(delta, keysPressed, isFlying = false) {
    const moveDir = new THREE.Vector3();
    const forward = this.getForwardVector();
    const right = this.getRightVector();

    if (keysPressed['KeyW']) moveDir.add(forward);
    if (keysPressed['KeyS']) moveDir.sub(forward);
    if (keysPressed['KeyD']) moveDir.add(right);
    if (keysPressed['KeyA']) moveDir.sub(right);

    if (moveDir.lengthSq() > 0) moveDir.normalize();

    // Horizontal Movement
    this.velocity.x = moveDir.x * this.moveSpeed;
    this.velocity.z = moveDir.z * this.moveSpeed;

    // Gravity / Vertical Movement
    if (!isFlying) {
      this.velocity.y += this.gravity * delta;
    } else {
      // Flight mode (Valkyrie Prime)
      if (keysPressed['Space']) this.velocity.y = 8;
      else if (keysPressed['KeyC']) this.velocity.y = -8;
      else this.velocity.y *= 0.9;
    }

    // Apply Velocity to Position
    this.position.x += this.velocity.x * delta;
    this.position.y += this.velocity.y * delta;
    this.position.z += this.velocity.z * delta;

    // Arena Boundaries & Collisions
    this.resolveCollisions();

    // Check Jump Pads
    this.checkJumpPads();

    // Sync Camera
    this.camera.position.copy(this.position);
    this.camera.position.y += 1.4;
  }

  jump() {
    if (this.isGrounded) {
      this.velocity.y = this.jumpForce;
      this.isGrounded = false;
      this.canDoubleJump = true;
    } else if (this.canDoubleJump) {
      this.velocity.y = this.jumpForce * 0.9;
      this.canDoubleJump = false;
    }
  }

  resolveCollisions() {
    // Ground level snap
    if (this.position.y <= 1.0) {
      this.position.y = 1.0;
      this.velocity.y = 0;
      this.isGrounded = true;
    }

    // Platform Balcony Collision check (West / East Balconies at y=6, top at 6.75)
    // West: x in [-33, -17], z in [-6, 6]
    // East: x in [17, 33], z in [-6, 6]
    const inWestX = this.position.x >= -33 && this.position.x <= -17;
    const inEastX = this.position.x >= 17 && this.position.x <= 33;
    const inZ = this.position.z >= -6 && this.position.z <= 6;

    if ((inWestX || inEastX) && inZ) {
      if (this.position.y >= 6.0 && this.position.y <= 7.5 && this.velocity.y <= 0) {
        this.position.y = 6.75;
        this.velocity.y = 0;
        this.isGrounded = true;
      }
    }

    // Map Outer Wall Clamp
    const bound = 38.0;
    this.position.x = Math.max(-bound, Math.min(bound, this.position.x));
    this.position.z = Math.max(-bound, Math.min(bound, this.position.z));
  }

  checkJumpPads() {
    this.map.jumpPads.forEach(pad => {
      const dist = this.position.distanceTo(pad.position);
      if (dist < pad.radius && this.position.y <= pad.position.y + 1.5) {
        this.velocity.y = 22.0; // Catapult into air
        this.isGrounded = false;
      }
    });
  }

  checkHealthPacks(onHealCallback) {
    this.map.healthPacks.forEach(hp => {
      if (hp.active) {
        const dist = this.position.distanceTo(hp.position);
        if (dist < 2.0) {
          hp.active = false;
          hp.mesh.visible = false;
          hp.respawnTimer = 10.0; // 10s cooldown
          onHealCallback(100);
        }
      }
    });
  }
}
