import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  {
    title: 'Manajemen Stok & Produksi',
    desc: 'Pantau stok, produksi, dan pergerakan barang secara real-time.'
  },
  {
    title: 'Keuangan & Akuntansi',
    desc: 'Pencatatan pemasukan, pengeluaran, jurnal, dan laporan otomatis.'
  },
  {
    title: 'Penjualan & E-commerce',
    desc: 'Integrasi toko fisik dan online, sinkronisasi pesanan dan inventori.'
  },
  {
    title: 'CRM & Karyawan',
    desc: 'Kelola relasi pelanggan dan data karyawan, absensi, payroll.'
  },
  {
    title: 'Laporan & Analitik',
    desc: 'Dashboard interaktif, grafik tren, dan export data.'
  },
];

export default function ErpProfile() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-200 p-8">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 mb-8">
        <h1 className="text-3xl font-bold text-blue-700 mb-2">Etyzeen ERP</h1>
        <p className="text-lg text-gray-700 mb-6">Solusi ERP modern untuk UMKM dan bisnis berkembang. Kelola semua proses bisnis Anda dalam satu platform terintegrasi.</p>
        <div className="grid grid-cols-1 gap-4 mb-6">
          {features.map((f, i) => (
            <div key={i} className="p-4 rounded-xl bg-blue-50 border border-blue-100 shadow-sm">
              <h3 className="font-semibold text-blue-800 mb-1">{f.title}</h3>
              <p className="text-gray-600 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col md:flex-row gap-4 mt-6">
          <Link to="/login" className="flex-1 py-3 px-6 rounded-lg bg-blue-600 text-white font-bold text-center shadow hover:bg-blue-700 transition">Login</Link>
          <Link to="/trial" className="flex-1 py-3 px-6 rounded-lg bg-green-500 text-white font-bold text-center shadow hover:bg-green-600 transition">Coba Gratis</Link>
          <Link to="/purchase" className="flex-1 py-3 px-6 rounded-lg bg-yellow-500 text-white font-bold text-center shadow hover:bg-yellow-600 transition">Beli Sekarang</Link>
        </div>
      </div>
      <div className="text-sm text-gray-500">© 2025 Etyzeen ERP. All rights reserved.</div>
    </div>
  );
}

name: Build and deploy Next (static export)

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: .   # repo root

    steps:
    - uses: actions/checkout@v4
    - name: Deploy profile-landing
      uses: peaceiris/actions-gh-pages@v4
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./profile-landing
        publish_branch: gh-pages
