# 📊 Stock Analyzer — IPOT Tape Reading & Bandarmologi

Web app untuk analisis data **IPOT Done Detail** (bandarmologi, algo/HFT, iceberg order, whale score) yang berjalan **100% di browser** — data tidak pernah dikirim ke server.

Dibuat dengan Next.js 16 + TypeScript + Tailwind CSS + shadcn/ui.

---

## 🚀 Cara Deploy GRATIS

Ada 3 opsi gratis yang direkomendasikan. **Vercel** adalah yang paling mudah (1-2 menit).

### Opsi 1: Vercel (PALING MUDAH — Recommended) ⭐

1. **Upload kode ke GitHub**
   - Buat akun gratis di [github.com](https://github.com) kalau belum punya
   - Klik tombol **"New repository"** → kasih nama `stock-analyzer` → Public → Create
   - Upload semua file project ini ke repo tersebut (bisa via web GitHub atau GitHub Desktop)

2. **Connect ke Vercel**
   - Buka [vercel.com](https://vercel.com) → Sign up with GitHub
   - Klik **"Add New..."** → **"Project"**
   - Pilih repo `stock-analyzer` Anda
   - **Framework Preset**: Next.js (auto-detected)
   - **Build Command**: `npm run build` (sudah default)
   - **Output Directory**: biarkan default (Vercel handle otomatis)
   - Klik **"Deploy"** → tunggu 1-2 menit
   - ✅ Selesai! URL seperti `stock-analyzer-xxxx.vercel.app` siap di-share

3. **Update selanjutnya**: cukup push kode baru ke GitHub, Vercel auto-deploy ulang.

---

### Opsi 2: Netlify

1. Upload ke GitHub (sama seperti langkah 1 di atas)
2. Buka [netlify.com](https://netlify.com) → Sign up with GitHub
3. **Add new site** → **Import existing project** → pilih repo
4. Settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `out`
5. Klik **Deploy site**
6. ✅ URL seperti `stock-analyzer-xxxx.netlify.app` siap dipakai

---

### Opsi 3: Cloudflare Pages

1. Upload ke GitHub (sama seperti langkah 1 di atas)
2. Buka [pages.cloudflare.com](https://pages.cloudflare.com) → Sign up
3. **Create a project** → **Connect to Git** → pilih repo
4. Settings:
   - **Framework preset**: Next.js (Static HTML Export)
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
5. Klik **Save and Deploy**
6. ✅ URL seperti `stock-analyzer.pages.dev` siap dipakai

---

## 💻 Cara Jalankan Secara Lokal (opsional)

Kalau mau edit-sendiri di PC:

```bash
# 1. Install Node.js 18+ dari https://nodejs.org
# 2. Clone repo
git clone https://github.com/USERNAME/stock-analyzer.git
cd stock-analyzer

# 3. Install dependencies
npm install

# 4. Jalankan dev server
npm run dev

# 5. Buka http://localhost:3000 di browser
```

---

## 📋 Cara Pakai Aplikasi

1. Buka **IPOT Desktop** → menu **View Done Detail**
2. Isi kode saham & tanggal → klik **Show**
3. Klik di dalam tabel → tekan **Ctrl+A** → **Ctrl+C**
4. Buka web app → klik **"Paste dari Clipboard"** (atau Ctrl+V manual di textarea)
5. Klik **"🚀 Analisis"**
6. Lihat hasil lengkap: Whale Score, Broker Summary, Algo/HFT, Iceberg, dst.

---

## 🧠 Fitur Analisis (sama persis dengan Python asli)

1. **Whale Score 0-100** — composite score dengan 5 komponen:
   - Net Power (Algo + Big Single) — 35 poin
   - Net Broker Volume — 25 poin
   - Iceberg Buy Dominance — 20 poin
   - Momentum Shift — 10 poin
   - Broker Consistency — 10 poin
2. **Broker Summary** (Bandarmologi) — Top 5 NET BUY/SELL
3. **Algo/HFT Detection** — transaksi berulang >5 hit
4. **Big Single Trade** — whale 1x hit besar
5. **Iceberg Order Detection** — dengan parameter adaptif IDX tick size
6. **Price Pinning & VWAP Market**
7. **Time Window & Buy/Sell Pressure per Minute**
8. **Momentum Shift Detection** — timing entry/exit
9. **Broker Consistency Score** — identifikasi bandar

---

## 🔒 Privacy

Semua proses analisis berjalan di browser Anda. **Data IPOT tidak pernah dikirim ke server manapun.**

---

## 📦 Tech Stack

- Next.js 16 (App Router, Static Export)
- TypeScript 5
- Tailwind CSS 4
- shadcn/ui (New York style)
- 100% client-side processing

---

## ❓ Butuh Bantuan?

Kalau ada masalah saat deploy, periksa:
1. Apakah `npm run build` jalan sukses secara lokal?
2. Apakah output directory benar (`out/` untuk static export)?
3. Apakah semua file sudah di-upload ke GitHub?
