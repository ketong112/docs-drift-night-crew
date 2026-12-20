# Skrip demo maksimal 3 menit

## Menit 0.00 sampai 0.40 Tirion membangun

Tunjukkan Tirion terbuka di folder proyek dengan model lokal Ollama terpilih.
Tunjukkan prompt perluasan proyek dan Tirion menulis kode serta tes.
Tunjukkan commit hasil sesi Tirion.
Bagian ini belum bisa direkam sebelum sesi Tirion sungguhan jalan. Jangan diganti rekaman alat lain dan jangan diklaim sebagai Tirion.

## Menit 0.40 sampai 1.20 Agen bekerja

Jalankan satu siklus crew pada folder contoh.
Tunjukkan log scout menemukan satu tautan rusak, dua catatan TODO dan FIXME, dan dua script belum terdokumentasi.
Tunjukkan fixer memperbaiki tautan, membuat indeks docs, dan menulis blok scripts.
Tunjukkan verifier melaporkan nol tautan rusak tersisa.

## Menit 1.20 sampai 2.10 Uji cabut colokan

Jalankan crew dengan hook hang pada fixer.
Bunuh proses secara paksa di tengah fixer.
Jalankan lagi tanpa hook.
Tunjukkan baris cycle.resume dengan next fixer dan scout tidak berjalan lagi.
Tunjukkan laporan pagi selesai.

## Menit 2.10 sampai 2.50 Run malam dan laporan pagi

Tunjukkan log enam jam dengan cap waktu nyata dari awal sampai akhir.
Tunjukkan laporan pagi dan sebutkan yang masih terbuka secara jujur.
Tunjukkan quality gate SonarQube Cloud lulus di branch main.

## Menit 2.50 sampai 3.00 Penutup

Satu kalimat masalah, satu kalimat hasil, satu kalimat batas aman bahwa manusia tetap memeriksa sebelum merge.

## Catatan rekaman Tirion 20 Desember 2026

Model lokal yang terbukti tersambung ke Tirion adalah qwen2.5-coder lewat llama.cpp server resmi Tirion di loopback. Bukan Ollama Linux.
Sesi headless 0,5b dan 1,5b belum menghasilkan tool call atau edit, jadi belum layak jadi bukti demo membangun.
Rekaman demo hanya boleh dibuat sesudah satu sesi Tirion terlihat menghasilkan edit kode dan tes yang benar. Tunjukkan nama model, provider llamacpp, prompt persis, tool call, hasil tes, dan commit sesi itu.
Prompt perluasan persis yang disiapkan adalah menambah missingHeadings pada scanTarget dan satu tes markdown tanpa heading. Jangan ubah prompt di tengah rekaman tanpa mencatatnya.
