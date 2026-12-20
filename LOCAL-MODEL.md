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

## Bukti malam 20 Desember 2026

Run enam jam pid 9842 mulai pukul 18.25 WIB dan tidak dimatikan selama uji ini. Siklus pukul 18.45, 18.50, 18.55, 19.00, dan 19.05 WIB semua sukses.
RAM total 7997 MiB. RAM tersedia bergerak sekitar 390 sampai 1291 MiB selama uji. Balloon host terukur 5643624 kB lalu 5750972 kB. Itu sebab RAM tersedia kecil walau proses lokal kecil.
Swap total 1023 MiB. Swap terpakai bergerak sekitar 323 sampai 744 MiB. Swap bebas bergerak sekitar 279 sampai 700 MiB.
Tidak ada device zram. Nilai swappiness adalah 1. Zswap sudah aktif dan terukur memampatkan sekitar 232912 kB menjadi sekitar 80568 kB. Membuat zram baru tidak menambah RAM fisik dan berisiko mengganggu run, jadi tidak dilakukan.
Tidak ada GPU. Offload yang aman adalah mmap file model, cache KV q4_0, flash attention, satu slot, dua thread, prompt cache mati, dan batas cgroup untuk server model dan Tirion.

Jalur resmi paling ringan bukan Ollama Linux yang unduhannya sekitar 1,55 GB. Tirion resmi mengenal preset llama.cpp server di 127.0.0.1 port 9931. Runtime llama.cpp b13368 ukuran persis 24501903 byte dan hash cocok dengan rilis resmi.
Tirion CLI versi 0.5.0.983 ukuran unduhan persis 287815231 byte dan hash cocok dengan rilis resmi. Binary sesudah bongkar ukuran 640391872 byte.
Model resmi dari library Ollama qwen2.5-coder 0.5b instruct q3_K_S ukuran persis 338263424 byte dan hash cocok dengan manifest resmi.
Server model jalan dengan konteks 32768, satu slot, dua thread, cache KV q4_0, flash attention, mmap, dan prompt cache mati. RSS server sekitar 519308 kB saat baru muat. Tirion RSS puncak teramati sekitar 262376 kB. Doctor Tirion menyatakan offline loopback ok dan server llama.cpp menjawab.
Prompt Tirion pertama memakai 9396 token input. Prefill 9391 token selesai 136876 milidetik. Generasi 256 token selesai 73113 milidetik. Model 0,5b q3 tidak memanggil tool dan mengulang teks sampai batas output.
Model 0,5b q4_K_M ukuran persis 397808000 byte. RSS server sekitar 602252 kB. Sesi build Tirion memakai 9666 token input dan 663 token output dalam 6 menit 15 detik. Hasilnya nol tool call dan nol edit file.
Model 1,5b q3_K_S ukuran persis 760944704 byte. RSS server sekitar 1056264 kB dan puncak sekitar 1070220 kB. Model ini muat aman tetapi jawaban kode pendeknya rusak dan berhenti terlalu cepat. Kuantisasi q3 terlalu agresif untuk model kecil ini.

Vonis sementara adalah Tirion dan model lokal terbukti bisa jalan tanpa mengganggu run enam jam. Blocker yang tersisa adalah kualitas tool call model kecil, bukan RAM. Jalur berikutnya adalah model 1,5b q4_K_M ukuran persis 986048576 byte dengan batas cgroup yang sama.

## Koreksi cache KV dan model 1,5b q4

Model 1,5b q4_K_M ukuran persis 986048576 byte dan hash cocok dengan manifest resmi.
Dengan cache KV q4_0 jawaban kode pendek rusak total. Dengan cache KV f16 pada konteks 8192 jawaban fungsi add benar dan JSON tool add benar. Dengan cache KV q8_0 pada konteks 32768 jawaban yang sama tetap benar.
RSS server 1,5b q4 dengan cache KV q8_0 teramati 2013100 kB saat baru muat lalu turun ke sekitar 1527280 kB saat prefill karena halaman file mmap dievakuasi. Puncak RSS teramati 2129656 kB. RAM tersedia selama prefill sekitar 498 sampai 675 MiB dan run tetap sukses.
Prefill Tirion 9674 token selesai 289278 milidetik atau 33,44 token per detik. Sesi build pertama hanya menjawab DONE dalam 2 token output. Sesi kedua memakai 7388 token cache dan hanya merangkum tugas dalam 82 token output. Sesi read hanya mengeluarkan 8 token dan nol tool call.
Vonis baru adalah RAM cukup untuk Tirion plus model 1,5b q4 cache KV q8 dengan batas cgroup. Kualitas tool call 1,5b di dalam prompt Tirion sekitar 9700 token belum cukup. Model 3b q4 ukuran persis 1929903072 byte sedang diunduh untuk uji berikutnya.

## Model 3b dan format tool

Model 3b q4_K_M ukuran persis 1929903072 byte dan hash cocok. Server cache KV q8 konteks 32768 RSS awal 2972040 kB. RAM tersedia sekitar 1564 MiB sesudah muat.
Uji langsung tool add menghasilkan JSON benar dalam blok kode. Prefill Tirion 9745 token selesai 573334 milidetik atau 17 token per detik. Model mengeluarkan JSON read_slice yang benar untuk src/scan.mjs dalam 21 token output, tetapi Tirion menghitung nol tool call dan file tidak berubah.
Percobaan tag tool_call juga nol tool call. Model mengeluarkan JSON di blok kode pada satu percobaan dan JSON polos pada percobaan lain. Template paksa tool_call membuat generasi berhenti pada satu token.
Blocker persis saat ini adalah parser tool antara model Qwen, llama.cpp server, dan Tirion. RAM bukan blocker untuk model 3b sesudah restart VM. Jalur berikutnya adalah Ollama native resmi karena Tirion punya preset Ollama dan pemulihan tool teks untuk server lokal.

## Ollama native dan batas izin

Ollama resmi versi 0.40.25 ukuran unduhan persis 1756992961 byte sudah dibongkar lokal ukuran 2,6 GB.
Model 3b yang sama diimpor lokal sebagai qwen2.5-coder-3b-local dengan konteks 32768. Ollama melaporkan ukuran jalan 2,8 GB, CPU penuh, konteks 32768.
Uji tool langsung lewat Ollama native tetap menghasilkan JSON add di blok kode, bukan tool call terstruktur. Impor GGUF lokal tidak membawa template dan parser tool resmi model.
Pull model resmi qwen2.5-coder 3b instruct q4_K_M gagal manifest karena jalur jaringan server Ollama tidak sama dengan jalur curl. Percobaan lanjutan yang butuh persetujuan tidak dijawab tepat waktu dan tidak diulang.
Vonis akhir tugas ini adalah RAM dan server lokal terbukti, edit Tirion belum terbukti. Blocker persis adalah format tool call model kecil dan template resmi, bukan ukuran RAM sesudah restart.
