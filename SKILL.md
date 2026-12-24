---
name: anime-explainer
description: Buat video fun fact dan penjelasan anime vertikal bergaya ilustrasi 2.5D, dengan pertanyaan tentang tokoh, diagram relasi, metafora 3D, ilustrasi karakter berlapis, narasi dan subtitle pendek. Gunakan untuk bedah strategi, motif atau teori karakter, serta revisi animasi tokoh anime dengan rig 3D atau FBX, seperti arah tatapan, kepala menoleh, sambungan leher dan proporsi tubuh. Siapkan juga judul dan caption untuk unggahan video anime jika diminta.
---

# Anime explainer

Ikuti tahap yang diminta. Jika pengguna meminta video jadi, lanjutkan dari naskah ke aset, rekaman, animasi, render dan pemeriksaan. Gunakan bahasa pengguna. Bila hanya ada topik, mulai dengan 45–60 detik dalam format 9:16. Untuk durasi mendekati referensi, sediakan dua bukti tambahan dengan konsekuensi berbeda.

## Patokan utama untuk fun fact anime

Gunakan [gaya Bekas Luka Jinshi](references/patokan-jinshi.md) sebagai acuan pilihan untuk video berikutnya, kecuali pengguna memilih gaya lain. Utamakan ilustrasi 2,5D yang tetap bervolume ketika menoleh, gerakan mata yang mendahului tubuh, dan reaksi tokoh yang mengikuti rekaman. Untuk proyek baru mulai dari 1080 × 1920 pada 60 fps. Gunakan tempo cerita dan jeda aktual untuk menentukan panjang adegan.

Jika yang diminta hanya judul dan caption, berikan satu pasangan siap unggah. Jadikan kejanggalan adegan sebagai judul. Pakai caption untuk memberi konteks, menahan jawaban, lalu mengajak penonton menafsirkan ekspresi atau ucapan tokoh. Beri peringatan spoiler jika membahas bagian akhir cerita. Pisahkan caption unggahan dari subtitle video dan tag narator.

## Pola visual

[Referensi Prisme](https://www.tiktok.com/@prismewhite/video/7721484889576475943) berdurasi sekitar 128 detik. Sampel awal memperlihatkan diagram potret melingkar di bidang putih dengan garis merah tua. Sekitar 18,6 detik tampak bidak merah terbaring di antara bidak putih. Sekitar 22–31 detik tampak pergantian close-up dan pose tangan di latar sekolah. Subtitle putih pendek bertepi hitam tetap di bawah. Gunakan pengamatan ini sebagai arahan gaya. Angka produksi berikut merupakan setelan awal yang bisa disesuaikan.

## Format naskah ElevenLabs

Ikuti [contoh narasi Jinshi](references/narasi-jinshi-elevenlabs.txt) untuk gaya dan penempatan tag, kecuali pengguna meminta format lain. Tulis dengan bahasa percakapan, paragraf pendek, dan pertanyaan pembuka yang segera menarik perhatian. Pada video fun fact, susun petunjuk sebelum mengungkap jawaban. Beri jeda menjelang kejutan jika cocok dengan cerita.

- Tempatkan tag bahasa Inggris sebelum frasa yang berubah nada. Misalnya, gunakan [playful] untuk nada bercanda, [softly] untuk momen tulus, [slowly] untuk memperlambat tempo, dan [chuckling] saat narator tertawa kecil. Pilih sesuai adegan dan hindari menandai setiap kalimat.
- Berikan naskah siap salin dalam satu blok teks. Jika menyimpan berkas, buat TXT UTF-8 berisi ucapan, jeda, dan tag saja. Pisahkan judul, arahan visual, sumber, serta perkiraan durasi dari naskah.
- Kalau pengguna meminta naskah saja, cukup siapkan naskah. Saat rekaman tersedia, gunakan ucapan dan jeda aktual untuk sinkronisasi. Hilangkan tag pengarahan suara dari teks layar dan subtitle.

## Dari pertanyaan ke adegan

1. Rumuskan satu pertanyaan spesifik yang bisa dijawab oleh tindakan tokoh. Tentukan jawabannya sebelum menulis pembuka. Untuk analisis karya yang sudah ada, verifikasi peristiwa dari sumber yang tersedia, pisahkan bukti dan interpretasi, serta ikuti batas spoiler. Gunakan karakter orisinal untuk visual atau materi karakter yang diunggah pengguna.
2. Buka langsung dengan konflik. Tunjukkan aturan memakai diagram, perlihatkan satu pengecualian, uji dugaan pertama, lalu jelaskan alasan yang mengubah arti gambar pembuka. Tutup dengan menunjukkan dampak jawaban pada diagram yang sama. Jangan memanjangkan misteri setelah jawabannya jelas.
3. Tulis narasi lisan dengan kata kerja konkret. Buat tabel waktu, ucapan, aksi terlihat, kamera dan bunyi. Rekam atau gunakan audio pengguna, kemudian ukur jeda dan susun ulang waktu berdasarkan rekaman. Baca [contoh adegan](references/adegan.md) sebelum menyusun versi pertama.
4. Pisahkan latar, karakter, tangan, properti dan tulisan. Siapkan ekspresi netral, reaksi dan pose keputusan. Pakai ilustrasi orisinal yang konsisten, tepi putih 5–9 px pada lebar 1080 dan bayangan kontak lembut. Jaga arah pandang saat berganti sudut. Untuk gerak sendi gunakan rig atau pose tergambar ulang.
5. Di diagram, hubungkan potret sesuai urutan penyebutan. Gambar garis selama 6–10 frame, sisakan satu simpul bebas. Potong dari bentuk lingkaran ke objek 3D yang seukuran. Untuk bidak jatuh, animasikan titik tumpu di bibir alas, percepat jatuh, beri satu pantulan kecil lalu diam. Pertahankan bayangan kontak. Pilih benda lain jika lebih cocok dengan topik.
6. Selang-selingkan gambar lebar dan detail yang membuktikan narasi. Dorong kamera 5–12 persen menuju detail. Untuk perubahan pembicara, potong ke arah tatapan lawan. Geser latar lebih lambat dari subjek. Kunci kamera saat informasi rumit muncul. Tambahkan efek pendek hanya pada kontak objek atau perubahan hubungan. Jaga narasi jelas di atas musik.

## Anatomi dan gerak tokoh

Untuk mempertahankan gaya anime dari versi sebelumnya saat tokoh menunduk, mendongak, atau menoleh, baca [contoh proyeksi wajah](references/anatomi.md#mempertahankan-gaya-ilustrasi-saat-kepala-berputar). Pertahankan garis dan warna pilihan pengguna. Uji volume kepala serta pertemuan rahang dan leher di kamera tetap.

Untuk rig 3D, FBX atau gerak badan yang bisa dilihat dari berbagai arah, ikuti [alur karakter 3D](references/rig-3d.md). Bangun permukaan bervolume dan tulang yang benar-benar bergerak di ruang tiga dimensi. Pakai [uji struktur GLB](scripts/uji-rig-3d.cjs) dan periksa ulang berkas setelah ekspor.

Bila ada tokoh yang bergerak, baca [panduan anatomi dan uji pose](references/anatomi.md) sebelum menyiapkan rig. Cocokkan ukuran dengan gambar karakter dan konstruksi sudut yang diberikan pengguna. Bila pengguna menandai masalah pada satu frame, lacak waktunya dan simpan frame itu beserta gerak sebelum dan sesudahnya sebagai pembanding.

- Bangun kepala dari volume tengkorak dan rahang. Proyeksikan garis mata, telinga, hidung, bibir dan dagu bersama. Buat pose depan, tiga perempat, antara dan profil. Sesuaikan bentuk antara sebelum menambah gerak kamera.
- Sambungkan belakang telinga ke leher, dada dan bahu. Pertahankan sambungan bahu, siku, pergelangan serta pangkal jari. Gerakkan torso, rambut dan lapisan baju sejalan dengan gerak tulang dan arah gaya.
- Uji putaran dua arah pada skala tetap, termasuk pose saat mata terbuka. Tinjau siluet, tatapan, tengkuk, kerah dan tangan pada kecepatan normal serta lambat. Perbaiki frame yang rusak dan render ulang. [Contoh rig untuk ilustrasi 2D](scripts/anatomi-kepala.cjs) dan [uji geometri](scripts/uji-anatomi.cjs) tersedia untuk Node.js.

## Subtitle dan ekspor

Untuk subtitle animasi pilihan, gunakan [lapisan Nunito 60 fps](references/patokan-jinshi.md#subtitle-animasi). Untuk alur ASS yang lebih ringan, buat CSV UTF-8 berkolom start,end,text dalam detik per frasa seperti [contoh](references/frasa.csv). Pecah pada batas ujaran, biasanya 1–4 kata. Jaga nama lengkap jika muat. Waktu contoh hanya untuk latihan. Dari direktori skill jalankan perintah berikut dengan Python 3 dan FFmpeg yang mendukung libass.

```powershell
py -3 scripts/captions.py references/frasa.csv teks.ass
ffmpeg -n -i adegan.mp4 -vf "ass=teks.ass" -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -movflags +faststart hasil.mp4
```

Jika ffmpeg tidak ada di PATH, temukan executable dengan imageio_ffmpeg.get_ffmpeg_exe(). Render master 1080 × 1920 pada 60 fps untuk animasi baru atau ikuti laju frame sumber saat menyunting klip. Subtitle di layar tetap terpisah dari gerak kamera. Cek di ukuran ponsel, pastikan teks tidak menutupi petunjuk, wajah atau kontrol aplikasi. Tonton transisi, bandingkan awal kata dengan vokal di awal, tengah dan akhir, dan periksa audio hasil ekspor. Simpan naskah, CSV, sumber animasi dan MP4 dalam proyek pengguna.
