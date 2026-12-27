# Jamuan Lishu · ekspresi saat menoleh

Gunakan adegan Lishu menolak ikan sebagai patokan kualitas untuk percakapan. Saat suara dimatikan, perubahan dari senyum sopan menjadi ragu tetap harus terbaca. Saat suara dinyalakan, bentuk mulut harus cocok dengan suku kata yang terdengar. Pertahankan identitas dan usia setiap pemeran, termasuk model Maomao dan Jinshi yang dipilih pengguna.

## Temukan versi yang disetujui

Di proyek asal, buka `Render/Jamuan-Lishu/Tinjau.html` atau `Jamuan-Lishu-Bersih.mp4` di folder yang sama. Adegan acuan berlangsung dari 6,15 hingga sebelum 8,95 detik pada 60 fps. Di cuplikan `Ekspresi-Lishu.mp4`, adegan itu dimulai dari detik nol. Media hanya ada di proyek lokal. Panduan di bawah bisa dipakai dengan rekaman dan model sendiri.

| Indeks di video penuh | Di cuplikan | Yang diperiksa |
| ---: | ---: | --- |
| 379 | 10 | Senyum awal. Mata ikut tersenyum, pipi atas naik sedikit, dagu tetap kecil. |
| 421 | 52 | U di akhir “Lishu”. Bibir membulat sambil kepala berputar. Iris tetap membulat di balik kelopak. |
| 438 | 69 | B pada “bisa”. Kedua bibir bersentuhan sebelum melebar untuk I. |
| 452 | 83 | M pada “makan”. Bibir rapat lalu terbuka untuk A. Rahang bergerak lebih lambat. |
| 499 | 130 | Ragu. Senyum mereda, alis dan tatapan bereaksi terhadap hidangan. |

Indeks pertama adalah 0. Untuk rekaman lain, cari momen yang setara dari bunyi dan aksi. Jangan menyalin waktu contoh ke dialog lain.

## Bangun pose dan gerak

1. **Kunci proporsi.** Bandingkan pose netral, senyum dan sudut terjauh pada skala kamera yang sama. Untuk Lishu, pertahankan pipi atas yang lembut dengan sedikit rona. Sempitkan bagian bawah pipi secara bertahap menuju dagu kecil membulat. Jangan mengecilkan seluruh kepala, mengubah jarak mata atau memotong sanggul untuk menyamarkan pipi. Cek telinga, anting, sambungan leher, kalung, kerah dan kedua bahu.
2. **Putar satu volume.** Proyeksikan mata, batang hidung, pipi, sudut mulut dan dagu dari koordinat lokal yang sama. Sisi jauh memendek dan tertutup bertahap. Pertahankan volume belakang kepala, tinggi iris dan lengkung rahang. Akar rambut dan hiasan menempel pada kepala. Ujung rambut dan anting menyusul, lalu ayunannya mereda. Uji kedua arah melewati posisi depan.
3. **Arahkan perhatian.** Dalam adegan ini, tatapan mulai bergeser sekitar 0,26 detik setelah masuk gambar. Kepala menyusul pada 0,47 detik, mencapai sekitar 24° pada 1,56 detik, lalu kembali ke sekitar 16° pada 2,79 detik. Dada mengikuti sekitar 0,16 detik kemudian dengan 57% putaran kepala. Gunakan percepatan dan perlambatan halus. Sesuaikan tujuan pandangan dengan objek atau lawan bicara. Untuk gestur dan pergantian pemeran, ikuti [Guen dan Maomao](guen-maomao.md#urutan-produksi).
4. **Pisahkan emosi dan ucapan.** Buat kurva senyum, alis, kelopak dan arah pandang sepanjang frasa. Saat Lishu mulai ragu, turunkan sudut bibir dan ubah alis secara bertahap meski ujaran berlanjut. Letakkan perubahan vokal di atas ekspresi itu. Pendengar boleh bereaksi tanpa mengucapkan bunyi narator. Dalam seri Kusuriya, Maomao tetap membuka lalu fokus berpindah ke pelaku yang dibahas.

### Ukuran khusus Lishu

Untuk merevisi rig asal, lihat `Rig/bentuk.cjs`, `Rig/model.cjs`, `Rig/wajah.cjs`, `peran.cjs` dan `cerita-2.cjs` di bawah `Bahan/Kusuriya-Lima-V5/Seri-Penuh/`. Pada pose depan dengan koordinat dagu y = 100, setengah lebar pelipis 88 dan pipi 85. Kurva satu sisi memakai pangkal rahang (70, 45), kontrol `(57.4, 70)` dan (25, 91), lalu setengah ujung dagu 10,6. Cerminkan sisi lainnya sebelum proyeksi. Ukur ulang titik tersebut untuk tokoh lain.

Pada putaran percakapan Lishu, ambil `a = abs(sin(yaw))` dengan sudut dalam radian. Faktor lebar kelopak jauh adalah `1 - 0.39*a`, yang dekat `1 - 0.065*a`. Untuk lebar iris gunakan `0.58 + 0.42*lebarKelopak` dengan faktor lebar masing-masing. Potong iris mengikuti kelopak. Untuk profil penuh, uji penutupan mata jauh oleh kontur dengan [panduan anatomi](anatomi.md).

## Sinkronkan bibir dengan rekaman

Siapkan audio, waktu huruf dan pemetaan waktu sesuai [petunjuk sinkronisasi](guen-maomao.md#sinkronisasi-yang-dapat-dipakai-ulang). Tambahkan `"artikulasi": {}` ke `timing.json` untuk lima nilai per frame. Jika perlu, koreksi suku kata yang meleset dengan kurva manual. Berikut contoh untuk video penuh Lishu.

```json
{
  "audio": "Yoko-V5.wav", "alignment": "kata.json", "clock": "Waktu-V5.json",
  "fps": 60, "frames": 2988,
  "artikulasi": {
    "bulat": [[415, 421, 421, 427]],
    "lebar": [[439, 442, 442, 448]],
    "rapat": [[435, 438, 440, 442], [450, 452, 454, 456]]
  }
}
```

Empat indeks per kurva menandai awal gerak, awal tahan, akhir tahan dan akhir gerak di video final. Jalankan `node scripts/sinkron-bibir.cjs timing.json fonem.json` dari folder skill dengan jalur yang sesuai. Semua data suara diproses secara lokal.

| Urutan nilai | Penggunaan pada rig |
| --- | --- |
| 1 · buka | Atur celah bibir. A terbuka jelas. Potong gigi dan lidah di dalam celah. |
| 2 · bulat | O/U menarik kedua sudut mendekat dan mengurangi lebar senyum. |
| 3 · rahang | Gerakkan dagu sedikit mengikuti bukaan yang telah diperhalus. |
| 4 · lebar | E/I menarik sudut ke luar. Lengkung bibir tetap mengikuti emosi. |
| 5 · rapat | M/B/P merapatkan garis bibir. Bukaan sudah dikoreksi, hindari mengalikannya lagi. |

Hubungkan kelima nilai ke `mouth`, `round`, `jawOpen`, `wide` dan `seal` pada rig yang mendukungnya. Nolkan gerak ujaran di luar giliran, lalu tambahkan reaksi yang sesuai. Jika ejaan dan pelafalan berbeda, dengarkan ulang dan koreksi waktu berdasarkan audio final. Tanpa `artikulasi`, keluaran lama tetap tiga nilai.

## Periksa sebelum ekspor

Tambahkan objek berikut sebagai properti `focus` di [manifest pemutar lokal](guen-maomao.md#pemutar-lokal). Gunakan indeks awal inklusif dan akhir eksklusif. Nilai x dan y menentukan pusat pembesaran relatif terhadap lebar dan tinggi video.

```json
{"start":369,"end":537,"zoom":1.97,"x":0.5,"y":0.2}
```

1. Jalankan `node scripts/tinjau-percakapan.cjs review.json` dari folder skill dengan jalur ke manifest versi baru. Buka `Tinjau.html`. Pilih **Ulangi ekspresi**, lalu **Perbesar wajah**. Periksa gerak tanpa subtitle pada 1× dan 0,5×. Maju dan mundur satu frame di sekitar lima titik tadi.
2. Kembali ke **Bingkai penuh**. Cek siluet, arah pandang, telinga yang tertutup rambut, hubungan kepala dengan bahu dan tangan serta kontak dengan benda. Pastikan perasaan tokoh terbaca saat audio dimatikan.
3. Bandingkan versi bersih dan bersubtitle pada waktu yang sama. Jika pipi mengembang, mata berubah bentuk, bibir meluncur atau rahang meloncat, koreksi rig atau kurva dan periksa ulang MP4 akhir. Simpan versi yang disetujui terpisah dari percobaan.
