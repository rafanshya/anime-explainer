# Anime Explainer

Skill untuk Codex yang membantu membuat video fun fact anime dalam bahasa Indonesia. Mulai dari [SKILL.md](SKILL.md).

- [Suara Himmel · Full-V4](references/patokan-frieren-v4.md) menjadi patokan grafis untuk karakter, kedalaman adegan, pencahayaan dan detail benda hingga saat kamera mendekat.
- [Jamuan Lishu, versi akhir](references/patokan-lishu.md) menjadi patokan ekspresi. Ikuti perubahan senyum ke ragu saat menoleh, cocokkan bentuk bibir dengan ujaran, lalu periksa geraknya dengan putar ulang dan pembesaran wajah.
- [Guen dan Maomao](references/guen-maomao.md) memperlihatkan cara mengatur tatapan, badan, rambut, gestur dan giliran bicara.
- [Bekas Luka Jinshi](references/patokan-jinshi.md) membahas kontur wajah panjang, struktur cerita dan subtitle.

## Pakai di Codex

Minta Codex memasang skill dari repo ini. Untuk instalasi manual, salin folder repo sebagai `anime-explainer` ke dalam `~/.codex/skills/` selama belum ada skill dengan nama tersebut. Buka sesi baru lalu coba salah satu permintaan ini.

> Pakai $anime-explainer untuk riset tiga fun fact yang punya sumber penulis aslinya. Hindari spoiler setelah season dua.

> Pakai $anime-explainer untuk bikin naskah 45 detik dari ide kedua. Kasih tag ekspresi ElevenLabs dan pisahkan sumbernya.

> Pakai $anime-explainer untuk susun adegan dari rekaman dan ilustrasi yang aku lampirkan. Pakai gaya Jinshi dan kasih jeda visual saat narator ketawa.

## Coba kodenya

Node.js 20+ cukup untuk uji geometri dan gerakan. Untuk menggambar dengan Canvas, jalankan `npm install`. Sinkronisasi dengan audio lokal dan ekspor subtitle animasi membutuhkan FFmpeg. Semua pengujian berjalan tanpa akun atau kunci API. Simpan kredensial dan respons layanan suara di luar repo.

```sh
npm test
```

Repo ini memuat petunjuk, contoh naskah, kode rig, dan font [Nunito dengan lisensi OFL](assets/Nunito-LICENSE.txt). Gambar karakter, rekaman suara, serta video proyek disimpan terpisah. Gunakan ilustrasi orisinal atau aset yang kamu sediakan. Modul gerak bisa diuji tanpa gambar. Untuk membuat video lengkap, sesuaikan atlas, naskah, dan adegan dengan proyekmu.
