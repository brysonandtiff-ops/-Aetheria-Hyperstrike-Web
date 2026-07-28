/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Client WebSocket Multiplayer Manager
   ========================================================================== */

export class MultiplayerManager {
  constructor(scene) {
    this.scene = scene;
    this.ws = null;
    this.playerId = null;
    this.otherPlayers = {};
    this.connected = false;

    this.connect();
  }

  connect() {
    try {
      this.ws = new WebSocket('ws://localhost:8081');

      this.ws.onopen = () => {
        console.log('[Multiplayer] Connected to WebSocket Server');
        this.connected = true;
      };

      this.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.type === 'init') {
          this.playerId = data.playerId;
        } else if (data.type === 'player_joined' || data.type === 'player_moved') {
          this.updateOtherPlayer(data.player);
        } else if (data.type === 'player_left') {
          this.removeOtherPlayer(data.playerId);
        }
      };

      this.ws.onclose = () => {
        this.connected = false;
      };
    } catch (e) {
      console.warn('[Multiplayer] Local server offline, running in offline/bot mode.');
    }
  }

  sendMove(pos, yaw) {
    if (this.connected && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'move', x: pos.x, y: pos.y, z: pos.z, yaw: yaw }));
    }
  }

  updateOtherPlayer(pData) {
    if (pData.id === this.playerId) return;

    if (!this.otherPlayers[pData.id]) {
      const geom = new THREE.CylinderGeometry(0.7, 0.7, 2.2, 12);
      const mat = new THREE.MeshStandardMaterial({ color: 0x00f3ff });
      const mesh = new THREE.Mesh(geom, mat);
      this.scene.add(mesh);
      this.otherPlayers[pData.id] = mesh;
    }

    this.otherPlayers[pData.id].position.set(pData.x, pData.y, pData.z);
  }

  removeOtherPlayer(pId) {
    if (this.otherPlayers[pId]) {
      this.scene.remove(this.otherPlayers[pId]);
      this.otherPlayers[pId].geometry.dispose();
      this.otherPlayers[pId].material.dispose();
      delete this.otherPlayers[pId];
    }
  }
}
