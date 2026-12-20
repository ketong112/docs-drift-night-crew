# Uji model lokal gratis di VM

Diukur 20 Desember 2026 sebelum unduhan besar apa pun.

## Kondisi VM

Node versi 24.22.1 lulus syarat Omega minimal 22.18.
Disk kosong sekitar 84 GB.
RAM total sekitar 8 GB tetapi yang tersedia saat ukur hanya sekitar 458 MB karena VM sedang dipakai kerja lain.
Ollama belum terpasang. Tirion belum terpasang. Omega CLI belum terpasang global.

## Ukuran terukur

Paket Omega core versi 1.8.3 ukuran bongkar sekitar 37,7 MB.
Paket Omega sdk versi 1.8.3 ukuran bongkar sekitar 1,1 MB.
Paket Omega memory versi 1.8.3 ukuran bongkar sekitar 9,4 MB.
Pasang tiga paket itu selesai 12,6 detik dan folder node modules menjadi 58 MB. Kecepatan efektif sekitar 4,6 MB per detik.
Installer Tirion diuji mode dry run tanpa mengubah apa pun. Versi terbaru 0.5.0.983. Unduhan CLI Linux 274,5 MiB. Estimasi unduh sekitar 60 detik pada kecepatan terukur.
Model qwen2.5 coder 0.5b di Ollama ukuran unduh 398 MB. Estimasi unduh sekitar 87 detik belum termasuk binary Ollama.
Kebutuhan RAM model kecil itu diperkirakan sekitar 1,5 GB saat jalan.

## Vonis

Unduhan muat di disk dan waktunya masuk akal.
Model lokal belum muat dijalankan sekarang karena RAM tersedia hanya sekitar 458 MB.
Memaksa jalan sekarang berisiko mengganggu kerja lain di VM yang sama.
Jalur produk sudah siap. Omega punya provider Ollama resmi dan kode memakai provider itu saat OLLAMA_MODEL diisi.
Tanpa model lokal, reporter memakai provider deterministik tanpa kunci dari Omega testing dan itu dinyatakan terbuka. Itu bukan model AI dan tidak diklaim sebagai model AI.

## Langkah persis saat RAM longgar

Satu. Pasang Ollama dari situs resmi Ollama.
Dua. Unduh model kecil qwen2.5 coder 0.5b.
Tiga. Jalankan server Ollama lokal.
Empat. Isi OLLAMA_MODEL dengan nama model itu lalu jalankan crew satu siklus dan periksa laporan pagi.
Lima. Pasang Tirion dengan perintah resmi di halaman hackathon.
Enam. Buka Tirion di folder proyek dan pilih model lokal Ollama yang sama.
Tujuh. Minta Tirion memperluas proyek secara nyata, misalnya menambah deteksi tautan basi dan tesnya, lalu commit hasil sesi itu.
Delapan. Rekam sesi Tirion itu untuk demo. Tanpa rekaman itu syarat demo belum lulus.
