/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Competitive Ranked Tier System (Iron -> Radiant)
   ========================================================================== */

export class RankedManager {
  constructor() {
    this.ranks = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'ASCENDANT', 'IMMORTAL', 'RADIANT'];
    this.currentRankIdx = 3; // Start at Gold
    this.rrPoints = 50; // 0 to 100 RR

    this.rankNameEl = document.getElementById('rank-tier-name');
    this.rrBarFill = document.getElementById('rr-bar-fill');
    this.rrPointsText = document.getElementById('rr-points-text');

    this.updateUI();
  }

  addMatchResult(isWin) {
    if (isWin) {
      this.rrPoints += 24;
      if (this.rrPoints >= 100) {
        if (this.currentRankIdx < this.ranks.length - 1) {
          this.currentRankIdx++;
          this.rrPoints -= 100;
          this.showRankUpBanner();
        } else {
          this.rrPoints = 100;
        }
      }
    } else {
      this.rrPoints -= 18;
      if (this.rrPoints < 0) {
        if (this.currentRankIdx > 0) {
          this.currentRankIdx--;
          this.rrPoints = 75;
        } else {
          this.rrPoints = 0;
        }
      }
    }
    this.updateUI();
  }

  showRankUpBanner() {
    const banner = document.getElementById('announcement-banner');
    const title = document.getElementById('announcement-title');
    const subtitle = document.getElementById('announcement-subtitle');
    title.innerText = 'RANK PROMOTION!';
    subtitle.innerText = `PROMOTED TO ${this.ranks[this.currentRankIdx]}`;
    banner.classList.remove('hidden');
    setTimeout(() => banner.classList.add('hidden'), 3000);
  }

  updateUI() {
    if (this.rankNameEl) {
      this.rankNameEl.innerText = this.ranks[this.currentRankIdx];
    }
    if (this.rrBarFill) {
      this.rrBarFill.style.width = `${this.rrPoints}%`;
    }
    if (this.rrPointsText) {
      this.rrPointsText.innerText = `${this.rrPoints} / 100 RR`;
    }
  }
}
