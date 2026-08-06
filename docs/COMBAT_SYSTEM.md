# AETHERIA: HYPERSTRIKE — COMBAT SYSTEM SPECIFICATION (Phase 15)

**Author**: Principal Combat Designer  
**Status**: VERIFIED COMBAT OVERHAUL  

---

## ⚔️ COMBAT MECHANICS & RESPONSE LATENCY

1. **Input Response Window**: < 50 ms input-to-render latency.
2. **Combo Chains & Special Attacks**:
   - **Light Attacks (`LMB`)**: 3-stage Katana slash streak (45 DMG -> 55 DMG -> 85 DMG Finisher).
   - **Heavy Charged Attack (`Hold RMB`)**: 120 DMG Kinetic Thrust.
   - **Phase Warp Attack (`Shift` + `LMB`)**: Instant 14m teleport strike.
   - **Air Ground Slam (`Space` + Attack)**: 90 DMG AOE shockwave.
3. **Hit Feeling & Feedback**:
   - Micro Hit-Stop: 0.04s pause on standard hits, 0.08s on critical hits.
   - Recoil Impulse: Dynamic camera impulse vector on weapon fire.
   - Floating Damage Numbers: Screen-projected HTML5 element layer with gold critical text (`crit`).
   - Impact Sparks: Particle point system with additive blending.

---

## 👑 3-PHASE BOSS "TITANUS OMEGA"

- **Phase 1 (100% - 66% HP)**: Gatling Cannon barrage & Laser Tripwires.
- **Phase 2 (66% - 33% HP)**: Plasma Shield & Void Traps.
- **Phase 3 (33% - 0% HP)**: Enraged Cataclysmic Orbital Laser Barrage (+500 XP Reward).
