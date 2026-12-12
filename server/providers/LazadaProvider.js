const SandboxProvider = require('./SandboxProvider');

/**
 * LazadaProvider.
 * Sandbox: mengembalikan data tiruan.
 * Real (SANDBOX=false): TODO implementasikan Lazada Open Platform
 * (auth, order list, stock update). Lihat https://open.lazada.com/
 */
class LazadaProvider extends SandboxProvider {
  constructor() {
    super('lazada');
  }
}

module.exports = LazadaProvider;