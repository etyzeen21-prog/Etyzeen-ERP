const BaseProvider = require('./BaseProvider');

const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

class SandboxProvider extends BaseProvider {
  constructor(platform) {
    super(platform);
    this._orders = [
      { order_id: 'ORD-1001', customer: 'Budi', total: 150000, status: 'READY_TO_SHIP', date: new Date().toISOString().slice(0, 10) },
      { order_id: 'ORD-1002', customer: 'Siti', total: 275000, status: 'UNPAID', date: new Date().toISOString().slice(0, 10) },
    ];
  }

  async connect() {
    return {
      storeName: `Toko ${this.platform} (Sandbox)`,
      scopes: ['order.read', 'product.read', 'product.write'],
      accessToken: makeId('access'),
      refreshToken: makeId('refresh'),
      expiresIn: 3600,
    };
  }

  async refreshToken() {
    return { accessToken: makeId('access'), refreshToken: makeId('refresh'), expiresIn: 3600 };
  }

  async syncOrders() {
    return this._orders.map((o) => ({ ...o, platform: this.platform }));
  }

  async syncStock() {
    return [
      { sku: `${this.platform}-SKU-1`, stock: 42 },
      { sku: `${this.platform}-SKU-2`, stock: 7 },
    ];
  }

  async syncPrices() {
    return [
      { sku: `${this.platform}-SKU-1`, price: 150000 },
      { sku: `${this.platform}-SKU-2`, price: 275000 },
    ];
  }

  verifyWebhook({ signature, payload, secret }) {
    if (this.isSandbox()) return true;
    const webhook = require('../security/webhook');
    return webhook.verify({ signature, payload, secret });
  }
}

module.exports = SandboxProvider;