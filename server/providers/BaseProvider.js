/**
 * BaseProvider: interface/adapter untuk setiap marketplace.
 * Implementasi nyata (sandbox=false) memanggil API resmi platform.
 * Implementasi sandbox (default) mengembalikan data tiruan agar alur UI dapat diuji
 * tanpa kredensial partner.
 */
class BaseProvider {
  constructor(platform) {
    this.platform = platform;
    this.sandbox = process.env.SANDBOX === 'true' || process.env.SANDBOX !== 'false';
  }

  isSandbox() {
    return this.sandbox;
  }

  async connect() {
    throw new Error('connect() not implemented');
  }

  async refreshToken() {
    throw new Error('refreshToken() not implemented');
  }

  async disconnect() {
    return { success: true };
  }

  async syncOrders() {
    throw new Error('syncOrders() not implemented');
  }

  async syncStock() {
    throw new Error('syncStock() not implemented');
  }

  async syncPrices() {
    throw new Error('syncPrices() not implemented');
  }

  verifyWebhook() {
    throw new Error('verifyWebhook() not implemented');
  }
}

module.exports = BaseProvider;