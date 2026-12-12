/**
 * Pemetaan status pesanan tiap marketplace ke status internal ERP.
 * Sumber referensi: dokumentasi resmi platform (perlu diverifikasi saat integrasi nyata).
 */
const ERP_STATUS = {
  UNPAID: 'Menunggu Pembayaran',
  PACKING: 'Diproses',
  SHIPPED: 'Dikirim',
  DELIVERED: 'Diterima',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
  RETURNED: 'Dikembalikan',
};

const RAW_MAP = {
  shopee: {
    UNPAID: ERP_STATUS.UNPAID,
    READY_TO_SHIP: ERP_STATUS.PACKING,
    PROCESSED: ERP_STATUS.PACKING,
    SHIPPED: ERP_STATUS.SHIPPED,
    COMPLETED: ERP_STATUS.COMPLETED,
    IN_CANCEL: ERP_STATUS.CANCELLED,
    CANCELLED: ERP_STATUS.CANCELLED,
  },
  tiktokshop: {
    UNPAID: ERP_STATUS.UNPAID,
    TO_SHIP: ERP_STATUS.PACKING,
    SHIPPING: ERP_STATUS.SHIPPED,
    DELIVERED: ERP_STATUS.DELIVERED,
    COMPLETED: ERP_STATUS.COMPLETED,
    CANCELLED: ERP_STATUS.CANCELLED,
  },
  lazada: {
    Pending: ERP_STATUS.UNPAID,
    ReadyToShip: ERP_STATUS.PACKING,
    OnTheWay: ERP_STATUS.SHIPPED,
    Delivered: ERP_STATUS.DELIVERED,
    Completed: ERP_STATUS.COMPLETED,
    Closed: ERP_STATUS.CANCELLED,
  },
};

const mapStatus = (platform, rawStatus) => {
  const table = RAW_MAP[platform] || {};
  return table[rawStatus] || 'Diproses';
};

module.exports = { ERP_STATUS, mapStatus };