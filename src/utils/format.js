const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export const formatRupiahIdr = (value) => idr.format(Number(value) || 0).replace('#', '');

export const formatCompactRupiah = (value) => {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace('.', ',')} jt`;
  if (abs >= 1_000) return `${sign}Rp ${(abs / 1_000).toFixed(0)} rb`;
  return `${sign}Rp ${abs}`;
};

export const formatNumberId = (value) => new Intl.NumberFormat('id-ID').format(Number(value) || 0);

export const formatPercent = (value) => `${(Number(value) || 0).toFixed(1).replace('.', ',')}%`;