# Anatomi untuk animasi tokoh anime

## Mulai dari gambar yang benar

Pilih satu gambar yang paling mewakili identitas tiap tokoh. Gunakan lembar sudut pengguna sebagai acuan arah, volume dan perspektif. Simpan ciri desain seperti besar mata, panjang wajah, poni dan bentuk dagu dari gambar karakter. Catat bagian yang perlu diperkirakan bila hanya ada satu sudut.

Ukur satuan H dari puncak tengkorak sampai bawah dagu pada tampak depan netral. Keluarkan rambut, sanggul, topi dan aksesori dari ukuran ini. Simpan lebar kepala, jarak pusat mata, tinggi telinga, panjang hidung, lebar leher, rentang bahu dan panjang ruas lengan relatif terhadap H. Gunakan ukuran masing-masing tokoh. Kunci ukuran lokal itu selama pengambilan gambar. Panjang yang tampak di layar boleh menyusut akibat perspektif.

## Urutan konstruksi

1. **Tengkorak dan bidang samping.** Bayangkan bola dengan sisi yang dipangkas dan rahang yang melekat di bawahnya. Pasang garis tengah dari dahi lewat hidung ke dagu. Arah garis alis terhadap telinga membantu membaca tundukan. Pada tampak tiga perempat, sumbu wajah bergerak ke sisi jauh sedangkan bagian belakang kepala tetap punya volume. Lihat [konstruksi kepala dari berbagai sudut oleh Proko](https://www.proko.com/course-lesson/how-to-draw-the-head-from-any-angle/).
2. **Profil.** Tandai lekuk pangkal hidung, ujung dan dasar hidung, bibir atas, lekuk bawah bibir, ujung dagu, sudut rahang serta telinga. Periksa siluet solid. Pertahankan perbedaan bidang dahi, rongga mata, pipi dan rahang. Saat berputar, ujung hidung bergerak dari dalam wajah ke garis luar. Tempatkan bibir dan dagu sesuai bidang rahang. Lihat [volume kepala](https://www.proko.com/course-lesson/the-10-head-volumes).
3. **Mata.** Pikirkan satu bidang seperti topeng yang melingkar di dua rongga mata. Tempatkan sudut dan kelopak tiap mata di bidang ini. Putar bola mata menuju sasaran, lalu proyeksikan bagian iris yang terlihat melalui kelopak. Saat menghadap samping, sisi jauh menghilang di balik kontur wajah. Jaga pola iris dan jarak pupil dalam koordinat lokal. Periksa arah pandang dengan kedipan dimatikan, lalu aktifkan kembali. Lihat [teknik menggambar mata Clip Studio Paint](https://www.clipstudio.net/how-to-draw/archives/155631).
4. **Leher.** Pasang pangkal leher pada rongga dada. Gunakan titik mastoid di belakang telinga sebagai acuan arah otot sternokleidomastoideus menuju tulang dada dan selangka. Periksa kurva tengkuk di sisi belakang, bidang bawah rahang dan bahu pada sisi depan. Leher perlu tertutup kerah di bagian bawah serta masuk di bawah rahang di bagian atas. Lihat [OpenStax tentang kepala dan leher](https://openstax.org/books/clinical-nursing-skills/pages/22-1-head-and-neck) dan [bentuk leher untuk gambar figur](https://www.proko.com/course-lesson/how-to-draw-neck-muscles-form/).
5. **Torso, bahu dan tangan.** Pisahkan orientasi rongga dada dan panggul. Tentukan tumpuan, arah putar, sisi yang memendek dan sisi yang meregang. Bahu bertumpu pada dada. Ikat lengan atas ke bahu, lengan bawah ke siku, telapak ke pergelangan, dan jari ke telapak. Saat telunjuk menyentuh dagu, jadikan titik kontak sebagai sasaran gerak dan periksa batas jangkauan. Pertahankan sambungan pada setiap frame. Lihat [gerak torso](https://www.proko.com/course-lesson/how-to-simplify-the-motion-of-the-torso-the-bean) dan [bentuk lengan bawah](https://www.proko.com/course-lesson/how-to-draw-forearms-anatomy-for-artists/).
6. **Rambut dan pakaian.** Ikat akar rambut ke permukaan kepala dan simpul ke belakang tengkorak. Biarkan ujung mengikuti percepatan, berayun lalu reda. Gunakan bentuk dasar tubuh, baju dalam, jubah dan lis yang berbagi titik bahu dan kerah. Putar lapisan dengan kedalaman yang sesuai. Cek urutan tutup-menutup dengan menampilkan setiap lapisan sendiri lalu digabung. Pastikan lengan baju menutup pangkal tangan saat bergerak.

## Membuat putaran

Buat dulu tampak depan, 30°, 45°, 60° dan 90°. Angka ini adalah titik uji ilustrasi. Sesuaikan dengan gambar tokoh serta sudut kamera. Sediakan pose tambahan di tempat hidung melewati pipi atau mata jauh hilang. Gunakan titik yang sama pada setiap pose. Interpolasi kurva secara kontinu tanpa menahan gerak di tiap sudut. Uji dengan wajah netral, menunduk dan mendongak. Periksa apakah dagu mengikuti sumbu wajah, mata mengikuti kepala dan telinga tetap menempel saat arah berbalik.

Untuk percakapan, tetapkan dulu target tatapan. Coba mata bergerak lebih awal, kepala menyusul, lalu bahu dan dada ikut sesuai motivasi. Beri waktu untuk berhenti. Putar ulang dengan suara. Geser kedipan yang menutup momen reaksi penting. Pertahankan reaksi alami yang memang ada di referensi.

## Contoh yang bisa dijalankan

Dari folder skill, gunakan Node.js 20 atau lebih baru untuk contoh ini. Kedua skrip hanya memakai modul bawaan.

```sh
node scripts/uji-anatomi.cjs
node scripts/uji-anatomi.cjs pose.svg
```

Perintah kedua menggambar lembar konstruksi untuk dua proporsi. File tujuan harus baru. Periksa profil, arah pandang dan rahang pada lembar tersebut sebelum menggambar rambut. Untuk memakai modul dalam kode CommonJS, panggil dari folder skill seperti ini.

```js
const head = require('./scripts/anatomi-kepala.cjs')
const pose = head('round', -59)
const near = pose.eye(-1), far = pose.eye(1)
console.log(pose.dir, near, far.visible, pose.jaw, pose.neckAnchor)
```

- Pilih `round` atau `long` sebagai awal, lalu kalibrasikan koordinat dalam salinan proyek. Angka berasal dari dua desain contoh. Tidak ada rasio wajib untuk semua tokoh.
- Argumen kedua adalah arah menoleh dalam derajat dari −90 sampai 90. Positif menghadap kanan layar. Titik lokal selalu menghadap kanan, sumbu Y ke bawah. Terapkan `dir` sekali saja pada X seluruh kelompok. Argumen ketiga opsional adalah proyeksi kecil untuk koreksi vertikal mata, dengan nilai awal nol. Rotasi naik turun dan kemiringan seluruh kepala ditangani renderer.
- `outline` berisi titik awal diikuti segmen Bézier kubik. `eye(-1)` memberi mata dekat dan `eye(1)` mata jauh. Gunakan `w` pada kelopak, lalu potong iris dengan bentuk kelopak. Gunakan `visible` untuk menutup mata jauh. Titik `nose` dan `lips` adalah koordinat X fitur, sedangkan `tip` dan `lip` mengendalikan garis luar. `jaw` menandai sudut rahang dan `neckAnchor` memberi acuan sisi leher di belakang telinga.
- Contoh ini menyusun kontur kepala bergaya anime. Untuk sudut sangat tinggi, sangat rendah atau dari belakang, buat patokan tambahan dari acuan yang sesuai.

## Pemeriksaan sebelum ekspor

| Gejala | Periksa | Tindakan |
| --- | --- | --- |
| Pipi menjadi garis tegak | Hidung masih di dalam kontur pada pose hampir profil | Koreksi kontur antara, titik hidung, bibir dan dagu bersama |
| Mata tampak mengempis | Bentuk dasar iris dan bagian yang tertutup kelopak | Uji mata terbuka, cek silang dengan frame kedipan |
| Kepala melayang | Telinga, tengkuk, bawah rahang, selangka, kerah | Lihat rig tanpa rambut dan jubah, perbaiki sambungan |
| Rambut tampak kaku | Akar, ujung dan jeda saat berhenti | Pertahankan akar dan beri gerak susulan yang mereda |
| Pergelangan terputus | Posisi siku, pangkal telapak dan ujung lengan baju | Satukan titik sendi dan cek urutan lapisan |

Bandingkan gambar lama dan baru pada waktu, skala dan potongan yang identik. Periksa beberapa frame sebelum dan sesudah momen bermasalah pada kecepatan 1× dan ½×. Periksa putaran ke kiri dan kanan. Uji otomatis bisa mendeteksi koordinat rusak, loncatan, jumlah mata dan urutan titik. Bentuk yang meyakinkan tetap memerlukan pemeriksaan visual. Catat bagian yang diperiksa dan batas pengujiannya saat menyerahkan hasil.

## Mempertahankan gaya ilustrasi saat kepala berputar

Bandingkan tampak depan netral dengan versi gambar yang paling disukai pengguna. Kunci kontur, desain mata, warna kulit, pola sorotan rambut, dan cara menggambar garis. Cocokkan kepala dengan ukuran baju dan letak kerah. Gunakan lembar konstruksi yang diberikan untuk membaca ruang di antara fitur wajah.

Untuk gambar anime berlapis dengan volume saat menoleh, pakai [contoh proyeksi kepala](../scripts/bidang.cjs) bersama modul anatomi. Ubah posisi dan jarak lokal menurut gambar tokoh. Contoh ini memakai satuan gambar, titik asal di sekitar garis mata, X positif ke kanan, Y positif ke bawah, dan Z positif ke kamera. Kepala diputar pada sumbu telinga. Bidang terluar memakai koreksi siluet dari lima gambar patokan. Jaga bentuk rahang pada setiap sudut antara.

```js
const bidang = require('./scripts/bidang.cjs')
const rad = Math.PI / 180
const yaw = -35 * rad, pitch = -18 * rad
const arah = yaw < 0 ? -1 : 1
const kepala = bidang(true, Math.abs(yaw), {pitch})
const mata = kepala.eye(-1)
console.log(kepala.jaw, kepala.earY, mata, kepala.rings[0])
```

Argumen pertama bernilai `true` untuk wajah bulat atau `false` untuk wajah panjang. Gunakan nilai absolut putaran horizontal sampai 90°. Nilai pitch negatif menandakan mendongak. Terapkan kemiringan layar senilai `arah * kepala.angle` ditambah kemiringan bahu yang diinginkan. Balik sumbu X lokal sesuai `arah`. Titik yang sudah diproyeksikan tidak perlu diputar vertikal lagi. Pada mata jauh, gunakan lebar kelopak, kedalaman dan potongan kontur wajah untuk membatasi bagian iris yang terlihat. Uji tanpa kedipan. Tempatkan bayangan bawah dagu pada bidang yang membesar saat mendongak. Periksa pangkal rambut, tengkuk dan batas atas kerah.

Jalankan `node scripts/uji-bidang.cjs` untuk memeriksa kontinuitas, jarak ruang, garis luar, dan urutan fitur. Rentang contoh mencakup −22° sampai +22° secara vertikal. Buat sembilan gambar dari kamera yang tetap dengan tiga putaran horizontal dan tiga kemiringan vertikal. Tinjau gerakan antara pose pada kecepatan asli serta separuh kecepatan, khususnya saat mata jauh menghilang. Simpan tampilan garis bantu terpisah dari video. Gunakan rig 3D lengkap bila sudut kamera atau format yang diminta memerlukannya.