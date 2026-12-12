const SandboxProvider = require('./SandboxProvider');

/**
 * TikTokShopProvider.
 * Sandbox: mengembalikan data tiruan.
 * Real (SANDBOX=false): TODO implementasikan OAuth TikTok Shop Partner Center
 * (authorize URL, token get, order search, stock update). Lihat https://partner.tiktokshop.com/doc/page/262636
 */
class TikTokShopProvider extends SandboxProvider {
  constructor() {
    super('tiktokshop');
  }
}

module.exports = TikTokShopProvider;