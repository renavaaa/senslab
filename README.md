# SensLab

Web tool untuk **mencari sensitivitas game FPS kompetitif**: konversi sens antar game, hitung eDPI & cm/360°, dan uji sens langsung di browser lewat aim test 12 target.

Semuanya statis — HTML, CSS, dan JavaScript tanpa build step, tanpa dependency, tanpa login. Data riwayat uji disimpan di `localStorage` browser.

## Cara menjalankan

Buka `index.html` langsung di browser (double-click), atau jalankan server lokal:

```powershell
cd senslab
python -m http.server 8080
```

Lalu buka `http://localhost:8080`.

> Aim test memakai Pointer Lock + raw input, jadi paling nyaman di Chrome/Edge/Firefox desktop. Di layar sentuh, aim test dinonaktifkan dan hanya konverter yang tampil.

## Fitur

- **Konverter sensitivitas** antar 10 game FPS dengan perhitungan jarak putaran 360° (cm/360°), bukan sekadar perbandingan angka.
- **eDPI, cm/360°, inch/360°, counts/360°** untuk profil sens yang sedang diisi.
- **Profil sens** (ekstrem tinggi → ekstrem rendah) dengan penjelasan singkat dan skala visual.
- **Aim test** 12 target: FOV 90°, target muncul acak, mengukur akurasi dan waktu per target, memberi skor 0–100. Panel pengaturan punya 4 mode: **Biasa**, **Buta**, **A/B**, dan **Cari sens**.
- **AI Sens Advisor (lokal)**: setelah beberapa uji, tool memetakan skor terhadap cm/360° dan menyarankan angka sens berikutnya. Butuh minimal 3 titik sens (ideal 5), lengkap dengan grafik, tingkat keyakinan, dan tombol langsung uji rekomendasi.
- **AI online (opsional, OpenRouter / Groq / Google Gemini)**: kirim seluruh riwayat uji ke LLM pilihanmu untuk analisis yang lebih kontekstual. Key disimpan di browser, advisor lokal tetap tampil sebagai pembanding/fallback.
- **Perbandingan iteratif**: tombol ±10% sens dari hasil uji, riwayat 8 skor terbaik, penanda BEST.
- **Bagikan hasil**: tombol **Bagikan hasil** menyalin link berisi ringkasan uji (atau membuka share sheet di perangkat sentuh). Saat link dibuka, SensLab menampilkan kartu hasil tersebut dengan tombol **Coba sens ini**.
- **Preset pro**: 24 pemain VALORANT, CS2, Apex Legends, dan Rust (streamer/kreator) lengkap dengan DPI, sens, eDPI, dan cm/360°. Tombol **Pakai buat target** mengonversi sens pro ke DPI kamu lalu mengisi pengaturan aim test.
- **Referensi terbuka**: tabel yaw tiap game dan rentang cm/360° umum.
- Responsif, dark theme, animasi hemat, dukungan `prefers-reduced-motion`.

## Rumus yang dipakai

```
cm/360°      = (360 / (yaw × sens)) / DPI × 2.54
counts/360°  = 360 / (yaw × sens)
eDPI         = DPI × sens
sens target  = sens asal × (yaw asal / yaw target)   // DPI sama
```

`yaw` adalah derajat putaran kamera per satu count mouse pada sens 1.

## Nilai yaw game

| Game | Yaw (°/count) |
| --- | --- |
| VALORANT | 0.07 |
| Counter-Strike 2 | 0.022 |
| Apex Legends | 0.022 |
| Overwatch 2 | 0.0066 |
| Rainbow Six Siege | 0.00572958 |
| Call of Duty / Warzone | 0.0066 |
| Fortnite | 0.00555556 (slider dalam %) |
| Marvel Rivals | 0.0175 |
| The Finals | 0.001 |
| Destiny 2 | 0.0066 |
| Halo Infinite | 0.0225 |
| ARC Raiders | 0.00136101 |
| Roblox | 0.401785714286 |
| Rust | 0.1125 |

Konversi mengasumsikan **hipfire**, FOV default, dan multiplier ADS 1.0. Game bisa mengubah skala setelah update — verifikasi dengan memutar 360° di game.

## Struktur

```
senslab/
├─ index.html            # markup, konten, meta SEO/OG, JSON-LD
├─ styles.css            # tema, layout, komponen
├─ app.js                # konverter, kalkulator, aim test, advisor lokal + online
├─ favicon.svg           # ikon situs (vektor)
├─ favicon-32.png        # ikon situs 32px (fallback)
├─ favicon.ico           # ikon situs untuk browser lama
├─ apple-touch-icon.png  # ikon 180px untuk iOS/home screen
├─ og-image.jpg          # gambar preview 1200×630 untuk media sosial
├─ robots.txt            # aturan crawler
├─ sitemap.xml           # peta situs untuk mesin pencari
└─ README.md
```

URL kanonis (`<link rel="canonical">`, `og:url`, `og:image`, `sitemap.xml`) mengarah ke `https://renavaaa.github.io/senslab/`. Kalau nanti pindah domain, ganti URL itu di `index.html` dan `sitemap.xml`.

## AI Sens Advisor

Ada dua lapis analisis yang tampil setelah uji selesai: **AI online** di atas dan **AI lokal** di bawah.

### AI lokal (selalu jalan)

1. Ambil maksimal 5 **titik sens berbeda** terakhir (semua game, karena cm/360° bisa dibandingkan). Uji berulang di sens yang sama digabung dan dipakai skor terbaiknya.
2. Titik data = `log(cm/360°)` vs skor, supaya perubahan sens terbaca proporsional.
3. Kalau ada ≥3 titik, fit kurva kuadratik dan cari puncaknya. Kalau puncak masih di dalam rentang uji, itu jadi rekomendasi. Kalau tidak, algoritma mengambil titik tengah antara sens terbaik dan tetangga terbaiknya, atau satu langkah 10% bila puncak ada di tepi.
4. **Kurva `avg` (waktu rata-rata per target):** dari ≥3 titik valid, AI memodelkan `avg` terhadap `log(cm/360°)`. Kuadratik dipakai bila ≥4 titik, cekung ke atas, dan minimumnya di dalam rentang uji; selain itu linear. `predictedAvg` di `cm` rekomendasi ditampilkan sebagai chip **Perkiraan avg**, disebut di alasan, dan digambar sebagai garis putus-putus amber dengan sumbu kanan di grafik.
5. **Avg ikut memilih sens:** kalau rekomendasi skor diprediksi membuat `avg` lebih lambat >3% dibanding sens terbaik, sementara tambahan skornya <3 poin, AI mengikuti titik tercepat kurva `avg` (`approach: 'avg'`) bila titik itu memang lebih cepat dari sens terbaik (≥1%). Kalau tidak ada titik yang lebih cepat, AI mempertahankan sens terbaik (`approach: 'hold'`).
6. Angka rekomendasi dikonversi balik ke sens game aktif memakai DPI yang sama, lalu bisa langsung diuji lewat tombol **Uji rekomendasi**.

Tingkat keyakinan: **tinggi** bila ≥5 titik, kurva cocok (R² ≥ 0.55), dan rekomendasi di dalam rentang uji; **sedang** bila ≥4 titik atau puncak kurva terdeteksi; **rendah** bila data masih <3 atau semua uji memakai sens sama. `predictedAvg` dibatasi 0,15–8 detik dan tidak tersedia pada mode `perfect`/`need-data`. Entri riwayat lama tanpa `avg` valid diabaikan untuk model avg.

### Transisi & animasi

Paket gerak "sedang" yang tidak mengganggu aim test:

- **Scroll reveal** — judul section, kartu, kartu panduan, hero, dan footer muncul dengan fade + geser naik dan stagger ringan saat masuk layar (IntersectionObserver; tanpa JS konten tetap tampil).
- **Hasil uji** — skor, akurasi, waktu, cm/360°, dan eDPI dihitung naik (count-up); kartu hasil dan hasil A/B masuk dengan animasi lembut.
- **Converter** — angka output bertween halus dan berkilat singkat saat berubah; tombol swap/copy tetap memakai nilai target.
- **Micro-interaction** — kartu terangkat tipis saat hover (hanya perangkat dengan hover presisi), baris riwayat disorot, tab mode dan preset pro punya garis bawah yang tumbuh, tombol punya feedback tekan.
- **Grafik AI Lokal** — garis skor tergambar dari kiri ke kanan; area, titik data, dan garis avg amber muncul dengan fade.

Semua animasi dimatikan atau dipersingkat lewat `@media (prefers-reduced-motion: reduce)`, dan reveal tidak dijalankan saat preferensi itu aktif.

### AI online (opsional)

1. Klik **Hubungkan AI online**, pilih provider, lalu tempel API key dari [OpenRouter](https://openrouter.ai/keys), [Groq](https://console.groq.com/keys), atau [Google AI Studio](https://aistudio.google.com/apikey). Pilih model atau gunakan model bawaan, lalu klik **Simpan & aktifkan**.
2. Setiap uji selesai, tool mengirim data terstruktur ke provider aktif: game, DPI, sens, cm/360°, skor, akurasi, waktu, ringkasan per titik sens, dan **daftar kandidat sens yang sudah dihitung**.
3. Model tidak diminta menghitung sens sendiri — ia hanya memilih satu ID kandidat. Tool memvalidasi pilihan itu dan mengonversinya ke angka sens pasti, jadi tidak ada salah hitung dari LLM.
4. Jawaban yang diharapkan: kandidat, tingkat keyakinan, alasan, catatan noise data, dan instruksi uji berikutnya. Semua ditampilkan dalam bahasa Indonesia.

SensLab menyimpan satu konfigurasi aktif. Saat berpindah provider, masukkan API key milik provider baru; konfigurasi baru menggantikan yang lama. Key disimpan sebagai teks biasa di `localStorage` dan hanya dikirim ke provider aktif. Data uji juga dikirim ke provider tersebut. Jangan gunakan fitur ini di komputer bersama. Kuota dan ketersediaan model gratis dapat berubah.

Auto-analisis berjalan setiap uji selesai. Untuk berhenti tanpa menghapus key, buka **Pengaturan → Nonaktifkan**. Tombol **Hapus key** menghapus key dari browser.

Kalau API gagal (key salah, limit, offline, atau model tidak tersedia), advisor lokal tetap tampil dan rekomendasi lokal bisa langsung dipakai.

### Kalau muncul error 429 (rate limit)

Model gratis di OpenRouter dibatasi per menit dan per hari, dan SensLab memanggil API tiap uji selesai — jadi kuota bisa cepat habis. Pilihannya:

- Tunggu sampai tombol **Coba lagi** aktif kembali (tool membaca `Retry-After` dari OpenRouter bila ada).
- Ganti ke model gratis lain di **Pengaturan** (contoh: `google/gemma-4-26b-a4b-it:free`, `nvidia/nemotron-3-ultra-550b-a55b:free`, atau `openrouter/free`) — limit berlaku per model.
- Isi saldo OpenRouter sedikit; purchase kredit menaikkan limit harian model gratis.
- Atau klik **Nonaktifkan** dan pakai advisor lokal saja. Key tetap tersimpan.

> Kedua advisor adalah alat bantu, bukan patokan mutlak. Skor aim test dipengaruhi fokus, mouse, dan kondisi tangan — konfirmasi rekomendasi dengan uji ulang.

## Mode uji: Buta, A/B, dan Cari sens

Ketiga mode ada di panel **Pengaturan uji** dan memakai arena, riwayat, serta advisor yang sama. Mode **Biasa** tetap jadi default.

### Buta

Sens, cm/360°, dan eDPI di panel disamarkan (`••••`) selama 12 target berjalan. Setelah uji selesai, mask dilepas otomatis dan kartu hasil menampilkan angka seperti biasa. Riwayat, advisor, dan link share tidak berubah.

### A/B

1. Isi **Kandidat A** dan **Kandidat B** (default: sens sekarang dan +10%); keduanya harus berbeda.
2. Saat mulai, kandidat dipetakan acak ke **Sens X** dan **Sens Y**. Urutan ronde: X → Y → X → Y (2 ronde per sens, masing-masing 12 target).
3. Selama sesi, angka sens aktif tidak ditampilkan di panel maupun overlay; tiap ronde selesai hanya muncul skor dan akurasi.
4. Setelah 4 ronde, muncul kartu **Hasil A/B**: rata-rata skor, akurasi, konsistensi (rentang skor), cm/360°, pemenang (skor → akurasi → rentang terkecil; seri persis tanpa badge), serta pemetaan X/Y ke kandidat asli.
5. Tombol **Pakai Sens X/Y** mengembalikan panel ke mode Biasa dengan sens terpilih. Tersedia juga **Ulangi sesi A/B** dan **Tutup**.

Keempat ronde tercatat di riwayat. Sampelnya kecil (2 ronde per sens), jadi anggap hasilnya petunjuk.

### Cari sens

Wizard 4 uji otomatis:

1. Titik awal = tengah rentang aman cm/360° game (mis. VALORANT 32,5 cm).
2. Uji 2 dan 3 memakai saran advisor lokal dari data sesi itu saja (1 lalu 2 titik).
3. Uji 4 memakai kandidat dari 3 titik. Jika saran advisor jatuh dalam 0,2 cm dari titik yang sudah diuji, target digeser ±8% (lalu 16%/24%) mengikuti akurasi dan waktu titik terbaik.
4. Skor 100 menghentikan sesi lebih awal. Selain itu sesi selesai setelah 4 uji.

Angka sens tiap langkah tidak ditampilkan selama sesi. Di akhir, panel menampilkan **Sens rekomendasi**, cm/360°, alasan singkat, dan tombol **Pakai sens ini** (kembali ke mode Biasa), **Ulangi sesi**, serta **Tutup**. Semua uji masuk riwayat dan kartu hasil/advisor tampil seperti biasa.

### Penguncian & pembatalan

- Saat ronde/uji berjalan: tab mode, Game, DPI, dan field kandidat dikunci. Setelah sesi selesai, Game & DPI tetap terkunci sampai sesi ditutup, diterapkan, atau kamu pindah mode.
- Overlay jeda dan gagal pointer lock punya tombol **Batalkan sesi** saat sesi aktif. Uji yang sudah selesai tetap tersimpan di riwayat; ringkasan sesi tidak dibuat.
- Mengklik preset pro, tombol dari advisor, atau tombol ±10% akan membatalkan sesi dan kembali ke mode Biasa.

## Bagikan hasil

Setelah aim test selesai, tombol **Bagikan hasil** membuat link dengan format:

```
https://renavaaa.github.io/senslab/?game=valorant&dpi=800&sens=0.4&score=86&acc=83&avg=1.42#uji
```

| Parameter | Arti | Validasi saat link dibuka |
| --- | --- | --- |
| `game` | ID game (mis. `valorant`, `cs2`) | harus ada di daftar game |
| `dpi` | DPI mouse | 100–32000 |
| `sens` | Sensitivitas in-game | 0.001–10000 |
| `score` | Skor aim test | 0–100 (di-clamp) |
| `acc` | Akurasi dalam persen | 0–100 |
| `avg` | Rata-rata waktu per target (detik) | > 0 dan ≤ 60 |

cm/360° dan eDPI dihitung ulang dari `game`, `sens`, dan `dpi` — tidak diambil dari URL. Hasil yang dibuka lewat link **tidak** disimpan ke riwayat browser; riwayat hanya terisi saat kamu menyelesaikan uji sendiri. Link selalu memakai alamat tempat halaman dibuka (saat online di GitHub Pages: `https://renavaaa.github.io/senslab/`).

## Preset pro

Daftar ada di `PRO_PRESETS` (bagian atas `app.js`): 6 pemain per game untuk VALORANT, CS2, Apex Legends, dan Rust. Sumber data: [prosettings.net](https://prosettings.net/lists/valorant/) (VALORANT, CS2, Apex Legends) dan [AimBench](https://aimbench.com/games/rust) (Rust), dicek **24 Desember 2026** dan dicocokkan ulang dengan daftar tiap game (termasuk nama tim).

- Daftar Rust berasal dari AimBench dan berisi streamer/kreator (Posty, hJune, Trausi, Frost, Blooprint, Welyn), karena belum ada daftar pro esports KBM yang kredibel. Halo Infinite, ARC Raiders, dan Roblox sengaja belum punya preset: Halo Infinite didominasi pro controller, sedangkan ARC Raiders dan Roblox belum punya daftar pro/KBM yang terverifikasi.
- cm/360° Rust di aplikasi dihitung dengan yaw 0.1125; AimBench memakai FOV 90 sehingga nilai cm/360° di situsnya bisa lebih kecil (contoh Posty: 30.8 cm di AimBench vs 36.9 cm di sini). DPI dan sens mentahnya tetap sama.

- Angka yang ditampilkan adalah sens **hipfire**. Multiplier ADS/scope tidak disertakan karena tiap pemain mengaturnya sendiri.
- Tombol **Pakai buat target** tidak menyalin DPI pro mentah-mentah. Sens pro dikonversi ke DPI yang sedang ada di pengaturan uji (dianggap DPI mouse kamu), dengan cm/360° pro sebagai acuan:

  ```
  sens_kamu = sens_pro × DPI_pro / DPI_kamu
  ```

  Hasilnya eDPI dan cm/360° sama dengan pro, jadi feel di aim test (dan di game) setara. Contoh: TenZ 1600 DPI × 0.275 = 440 eDPI; kalau kamu di 800 DPI, target menjadi sens 0.55.
- Setelah tombol diklik, pengaturan uji terisi game, DPI, dan sens target; tekan **Mulai uji** untuk mencobanya. Tombol berubah jadi **Target aktif** selama nilainya belum diubah manual.
- Pro sering mengganti sens (TenZ bahkan beberapa kali dalam sebulan). Perlakukan tabel ini sebagai referensi rentang, bukan angka mutlak. Untuk memperbarui data, edit `PRO_PRESETS` dan tanggal "dicek" di `index.html`.

## Catatan aim test

- Klik **Mulai uji**, izinkan pointer lock, lalu klik target secepat mungkin.
- `Esc` = jeda. Timer berhenti selama jeda.
- Jika browser menolak pointer lock (misalnya karena cooldown setelah `Esc`), klik **Lanjutkan/Coba lagi** setelah jeda singkat.
- Skor memakai 55% kecepatan + 45% akurasi. Gunakan hasilnya untuk **membandingkan sens**, bukan sebagai nilai absolut skill.
- Pointer acceleration dari OS bisa memengaruhi hasil; raw input (`unadjustedMovement`) diminta jika browser mendukung.

## Disclaimer

Proyek ini bukan afiliasi game mana pun. Angka referensi komunitas dan dapat berubah. Gunakan sebagai alat bantu, bukan patokan mutlak.
