# AETHERIA: HYPERSTRIKE — KNOWN LIMITATIONS & RISK ANALYSIS (Phase 15)

**Author**: QA Lead  

---

## ⚠️ KNOWN LIMITATIONS & FUTURE EXTENSIONS

1. **WebAudio Autoplay Policy**: Web browsers require initial user gesture (click/keypress) before playing Web Audio API sound nodes. Addressed via `click-to-play` overlay.
2. **GLTF Skeletal Rigging**: Mesh models currently use procedural primitives (cylinders, spheres, boxes) for maximum rendering speed. Future work can import skeletal GLTF rigs.
3. **Multiplayer Backend**: Multiplayer WebSocket relay relies on Node.js socket server (`server.js`). Direct WebRTC P2P fallback is recommended for high-latency cross-continent matches.
