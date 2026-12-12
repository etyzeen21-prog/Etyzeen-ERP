const SandboxProvider = require('./SandboxProvider');

/**
 * ShopeeProvider.
 * Sandbox: mengembalikan data tiruan.
 * Real (SANDBOX=false): TODO implementasikan pemanggilan Open Platform Shopee
 * (auth token get, order list, product stock, dll). Lihat https://open.shopee.com/documents
 * Bagian yang perlu diverifikasi terhadap dokumentasi resmi ditandai TODO.
 */
class ShopeeProvider extends SandboxProvider {
  constructor() {
    super('shopee');
  }
}

module.exports = ShopeeProvider;