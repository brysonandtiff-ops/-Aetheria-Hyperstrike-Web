/* ==========================================================================
   AETHERIA: COMPETITIVE HYPERSTRIKE - Buy Shop & Laser Skin Customizer
   ========================================================================== */

export class BuyShopManager {
  constructor(onBuyCallback, onSkinCallback) {
    this.credits = 800;
    this.currentArmor = 0;
    this.purchasedWeapon = 'classic';
    this.selectedSkin = 'cyan';
    this.onBuyCallback = onBuyCallback;
    this.onSkinCallback = onSkinCallback;

    this.shopModal = document.getElementById('buy-shop-modal');
    this.creditsEl = document.getElementById('shop-credits-num');
    this.setupListeners();
  }

  setupListeners() {
    document.querySelectorAll('.shop-item-card').forEach(card => {
      card.addEventListener('click', () => {
        const itemType = card.dataset.item;
        const cost = parseInt(card.dataset.cost);

        if (this.credits >= cost) {
          this.credits -= cost;
          this.updateCreditsUI();

          if (itemType === 'heavy_armor') {
            this.currentArmor = 50;
          } else {
            this.purchasedWeapon = itemType;
          }

          card.classList.add('bought');
          setTimeout(() => card.classList.remove('bought'), 600);
          this.onBuyCallback(itemType, cost);
        }
      });
    });

    // Laser Skin Color Buttons
    document.querySelectorAll('.skin-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.skin-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedSkin = btn.dataset.skin;
        if (this.onSkinCallback) this.onSkinCallback(this.selectedSkin);
      });
    });
  }

  addRoundRewards(isWin) {
    const reward = isWin ? 3200 : 1900;
    this.credits = Math.min(9000, this.credits + reward);
    this.updateCreditsUI();
  }

  updateCreditsUI() {
    if (this.creditsEl) {
      this.creditsEl.innerText = `$${this.credits}`;
    }
  }

  toggleShop(show) {
    if (show) {
      this.shopModal.classList.remove('hidden');
    } else {
      this.shopModal.classList.add('hidden');
    }
  }
}
