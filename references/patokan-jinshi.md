# Patokan visual dan gerak • Bekas Luka Jinshi

Gunakan video fun fact *Kusuriya no Hitorigoto* tentang pipi Jinshi sebagai contoh. Jika tersedia di ruang kerja, bandingkan dengan `Render/Kusuriya-Luka-Jinshi-1080p.mp4` dan `Bahan/Kusuriya-Luka-Jinshi/Adegan.jpg`. Materi itu bersifat lokal. Adegan baru mengikuti isi rekaman masing-masing.

## Mengatur reaksi

| Waktu contoh | Pilihan penyutradaraan |
| --- | --- |
| 0–5,43 detik | Jinshi meraba bekas luka sebelum penjelasan. Kenalkan satu detail yang bisa diperlihatkan kembali pada akhir video. |
| 5,43–12 detik | Penunjuk mundur dari episode 48 ke 47. Gunakan satu diagram untuk hubungan yang sulit terlihat lewat ekspresi saja. |
| 17–24,4 detik | Tatapan Jinshi bergerak lebih dulu. Dada menyusul kepala, panggul bergerak paling sedikit. Jari mendekati titik pada pipi yang ikut berputar. |
| 24,4–32,55 detik | Gelengan Maomao mengikuti kata kerja. Saat narator tertawa, kosongkan subtitle dan tahan reaksi Jinshi supaya ekspresinya terbaca. |
| 39,2–44,3 detik | Tampilkan sumber ringkas. Beri waktu untuk membaca dan bedakan kutipan penulis dari tafsiran narator. |
| 44,3–52,2 detik | Ulangi gestur pembuka dengan ekspresi berbeda. Akhiri pada respons yang menjawab pertanyaan. |

Cerita ini memakai [teks novel web](https://ncode.syosetu.com/n9636x/100/) dan [catatan Natsu Hyuuga](https://note.com/melza/n/ne1272aa2d366). Verifikasi lagi sumber dan sisi tubuh yang terlihat untuk tiap cerita.

## Mencoba gerakan

Jalankan dari direktori skill dengan Node.js 20 atau lebih baru. Jalankan `npm install` untuk mengaktifkan renderer Canvas. Modul gerak dapat diuji dengan `npm test` tanpa berkas gambar. Gunakan satu larik pose tetap per tokoh per adegan. Angka pertama setiap baris memakai detik lokal. Baris pembuka menentukan sudut awal dalam derajat, lalu tiap baris berisi waktu mulai, sudut sasaran dan durasi gerakan. Hasil rotasi memakai radian.

```js
const sample = require('./scripts/gerak.cjs')
const belok = [[0, 8], [0.19, 56, 0.92], [1.52, 19, 0.78]]
const frame = sample(belok, 0.84, {
  duration: 2.8, turn: 0.19, from: 0, to: 0.85, blinks: [0.46],
  arm: 0.94, gesture: 'cheek', touch: 0.9, scar: 1
})
console.log(frame.dx, frame.dy, frame.pose.yaw)
```

Untuk menggambar, inisialisasikan `const draw = require('./scripts/tokoh.cjs')(ctx, {m, j})` sekali. Gunakan konteks Canvas dengan ruang gambar 576 × 1024, lalu skalakan ke lebar ekspor. Variabel `m` dan `j` memuat dua atlas yang disediakan pengguna. Panggil `draw('j', 288 + frame.dx, 357 + frame.dy, 0.92, 0.84, frame.pose)`. Ganti argumen waktu serta sampel di setiap frame. Opsi `scar` aktif hanya saat diperlukan. Opsi `elapsed` dan `amplitude` memakai detik global serta intensitas narator per frame pada 60 fps.

Rig contoh V10 memakai atlas Maomao dan Jinshi 1254 × 1254 dengan susunan potongan khusus. Untuk tokoh lain, sesuaikan koordinat tekstur, ukuran kepala, bentuk mata, dan sambungan pakaian berdasarkan aset pengguna. Periksa `patokan.cjs`, `rambut.cjs`, `tokoh.cjs`, `volume.cjs` dan `hand.js` di folder scripts. Gambar baju dalam, kerah, dan jubah menurut kedalaman. Jaga pergelangan masuk ke dalam lengan baju. Lihat hasil dari depan, tiga perempat dan samping dalam satu gerakan.

Jika kedua atlas tersedia, jalankan `node scripts/uji-mata.cjs "folder/Art"` untuk memeriksa ukuran iris di 21 sudut per tokoh. Gunakan nama Maomao.png dan Jinshi.png. Untuk data titik tubuh dari renderer, gunakan `node scripts/uji-gerak.cjs Gerak.json bagian.mp4.json` di folder hasil kosong. Cek ulang mata, leher, pangkal rambut, sentuhan jari dan lipatan pakaian saat video diputar.

## Subtitle animasi

Buat Timing.json menurut ucapan aktual. Waktu dalam detik, dengan jeda kosong untuk tarikan napas atau tawa. Daftar `accent` bersifat opsional dan cocok persis dengan teks yang diberi penekanan.

```json
{"duration": 1.8, "sub": [[0.04, 0.65, "Coba lihat"], [0.75, 1.7, "pipinya."]], "accent": ["pipinya."]}
```

Dengan FFmpeg di PATH atau variabel FFMPEG untuk skrip Node, buat lapisan transparan 1080 × 192 pada 60 fps. Letakkan di atas video vertikal 1080 × 1920 yang durasinya sama dan sudah berisi narasi. Ubah koordinat Y jika menutupi detail visual.

```sh
node scripts/teks.cjs Timing.json Teks.mov
ffmpeg -n -i Bersih.mp4 -i Teks.mov -filter_complex "[0:v][1:v]overlay=0:1320:shortest=1,format=yuv420p[v]" -map "[v]" -map 0:a:0 -c:v libx264 -crf 15 -c:a copy -movflags +faststart Final.mp4
```

Simpan versi dengan subtitle, versi bersih, CSV atau SRT, dan berkas untuk edit ulang. Pastikan kalimat terakhir tetap utuh setelah penggabungan.
