# Anime Explainer

Skill untuk Codex yang membantu membuat video fun fact anime dalam bahasa Indonesia. Mulai dari [SKILL.md](SKILL.md). Untuk adegan percakapan, gunakan [gerak Guen dan Maomao](references/guen-maomao.md) dengan sinkronisasi bibir dan pemutar per frame. Lihat juga [kontur wajah Jinshi dan subtitle](references/patokan-jinshi.md).

## Pakai di Codex

Minta Codex memasang skill dari repo ini. Untuk instalasi manual, salin folder repo sebagai `anime-explainer` ke dalam `~/.codex/skills/` selama belum ada skill dengan nama tersebut. Buka sesi baru lalu coba salah satu permintaan ini.

> Pakai $anime-explainer untuk riset tiga fun fact yang punya sumber penulis aslinya. Hindari spoiler setelah season dua.

> Pakai $anime-explainer untuk bikin naskah 45 detik dari ide kedua. Kasih tag ekspresi ElevenLabs dan pisahkan sumbernya.

> Pakai $anime-explainer untuk susun adegan dari rekaman dan ilustrasi yang aku lampirkan. Pakai gaya Jinshi dan kasih jeda visual saat narator ketawa.

## Coba kodenya

Node.js 20+ cukup untuk uji geometri dan gerakan. Untuk menggambar dengan Canvas, jalankan `npm install`. Ekspor subtitle animasi membutuhkan FFmpeg.

```sh
npm test
```

Repo ini memuat petunjuk, contoh naskah, kode rig, dan font [Nunito dengan lisensi OFL](assets/Nunito-LICENSE.txt). Gambar karakter, rekaman suara, serta video proyek disimpan terpisah. Gunakan ilustrasi orisinal atau aset yang kamu sediakan. Modul gerak bisa diuji tanpa gambar. Untuk membuat video lengkap, sesuaikan atlas, naskah, dan adegan dengan proyekmu.
