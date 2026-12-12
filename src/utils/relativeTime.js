export const relativeTime = (value) => {
  if (!value) return 'Belum pernah';
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return 'Belum pernah';
  const diffMs = Date.now() - then;
  const sec = Math.round(diffMs / 1000);
  if (sec < 45) return 'Baru saja';
  const min = Math.round(sec / 60);
  if (min < 60) return `${min} menit lalu`;
  const hour = Math.round(min / 60);
  if (hour < 24) return `${hour} jam lalu`;
  const day = Math.round(hour / 24);
  if (day < 30) return `${day} hari lalu`;
  const month = Math.round(day / 30);
  if (month < 12) return `${month} bulan lalu`;
  return `${Math.round(month / 12)} tahun lalu`;
};

export const formatDateTime = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};