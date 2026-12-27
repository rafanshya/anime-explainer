# Percakapan 2,5D seperti Guen dan Maomao

Pakai acuan ini untuk gerak tubuh dan giliran bicara. Untuk proporsi saat menoleh, akting wajah dan artikulasi, ikuti [patokan akhir Lishu](patokan-lishu.md). Pertahankan desain tokoh yang dipilih pengguna. Sesuaikan durasi, arah pandang dan gerak tubuh dengan rekaman dan posisi lawan bicara.

## Temukan acuan

Pada proyek Animasi, jalur berikut dihitung dari akar ruang kerja. Jika media lokal tidak tersedia, gunakan prinsip di bawah dengan materi proyek pengguna.

| Kebutuhan | Berkas |
| --- | --- |
| Hasil pilihan pengguna | `Render/Guen-Maomao/Tinjau.html` beserta `Tabib.mp4`, `Tabib-Bersih.mp4`, `Dua-Wajah.mp4` dan `Tabib.srt` |
| Model tetap dan model pendukung | `Render/Kusuriya-Model-02/Nilai-Model.html` dan `Bahan/Kusuriya-Lima-V5/Model-02/` |
| Gerak yang sudah diuji | `Bahan/Kusuriya-Lima-V5/Guen-Maomao/` berisi `akting.cjs`, `pemain.cjs`, `Guen/`, `Maomao/`, `suara.cjs`, `film.cjs`, `periksa.cjs` dan `Cek/gerak.csv` |

Gunakan Maomao V5 dengan koreksi pelipis dari folder percakapan, Guen V2 dengan koreksi telinga dan kumis dari folder yang sama, serta Jinshi V5 dari `Bahan/Surat-Xiaolan-V5/`. Simpan perubahan di versi baru. Untuk tokoh lain, mulai dari model masing-masing dan pertahankan ciri khasnya. Jika tokohnya baru, cek unggahan dan konteks kostum lebih dulu. Untuk animasi desain asli pakai sumber tokoh yang diunggah pengguna.

## Urutan produksi

1. **Model.** Bandingkan hasil render dengan unggahan pada sudut serupa, tampak depan, dan satu ekspresi. Bila merevisi, taruh versi sebelumnya di sebelahnya. Cocokkan pelipis, lebar pipi, kelopak, jarak mata, dagu, telinga dan sambungan leher. Gunakan satu rangkaian kurva rahang yang dicerminkan saat menghadap depan. Pertahankan asimetri alami pada belahan rambut, ekspresi, bekas luka dan aksesori. Tampilkan model jadi untuk dinilai bila pengguna meminta tahap ini.
2. **Akting.** Tandai waktu ujaran, lawan bicara, jeda, napas dan aksi tangan. Dalam seri ini Maomao membuka lalu pemeran yang dibahas mengambil fokus. Pisahkan pemicu tatapan, putaran kepala, dada, bahu dan panggul. Pada contoh, mata mulai bergerak sekitar 0,15 detik sebelum kepala. Dada menyusul sekitar 0,16 detik dengan 45–60% putaran kepala. Gunakan kurva halus dengan percepatan dan perlambatan. Jeda, anggukan kecil dan kedip mengikuti maksud ucapan.
3. **Putaran.** Ukur kepala tanpa sanggul dan hiasan. Kunci proporsi lokal. Proyeksikan mata, hidung, bibir dan dagu pada tengkorak yang sama. Mata jauh menyempit karena sudut, lalu tertutup kontur secara bertahap. Jaga iris saat kelopak bergerak. Hindari pembalikan mendadak saat lewat sudut nol. Rekatkan akar rambut pada kepala. Biarkan ujungnya tertinggal dan mereda. Jaga rambut di belakang garis pipi, helai pelipis terhubung, serta kerah dan bahu menutup pangkal leher.
4. **Bicara.** Gerakkan mulut hanya pada tokoh yang sedang mendapat ujaran. Tokoh lain bereaksi lewat mata, senyum dan postur. Jika memakai satu rekaman narator seperti contoh Yoko, petakan giliran per frasa dan sebutkan sumber itu saat menyerahkan tes. Pertahankan rekaman yang dipilih, gunakan suara jelas dan berenergi untuk narasi baru. Pastikan bibir menutup pada M/B/P, membulat pada O/U serta beristirahat saat hening. Gerakkan rahang lebih lembut daripada bibir. Periksa ujung kumis dan tepi mulut saat senyum lebar.
5. **Gestur dan kamera.** Uji di kamera tetap dari depan ke sudut percakapan lalu kembali. Contoh memakai 35° untuk Maomao dan 30° untuk Guen. Profil lebih jauh perlu uji tersendiri. Kaitkan jari pada target yang ikut bergerak, misalnya titik dagu. Periksa bahu, siku, manset dan jari selama kontak. Pakai latar, benda dan subtitle yang tidak menutupi aksi. Pertahankan kedalaman gerak internal saat kamera diam.

## Sinkronisasi yang dapat dipakai ulang

Siapkan `timing.json` di samping bahan. Gunakan jalur relatif terhadap file JSON atau jalur absolut. `audio` adalah rekaman ucapan final tanpa musik, termasuk jeda dan padding. `alignment` berisi tiga larik sejajar `characters`, `character_start_times_seconds` dan `character_end_times_seconds`. Alat memakai waktu huruf dan energi suara sebagai perkiraan bentuk mulut untuk bahasa Indonesia. Periksa kecocokan dengan bunyi yang terdengar.

```json
{"audio":"narasi.wav","alignment":"kata.json","fps":60,"frames":510,"offset":0}
```

Jika audio dipercepat setelah alignment, tambahkan `clock` berisi jalur JSON dengan larik `lookup` yang memetakan setiap frame keluaran ke indeks frame audio asal. `sourceFps` bawaan 60. `offset` menggeser waktu huruf dalam detik setelah pemetaan. Untuk meniru tes ini dari folder Guen-Maomao, pakai `Cek/narasi.wav`, `../01/kata.json`, `../01/Waktu-V5.json` dan offset 0,2. Untuk alignment yang sudah cocok dengan audio final, hilangkan clock dan gunakan offset nol.

Jalankan dengan Node 20+ dan FFmpeg di PATH atau variabel FFMPEG. Dari folder skill, sesuaikan jalur berkas lalu jalankan `node scripts/sinkron-bibir.cjs timing.json fonem.json`. Keluaran setiap frame berurutan memuat bukaan, pembulatan dan bukaan rahang yang diperhalus. Hubungkan ke `talk/roundVowel` di Maomao dan `mouth/round/jawOpen` di Guen. Sesuaikan intensitas dan nolkan di luar giliran. Saat memakai salinan rig lama, cek apakah `ucapan.cjs` mengganti nilai secara otomatis.

## Review dan ekspor

- Tes pasangan tokoh memakai dua wajah bersamaan dengan kamera tetap, potongan adegan dengan subtitle, serta versi bersih dan SRT yang sejajar waktunya. Gunakan 1080 × 1920, 60 fps dan MP4 H.264/AAC. Berikan video langsung dan pemutar. Untuk video penuh, cukup gunakan tes dua wajah pada bagian berisiko sebagai pemeriksaan internal kecuali diminta.
- Tinjau video pada 1× dan 0,5×. Cek frame di sekitar perubahan arah, bukaan mulut terbesar, kedipan, kontak jari, pergantian pembicara dan kembalinya kepala ke depan. Bandingkan ukuran kepala di koordinat lokal. Jarak layar menyusut wajar ketika menoleh. Jika ada loncatan, perbaiki rig atau waktunya, render ulang dan cek MP4 akhir.
- Catat titik tubuh dan wajah per frame. Untuk bagian kontinu berkamera tetap, file CSV dapat diawali `frame,second` diikuti metrik numerik seperti `M_turn,M_size,M_eye,M_lip,M_talk,G_turn,G_width,G_eye,G_lip,G_talk`. Nomor frame mulai 0. Pakai satuan yang konsisten per kolom. Pisahkan perpindahan kamera atau potongan sebelum menilai loncatan. Periksa nilai maksimum perubahan, posisi terjadinya dan tumpang tindih pembicara. Bandingkan dengan model yang sama, khususnya sekitar puncak. Angka tidak menggantikan pemeriksaan gambar.
- Gunakan direktori cache baru per render. Di salinan sumber, sesuaikan jalur serta jumlah frame, potongan audio, pembagian giliran, file tujuan, dan waktu subtitle. Hindari pemakaian frame lama dari cache tetap di `simpan.cjs`. Output yang disetujui tetap disimpan.

### Pemutar lokal

Taruh `review.json` bersama MP4 yang berdurasi sama. Isi `marks` dengan nomor frame berbasis nol dan label sesuai aksi. Ganti nama, keterangan suara, fps, jumlah frame dan video sesuai proyek. Contoh ini berasal dari tes 8,5 detik.

```json
{"series":"Kusuriya no Hitorigoto","actors":["Maomao","Guen"],"audio":"Kedua model memakai satu rekaman narator Yoko.","fps":60,"frames":510,"views":[["Dua wajah","Dua-Wajah.mp4"],["Adegan","Tabib.mp4"],["Tanpa teks","Tabib-Bersih.mp4"]],"marks":[[0,"Kedua wajah dari depan"],[41,"Maomao mulai menoleh"],[150,"Jari Maomao menyentuh dagu"],[254,"Guen menoleh sambil bicara"],[378,"Guen kembali melihat Maomao"]]}
```

Jalankan `node scripts/tinjau-percakapan.cjs review.json gerak.csv` dari folder skill dengan jalur yang sesuai. CSV opsional. Pemutar `Tinjau.html` dibuat di samping MP4 dan mendukung pindah versi, putar 1×, 0,5× atau 0,25× dan langkah satu frame. Jika CSV disertakan, terminal menampilkan rentang, loncatan terbesar, indeks frame dan jumlah frame dengan lebih dari satu mulut aktif. Gunakan folder versi baru bila tujuan sudah ada. Uji pemutar di layar ponsel dan desktop, termasuk pergantian versi ketika dijeda.
