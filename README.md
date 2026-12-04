CHATGPT AI — GEMINI EDITION

ISI FOLDER
- server.js: backend Gemini API; API Key dibaca dari environment GEMINI_API_KEY.
- public/index.html: tampilan website.
- public/logo.webp: logo website.
- package.json: dependensi dan perintah start.
- .env.example: contoh konfigurasi lokal (bukan API Key sungguhan).
- SETUP-WINDOWS.bat: setup lokal Windows.
- START-WEBSITE.bat: menjalankan website lokal setelah setup.
- render.yaml: konfigurasi dasar layanan Render.

JALANKAN DI WINDOWS
1. Install Node.js versi 20 atau lebih baru.
2. Klik dua kali SETUP-WINDOWS.bat, lalu tempel API Key Gemini saat diminta.
3. Setelah instalasi selesai, website berjalan di http://localhost:3000.
4. Untuk menjalankan lagi, klik START-WEBSITE.bat.

PUBLIKASIKAN KE RENDER
1. Upload folder project ini ke repository GitHub (jangan pernah upload file .env).
2. Di Render pilih New > Web Service, lalu hubungkan repository tersebut.
3. Build Command: npm install. Start Command: npm start.
4. Di Environment Variables Render, tambahkan GEMINI_API_KEY dengan nilai API Key dari Google AI Studio.
5. Deploy. Render akan memberikan URL publik setelah deploy berhasil.

KEAMANAN
- Jangan masukkan API Key ke public/index.html atau kode browser.
- Jangan membagikan file .env, screenshot key, atau repository yang berisi key.
- Backend menolak permintaan eksplisit untuk membocorkan kredensial dan menyaring pola key umum dari jawaban. Ini perlindungan aplikasi, bukan jaminan keamanan mutlak.
- Endpoint gambar/chat memerlukan model dan kuota yang tersedia pada project Google AI Studio.
