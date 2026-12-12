# TODO - Perbaikan layout "kacau" (CSS/Tailwind)

## Step 1 — Identifikasi sumber halaman
- [x] Cek `profile-landing/index.html` memanggil `styles.css` (bukan Tailwind)
- [x] Cek `src/App.jsx` memakai banyak `className` Tailwind (artinya Tailwind harus ter-build untuk aplikasi React)

## Step 2 — Pastikan Tailwind masuk ke bundle React
- [ ] Jalankan build React dan verifikasi file CSS hasil build mengandung aturan tailwind/utilities
- [ ] Pastikan browser tidak membuka `profile-landing/` ketika yang diinginkan adalah aplikasi React

## Step 3 — Fix yang paling mungkin
- [ ] Jika masalah terjadi di `profile-landing/`: tambahkan Tailwind build (atau perbaiki pemanggilan CSS/asset)
- [ ] Jika masalah terjadi di React app: cek konfigurasi Tailwind/PostCSS/CSS pipeline (React Scripts + Tailwind v3/v4)

## Step 4 — Validasi cepat
- [ ] Refresh hard-reload + cek DevTools Network (CSS 200/404)

