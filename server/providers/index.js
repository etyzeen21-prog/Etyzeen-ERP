const ShopeeProvider = require('./ShopeeProvider');
const TikTokShopProvider = require('./TikTokShopProvider');
const LazadaProvider = require('./LazadaProvider');

const registry = {
  shopee: ShopeeProvider,
  tiktokshop: TikTokShopProvider,
  lazada: LazadaProvider,
};

const createProvider = (platform) => {
  const Cls = registry[platform];
  if (!Cls) throw new Error(`Unknown platform: ${platform}`);
  return new Cls();
};

module.exports = { registry, createProvider };