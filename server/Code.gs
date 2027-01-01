/**
 * WargaKu — Backend Google Apps Script (Code.gs) — v0.1.0-beta
 * Perbaikan v0.1.0-beta (versi belum dinaikkan): Polling menjadi menu utama sendiri, terpisah dari
 * menu Laporan Lingkungan (sebelumnya tab di dalam Laporan).
 * Notifikasi polling membuka menu Polling; badge menghitung
 * polling aktif yang belum dipilih warga. Data tetap satu payload
 * laporanBootstrap, SCHEMA tetap 17. Deploy Code.gs ini
 * sebagai versi baru dari deployment yang sama.
 * Perbaikan total kejelasan WargaKu. Aksi baca baru
 * kasRiwayat (khusus kelola_kas) memuat pembayaran + mutasi per
 * jenis iuran berpaginasi 20 dari server, dengan saringan arah
 * masuk/keluar, bulan, dan pencarian; panel Riwayat tidak lagi
 * hanya menyaring 100 pembayaran/50 mutasi terbaru lintas jenis.
 * Istilah pesan pengguna diseragamkan: jenis iuran, jenis
 * tabungan, saldo tabungan warga, menunggu diperiksa bendahara.
 * SCHEMA tetap 17, tidak ada migrasi data. Deploy Code.gs
 * ini sebagai versi baru dari deployment yang sama agar
 * URL /exec tidak berubah.
 * v0.1.0-beta: jabatan bawaan RT baru HANYA "Ketua RT" (semua hak,
 * terkunci, dipegang pendaftar pertama); jabatan lain dibuat
 * sendiri pengurus. Jenis iuran/tabungan juga tidak ada yang
 * bawaan. RT lama: jabatan "Admin Utama" di-rename "Ketua RT"
 * saat migrasi (SCHEMA 17, id sama, pemegang tetap), jabatan lama
 * lain tidak dihapus otomatis. Semua jabatan termasuk Ketua RT
 * bisa diserahterimakan lewat menu Pengganti Jabatan: khusus
 * Ketua RT hanya calon pengganti yang bisa menyetujui (menerima),
 * status admin utama ikut berpindah, sesi kedua pihak dicabut.
 * Deploy Code.gs v0.1.0-beta.
 * v0.1.0-beta: video status diputar pemutar ASLI Android di aplikasi
 * (poster + tombol putar di umpan), bukan <video> WebView yang
 * gagal di HP fisik (streaming Drive/codec rekaman HP mis.
 * HEVC) sampai tampil "Video tidak tersedia" padahal berkas
 * utuh. Backend: SERVER_VERSION 0.1.0-beta, SCHEMA tetap 16,
 * unggah video tetap setSharing ANYONE_WITH_LINK VIEW dan URL
 * drive.usercontent.google.com (confirm=t); video lama ikut
 * bisa diputar tanpa unggah ulang. Deploy Code.gs v0.1.0-beta.
 * v0.1.0-beta: URL video status memakai drive.usercontent.google.com
 * (confirm=t) agar bisa distreaming; URL lama
 * uc?export=download diperbaiki di keluaran status.
 * v0.1.0-beta: tagihan pertama jenis iuran baru tidak menagih periode
 * yang sedang berjalan/lewat (keinginan Portal: program dibuat
 * mendekati jatuh tempo jangan langsung jadi utang bulan ini).
 * Program bulanan/mingguan/tahunan mulai ditagih periode BERIKUTNYA
 * sesudah dibuat (dibuat 31 Des, jatuh tempo tgl 10 -> tagihan
 * pertama Januari, jatuh tempo 10 Januari); peserta yang baru
 * ditambahkan di tengah periode juga mulai periode berikutnya.
 * Sekali/fleksibel sesuai tanggal/pilihan pengurus. Tagihan lama
 * yang sudah terbit tidak dihapus. Kolom periodeMulaiKey di ujung
 * ProgramIuran + PesertaIuran (SCHEMA 16, migrasi aman). Semua
 * tanggal tampil bahasa Indonesia: label periode/jatuh tempo dari
 * data lama berbentuk mentah Inggris/GMT/ISO dinormalkan server
 * ("Desember 2026", "1 Desember 2026"), tidak diteruskan mentah.
 * v0.1.0-beta: aktivitas menaikkan kabar ke atas umpan Beranda seperti
 * Facebook (keinginan Portal): polling yang mendapat suara
 * baru/berubah atau ditutup, serta status/laporan yang mendapat
 * komentar/balasan baru, naik lagi menurut waktu aktivitas
 * terakhir walau sudah terbenam postingan lain; kartu memuat
 * aktivitasTerakhirAt + aktivitasJenis agar aplikasi menampilkan
 * keterangan aktivitas terbaru. SEMUA aktivitas menaikkan selama
 * masih ada di umpan (penegasan Portal, seperti Facebook):
 * suka baru (termasuk suka komentar menaikkan kabar induknya),
 * komentar, balasan, suara polling, polling ditutup, perubahan
 * status laporan; batal suka tidak menaikkan. Entri laporan lama tetap di
 * tempatnya, hanya entri terakhir laporan yang naik oleh
 * komentar. Kolom updatedAt di ujung Poling (SCHEMA 15, migrasi
 * aman) mencatat suara/penutupan terakhir; waktu komentar dan
 * suara diturunkan dari baris yang sudah ada. Menu Laporan tetap
 * urutan status. Aturan hapus
 * umpan jelas: status oleh penulis/pengurus kelola_laporan,
 * polling oleh pembuat/pengurus kelola_laporan, laporan oleh
 * pengurus kelola_laporan kapan pun (riwayat/komentar/suka/media
 * ikut dibersihkan, audit tercatat) atau pelapor sendiri selama
 * masih Baru, kegiatan diarsipkan pengurus kelola_kegiatan,
 * komentar oleh penulis/pengurus kelola_laporan. Kolom updatedAt di ujung Poling (SCHEMA 15, migrasi Beranda = UMPAN KABAR gaya Facebook penuh (koreksi
 * Portal): scroll ke bawah status/kabar terbaru warga + laporan
 * lingkungan tercampur urut waktu terbaru di atas, tanpa kartu
 * menu berulang di Beranda. Status warga baru (teks saja,
 * teks+foto, teks+video maks 20 MB dari galeri/kamera, langsung
 * tampil tanpa persetujuan, notifikasi umum push ke semua warga
 * berakun aktif selain pengirim, bisa disukai/dikomentari/
 * dibalas/dibagikan, penulis atau pengurus kelola_laporan bisa
 * menghapus dan media ke sampah Drive; media di Drive RT folder
 * WargaKu/Status Warga): sheet baru StatusWarga + kolom
 * targetJenis/targetId di ujung KomentarLaporan (SCHEMA 14,
 * migrasi aman, data komentar lama utuh dan terbaca sebagai
 * target laporan), aksi buatStatusWarga/hapusStatusWarga
 * idempoten clientRef, validasi teks/media + batas ukuran di
 * server (foto maks 1,5 MB sesudah kompres aplikasi, video maks
 * 20 MB). Komentar/balasan/suka status memakai tabel yang sama
 * (SukaUmpan targetJenis "status"). Laporan lingkungan tetap
 * (status Baru/Diproses/Selesai/Ditolak, foto sebelum/sesudah,
 * riwayat 30 hari, menu Laporan menyaring khusus laporan) dan
 * muncul juga di umpan Beranda berchip Laporan+status, satu
 * sumber data dua tampilan. Umpan selang-seling tercampur urut
 * waktu: status warga, laporan baru, perubahan status laporan,
 * polling, dan kegiatan baru dalam satu aliran terbaru di atas.
 * Media Drive tidak menumpuk: foto laporan Selesai/Ditolak lebih
 * dari 90 hari, video laporan (bila ada) lebih dari 30 hari
 * sesudah Selesai/Ditolak, dan foto/video status warga umur
 * lebih dari 30 hari dihapus otomatis ke sampah Drive (teks +
 * riwayat tetap,
 * kartu menampilkan keterangan media sudah dihapus otomatis;
 * menggantikan keputusan lama foto tetap ada, hapus manual
 * pengurus di riwayat tetap ada). Penanda mediaTerhapusAt di
 * baris data membuat pembersihan idempoten. Pembersihan berjalan
 * tanpa pengurus membuka aplikasi lewat trigger harian Apps
 * Script (pasangTriggerHarianWargaKu, idempoten, dipasang
 * otomatis saat admin membuka aplikasi/mengaktifkan notifikasi)
 * plus pembersihan malas saat permintaan masuk sebagai cadangan
 * (throttle 6 jam). Foto profil/sampul/kegiatan dan media
 * laporan belum selesai tidak dihapus.
 * Perubahan status laporan TIDAK
 * menimpa kartu lama di umpan: tiap perubahan (Baru -> Diproses
 * -> Selesai/Ditolak) menjadi entri umpan BARU di posisi teratas
 * menurut waktunya (kartu awal tetap di bawahnya, perjalanan
 * laporan terlihat saat scroll), disimpan di sheet baru
 * RiwayatStatusLaporan; menu Laporan tetap satu baris keadaan
 * terakhir tiap laporan. Komentar/suka entri perubahan menempel
 * ke laporan yang sama. Notifikasi perubahan status bersifat
 * umum ke semua warga berakun aktif selain pelaku. Laporan lama
 * tanpa riwayat tampil satu entri dari status terakhirnya.
 * berandaBootstrap membawa umpan
 * terbaru secukupnya (status/laporan/polling + cerita foto
 * kegiatan) agar Beranda cepat cache-first; laporanBootstrap
 * membawa statusWarga untuk muat lagi. Privasi nama pelapor
 * laporan tetap; nama penulis status tampil.
 * v0.1.0-beta: rombak tampilan penuh gaya Facebook (kepala putih +
 * bilah menu ikon, Beranda umpan + cerita kegiatan, komentar
 * lembar meluncur dari bawah, profil warga bersampul, halaman
 * Notifikasi) + foto sampul profil: kolom fotoSampulUrl/
 * fotoSampulFileId/fotoSampulClientRef di Warga (SCHEMA 13,
 * migrasi aman kolom baru di ujung), aksi unggahFotoSampul/
 * hapusFotoSampul (sendiri; pengurus kelola_warga boleh
 * menghapus), simpan Drive RT folder WargaKu/Foto Sampul.
 * v0.1.0-beta: rombak layar Warga gaya Facebook (Permintaan warga
 * baru + Konfirmasi, Daftar warga tombol WhatsApp/Kartu QR) dan
 * foto profil warga: kolom fotoProfilUrl/fotoProfilFileId/
 * fotoProfilClientRef di Warga (SCHEMA 12, migrasi aman kolom
 * baru di ujung), aksi unggahFotoProfil (warga berakun unggah/
 * ganti foto sendiri, kompres di aplikasi, simpan Drive RT
 * folder WargaKu/Foto Profil, foto lama ke sampah, clientRef
 * idempoten) dan hapusFotoProfil (sendiri atau pengurus
 * kelola_warga, file ke sampah, audit). URL foto ikut
 * profile_/wargaRingkas_/listKK_ dan umpan laporan/komentar/
 * polling (pelaporFotoUrl hanya bila nama pelapor boleh tampil,
 * privasi pelapor tetap). Tanpa foto tampil inisial.
 * v0.1.0-beta: token FCM ditangkap sejak pendaftaran warga
 * (registerWarga membawa fcmToken) dan dari percobaan login
 * warga menunggu dengan PIN benar, disimpan di Perangkat +
 * disinkronkan ke relay terikat rtId+wargaId, supaya push
 * keputusan persetujuan (disetujui/ditolak) sampai ke HP
 * pendaftar yang belum bisa login. Token hanya diterima
 * bersama pendaftaran sah (termasuk retry clientRef dengan
 * HP+PIN cocok) atau login PIN benar; PIN salah tidak
 * mendaftarkan token dan tidak membocorkan status menunggu.
 * Sesudah ditolak/nonaktif token perangkat dinonaktifkan +
 * dicabut dari relay; duplikat persetujuan tanpa push dobel.
 * v0.1.0-beta: push pendaftaran warga baru + permintaan reset PIN
 * (lupa PIN) ke Ketua RT + pemegang kelola_warga penerima
 * eksplisit lewat relay, deep-link menu persetujuan; duplikat/
 * retry dan lupa PIN berulang yang belum diproses tidak
 * mengirim push lagi; PIN/nomor HP lengkap tidak ditulis di
 * notifikasi; gagal relay tidak menggagalkan aksi.
 * Audit notifikasi v0.1.0-beta (prinsip Portal: apa pun yang baru
 * ada notifikasinya): push ditambah untuk warga disetujui/
 * ditolak/nonaktif, jabatan diberikan/diubah/dicabut, program
 * kas+tabungan baru & peserta baru & arsip/aktifkan program,
 * pembayaran menunggu verifikasi/tercatat/ditolak/dikoreksi,
 * janji bayar, serah terima tarikan menunggu + keputusannya,
 * pengeluaran/transfer kas, setor/tarik/koreksi tabungan
 * tercatat, pencocokan tabungan selisih, regu ronda berubah,
 * pengecualian ronda pengurus, ketua regu ditunjuk/dilepas,
 * kegiatan diubah/diarsipkan, respon kegiatan, foto kegiatan
 * menunggu persetujuan + keputusannya + foto baru tampil,
 * konfirmasi jimpitan ke ketua, reset PIN oleh pengurus,
 * Kartu QR diterbitkan ulang, polling ditutup, Suka baru ke
 * pemilik postingan/komentar. Laporan lingkungan baru (siapa
 * saja boleh kirim, langsung tampil tanpa persetujuan) push ke
 * SEMUA warga berakun aktif selain pengirim. Pembagian Portal:
 * UMUM (semua warga aktif selain pelaku) = laporan baru,
 * komentar/balasan, polling baru/ditutup, kegiatan baru/
 * diubah/dibatalkan, program kas+tabungan baru, regu ronda
 * berubah, foto dokumentasi yang sudah tampil. PRIBADI (hanya
 * berkepentingan) = pendaftaran/lupa PIN, tagihan, pembayaran,
 * tabungan, izin ronda, jabatan/pengganti, serah terima,
 * status laporan, suka. Komentar/balasan/suka langsung tampil
 * tanpa persetujuan. Status laporan
 * berubah cukup pelapor (anti spam). Penerima selalu eksplisit,
 * pengirim tidak menerima sendiri, duplikat/retry tidak
 * mengirim lagi, isi tanpa PIN/saldo rinci/HP lengkap.
 * v0.1.0-beta: umpan Laporan gaya Facebook: Suka untuk laporan,
 * polling, dan komentar (tabel SukaUmpan SCHEMA 11, satu akun
 * satu suka per target, toggle, nama penyuka tidak dikirim,
 * tanpa notifikasi suka); komentar bisa dibalas satu tingkat
 * (kolom indukId di KomentarLaporan, balasan ke balasan menempel
 * induk teratas, hapus induk ikut menghapus balasan, notifikasi
 * balasan ke penulis komentar induk tanpa dobel).
 * v0.1.0-beta: Laporan Lingkungan ala umpan media sosial + komentar
 * warga + polling warga di umpan yang sama (tabel Poling +
 * SuaraPoling, satu akun satu suara, bisa ganti suara selama
 * belum tutup, hasil jumlah/persen tanpa nama pemilih, push
 * polling baru ke warga berakun aktif penerima eksplisit).
 * warga (saran/tanggapan): sheet baru KomentarLaporan (SCHEMA 10,
 * migrasi aman sheet baru saja), aksi tambahKomentarLaporan
 * (warga aktif, teks wajib maks 500 karakter, clientRef idempoten)
 * dan hapusKomentarLaporan (penulis atau kelola_laporan), komentar
 * termuat di laporanBootstrap urut lama ke baru, push komentar
 * baru ke pelapor (bila bukan penulis) + pengurus kelola_laporan
 * penerima eksplisit. Nama penulis komentar tampil untuk semua
 * (diskusi terbuka); nama pelapor laporan tetap privat.
 * v0.1.0-beta: kategori Laporan Lingkungan DIHAPUS (keputusan Portal):
 * buatLaporanLingkungan tidak lagi mewajibkan kategoriId (boleh
 * kosong; kategoriId lama yang valid tetap disimpan agar laporan
 * lama/klien lama tidak rusak), nama file Drive/audit/push memakai
 * lokasi+keterangan. Sheet KategoriLaporan + seed + aksi
 * saveKategoriLaporan dibiarkan apa adanya (data lama aman, tanpa
 * migrasi merusak); UI v0.1.0-beta tidak lagi memakai
 * kategori, penyaringan/pengurutan hanya menurut status.
 * v0.1.0-beta: hapus laporan lingkungan dari Riwayat oleh pengurus
 * kelola_laporan (aksi hapusLaporanLingkungan): server hanya
 * mengizinkan status Selesai/Ditolak yang sudah >30 hari sejak
 * status ditetapkan (updatedAt), baris laporan dihapus, foto
 * sebelum/sesudah di Drive dipindah ke trash, audit tercatat.
 * Laporan aktif (Baru/Diproses, Selesai/Ditolak <=30 hari) ditolak
 * server. Tanpa perubahan skema (SCHEMA tetap 9).
 * v0.1.0-beta: push notification lewat relay terpusat berpengaman
 * (server/WargaKu-Relay.gs di akun pemilik Firebase wargaku-2027):
 * server RT mendaftar ke relay dengan kunci rahasia acak server-only
 * (ScriptProperties + sheet Pengaturan, tidak pernah dikirim ke
 * APK), sinkron token perangkat aktif, kirim push penerima eksplisit
 * per peristiwa (kegiatan, pengingat ronda, laporan lingkungan,
 * izin ronda, tabungan, tagihan/pembayaran, pengganti jabatan,
 * jimpitan). Gagal relay tidak menggagalkan aksi utama. SCHEMA 9.
 * Perlu scope script.external_request di manifest (appsscript.json
 * pendamping sudah memuatnya); setujui izin baru saat deploy.
 * v0.1.0-beta: Jimpitan ronda (ketua regu per hari mencatat ada/kosong
 * per rumah urutan rute, lapor ke bendahara, konfirmasi sekali saja
 * masuk kas program tujuan), pengganti jabatan (pemegang mengajukan,
 * Ketua RT/kelola_jabatan memutuskan; terhalang bila pengaju masih
 * memegang uang), bayar pertemuan (semua tagihan belum lunas satu KK
 * lintas program dibayar sekali, validasi semua dulu baru tulis),
 * pencocokan tabungan (uang tunai+rekening vs total saldo tabungan warga,
 * hanya kelola_tabungan), laporan lingkungan (kategori seed, foto
 * wajib maks 1,5 MB ke Drive WargaKu/Laporan Lingkungan, selesai
 * wajib foto sesudah, nama pelapor hanya kelola_laporan/pelapor
 * sendiri) — SCHEMA 9, sheet baru saja, data lama utuh.
 * v0.1.0-beta: Tahap 4 Ronda + Kegiatan + Foto Kegiatan (SCHEMA 8).
 * Regu ronda per hari (Senin..Minggu, KK Data Warga termasuk tanpa
 * HP, maks sekali seminggu per KK), pengecualian libur/tukar/izin
 * (pengurus langsung disetujui; warga mengajukan izin/tukar KK-nya
 * sendiri menunggu keputusan kelola_ronda), kehadiran ronda.
 * Kegiatan semua/pilihan KK + RSVP + kehadiran + foto sebelum/
 * sesudah/umum ke Google Drive RT (folder WargaKu/Foto Kegiatan/
 * <judul-id>, siapa pun dengan tautan boleh melihat; foto warga
 * menunggu persetujuan kelola_kegiatan, foto pengurus langsung
 * disetujui; maks 1,5 MB dan 30 foto per kegiatan). Perlu izin
 * Google Drive (oauthScopes drive di appsscript.json): sesudah
 * deploy versi baru, setujui izin Drive saat diminta Google.
 * Tarik darurat tabungan terkunci kini dua langkah: pengajuan/
 * pencatatan darurat beralasan berstatus menunggu_persetujuan
 * (belum cair) sampai disetujui pemegang kelola_tabungan.
 * Label periode mentah ISO dinormalkan ke bulan WIB (mis.
 * 2026-11-30T17:00Z = Desember 2026). Belum ada push dari server
 * (relay belum dibangun): pemberitahuan hanya dalam aplikasi.
 * v0.1.0-beta: Kartu QR KK. Tiap KK punya kode QR unik acak di server
 * (migrasi SCHEMA 7 mengisi KK lama, idempoten); payload
 * WARGAKU-KK-v1|rtId|kkId|kodeValidasi tanpa PIN/data sensitif.
 * Pengurus memindai kartu untuk setor/tarik tabungan dan bayar
 * iuran agar tidak salah orang (warga tanpa HP cukup kartu cetak);
 * server memvalidasi kode pada transaksi, sumber qr/manual diaudit.
 * Kode bisa dibuat ulang pengurus bila kartu hilang (QR lama mati).
 * Sekalian laporan PDF Kas & Tabungan (per program/semua, pilihan
 * periode): satu request laporan gabungan dari server agar total PDF
 * persis sama dengan saldo aplikasi; nama penunggak/saldo KK lain
 * hanya untuk pengurus berhak, warga hanya KK-nya sendiri.
 * v0.1.0-beta: Tahap 3 Tabungan Warga dinamis per RT (bebas setor/tarik +
 * target terkunci sampai tanggal dibagi), saldo per KK dari
 * mutasi terpisah dari kas, setor transfer mandiri diverifikasi,
 * pengajuan tarik mengurangi saldo tersedia, koreksi beralasan.
 * Sekalian tanpa konsep anggota KK di UI (cukup nama KK); persetujuan
 * warga memilih KK tujuan, KK menunggu hasil pendaftaran yang kosong
 * dibersihkan agar tidak dobel (data bertagihan tidak dihapus).
 * v0.1.0-beta: payload gabungan 1 request per layar (berandaBootstrap,
 * kasBootstrap + pesertaMap/tarikanMap, lainnyaBootstrap) agar beralih
 * fitur cepat; metode bayar cukup Tunai + Transfer (migrasi SCHEMA 5
 * menggabung QRIS/e-wallet lama ke Transfer, pembayaran historis utuh).
 * v0.1.0-beta: hapus program boleh bila belum ada pembayaran aktif, walau
 * sudah ada tagihan otomatis belum dibayar (tagihan/peserta/janji ikut
 * terhapus); ber-pembayaran ditolak berkode PROGRAM_ADA_PEMBAYARAN +
 * arsipTersedia agar aplikasi menawarkan Arsipkan. Tanpa perubahan skema.
 * v0.1.0-beta: idempotensi clientRef pada aksi buat (dobel-klik/retry tidak
 * membuat data dobel), aksi status aman diulang, arsip/aktifkan/hapus
 * jenis iuran. Kolom clientRef ditambah di AKHIR sheet terkait
 * (Jabatan/KK/Warga/MetodePembayaran/ProgramIuran/KasMutasi/
 * SerahTerima/JanjiBayar; Pembayaran sudah punya) + penanda
 * resetPinClientRef/changePinClientRef di Warga, lewat migrasi
 * SCHEMA_VERSION sekali jalan; data lama utuh.
 * v0.1.0-beta: skema/format/seed HANYA saat setup/migrasi versi berubah
 * (tanda SCHEMA_VERSION di ScriptProperties), bukan tiap request.
 * Request normal membuka sheet yang dibutuhkan saja; bootstrap di-cache.
 * =====================================================================
 * Satu APK WargaKu dipakai semua daerah, tetapi SETIAP RT punya Google
 * Sheet + Apps Script SENDIRI. URL /exec server RT diisikan di APK
 * (pengurus menempel URL, warga memindai QR undangan), TIDAK ditanam
 * permanen di APK.
 *
 * Sheet & kolom dibuat OTOMATIS jika masih kosong:
 *   Pengaturan       : key | value | updatedAt | updatedBy
 *   Jabatan          : id | nama | hakAkses | urutan | aktif | createdAt | updatedAt
 *   KK               : id | namaKepala | alamat | noRumah | urutanRute |
 *                      status | createdAt | updatedAt
 *   Warga            : id | nama | hp | pinHash | pinSalt | kkId |
 *                      jabatanIds | status | isAdminUtama |
 *                      pinResetRequestedAt | mustSetPin | loginFailCount |
 *                      lockUntil | createdAt | approvedAt | approvedBy
 *   Perangkat        : id | wargaId | hp | token | platform | updatedAt |
 *                      rtId | aktif | appVersion | lastSeenAt
 *                      (token FCM terikat warga + rtId server ini; relay
 *                      pengirim terpusat belum dibangun, jadi push dari
 *                      server RT belum jalan pada v0.2)
 *   Sesi             : tokenHash | wargaId | createdAt | expiresAt | lastUsedAt
 *   MetodePembayaran : id | nama | jenis | aktif | detail | urutan |
 *                      createdAt | updatedAt
 *   Audit            : id | timestamp | actorId | actorName | action |
 *                      target | detail
 *   ProgramIuran     : jenis iuran dinamis per RT + petugas + metode
 *   PesertaIuran     : peserta per program / nominal khusus / pengecualian
 *   Tagihan          : tagihan per KK per periode (idempoten)
 *   Pembayaran       : pembayaran + verifikasi bukti + koreksi beralasan
 *   KasMutasi        : pemasukan/pengeluaran/transfer sub-kas per program
 *   SerahTerima      : uang tunai petugas -> bendahara
 *   JanjiBayar       : rumah kosong / janji bayar saat tarikan
 *   ProgramTabungan/PesertaTabungan/TransaksiTabungan : Tahap 3
 *   RondaRegu        : regu per hari 1=Senin..7=Minggu (kkIds JSON)
 *   RondaPengecualian: libur/tukar/izin per tanggal + status keputusan
 *   RondaKehadiran   : hadir/izin/tidak_hadir per tanggal+KK
 *   Kegiatan         : judul/tanggal/jam/lokasi/peserta semua|pilihan
 *   KegiatanRespon   : RSVP hadir/berhalangan per kegiatan+KK
 *   KegiatanKehadiran: hadir/berhalangan/diwakilkan/tidak_hadir
 *   FotoKegiatan     : metadata foto Drive + status persetujuan
 *   JimpitanPengaturan/KetuaRegu/JimpitanSesi/JimpitanCatatan:
 *                      jimpitan ronda per tanggal + ketua regu per hari
 *   PenggantiJabatan : pengajuan ganti pemegang jabatan + keputusan
 *   PencocokanTabungan: snapshot tunai+rekening vs saldo tabungan warga
 *   KategoriLaporan/LaporanLingkungan: laporan kondisi lingkungan
 * Catatan nama sheet internal: KK = Data Warga utama (nama KK),
 * Warga = akun HP yang login. Nama sheet TIDAK diganti agar data
 * lama/migrasi utuh; label tampilan diatur aplikasi.
 *
 * Upgrade dari v0.1: sheet/kolom baru ditambah otomatis, data lama tidak
 * dihapus. Tempel Code.gs ini lalu deploy VERSI BARU dari deployment yang
 * sama agar URL /exec tidak berubah.
 *
 * Cara pasang (pengurus RT):
 * 1. Buat Google Sheet baru di akun Google khusus RT (kosong tidak apa-apa).
 * 2. Extensions > Apps Script, hapus isi Code.gs bawaan, tempel seluruh
 *    isi file ini, lalu Save. (Bila memakai appsscript.json pendamping,
 *    tampilkan file manifest di Project Settings lalu tempel isinya.)
 * 3. Opsional: jalankan fungsi setup() sekali dan setujui izin Google.
 *    Tanpa langkah ini pun sheet dibuat otomatis pada request pertama.
 * 4. Deploy > New deployment > Web app:
 *      Execute as     : Me
 *      Who has access : Anyone
 *    Salin URL yang berakhiran /exec, lalu masukkan URL itu ke APK
 *    WargaKu (menu Hubungkan RT). Pendaftar pertama menjadi Ketua RT.
 * 5. Setiap mengubah kode ini, deploy ulang sebagai versi baru dari
 *    deployment yang SAMA agar URL /exec tidak berubah:
 *    Deploy > Manage deployments > Edit > Version: New version.
 *
 * Keamanan:
 * - PIN disimpan ter-hash dengan salt per warga, tidak pernah teks biasa.
 * - Nomor HP disimpan sebagai TEKS agar angka 0 di depan tidak hilang.
 * - Setiap aksi memeriksa sesi login + hak akses jabatan di server.
 *   Keamanan tidak bergantung pada menyembunyikan URL /exec.
 * - Warga berstatus "menunggu" belum bisa melihat data RT apa pun.
 * - Perubahan penting dicatat di sheet Audit.
 * - Jangan membagikan Google Sheet database ini ke publik.
 */

var SERVER_VERSION = "0.1.0-beta";
var SCHEMA_VERSION = "17"; // naikkan bila SCHEMA berubah -> migrasi sekali jalan
var TIMEZONE = "Asia/Jakarta";
var SESSION_DAYS = 30;
var MAX_LOGIN_FAIL = 5;
var LOGIN_LOCK_MINUTES = 15;

var HAK_AKSES = [
  "kelola_warga", "kelola_kas", "kelola_tabungan", "kelola_ronda",
  "kelola_kegiatan", "kelola_laporan", "kelola_jabatan", "kelola_pengaturan"
];

var SCHEMA = {
  Pengaturan: ["key", "value", "updatedAt", "updatedBy"],
  Jabatan: ["id", "nama", "hakAkses", "urutan", "aktif", "createdAt",
            "updatedAt", "clientRef"],
  KK: ["id", "namaKepala", "alamat", "noRumah", "urutanRute", "status",
       "createdAt", "updatedAt", "clientRef", "qrKode"],
  Warga: ["id", "nama", "hp", "pinHash", "pinSalt", "kkId", "jabatanIds",
          "status", "isAdminUtama", "pinResetRequestedAt", "mustSetPin",
          "loginFailCount", "lockUntil", "createdAt", "approvedAt",
          "approvedBy", "clientRef", "resetPinClientRef",
          "changePinClientRef", "fotoProfilUrl", "fotoProfilFileId",
          "fotoProfilClientRef", "fotoSampulUrl", "fotoSampulFileId",
          "fotoSampulClientRef"],
  Perangkat: ["id", "wargaId", "hp", "token", "platform", "updatedAt",
              "rtId", "aktif", "appVersion", "lastSeenAt"],
  Sesi: ["tokenHash", "wargaId", "createdAt", "expiresAt", "lastUsedAt"],
  MetodePembayaran: ["id", "nama", "jenis", "aktif", "detail", "urutan",
                     "createdAt", "updatedAt", "clientRef"],
  Audit: ["id", "timestamp", "actorId", "actorName", "action", "target", "detail"],
  // v0.1.0-beta (SCHEMA 16): periodeMulaiKey di UJUNG = periode pertama
  // yang boleh ditagih otomatis (program/peserta baru mulai periode
  // berikutnya); baris lama kosong = tanpa batas (perilaku lama).
  ProgramIuran: ["id", "nama", "deskripsi", "nominal", "periode",
                 "jatuhTempoHari", "jatuhTempoTanggal", "pesertaMode",
                 "petugasIds", "metodeIds", "aktif", "createdAt",
                 "updatedAt", "createdBy", "clientRef",
                 "periodeMulaiKey"],
  PesertaIuran: ["id", "programId", "kkId", "aktif", "nominalKhusus",
                 "keterangan", "createdAt", "updatedAt",
                 "periodeMulaiKey"],
  Tagihan: ["id", "programId", "kkId", "periodeKey", "labelPeriode",
            "nominal", "terbayar", "status", "jatuhTempo", "idempotencyKey",
            "createdAt", "updatedAt"],
  Pembayaran: ["id", "tagihanId", "programId", "kkId", "jumlah",
               "metodeId", "metodeNama", "metodeJenis", "status",
               "buktiRef", "keterangan", "dicatatOlehId", "dicatatOlehNama",
               "diverifikasiOleh", "diverifikasiAt", "clientRef",
               "serahTerimaId", "createdAt", "updatedAt", "sumber"],
  KasMutasi: ["id", "programId", "jenis", "jumlah", "keterangan",
              "refType", "refId", "actorId", "actorNama", "createdAt",
              "clientRef"],
  SerahTerima: ["id", "programId", "petugasId", "petugasNama", "jumlah",
                "jumlahPembayaran", "status", "dikonfirmasiOleh",
                "dikonfirmasiAt", "keterangan", "createdAt", "updatedAt",
                "clientRef"],
  JanjiBayar: ["id", "programId", "kkId", "tagihanId", "jenis",
               "tanggalJanji", "keterangan", "dicatatOlehId",
               "dicatatOlehNama", "status", "createdAt", "clientRef"],
  ProgramTabungan: ["id", "nama", "deskripsi", "model", "tanggalMulai",
                    "tanggalTarikDibuka", "tanggalSelesai", "targetNominal",
                    "setoranMinimum", "pesertaMode", "metodeIds", "aktif",
                    "createdAt", "updatedAt", "createdBy", "clientRef"],
  PesertaTabungan: ["id", "programId", "kkId", "aktif", "createdAt",
                    "updatedAt"],
  TransaksiTabungan: ["id", "programId", "kkId", "jenis", "jumlah",
                      "status", "metodeId", "metodeNama", "metodeJenis",
                      "buktiRef", "keterangan", "alasan", "dicatatOlehId",
                      "dicatatOlehNama", "diverifikasiOleh",
                      "diverifikasiAt", "refTransaksiId", "darurat",
                      "createdAt", "updatedAt", "clientRef", "sumber"],
  RondaRegu: ["id", "hari", "kkIds", "createdAt", "updatedAt",
              "updatedBy", "clientRef"],
  RondaPengecualian: ["id", "tanggal", "jenis", "kkId", "penggantiKkId",
                      "alasan", "status", "diajukanOlehId",
                      "diajukanOlehNama", "diputuskanOleh",
                      "diputuskanAt", "alasanKeputusan", "createdAt",
                      "updatedAt", "clientRef"],
  RondaKehadiran: ["id", "tanggal", "kkId", "status", "keterangan",
                   "dicatatOlehId", "dicatatOlehNama", "createdAt",
                   "updatedAt", "clientRef"],
  Kegiatan: ["id", "judul", "tanggal", "jam", "lokasi", "keterangan",
             "pesertaMode", "pesertaKkIds", "aktif", "createdAt",
             "updatedAt", "createdBy", "clientRef"],
  KegiatanRespon: ["id", "kegiatanId", "kkId", "status", "alasan",
                   "createdAt", "updatedAt", "clientRef"],
  KegiatanKehadiran: ["id", "kegiatanId", "kkId", "status", "keterangan",
                      "dicatatOlehId", "dicatatOlehNama", "createdAt",
                      "updatedAt", "clientRef"],
  FotoKegiatan: ["id", "kegiatanId", "kkId", "diunggahOlehId",
                 "diunggahOlehNama", "jenisFoto", "keterangan", "status",
                 "driveFileId", "url", "thumbnailUrl", "mimeType",
                 "ukuran", "diverifikasiOleh", "diverifikasiAt",
                 "alasanPenolakan", "createdAt", "updatedAt", "clientRef"],
  // v0.1.0-beta (SCHEMA 9): sheet baru saja, sheet lama tidak berubah.
  JimpitanPengaturan: ["id", "aktif", "nominalAnjuran", "programKasId",
                       "updatedAt", "updatedBy", "clientRef"],
  KetuaRegu: ["id", "hari", "ketuaWargaId", "ketuaNama", "createdAt",
              "updatedAt", "updatedBy", "clientRef"],
  JimpitanSesi: ["id", "tanggal", "hari", "ketuaWargaId", "ketuaNama",
                 "ketuaKkId", "programKasId", "nominalAnjuran", "total",
                 "jumlahAda", "jumlahKosong", "status",
                 "dikonfirmasiOleh", "dikonfirmasiAt", "kasMutasiId",
                 "createdAt", "updatedAt", "clientRef"],
  JimpitanCatatan: ["id", "sesiId", "kkId", "status", "nominal",
                    "keterangan", "urutan", "createdAt", "updatedAt"],
  PenggantiJabatan: ["id", "jabatanId", "jabatanNama", "pengajuWargaId",
                     "pengajuNama", "penggantiWargaId", "penggantiNama",
                     "alasan", "status", "catatanKeputusan",
                     "diputuskanOleh", "diputuskanOlehNama",
                     "diputuskanAt", "createdAt", "updatedAt",
                     "clientRef", "keputusanClientRef"],
  PencocokanTabungan: ["id", "tanggal", "tunai", "rekening", "dipegang",
                       "totalNasabah", "selisih", "status", "catatan",
                       "pemeriksaId", "pemeriksaNama", "perProgramJson",
                       "createdAt", "updatedAt", "clientRef"],
  KategoriLaporan: ["id", "nama", "aktif", "urutan", "createdAt",
                    "updatedAt", "clientRef"],
  LaporanLingkungan: ["id", "kategoriId", "lokasi", "keterangan",
                      "mendesak", "status", "catatanStatus",
                      "pelaporWargaId", "pelaporNama", "pelaporKkId",
                      "fotoDriveFileId", "fotoUrl", "fotoThumbnailUrl",
                      "fotoSesudahDriveFileId", "fotoSesudahUrl",
                      "fotoSesudahThumbnailUrl", "kegiatanId",
                      "createdAt", "updatedAt", "clientRef",
                      "statusClientRef", "mediaTerhapusAt"],
  // v0.1.0-beta (SCHEMA 10): komentar/saran warga di laporan lingkungan.
  // v0.1.0-beta (SCHEMA 14): targetJenis/targetId di UJUNG agar komentar
  // yang sama bisa menempel ke status warga; baris lama kosong =
  // target laporan (laporanId), data lama utuh.
  KomentarLaporan: ["id", "laporanId", "wargaId", "nama", "teks",
                    "createdAt", "clientRef", "indukId",
                    "targetJenis", "targetId"],
  // v0.1.0-beta (SCHEMA 14): status/kabar warga di umpan Beranda.
  // mediaJenis: "" (teks saja) | "foto" | "video".
  StatusWarga: ["id", "wargaId", "nama", "teks", "mediaJenis",
                "mediaUrl", "mediaFileId", "mediaThumbnailUrl",
                "mimeType", "ukuran", "createdAt", "clientRef",
                "mediaTerhapusAt"],
  // v0.1.0-beta (SCHEMA 14): riwayat perubahan status laporan; tiap
  // baris = satu entri baru di umpan Beranda (tidak menimpa awal).
  RiwayatStatusLaporan: ["id", "laporanId", "status", "catatan",
                         "fotoDriveFileId", "fotoUrl",
                         "fotoThumbnailUrl", "olehWargaId",
                         "olehNama", "createdAt", "clientRef",
                         "mediaTerhapusAt"],
  // v0.1.0-beta (SCHEMA 11): suka umpan laporan/poling/komentar.
  SukaUmpan: ["id", "targetJenis", "targetId", "wargaId",
              "createdAt"],
  // v0.1.0-beta (SCHEMA 15): updatedAt di UJUNG = aktivitas terakhir
  // polling (suara baru/berubah/ditutup) untuk menaikkan umpan.
  Poling: ["id", "pembuatId", "namaPembuat", "pertanyaan",
           "pilihanJson", "tutupPada", "status", "createdAt",
           "clientRef", "updatedAt"],
  SuaraPoling: ["id", "polingId", "wargaId", "pilihanIndex",
                "createdAt", "updatedAt"]
};
// Kolom yang wajib ditulis sebagai teks (angka 0 di depan tidak boleh hilang).
// Cache per eksekusi (direset tiap doGet/doPost/setup): satu request
// tidak membuka/memformat ulang sheet yang sama berkali-kali.
var DB_CACHE = null;
var ROWS_CACHE = {};
var JABATAN_CACHE = null;
var HAK_CACHE = {};
function resetRequestCache_() {
  DB_CACHE = null; ROWS_CACHE = {}; JABATAN_CACHE = null; HAK_CACHE = {};
}
function props_() {
  try { return PropertiesService.getScriptProperties(); } catch (e) { return null; }
}
function propGet_(k) { var p = props_(); return p ? p.getProperty(k) : null; }
function propSet_(k, v) { var p = props_(); if (p) p.setProperty(k, v); }
function cache_() {
  try { return CacheService.getScriptCache(); } catch (e) { return null; }
}
var BOOTSTRAP_CACHE_KEY = "bootstrap_" + SERVER_VERSION;
function invalidateBootstrap_() {
  var c = cache_(); if (c) c.remove(BOOTSTRAP_CACHE_KEY);
}

var TEXT_COLUMNS = ["hp", "noRumah", "value", "pinHash", "pinSalt", "token",
                    "tokenHash", "status", "jenis", "periodeKey",
                    "clientRef", "resetPinClientRef", "changePinClientRef",
                    "buktiRef", "rtId", "jatuhTempo",
                    "jatuhTempoTanggal", "tanggalJanji", "model", "tanggalMulai",
                    "tanggalTarikDibuka", "tanggalSelesai", "pesertaMode", "qrKode",
                    "sumber", "tanggal", "jam", "kkIds", "pesertaKkIds",
                    "jenisFoto", "driveFileId", "url", "thumbnailUrl",
                    "mimeType", "keputusanClientRef", "statusClientRef",
                    "fotoDriveFileId", "fotoUrl", "fotoThumbnailUrl",
                    "fotoSesudahDriveFileId", "fotoSesudahUrl",
                    "fotoSesudahThumbnailUrl", "perProgramJson", "fotoProfilUrl",
                    "fotoProfilFileId", "fotoProfilClientRef", "fotoSampulUrl",
                    "fotoSampulFileId", "fotoSampulClientRef",
                    "mediaJenis", "mediaUrl", "mediaFileId", "periodeMulaiKey",
                    "labelPeriode",
                    "mediaThumbnailUrl", "targetJenis", "targetId",
                    "mediaTerhapusAt"];

/** Jalankan manual sekali (opsional) untuk membuat sheet + kolom. */
function setup() {
  resetRequestCache_();
  var db = ensureDatabase_(true); // setup manual = migrasi/format penuh
  Logger.log("WargaKu siap. Spreadsheet: " + db.ss.getUrl());
  Object.keys(SCHEMA).forEach(function (name) {
    Logger.log(name + ": " + SCHEMA[name].join(" | "));
  });
  return "OK";
}

function doGet(e) {
  resetRequestCache_();
  try {
    var action = (e && e.parameter && e.parameter.action) || "ping";
    if (action === "ping" || action === "bootstrap") {
      return json_(bootstrap_());
    }
    return json_({ status: "error", message: "Aksi tidak dikenal: " + action });
  } catch (err) {
    return json_(errorOut_(err));
  }
}
function errorOut_(err) {
  var out = { status: "error",
    message: String(err && err.message || err) };
  if (err && err.code) out.code = err.code;
  if (err && err.arsipTersedia) out.arsipTersedia = true;
  if (err && err.jumlahPembayaran !== undefined) {
    out.jumlahPembayaran = err.jumlahPembayaran;
  }
  if (err && err.penghalang) out.penghalang = err.penghalang;
  return out;
}

// Aksi baca tidak perlu LockService (lock membuat request antre dan
// terasa lambat). kasBootstrap/tarikan termasuk tulis karena bisa
// membuat tagihan periode berjalan.
var WRITE_ACTIONS = {
  registerAdmin: 1, registerWarga: 1, login: 1, lupaPin: 1, logout: 1,
  changePin: 1, saveJabatan: 1, deleteJabatan: 1, updatePengaturan: 1,
  approveWarga: 1, rejectWarga: 1, nonaktifWarga: 1,
  updateWargaJabatan: 1, resetPin: 1, saveKK: 1, buatUlangQrKK: 1,
  saveMetodePembayaran: 1, registerPerangkat: 1, unregisterPerangkat: 1,
  kasBootstrap: 1, tarikan: 1, saveProgramIuran: 1, savePesertaIuran: 1,
  generateTagihan: 1, bayarTagihan: 1, verifikasiPembayaran: 1,
  koreksiPembayaran: 1, catatJanjiBayar: 1, buatSerahTerima: 1,
  konfirmasiSerahTerima: 1, kasPengeluaran: 1, kasTransferAntarProgram: 1,
  koreksiKasMutasi: 1,
  arsipProgramIuran: 1, aktifkanProgramIuran: 1, hapusProgramIuran: 1,
  saveProgramTabungan: 1, arsipProgramTabungan: 1,
  aktifkanProgramTabungan: 1, hapusProgramTabungan: 1,
  catatSetorTabungan: 1, ajukanSetorTabungan: 1,
  verifikasiSetorTabungan: 1, ajukanTarikTabungan: 1,
  catatTarikTabungan: 1, putuskanTarikTabungan: 1, koreksiTabungan: 1,
  saveRondaRegu: 1, saveRondaPengecualian: 1, batalPengecualianRonda: 1, ajukanIzinRonda: 1,
  putuskanIzinRonda: 1, catatKehadiranRonda: 1, saveKegiatan: 1,
  arsipKegiatan: 1, responKegiatan: 1, catatKehadiranKegiatan: 1,
  uploadFotoKegiatan: 1, putuskanFotoKegiatan: 1, hapusFotoKegiatan: 1,
  // v0.1.0-beta; tagihanWarga termasuk tulis karena memastikan tagihan
  // periode berjalan ada (seperti kasBootstrap).
  saveJimpitanPengaturan: 1, saveKetuaRegu: 1, saveJimpitanSesi: 1,
  konfirmasiJimpitan: 1, ajukanPenggantiJabatan: 1,
  putuskanPenggantiJabatan: 1, tagihanWarga: 1, bayarPertemuan: 1,
  savePencocokanTabungan: 1, saveKategoriLaporan: 1,
  buatLaporanLingkungan: 1, ubahStatusLaporan: 1,
  hapusLaporanLingkungan: 1, // v0.1.0-beta hapus riwayat oleh pengurus
  tambahKomentarLaporan: 1, hapusKomentarLaporan: 1, // v0.1.0-beta
  toggleSukaUmpan: 1, // v0.1.0-beta
  buatPoling: 1, pilihPoling: 1, tutupPoling: 1, hapusPoling: 1,
  unggahFotoProfil: 1, hapusFotoProfil: 1, // v0.1.0-beta foto profil
  unggahFotoSampul: 1, hapusFotoSampul: 1, // v0.1.0-beta foto sampul
  buatStatusWarga: 1, hapusStatusWarga: 1, // v0.1.0-beta status warga
  pasangTriggerHarianWargaKu: 1, bersihkanMediaKedaluwarsa: 1,
  arsipPeriode: 1,
  // v0.1.0-beta relay push
  saveRelayPengaturan: 1, tesNotifikasiRelay: 1,
  kirimPengingatRonda: 1
};
function doPost(e) {
  resetRequestCache_();
  var req = {};
  try {
    req = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return json_({ status: "error", message: "Permintaan tidak valid" });
  }
  var lock = null;
  try {
    if (WRITE_ACTIONS[String(req.action || "")]) {
      lock = LockService.getScriptLock();
      lock.waitLock(30000);
    }
    return json_(handle_(req));
  } catch (err) {
    return json_(errorOut_(err));
  } finally {
    if (lock) lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

var AKTOR_REQUEST_ = null;
function handle_(req) {
  AKTOR_REQUEST_ = null;
  var action = String(req.action || "");
  switch (action) {
    case "ping": case "bootstrap": return bootstrap_();
    case "registerAdmin": return registerAdmin_(req);
    case "registerWarga": return registerWarga_(req);
    case "login": return login_(req);
    case "lupaPin": return lupaPin_(req);
  }
  // Semua aksi di bawah wajib sesi login warga aktif.
  var me = requireSession_(req);
  AKTOR_REQUEST_ = me;
  // PIN sementara hasil reset WAJIB diganti dulu: selain melihat
  // profil sendiri, mengganti PIN, dan keluar, semua aksi ditolak
  // server (bukan hanya disembunyikan di aplikasi).
  if (String(me.mustSetPin) === "1" &&
      ["me", "changePin", "logout", "registerPerangkat",
       "unregisterPerangkat"].indexOf(action) < 0) {
    var errPin = new Error("Anda wajib mengganti PIN sementara " +
      "dulu sebelum memakai aplikasi.");
    errPin.code = "MUST_SET_PIN";
    throw errPin;
  }
  // v0.1.0-beta cadangan pembersihan media kedaluwarsa (foto laporan
  // 90 hari, status/video 30 hari) saat permintaan
  // masuk (throttle 6 jam, best-effort tidak menggagalkan aksi).
  if (action !== "bersihkanMediaKedaluwarsa") {
    try { bersihkanMediaKedaluwarsa_(false); } catch (e) {}
  }
  switch (action) {
    case "logout": return logout_(req, me);
    case "me": return { status: "ok", profile: profile_(me), wilayah: wilayah_() };
    case "dashboard": return dashboard_(me);
    case "berandaBootstrap": return berandaBootstrap_(me);
    case "lainnyaBootstrap": return lainnyaBootstrap_(me);
    case "changePin": return changePin_(req, me);
    case "listPengurus": return listPengurus_(me);
    case "listJabatan": return { status: "ok", jabatan: listJabatan_() };
    case "saveJabatan": return saveJabatan_(req, me);
    case "deleteJabatan": return deleteJabatan_(req, me);
    case "updatePengaturan": return updatePengaturan_(req, me);
    case "listWarga": return listWarga_(me);
    case "wargaBootstrap": return wargaBootstrap_(me);
    case "approveWarga": return setStatusWarga_(req, me, "aktif");
    case "rejectWarga": return setStatusWarga_(req, me, "ditolak");
    case "nonaktifWarga": return setStatusWarga_(req, me, "nonaktif");
    case "updateWargaJabatan": return updateWargaJabatan_(req, me);
    case "resetPin": return resetPin_(req, me);
    case "listKK": return listKK_(me);
    case "saveKK": return saveKK_(req, me);
    case "buatUlangQrKK": return buatUlangQrKK_(req, me);
    case "validasiQrKK": return validasiQrKK_(req, me);
    case "listMetodePembayaran": return listMetodePembayaran_(me);
    case "saveMetodePembayaran": return saveMetodePembayaran_(req, me);
    case "registerPerangkat": return registerPerangkat_(req, me);
    case "unregisterPerangkat": return unregisterPerangkat_(req, me);
    // Tahap 2: Kas / Iuran / Tarikan
    case "kasBootstrap": return kasBootstrap_(me);
    case "kasRiwayat": return kasRiwayat_(req, me);
    case "saveProgramIuran": return saveProgramIuran_(req, me);
    case "arsipProgramIuran": return arsipProgramIuran_(req, me);
    case "aktifkanProgramIuran": return aktifkanProgramIuran_(req, me);
    case "hapusProgramIuran": return hapusProgramIuran_(req, me);
    case "getPesertaIuran": return getPesertaIuran_(req, me);
    case "savePesertaIuran": return savePesertaIuran_(req, me);
    case "generateTagihan": return generateTagihanAction_(req, me);
    case "listTagihan": return listTagihan_(req, me);
    case "bayarTagihan": return bayarTagihan_(req, me);
    case "verifikasiPembayaran": return verifikasiPembayaran_(req, me);
    case "koreksiPembayaran": return koreksiPembayaran_(req, me);
    case "listPembayaran": return listPembayaran_(req, me);
    case "tarikan": return tarikan_(req, me);
    case "catatJanjiBayar": return catatJanjiBayar_(req, me);
    case "buatSerahTerima": return buatSerahTerima_(req, me);
    case "konfirmasiSerahTerima": return konfirmasiSerahTerima_(req, me);
    case "kasPengeluaran": return kasPengeluaran_(req, me);
    case "koreksiKasMutasi": return koreksiKasMutasi_(req, me);
    case "kasTransferAntarProgram": return kasTransferAntarProgram_(req, me);
    case "kasLaporan": requireHak_(me, "kelola_kas");
      return { status: "ok", laporan: kasLaporan_() };
    case "laporanKasPdf": return laporanKasPdf_(req, me);
    case "laporanTabunganPdf": return laporanTabunganPdf_(req, me);
    // Tahap 3: Tabungan Warga
    case "tabunganBootstrap": return tabunganBootstrap_(me);
    case "saveProgramTabungan": return saveProgramTabungan_(req, me);
    case "arsipProgramTabungan": return ubahStatusProgramTabungan_(req, me, false);
    case "aktifkanProgramTabungan": return ubahStatusProgramTabungan_(req, me, true);
    case "hapusProgramTabungan": return hapusProgramTabungan_(req, me);
    case "catatSetorTabungan": return catatSetorTabungan_(req, me);
    case "ajukanSetorTabungan": return ajukanSetorTabungan_(req, me);
    case "verifikasiSetorTabungan": return verifikasiSetorTabungan_(req, me);
    case "ajukanTarikTabungan": return ajukanTarikTabungan_(req, me);
    case "catatTarikTabungan": return catatTarikTabungan_(req, me);
    case "putuskanTarikTabungan": return putuskanTarikTabungan_(req, me);
    case "koreksiTabungan": return koreksiTabungan_(req, me);
    // Tahap 4: Ronda + Kegiatan + Foto Kegiatan
    case "kegiatanBootstrap": return kegiatanBootstrap_(me);
    case "saveRondaRegu": return saveRondaRegu_(req, me);
    case "saveRondaPengecualian": return saveRondaPengecualian_(req, me);
    case "batalPengecualianRonda": return batalPengecualianRonda_(req, me);
    case "ajukanIzinRonda": return ajukanIzinRonda_(req, me);
    case "putuskanIzinRonda": return putuskanIzinRonda_(req, me);
    case "catatKehadiranRonda": return catatKehadiranRonda_(req, me);
    case "saveKegiatan": return saveKegiatan_(req, me);
    case "arsipKegiatan": return arsipKegiatan_(req, me);
    case "responKegiatan": return responKegiatan_(req, me);
    case "catatKehadiranKegiatan": return catatKehadiranKegiatan_(req, me);
    case "uploadFotoKegiatan": return uploadFotoKegiatan_(req, me);
    case "putuskanFotoKegiatan": return putuskanFotoKegiatan_(req, me);
    case "hapusFotoKegiatan": return hapusFotoKegiatan_(req, me);
    // v0.1.0-beta: Jimpitan + Pengganti Jabatan + Bayar Pertemuan +
    // Pencocokan Tabungan + Laporan Lingkungan
    case "saveJimpitanPengaturan": return saveJimpitanPengaturan_(req, me);
    case "saveKetuaRegu": return saveKetuaRegu_(req, me);
    case "saveJimpitanSesi": return saveJimpitanSesi_(req, me);
    case "konfirmasiJimpitan": return konfirmasiJimpitan_(req, me);
    case "laporanJimpitanPdf": return laporanJimpitanPdf_(req, me);
    case "ajukanPenggantiJabatan": return ajukanPenggantiJabatan_(req, me);
    case "putuskanPenggantiJabatan":
      return putuskanPenggantiJabatan_(req, me);
    case "tagihanWarga": return tagihanWarga_(req, me);
    case "bayarPertemuan": return bayarPertemuan_(req, me);
    case "savePencocokanTabungan": return savePencocokanTabungan_(req, me);
    case "saveKategoriLaporan": return saveKategoriLaporan_(req, me);
    case "laporanBootstrap": return laporanBootstrap_(me);
    case "buatLaporanLingkungan": return buatLaporanLingkungan_(req, me);
    case "ubahStatusLaporan": return ubahStatusLaporan_(req, me);
    case "hapusLaporanLingkungan":
      return hapusLaporanLingkungan_(req, me);
    case "tambahKomentarLaporan":
      return tambahKomentarLaporan_(req, me);
    case "hapusKomentarLaporan":
      return hapusKomentarLaporan_(req, me);
    case "toggleSukaUmpan": return toggleSukaUmpan_(req, me);
    case "buatPoling": return buatPoling_(req, me);
    case "pilihPoling": return pilihPoling_(req, me);
    case "tutupPoling": return tutupPoling_(req, me);
    case "hapusPoling": return hapusPoling_(req, me);
    case "unggahFotoProfil": return unggahFotoProfil_(req, me);
    case "hapusFotoProfil": return hapusFotoProfil_(req, me);
    case "unggahFotoSampul": return unggahFotoSampul_(req, me);
    case "hapusFotoSampul": return hapusFotoSampul_(req, me);
    case "buatStatusWarga": return buatStatusWarga_(req, me);
    case "hapusStatusWarga": return hapusStatusWarga_(req, me);
    case "pasangTriggerHarianWargaKu":
      return pasangTriggerHarianWargaKu_(req, me);
    case "bersihkanMediaKedaluwarsa":
      return bersihkanMediaKedaluwarsaAction_(req, me);
    case "arsipPeriode": return arsipPeriode_(req, me);
    // v0.1.0-beta: relay push terpusat
    case "saveRelayPengaturan": return saveRelayPengaturan_(req, me);
    case "statusRelay": return statusRelay_(me);
    case "tesNotifikasiRelay": return tesNotifikasiRelay_(req, me);
    case "kirimPengingatRonda": return kirimPengingatRonda_(req, me);
  }
  return { status: "error", message: "Aksi tidak dikenal: " + action };
}

/* ---------------- database helpers ---------------- */

function ensureDatabase_(force) {
  if (DB_CACHE && !force) return DB_CACHE;
  if (!force && propGet_("SCHEMA_VERSION") === SCHEMA_VERSION &&
      propGet_("RT_ID")) {
    // Fast-path: skema sudah termigrasi. Sheet dibuka malas (lazy)
    // hanya yang dibutuhkan aksi ini, tanpa format/seed apa pun.
    DB_CACHE = { ss: SpreadsheetApp.getActiveSpreadsheet(), sheets: {} };
    return DB_CACHE;
  }
  return migrateDatabase_();
}

function migrateDatabase_() {
  // Jalan SEKALI saat setup() manual atau SCHEMA_VERSION berubah
  // (termasuk upgrade versi -> v0.1.0-beta: request pertama sesudah deploy
  // menjalankan ini, request berikutnya fast-path). Data lama utuh.
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = {};
  Object.keys(SCHEMA).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var headers = SCHEMA[name];
    var first = sh.getRange(1, 1, 1, headers.length).getValues()[0];
    if (String(first[0] || "") !== headers[0]) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.setFrozenRows(1);
    } else {
      headers.forEach(function (h, i) {
        if (String(first[i] || "") !== h) {
          sh.getRange(1, i + 1).setValue(h);
        }
      });
    }
    sh.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    headers.forEach(function (h, i) {
      if (TEXT_COLUMNS.indexOf(h) >= 0) {
        sh.getRange(1, i + 1, Math.max(sh.getMaxRows(), 2), 1)
          .setNumberFormat("@");
      }
    });
    sheets[name] = sh;
  });
  DB_CACHE = { ss: ss, sheets: sheets };
  seedDefaults_(sheets);
  gabungMetodePembayaranLama_();
  ensureRtId_(sheets);
  ensureQrKodeKK_(); // v0.1.0-beta: KK lama dapat kode QR, idempoten
  propSet_("SCHEMA_VERSION", SCHEMA_VERSION);
  invalidateBootstrap_();
  return DB_CACHE;
}

function sheet_(name) {
  var db = ensureDatabase_();
  if (!db.sheets[name]) {
    var sh = db.ss.getSheetByName(name);
    if (!sh) { // sheet terhapus manual: migrasi ulang sekali
      db = migrateDatabase_();
      sh = db.sheets[name];
    }
    db.sheets[name] = sh;
  }
  return db.sheets[name];
}

function tulisBlok_(sh, rowsArray) {
  if (!rowsArray.length) return;
  sh.getRange(sh.getLastRow() + 1, 1, rowsArray.length, rowsArray[0].length)
    .setValues(rowsArray);
}

function seedDefaults_(sheets) {
  var now = nowIso_();
  if (sheets.Pengaturan.getLastRow() < 2) {
    tulisBlok_(sheets.Pengaturan, [
      ["namaWilayah", "RT (belum diatur)"], ["namaSatuan", "RT"],
      ["nomorSatuan", ""], ["namaInduk", "RW"], ["nomorInduk", ""],
      ["desaKelurahan", ""], ["kecamatan", ""], ["kabupatenKota", ""],
      ["logoUrl", ""], ["warnaTema", "#15803d"]
    ].map(function (kv) { return [kv[0], kv[1], now, "sistem"]; }));
  }
  if (sheets.Jabatan.getLastRow() < 2) {
    // v0.1.0-beta (keputusan Portal): jabatan bawaan HANYA Ketua RT
    // dengan semua hak. Bendahara/Sekretaris/dll dibuat sendiri
    // oleh pengurus sesuai kebutuhan RT. Jenis iuran/tabungan
    // juga tidak pernah di-seed.
    tulisBlok_(sheets.Jabatan, [
      [uid_(), "Ketua RT", JSON.stringify(HAK_AKSES), 1, "1",
       now, now, ""]
    ]);
  } else {
    renameJabatanKetuaRt_(sheets, now);
  }
  if (sheets.MetodePembayaran.getLastRow() < 2) {
    // v0.1.0-beta: metode bayar cukup dua. Tunai aktif sebagai bawaan;
    // Transfer NONAKTIF sampai pengurus RT mengaktifkannya dan mengisi
    // detailnya (rekening/QRIS/e-wallet ditulis di detail Transfer).
    tulisBlok_(sheets.MetodePembayaran,
      [["Tunai", "tunai", "1", "Dibayar tunai ke petugas/bendahara"],
       ["Transfer", "transfer", "0", ""]].map(function (m, i) {
        return [uid_(), m[0], m[1], m[2], m[3], i + 1, now, now, ""];
      }));
  }
  // v0.1.0-beta: kategori laporan lingkungan bawaan + pengaturan jimpitan
  // nonaktif. Hanya bila sheet masih kosong (migrasi/setup ulang
  // tidak mendobel dan tidak menimpa pilihan pengurus).
  if (sheets.KategoriLaporan &&
      sheets.KategoriLaporan.getLastRow() < 2) {
    tulisBlok_(sheets.KategoriLaporan,
      ["Jalan rusak", "Lampu mati", "Saluran mampet", "Sampah",
       "Pohon tumbang", "Keamanan", "Lainnya"].map(function (nama, i) {
        return [uid_(), nama, "1", i + 1, now, now, ""];
      }));
  }
  if (sheets.JimpitanPengaturan &&
      sheets.JimpitanPengaturan.getLastRow() < 2) {
    tulisBlok_(sheets.JimpitanPengaturan,
      [[uid_(), "0", 0, "", now, "sistem", ""]]);
  }
  ROWS_CACHE = {}; JABATAN_CACHE = null; HAK_CACHE = {};
}

// Migrasi jabatan Ketua RT (SCHEMA 17, idempoten): RT lama yang
// jabatan terkuncinya bernama "Admin Utama" di-rename menjadi
// "Ketua RT" — id tetap, pemegang tetap, hak dipastikan penuh.
// Jabatan lama lain (Bendahara dll) TIDAK dihapus otomatis karena
// mungkin sudah dipakai. Bila "Ketua RT" buatan pengurus sudah ada
// berdampingan dengan "Admin Utama", pemegang Admin Utama
// dipindahkan ke Ketua RT yang ada lalu baris lama dinonaktifkan
// agar tidak ada dua jabatan ketua.
function renameJabatanKetuaRt_(sheets, now) {
  var sh = sheets.Jabatan;
  var last = sh.getLastRow();
  if (last < 2) return;
  var headers = SCHEMA.Jabatan;
  var col = {};
  headers.forEach(function (h, i) { col[h] = i; });
  var rows = sh.getRange(2, 1, last - 1, headers.length).getValues();
  var lamaIdx = -1, ketuaIdx = -1;
  rows.forEach(function (r, i) {
    if (String(r[col.aktif]) !== "1") return;
    if (String(r[col.nama]) === "Admin Utama") lamaIdx = i;
    if (String(r[col.nama]) === "Ketua RT") ketuaIdx = i;
  });
  if (lamaIdx < 0) return;
  if (ketuaIdx < 0) {
    sh.getRange(lamaIdx + 2, col.nama + 1).setValue("Ketua RT");
    sh.getRange(lamaIdx + 2, col.hakAkses + 1)
      .setValue(JSON.stringify(HAK_AKSES));
    sh.getRange(lamaIdx + 2, col.updatedAt + 1).setValue(now);
    return;
  }
  var idLama = String(rows[lamaIdx][col.id]);
  var idKetua = String(rows[ketuaIdx][col.id]);
  sh.getRange(ketuaIdx + 2, col.hakAkses + 1)
    .setValue(JSON.stringify(HAK_AKSES));
  var shW = sheets.Warga;
  if (shW && shW.getLastRow() >= 2) {
    var wHeaders = SCHEMA.Warga;
    var wCol = wHeaders.indexOf("jabatanIds");
    var wRows = shW.getRange(2, 1, shW.getLastRow() - 1,
      wHeaders.length).getValues();
    wRows.forEach(function (r, i) {
      var ids = parseJsonArray_(r[wCol]);
      if (ids.indexOf(idLama) < 0) return;
      ids = ids.filter(function (id) { return id !== idLama; });
      if (ids.indexOf(idKetua) < 0) ids.push(idKetua);
      shW.getRange(i + 2, wCol + 1).setValue(JSON.stringify(ids));
    });
  }
  sh.getRange(lamaIdx + 2, col.aktif + 1).setValue("0");
  sh.getRange(lamaIdx + 2, col.updatedAt + 1).setValue(now);
}

// Migrasi v0.1.0-beta (SCHEMA 5, sekali jalan + idempoten bila setup()
// diulang): metode QRIS/e-wallet lama digabung ke Transfer — aktif
// bila salah satunya aktif, detail tidak kosong digabung berlabel ke
// detail Transfer (tidak hilang, tidak dobel), baris lama dihapus,
// ProgramIuran.metodeIds diarahkan ke Transfer. Pembayaran historis
// TIDAK diubah (metodeJenis qris/ewallet tetap; aplikasi melabelinya
// "Transfer (QRIS)" / "Transfer (E-Wallet)"). Tunai/Transfer yang
// belum ada dibuatkan agar selalu ada tepat dua metode bawaan.
function gabungMetodePembayaranLama_() {
  var metode = rows_("MetodePembayaran");
  var tunai = metode.filter(function (m) {
    return String(m.jenis) === "tunai"; })[0] || null;
  var transfer = metode.filter(function (m) {
    return String(m.jenis) === "transfer"; })[0] || null;
  var lama = metode.filter(function (m) {
    return String(m.jenis) === "qris" || String(m.jenis) === "ewallet";
  });
  var now = nowIso_();
  var detail = transfer ? String(transfer.detail || "").trim() : "";
  lama.forEach(function (m) {
    var d = String(m.detail || "").trim();
    if (!d || detail.indexOf(d) >= 0) return; // kosong / sudah tergabung
    var label = String(m.nama || "").trim() ||
      (String(m.jenis) === "qris" ? "QRIS" : "E-Wallet");
    var berlabel = d.indexOf(label + ":") === 0 ? d : label + ": " + d;
    detail = detail ? detail + "\n" + berlabel : berlabel;
  });
  var transferAktif = !!(transfer && String(transfer.aktif) === "1") ||
    lama.some(function (m) { return String(m.aktif) === "1"; });
  if (!tunai) {
    append_("MetodePembayaran", { id: uid_(), nama: "Tunai",
      jenis: "tunai", aktif: "1",
      detail: "Dibayar tunai ke petugas/bendahara", urutan: 1,
      createdAt: now, updatedAt: now, clientRef: "" });
  }
  if (!transfer) {
    transfer = { id: uid_(), nama: "Transfer", jenis: "transfer",
      aktif: transferAktif ? "1" : "0", detail: detail, urutan: 2,
      createdAt: now, updatedAt: now, clientRef: "" };
    append_("MetodePembayaran", transfer);
  } else {
    var patch = {};
    if (String(transfer.nama || "") === "Transfer Bank") {
      patch.nama = "Transfer";
    }
    if (transferAktif && String(transfer.aktif) !== "1") patch.aktif = "1";
    if (detail !== String(transfer.detail || "").trim()) {
      patch.detail = detail;
    }
    if (Object.keys(patch).length) {
      patch.updatedAt = now;
      updateRow_("MetodePembayaran", transfer.id, patch);
    }
  }
  if (!lama.length) return;
  var lamaIds = {};
  lama.forEach(function (m) { lamaIds[m.id] = true; });
  var patchProgram = {};
  rows_("ProgramIuran").forEach(function (p) {
    var ids = parseJsonArray_(p.metodeIds);
    if (!ids.some(function (id) { return lamaIds[id]; })) return;
    var hasil = [];
    ids.forEach(function (id) {
      var baru = lamaIds[id] ? transfer.id : id;
      if (hasil.indexOf(baru) < 0) hasil.push(baru);
    });
    patchProgram[p.id] = { metodeIds: JSON.stringify(hasil),
                           updatedAt: now };
  });
  batchPatchByIds_("ProgramIuran", patchProgram);
  deleteRowsByIds_("MetodePembayaran",
    lama.map(function (m) { return m.id; }));
}

function rows_(sheetName) {
  if (ROWS_CACHE[sheetName]) return ROWS_CACHE[sheetName];
  var sh = sheet_(sheetName);
  var headers = SCHEMA[sheetName];
  var last = sh.getLastRow();
  var hasil = [];
  if (last >= 2) {
    hasil = sh.getRange(2, 1, last - 1, headers.length).getValues()
      .filter(function (r) { return String(r[0] || "") !== ""; })
      .map(function (r) {
        var o = {};
        headers.forEach(function (h, i) { o[h] = r[i]; });
        return o;
      });
  }
  ROWS_CACHE[sheetName] = hasil;
  return hasil;
}

function invalidateRows_(sheetName) {
  delete ROWS_CACHE[sheetName];
  if (sheetName === "Jabatan") { JABATAN_CACHE = null; HAK_CACHE = {}; }
}

function colLetter_(n) { // 1 -> A
  var s = "";
  while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}
function formatTeksSel_(sh, sheetName, rowNum, patchKeys) {
  // Format teks hanya sel baris ini (kolom HP dll. agar 0 di depan utuh),
  // satu panggilan RangeList, bukan seluruh kolom tiap request.
  var headers = SCHEMA[sheetName];
  var a1 = [];
  headers.forEach(function (h, i) {
    if (TEXT_COLUMNS.indexOf(h) >= 0 &&
        (!patchKeys || patchKeys.indexOf(h) >= 0)) {
      a1.push(colLetter_(i + 1) + rowNum);
    }
  });
  if (a1.length && sh.getRangeList) sh.getRangeList(a1).setNumberFormat("@");
}

function append_(sheetName, obj) {
  var headers = SCHEMA[sheetName];
  var sh = sheet_(sheetName);
  var rowNum = sh.getLastRow() + 1;
  formatTeksSel_(sh, sheetName, rowNum, null);
  sh.getRange(rowNum, 1, 1, headers.length).setValues([headers.map(function (h) {
    var v = obj[h];
    return v === undefined || v === null ? "" : v;
  })]);
  invalidateRows_(sheetName);
  return obj;
}

function appendMany_(sheetName, objs) {
  if (!objs.length) return objs;
  var headers = SCHEMA[sheetName];
  var sh = sheet_(sheetName);
  var start = sh.getLastRow() + 1;
  headers.forEach(function (h, i) {
    if (TEXT_COLUMNS.indexOf(h) >= 0) {
      sh.getRange(start, i + 1, objs.length, 1).setNumberFormat("@");
    }
  });
  sh.getRange(start, 1, objs.length, headers.length).setValues(
    objs.map(function (obj) {
      return headers.map(function (h) {
        var v = obj[h];
        return v === undefined || v === null ? "" : v;
      });
    }));
  invalidateRows_(sheetName);
  return objs;
}

function updateRow_(sheetName, idValue, patch) {
  var sh = sheet_(sheetName);
  var headers = SCHEMA[sheetName];
  var last = sh.getLastRow();
  if (last < 2) return false;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(idValue)) {
      var rowNum = i + 2;
      var row = sh.getRange(rowNum, 1, 1, headers.length).getValues()[0];
      Object.keys(patch).forEach(function (k) {
        var col = headers.indexOf(k);
        if (col >= 0) row[col] = patch[k];
      });
      formatTeksSel_(sh, sheetName, rowNum, Object.keys(patch));
      sh.getRange(rowNum, 1, 1, headers.length).setValues([row]);
      invalidateRows_(sheetName);
      return true;
    }
  }
  return false;
}

// Patch banyak baris sekaligus: satu baca+tulis per kolom yang diubah,
// bukan setValue per sel per baris. patchById: {id: patch, ...}
function batchPatchByIds_(sheetName, patchById) {
  var ids = Object.keys(patchById);
  if (!ids.length) return;
  var sh = sheet_(sheetName);
  var headers = SCHEMA[sheetName];
  var last = sh.getLastRow();
  if (last < 2) return;
  var idCol = sh.getRange(2, 1, last - 1, 1).getValues();
  var rowOf = {};
  idCol.forEach(function (r, i) { rowOf[String(r[0])] = i; });
  var keys = {};
  ids.forEach(function (id) {
    Object.keys(patchById[id]).forEach(function (k) { keys[k] = true; });
  });
  Object.keys(keys).forEach(function (k) {
    var col = headers.indexOf(k);
    if (col < 0) return;
    var vals = sh.getRange(2, col + 1, last - 1, 1).getValues();
    ids.forEach(function (id) {
      var i = rowOf[String(id)];
      if (i !== undefined && patchById[id][k] !== undefined) {
        vals[i][0] = patchById[id][k];
      }
    });
    if (TEXT_COLUMNS.indexOf(k) >= 0) {
      sh.getRange(2, col + 1, last - 1, 1).setNumberFormat("@");
    }
    sh.getRange(2, col + 1, last - 1, 1).setValues(vals);
  });
  invalidateRows_(sheetName);
}

// clientRef: penanda unik per percobaan kirim dari aplikasi (dobel-klik /
// retry jaringan memakai ref yang sama). Request kedua dengan ref sama
// mengembalikan data yang sudah terbuat, tanpa baris/audit/mutasi baru.
function clientRef_(req) { return String((req && req.clientRef) || "").trim(); }
function cariByClientRef_(sheetName, ref) {
  if (!ref) return null;
  var cocok = rows_(sheetName).filter(function (r) {
    return String(r.clientRef || "") === ref;
  });
  if (!cocok.length) return null;
  var me = AKTOR_REQUEST_;
  if (!me) {
    // Tanpa sesi (mis. daftar warga): hanya baris Warga yang boleh
    // dikenali, dan pemanggil tetap memverifikasi HP+PIN untuk token.
    return sheetName === "Warga" ? cocok[0] : null;
  }
  var kolomPemilik = ["wargaId", "pembuatId", "pelaporWargaId",
    "dicatatOlehId", "actorId", "createdBy", "updatedBy",
    "diunggahOlehId", "ketuaWargaId", "pengajuId",
    "diajukanOlehId", "petugasId"];
  var milikSaya = cocok.filter(function (r) {
    var adaPemilik = false;
    for (var i = 0; i < kolomPemilik.length; i++) {
      var nilai = String(r[kolomPemilik[i]] || "");
      if (nilai) {
        adaPemilik = true;
        if (nilai === String(me.id)) return true;
      }
    }
    if (r.kkId && me.kkId && String(r.kkId) === String(me.kkId)) {
      return true;
    }
    // Baris bersama tanpa pemilik (program/jabatan/metode/kegiatan)
    // hanya dikenali untuk pengurus yang memang boleh mengelola;
    // warga biasa tidak mendapat sukses palsu dari ref orang lain.
    if (!adaPemilik && !r.kkId) {
      return isAdminUtama_(me) || parseJsonArray_(me.jabatanIds).length > 0;
    }
    return false;
  });
  return milikSaya[0] || null;
}
function deleteRowsByIds_(sheetName, ids) {
  if (!ids.length) return 0;
  var sh = sheet_(sheetName);
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var mau = {};
  ids.forEach(function (id) { mau[String(id)] = true; });
  var idCol = sh.getRange(2, 1, last - 1, 1).getValues();
  var terhapus = 0;
  for (var i = idCol.length - 1; i >= 0; i--) {
    if (mau[String(idCol[i][0])]) { sh.deleteRow(i + 2); terhapus++; }
  }
  if (terhapus) invalidateRows_(sheetName);
  return terhapus;
}

function audit_(actor, action, target, detail) {
  append_("Audit", {
    id: uid_(), timestamp: nowIso_(),
    actorId: actor ? actor.id : "", actorName: actor ? actor.nama : "sistem",
    action: action, target: target || "", detail: detail || ""
  });
}

/* ---------------- util ---------------- */

function uid_() { return Utilities.getUuid(); }
function nowIso_() { return new Date().toISOString(); }

function sha256Hex_(s) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    var v = b < 0 ? b + 256 : b;
    return ("0" + v.toString(16)).slice(-2);
  }).join("");
}

function normalizeHp_(hp) {
  var s = String(hp || "").replace(/[\s\-\.()]/g, "");
  if (s.indexOf("+62") === 0) s = "0" + s.slice(3);
  else if (s.indexOf("62") === 0 && s.length > 10) s = "0" + s.slice(2);
  return s;
}
function validHp_(hp) { return /^08\d{8,13}$/.test(hp); }
function validPin_(pin) { return /^\d{4,6}$/.test(String(pin || "")); }

function hashPin_(salt, pin) { return sha256Hex_(salt + ":" + pin); }
var PIN_KDF_ITERASI = 5000;
function buatHashPin_(pin) {
  var salt = uid_();
  var h = sha256Hex_(salt + ":" + String(pin || ""));
  for (var i = 1; i < PIN_KDF_ITERASI; i++) {
    h = sha256Hex_(h + ":" + salt);
  }
  return { pinHash: h,
           pinSalt: "v2$" + PIN_KDF_ITERASI + "$" + salt };
}
function pinCocok_(warga, pin) {
  if (!warga || !warga.pinHash) return false;
  var salt = String(warga.pinSalt || "");
  var h;
  if (salt.indexOf("v2$") === 0) {
    var bagian = salt.split("$");
    var iterasi = Math.min(Math.max(Number(bagian[1]) || 1, 1), 50000);
    var garam = bagian.slice(2).join("$");
    h = sha256Hex_(garam + ":" + String(pin || ""));
    for (var i = 1; i < iterasi; i++) h = sha256Hex_(h + ":" + garam);
  } else { // hash lama sebelum KDF: tetap diterima
    h = hashPin_(salt, String(pin || ""));
  }
  var target = String(warga.pinHash || "");
  if (h.length !== target.length) return false;
  var beda = 0;
  for (var j = 0; j < h.length; j++) {
    beda |= h.charCodeAt(j) ^ target.charCodeAt(j);
  }
  return beda === 0;
}
function pinHashPerluUpgrade_(warga) {
  return String((warga && warga.pinSalt) || "").indexOf("v2$") !== 0;
}

function parseJsonArray_(s) {
  try { var v = JSON.parse(s || "[]"); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}

function pengaturanMap_() {
  var map = {};
  rows_("Pengaturan").forEach(function (r) { map[r.key] = String(r.value || ""); });
  return map;
}

function wilayahDariMap_(p) {
  return {
    namaWilayah: p.namaWilayah || "RT (belum diatur)",
    namaSatuan: p.namaSatuan || "RT", nomorSatuan: p.nomorSatuan || "",
    namaInduk: p.namaInduk || "", nomorInduk: p.nomorInduk || "",
    desaKelurahan: p.desaKelurahan || "", kecamatan: p.kecamatan || "",
    kabupatenKota: p.kabupatenKota || "", logoUrl: p.logoUrl || "",
    warnaTema: p.warnaTema || "#15803d"
  };
}
function wilayah_() { return wilayahDariMap_(pengaturanMap_()); }

function bootstrap_() {
  // Cache 10 menit: ping berulang tidak membuka spreadsheet sama sekali.
  // Diinvalidasi saat pengaturan/admin berubah (lihat invalidateBootstrap_).
  var c = cache_();
  if (c) {
    var hit = c.get(BOOTSTRAP_CACHE_KEY);
    if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  }
  ensureDatabase_(); // migrasi sekali bila versi skema berubah
  var p = pengaturanMap_();
  var rt = propGet_("RT_ID") || p.rtId || "";
  if (rt && !propGet_("RT_ID")) propSet_("RT_ID", rt);
  // hasAdmin: baca 2 kolom Warga saja (status + isAdminUtama).
  var sh = sheet_("Warga");
  var last = sh.getLastRow();
  var hasAdmin = false;
  if (last >= 2) {
    hasAdmin = sh.getRange(2, 8, last - 1, 2).getValues().some(function (r) {
      return r[0] === "aktif" && String(r[1]) === "1";
    });
  }
  var hasil = {
    status: "ok", app: "WargaKu", serverVersion: SERVER_VERSION,
    wilayah: wilayahDariMap_(p), hasAdmin: hasAdmin, rtId: rt,
    tahap: { kas: "aktif", tabungan: 3, ronda: 4, kegiatan: 4,
             jimpitan: "aktif", penggantiJabatan: "aktif",
             bayarPertemuan: "aktif", pencocokanTabungan: "aktif",
             laporan: "aktif", statusWarga: "aktif",
             umpanBeranda: "aktif", pushPenerima: "aktif",
             pushRelay: "tersedia" }
  };
  if (c) c.put(BOOTSTRAP_CACHE_KEY, JSON.stringify(hasil), 600);
  return hasil;
}

/* ---------------- jabatan & hak akses ---------------- */

function listJabatan_() {
  if (JABATAN_CACHE) return JABATAN_CACHE;
  JABATAN_CACHE = rows_("Jabatan")
    .filter(function (j) { return String(j.aktif) === "1"; })
    .sort(function (a, b) { return Number(a.urutan) - Number(b.urutan); })
    .map(function (j) {
      return { id: j.id, nama: j.nama, hakAkses: parseJsonArray_(j.hakAkses),
               urutan: Number(j.urutan) || 0 };
    });
  return JABATAN_CACHE;
}

function hakAksesWarga_(warga) {
  if (HAK_CACHE[warga.id]) return HAK_CACHE[warga.id];
  if (String(warga.isAdminUtama) === "1") {
    HAK_CACHE[warga.id] = HAK_AKSES.slice();
    return HAK_CACHE[warga.id];
  }
  var ids = parseJsonArray_(warga.jabatanIds);
  var hak = {};
  listJabatan_().forEach(function (j) {
    if (ids.indexOf(j.id) >= 0) {
      j.hakAkses.forEach(function (h) { hak[h] = true; });
    }
  });
  HAK_CACHE[warga.id] = Object.keys(hak);
  return HAK_CACHE[warga.id];
}

function requireHak_(me, hak) {
  if (hakAksesWarga_(me).indexOf(hak) < 0) {
    throw new Error("Anda tidak punya hak akses: " + hak);
  }
}

// Jabatan terkunci Ketua RT (dulu bernama Admin Utama; nama lama
// tetap dikenali sebelum migrasi rename berjalan).
function namaJabatanKetua_(nama) {
  return nama === "Ketua RT" || nama === "Admin Utama";
}
function jabatanKetuaRt_() {
  var daftar = listJabatan_();
  var j = daftar.filter(function (x) {
    return x.nama === "Ketua RT";
  })[0] || daftar.filter(function (x) {
    return x.nama === "Admin Utama";
  })[0];
  return j ? j.id : "";
}

function saveJabatan_(req, me) {
  requireHak_(me, "kelola_jabatan");
  var ref = clientRef_(req), existing = null;
  if (req.id) {
    existing = rows_("Jabatan").filter(function (j) {
      return j.id === req.id; })[0] || null;
    if (!existing) throw new Error("Jabatan tidak ditemukan");
    if (ref && String(existing.clientRef || "") === ref) {
      return { status: "ok", id: req.id, duplikat: true };
    }
  } else if (ref) {
    var lama = cariByClientRef_("Jabatan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true };
  }
  var nama = String(req.nama || "").trim();
  if (!nama) throw new Error("Nama jabatan wajib diisi");
  var hak = (req.hakAkses || []).filter(function (h) {
    return HAK_AKSES.indexOf(h) >= 0;
  });
  var now = nowIso_();
  if (existing && String(existing.aktif) !== "1") {
    // Jabatan sudah dihapus: jangan sukses palsu (baris tidak akan
    // pernah tampil lagi karena listJabatan menyaring aktif).
    throw new Error("Jabatan ini sudah dihapus; buat jabatan baru " +
      "bila masih diperlukan");
  }
  var namaKecil = nama.toLowerCase();
  var iniKetuaRt = !!(existing && namaJabatanKetua_(existing.nama));
  if ((namaKecil === "ketua rt" || namaKecil === "admin utama") &&
      !iniKetuaRt) {
    throw new Error("Nama Ketua RT khusus jabatan bawaan Ketua RT " +
      "dan tidak bisa dipakai jabatan lain");
  }
  if (namaKecil === "ketua" && !iniKetuaRt) {
    throw new Error("Nama jabatan \"Ketua\" membingungkan karena " +
      "mirip Ketua RT dan Ketua Regu Ronda. Pakai nama yang lebih " +
      "jelas, mis. Wakil Ketua RT atau Ketua Bidang Kegiatan. " +
      "Ketua Regu Ronda bukan jabatan dan tidak punya hak akses " +
      "administratif.");
  }
  var dobel = rows_("Jabatan").some(function (j) {
    return String(j.aktif) === "1" &&
      String(j.nama || "").trim().toLowerCase() === namaKecil &&
      (!existing || j.id !== existing.id);
  });
  if (dobel) {
    throw new Error("Sudah ada jabatan bernama " + nama +
      "; pakai nama lain agar tidak dobel");
  }
  if (iniKetuaRt) {
    // Terkunci: nama + hak penuh tidak bisa diubah siapa pun,
    // hanya urutan tampil yang boleh digeser.
    nama = "Ketua RT";
    hak = HAK_AKSES.slice();
  }
  if (req.id) {
    updateRow_("Jabatan", req.id, {
      nama: nama, hakAkses: JSON.stringify(hak),
      urutan: req.urutan === undefined
        ? (Number(existing.urutan) || 99)
        : (Number(req.urutan) || 99),
      updatedAt: now,
      clientRef: ref || String(existing.clientRef || "")
    });
    audit_(me, "ubah_jabatan", req.id, nama);
    return { status: "ok", id: req.id };
  }
  var id = uid_();
  append_("Jabatan", { id: id, nama: nama, hakAkses: JSON.stringify(hak),
    urutan: Number(req.urutan) || 99, aktif: "1", createdAt: now,
    updatedAt: now, clientRef: ref });
  audit_(me, "tambah_jabatan", id, nama);
  return { status: "ok", id: id };
}

function deleteJabatan_(req, me) {
  requireHak_(me, "kelola_jabatan");
  var baris = rows_("Jabatan").filter(function (j) {
    return j.id === req.id; })[0];
  if (req.id === jabatanKetuaRt_() ||
      (baris && namaJabatanKetua_(baris.nama))) {
    throw new Error("Jabatan Ketua RT tidak bisa dihapus");
  }
  if (!baris || String(baris.aktif) !== "1") {
    return { status: "ok", duplikat: true }; // sudah terhapus: aman diulang
  }
  var dipakai = rows_("Warga").some(function (w) {
    return parseJsonArray_(w.jabatanIds).indexOf(req.id) >= 0;
  });
  if (dipakai) {
    throw new Error("Jabatan masih dipakai warga; lepaskan dulu dari pemegangnya");
  }
  updateRow_("Jabatan", req.id, { aktif: "0", updatedAt: nowIso_() });
  audit_(me, "hapus_jabatan", req.id, "");
  return { status: "ok" };
}

/* ---------------- sesi & profil ---------------- */

function buatSesi_(warga) {
  var token = uid_() + "." + uid_();
  var now = new Date();
  append_("Sesi", {
    tokenHash: sha256Hex_(token), wargaId: warga.id,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SESSION_DAYS * 86400000).toISOString(),
    lastUsedAt: now.toISOString()
  });
  return token;
}

function requireSession_(req) {
  var token = String(req.sessionToken || "");
  if (!token) throw new Error("Sesi tidak ditemukan, silakan login lagi");
  var hash = sha256Hex_(token);
  var sesi = rows_("Sesi").filter(function (s) {
    return s.tokenHash === hash;
  })[0];
  if (!sesi || new Date(sesi.expiresAt).getTime() < Date.now()) {
    throw new Error("Sesi kedaluwarsa, silakan login lagi");
  }
  var warga = rows_("Warga").filter(function (w) {
    return w.id === sesi.wargaId;
  })[0];
  if (!warga || warga.status !== "aktif") {
    throw new Error("Akun belum aktif atau sudah dinonaktifkan");
  }
  return warga;
}

function profile_(warga) {
  var jabatan = listJabatan_();
  var ids = parseJsonArray_(warga.jabatanIds);
  return {
    id: warga.id, nama: warga.nama, hp: String(warga.hp),
    kkId: warga.kkId, status: warga.status,
    fotoProfilUrl: warga.fotoProfilUrl || "",
    fotoSampulUrl: warga.fotoSampulUrl || "",
    isAdminUtama: String(warga.isAdminUtama) === "1",
    mustSetPin: String(warga.mustSetPin) === "1",
    jabatan: jabatan.filter(function (j) { return ids.indexOf(j.id) >= 0; })
      .map(function (j) { return { id: j.id, nama: j.nama }; }),
    hakAkses: hakAksesWarga_(warga)
  };
}

function cabutSesiWarga_(wargaId, kecualiTokenHash) {
  // Hapus semua sesi login warga ini (kolom pertama Sesi =
  // tokenHash). kecualiTokenHash: sesi yang sedang dipakai
  // (ganti PIN sendiri tidak mengeluarkan diri sendiri).
  var hashes = rows_("Sesi").filter(function (s) {
    return s.wargaId === wargaId &&
      s.tokenHash !== kecualiTokenHash;
  }).map(function (s) { return s.tokenHash; });
  if (hashes.length) deleteRowsByIds_("Sesi", hashes);
  return hashes.length;
}
function logout_(req, me) {
  var hash = sha256Hex_(String(req.sessionToken || ""));
  var sh = sheet_("Sesi");
  var last = sh.getLastRow();
  if (last >= 2) {
    var vals = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = vals.length - 1; i >= 0; i--) {
      if (String(vals[i][0]) === hash) sh.deleteRow(i + 2);
    }
    invalidateRows_("Sesi");
  }
  return { status: "ok" };
}

/* ---------------- pendaftaran & login ---------------- */

function cariWargaByHp_(hp) {
  var urut = { aktif: 0, menunggu: 1, nonaktif: 2, ditolak: 3 };
  var cocok = rows_("Warga").filter(function (w) {
    return normalizeHp_(w.hp) === hp;
  }).sort(function (a, b) {
    var ua = urut[a.status] === undefined ? 9 : urut[a.status];
    var ub = urut[b.status] === undefined ? 9 : urut[b.status];
    return (ua - ub) ||
      String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });
  return cocok[0] || null;
}

function buatKK_(namaKepala, alamat, noRumah, status, clientRef) {
  var kk = { id: uid_(),
    namaKepala: String(namaKepala || "").trim(),
    alamat: String(alamat || "").trim(),
    noRumah: String(noRumah || "").trim(),
    urutanRute: "", status: status,
    createdAt: nowIso_(), updatedAt: nowIso_(),
    clientRef: clientRef || "", qrKode: kodeQrBaru_() };
  append_("KK", kk);
  return kk;
}

function registerAdmin_(req) {
  var sudahAda = rows_("Warga").some(function (w) {
    return String(w.isAdminUtama) === "1";
  });
  if (sudahAda) {
    throw new Error("Admin utama sudah terdaftar di server RT ini. " +
      "Silakan login, atau daftar sebagai warga.");
  }
  var nama = String(req.nama || "").trim();
  var hp = normalizeHp_(req.hp);
  if (!nama) throw new Error("Nama wajib diisi");
  if (!validHp_(hp)) throw new Error("Nomor HP tidak valid (contoh 081234567890)");
  if (!validPin_(req.pin)) throw new Error("PIN harus 4-6 angka");
  if (cariWargaByHp_(hp)) throw new Error("Nomor HP sudah terdaftar");

  var kk = buatKK_(nama, req.alamat, req.noRumah, "aktif");
  var hashBaru = buatHashPin_(req.pin);
  var warga = {
    id: uid_(), nama: nama, hp: hp, pinHash: hashBaru.pinHash,
    pinSalt: hashBaru.pinSalt, kkId: kk.id,
    jabatanIds: JSON.stringify([jabatanKetuaRt_()]),
    status: "aktif", isAdminUtama: "1", pinResetRequestedAt: "",
    mustSetPin: "0", loginFailCount: 0, lockUntil: "",
    createdAt: nowIso_(), approvedAt: nowIso_(), approvedBy: "sistem"
  };
  append_("Warga", warga);
  if (req.namaWilayah) {
    simpanPengaturan_("namaWilayah", String(req.namaWilayah).trim(), warga);
  }
  invalidateBootstrap_();
  audit_(warga, "daftar_admin_utama", warga.id, nama);
  return { status: "ok", sessionToken: buatSesi_(warga),
           profile: profile_(warga), wilayah: wilayah_() };
}


/* v0.1.0-beta: simpan token FCM untuk seorang warga (aktif maupun
   menunggu persetujuan) dan sinkronkan ke relay terikat
   rtId+wargaId. Pemanggil WAJIB sudah membuktikan kepemilikan
   akun (pendaftaran sah / sesi login / PIN benar); fungsi ini
   tidak memeriksa identitas. Best-effort: gagal simpan/relay
   tidak menggagalkan aksi utama. Token yang sama berpindah
   warga (HP dipakai bergantian) diikat ulang ke warga terakhir;
   token lama warga ini dinonaktifkan. */
function simpanTokenPerangkatWarga_(warga, token, platform, appVersion) {
  token = String(token || "").trim();
  if (!warga || !token || token.length > 4096) return false;
  platform = String(platform || "android");
  try {
    var now = nowIso_();
    var semua = rows_("Perangkat");
    var samaToken = semua.filter(function (x) {
      return x.token === token; })[0];
    var nonaktif = {};
    semua.forEach(function (x) {
      if (x.wargaId === warga.id && x.token !== token &&
          String(x.aktif) === "1") {
        nonaktif[x.id] = { aktif: "0", updatedAt: now };
      }
    });
    batchPatchByIds_("Perangkat", nonaktif);
    if (samaToken) {
      var berubahPemilik = samaToken.wargaId !== warga.id ||
        String(samaToken.aktif) !== "1";
      updateRow_("Perangkat", samaToken.id, {
        wargaId: warga.id, hp: String(warga.hp), platform: platform,
        rtId: rtId_(), aktif: "1",
        appVersion: String(appVersion || ""), lastSeenAt: now,
        updatedAt: now
      });
      // Sinkron juga bila terakhir terlihat >24 jam: baris relay
      // bisa hilang (relay dipasang ulang) padahal token lokal
      // sama, dan tanpa ini push berhenti diam-diam.
      var terakhir = Date.parse(String(samaToken.lastSeenAt || ""));
      if (berubahPemilik || isNaN(terakhir) ||
          Date.now() - terakhir > 86400000) {
        sinkronTokenKeRelay_([{ wargaId: warga.id, token: token,
          platform: platform }], warga);
      }
      return true;
    }
    append_("Perangkat", { id: uid_(), wargaId: warga.id,
      hp: String(warga.hp), token: token, platform: platform,
      updatedAt: now, rtId: rtId_(), aktif: "1",
      appVersion: String(appVersion || ""), lastSeenAt: now });
    sinkronTokenKeRelay_([{ wargaId: warga.id, token: token,
      platform: platform }], warga);
    return true;
  } catch (e) {
    return false;
  }
}
function tokenDariReq_(req) {
  return String((req && (req.fcmToken || req.tokenPerangkat)) || "")
    .trim();
}

function registerWarga_(req) {
  var ref = clientRef_(req);
  if (ref) { // cek SEBELUM error HP dobel: retry pendaftaran yang sama
    var sudah = cariByClientRef_("Warga", ref);
    if (sudah) {
      // v0.1.0-beta: retry pendaftaran yang sama boleh menyusulkan token
      // FCM (mis. token baru diterima sesudah daftar), hanya bila
      // HP+PIN cocok dengan akun menunggu itu.
      var tokenSusulan = tokenDariReq_(req);
      if (tokenSusulan && sudah.status === "menunggu" &&
          normalizeHp_(req.hp) === String(sudah.hp) &&
          pinCocok_(sudah, String(req.pin || ""))) {
        simpanTokenPerangkatWarga_(sudah, tokenSusulan,
          req.platform, req.appVersion);
      }
      return { status: "ok", menunggu: true, duplikat: true, id: sudah.id,
        message: "Pendaftaran diterima. Tunggu persetujuan pengurus RT, " +
                 "lalu login dengan nomor HP dan PIN Anda." };
    }
  }
  var nama = String(req.nama || "").trim();
  var hp = normalizeHp_(req.hp);
  if (!nama) throw new Error("Nama wajib diisi");
  if (!validHp_(hp)) throw new Error("Nomor HP tidak valid (contoh 081234567890)");
  if (!validPin_(req.pin)) throw new Error("PIN harus 4-6 angka");
  var lama = cariWargaByHp_(hp);
  if (lama && lama.status !== "ditolak" &&
      lama.status !== "nonaktif") {
    throw new Error("Nomor HP sudah terdaftar");
  }
  if (lama && String(lama.isAdminUtama) === "1") {
    throw new Error("Nomor HP sudah terdaftar");
  }
  var namaKepala = String(req.namaKepala || "").trim() || nama;
  var hashDaftar = buatHashPin_(req.pin);
  var kk, warga;
  if (lama) {
    // Daftar ulang sesudah ditolak/dinonaktifkan: hidupkan baris
    // yang sama sebagai menunggu persetujuan. KK menunggu lama
    // dipakai lagi; KK aktif lama (pernah disetujui) dipertahankan
    // agar riwayat kas/tabungan/QR menyambung.
    var kkLama = lama.kkId ? kkById_(lama.kkId) : null;
    if (kkLama && String(kkLama.status) === "menunggu") {
      updateRow_("KK", kkLama.id, { namaKepala: namaKepala,
        alamat: String(req.alamat || "").trim(),
        noRumah: String(req.noRumah || "").trim(),
        updatedAt: nowIso_() });
      kk = kkById_(kkLama.id);
    } else if (kkLama && String(kkLama.status) === "aktif") {
      kk = kkLama;
    } else {
      if (kkLama) bersihkanKKMenungguKosong_(kkLama.id, lama.id);
      kk = buatKK_(namaKepala, req.alamat, req.noRumah, "menunggu");
    }
    updateRow_("Warga", lama.id, {
      nama: nama, pinHash: hashDaftar.pinHash,
      pinSalt: hashDaftar.pinSalt, kkId: kk.id, jabatanIds: "[]",
      status: "menunggu", pinResetRequestedAt: "", mustSetPin: "0",
      loginFailCount: 0, lockUntil: "", approvedAt: "",
      approvedBy: "", clientRef: ref, resetPinClientRef: "",
      changePinClientRef: "" });
    cabutSesiWarga_(lama.id, "");
    warga = wargaById_(lama.id) || lama;
    audit_(warga, "daftar_ulang_warga", warga.id, nama);
  } else {
    kk = buatKK_(namaKepala, req.alamat, req.noRumah, "menunggu");
    warga = {
      id: uid_(), nama: nama, hp: hp, pinHash: hashDaftar.pinHash,
      pinSalt: hashDaftar.pinSalt, kkId: kk.id, jabatanIds: "[]",
      status: "menunggu", isAdminUtama: "0", pinResetRequestedAt: "",
      mustSetPin: "0", loginFailCount: 0, lockUntil: "",
      createdAt: nowIso_(), approvedAt: "", approvedBy: "",
      clientRef: ref
    };
    append_("Warga", warga);
    audit_(warga, "daftar_warga", warga.id, nama);
  }
  // v0.1.0-beta: tangkap token FCM sejak pendaftaran agar keputusan
  // persetujuan bisa di-push ke HP pendaftar yang belum login.
  var tokenTersimpan = simpanTokenPerangkatWarga_(warga,
    tokenDariReq_(req), req.platform, req.appVersion);
  // v0.1.0-beta: kabari Ketua RT + kelola_warga (Ketua RT punya
  // semua hak, jadi ikut; kirimPush_ membuang dobel). Hanya pada
  // pendaftaran baru yang sukses: retry clientRef di atas sudah
  // kembali lebih dulu. Tanpa PIN/nomor HP lengkap. Best-effort:
  // gagal relay tidak menggagalkan pendaftaran.
  kirimPush_(wargaAktifDenganHak_("kelola_warga"),
    "Warga baru mendaftar",
    "Warga baru mendaftar: " + nama +
      (kk.noRumah ? " \u00b7 No. rumah " + kk.noRumah : "") +
      ". Buka Warga & Persetujuan untuk menyetujui.",
    "persetujuan");
  return { status: "ok", menunggu: true,
    tokenTersimpan: !!tokenTersimpan,
    message: "Pendaftaran diterima. Tunggu persetujuan pengurus RT, " +
             "lalu login dengan nomor HP dan PIN Anda." };
}

function login_(req) {
  var hp = normalizeHp_(req.hp);
  var warga = cariWargaByHp_(hp);
  if (!warga) throw new Error("Nomor HP atau PIN salah");
  if (warga.lockUntil && new Date(warga.lockUntil).getTime() > Date.now()) {
    throw new Error("Terlalu banyak PIN salah. Coba lagi beberapa menit lagi.");
  }
  // v0.1.0-beta: PIN diperiksa SEBELUM status, agar status menunggu
  // tidak bocor ke orang yang hanya tahu nomor HP, dan token FCM
  // hanya ditempel sesudah PIN terbukti benar.
  if (!pinCocok_(warga, String(req.pin || ""))) {
    var gagal = (Number(warga.loginFailCount) || 0) + 1;
    var patch = { loginFailCount: gagal };
    if (gagal >= MAX_LOGIN_FAIL) {
      patch.lockUntil = new Date(
        Date.now() + LOGIN_LOCK_MINUTES * 60000).toISOString();
      patch.loginFailCount = 0;
    }
    updateRow_("Warga", warga.id, patch);
    audit_(warga, "login_gagal", warga.id, "");
    throw new Error("Nomor HP atau PIN salah");
  }
  if (warga.status === "menunggu") {
    if (pinHashPerluUpgrade_(warga)) {
      var hashUpgrade = buatHashPin_(String(req.pin || ""));
      updateRow_("Warga", warga.id, { pinHash: hashUpgrade.pinHash,
        pinSalt: hashUpgrade.pinSalt, loginFailCount: 0,
        lockUntil: "" });
    }
    // Pendaftar lama (sebelum v0.1.0-beta) belum punya token tersimpan:
    // percobaan login PIN benar ini mendaftarkan token HP-nya
    // supaya push keputusan persetujuan berikutnya sampai.
    simpanTokenPerangkatWarga_(warga, tokenDariReq_(req),
      req.platform, req.appVersion);
    throw new Error("Pendaftaran Anda masih menunggu persetujuan pengurus RT");
  }
  if (warga.status !== "aktif") {
    throw new Error("Akun Anda tidak aktif. Hubungi pengurus RT.");
  }
  var patchLogin = { loginFailCount: 0, lockUntil: "" };
  if (pinHashPerluUpgrade_(warga)) {
    var hashLogin = buatHashPin_(String(req.pin || ""));
    patchLogin.pinHash = hashLogin.pinHash;
    patchLogin.pinSalt = hashLogin.pinSalt;
  }
  updateRow_("Warga", warga.id, patchLogin);
  // Token yang dibawa saat login langsung didaftarkan; aplikasi
  // tetap memanggil registerPerangkat sesudahnya (idempoten).
  simpanTokenPerangkatWarga_(warga, tokenDariReq_(req),
    req.platform, req.appVersion);
  return { status: "ok", sessionToken: buatSesi_(warga),
           profile: profile_(warga), wilayah: wilayah_() };
}

function lupaPin_(req) {
  var hp = normalizeHp_(req.hp);
  var warga = validHp_(hp) ? cariWargaByHp_(hp) : null;
  if (warga && warga.status === "aktif" && !warga.pinResetRequestedAt) {
    // Diulang selama permintaan belum diproses: tanpa audit/timestamp baru.
    updateRow_("Warga", warga.id, { pinResetRequestedAt: nowIso_() });
    audit_(warga, "lupa_pin", warga.id,
           "Meminta reset PIN; pengurus berwenang diberitahu di aplikasi");
    // v0.1.0-beta: push hanya pada permintaan baru ini; pengulangan
    // selama belum diproses masuk cabang pinResetRequestedAt
    // terisi sehingga tidak mengirim lagi. Tanpa PIN/HP lengkap.
    kirimPush_(String(warga.isAdminUtama) === "1"
        ? [warga.id] : wargaAktifDenganHak_("kelola_warga"),
      "Permintaan reset PIN",
      warga.nama + " meminta reset PIN. Buka Warga & " +
        "Persetujuan untuk mereset PIN-nya.",
      "persetujuan");
  }
  // Jawaban selalu sama agar tidak membocorkan nomor terdaftar/tidak.
  return { status: "ok",
    message: "Bila nomor Anda terdaftar, pengurus RT akan diberitahu " +
             "untuk mereset PIN Anda." };
}

function resetPinCacheKey_(ref, wargaId) {
  return "resetpin_" + sha256Hex_(ref + "|" + wargaId);
}
function resetPin_(req, me) {
  requireHak_(me, "kelola_warga");
  var target = rows_("Warga").filter(function (w) {
    return w.id === req.wargaId;
  })[0];
  if (!target) throw new Error("Warga tidak ditemukan");
  if (String(target.isAdminUtama) === "1" &&
      String(me.isAdminUtama) !== "1") {
    throw new Error("PIN Ketua RT tidak bisa direset pengurus " +
      "lain; Ketua RT mengganti PIN-nya sendiri");
  }
  if (target.id === me.id) {
    throw new Error("PIN sendiri diganti lewat menu Ganti PIN, " +
      "bukan reset PIN");
  }
  if (target.status !== "aktif") {
    throw new Error("PIN hanya bisa direset untuk akun aktif");
  }
  var ref = clientRef_(req);
  if (ref && String(target.resetPinClientRef || "") === ref) {
    // Dobel-klik/retry: PIN sementara yang sudah ditampilkan TIDAK diganti.
    // PIN-nya sendiri hanya di CacheService 10 menit (kunci ter-hash),
    // tidak pernah ditulis teks biasa ke sheet.
    var c = cache_();
    var tersimpan = c ? c.get(resetPinCacheKey_(ref, target.id)) : null;
    if (tersimpan) {
      return { status: "ok", duplikat: true, pinSementara: tersimpan,
        message: "Berikan PIN sementara ini ke " + target.nama +
                 " secara langsung. Ia wajib menggantinya setelah login." };
    }
    return { status: "ok", duplikat: true,
      message: "PIN sementara sudah dibuat pada permintaan sebelumnya " +
               "dan tidak diganti. Bila PIN itu hilang, reset lagi " +
               "sebagai permintaan baru." };
  }
  var pinSementara = String(
    parseInt(sha256Hex_(uid_() + ":" + uid_()).slice(0, 8), 16) %
    900000 + 100000);
  var hashReset = buatHashPin_(pinSementara);
  updateRow_("Warga", target.id, {
    pinHash: hashReset.pinHash, pinSalt: hashReset.pinSalt,
    mustSetPin: "1", pinResetRequestedAt: "", loginFailCount: 0,
    lockUntil: "", resetPinClientRef: ref, changePinClientRef: ""
  });
  // Semua sesi lama target dicabut: PIN lama/sesi lama tidak bisa
  // dipakai lagi, ia wajib masuk dengan PIN sementara lalu ganti.
  cabutSesiWarga_(target.id, "");
  if (ref) {
    var cache = cache_();
    if (cache) cache.put(resetPinCacheKey_(ref, target.id), pinSementara, 600);
  }
  audit_(me, "reset_pin", target.id, target.nama);
  pushKe_([target.id], me, "PIN Anda direset pengurus",
    "PIN Anda sudah direset pengurus. Minta PIN sementara " +
      "langsung ke pengurus, lalu ganti PIN sesudah masuk.",
    "beranda");
  return { status: "ok", pinSementara: pinSementara,
    message: "Berikan PIN sementara ini ke " + target.nama +
             " secara langsung. Ia wajib menggantinya setelah login." };
}

function changePin_(req, me) {
  var ref = clientRef_(req);
  if (ref && String(me.changePinClientRef || "") === ref) {
    // Retry sesudah sukses: PIN lama memang sudah tidak berlaku lagi.
    return { status: "ok", duplikat: true };
  }
  if (me.lockUntil && new Date(me.lockUntil).getTime() > Date.now()) {
    throw new Error("Terlalu banyak PIN salah. Coba lagi beberapa " +
      "menit lagi.");
  }
  if (!pinCocok_(me, String(req.pinLama || ""))) {
    // Lockout yang sama dengan login: sesi yang dicuri tidak bisa
    // menebak PIN lama tanpa batas untuk mengambil alih akun.
    var gagalGanti = (Number(me.loginFailCount) || 0) + 1;
    var patchGagal = { loginFailCount: gagalGanti };
    if (gagalGanti >= MAX_LOGIN_FAIL) {
      patchGagal.lockUntil = new Date(
        Date.now() + LOGIN_LOCK_MINUTES * 60000).toISOString();
      patchGagal.loginFailCount = 0;
    }
    updateRow_("Warga", me.id, patchGagal);
    audit_(me, "ganti_pin_gagal", me.id, "");
    throw new Error("PIN lama salah");
  }
  if (!validPin_(req.pinBaru)) throw new Error("PIN baru harus 4-6 angka");
  if (String(req.pinBaru) === String(req.pinLama || "")) {
    throw new Error("PIN baru harus berbeda dari PIN lama/" +
      "sementara");
  }
  var hashGanti = buatHashPin_(req.pinBaru);
  updateRow_("Warga", me.id, {
    pinHash: hashGanti.pinHash, pinSalt: hashGanti.pinSalt,
    mustSetPin: "0", loginFailCount: 0, lockUntil: "",
    changePinClientRef: ref, resetPinClientRef: ""
  });
  // Sesi di HP lain dicabut; sesi yang sedang dipakai tetap jalan.
  cabutSesiWarga_(me.id,
    sha256Hex_(String(req.sessionToken || "")));
  if (me.resetPinClientRef) { // PIN sementara lama tidak berlaku lagi
    var c = cache_();
    if (c) c.remove(resetPinCacheKey_(String(me.resetPinClientRef), me.id));
  }
  audit_(me, "ganti_pin", me.id, "");
  return { status: "ok" };
}

/* ---------------- warga, KK, pengaturan ---------------- */

function wargaRingkas_(w, kkMap, jabatan) {
  var ids = parseJsonArray_(w.jabatanIds);
  return {
    id: w.id, nama: w.nama, hp: String(w.hp), kkId: w.kkId,
    kk: kkMap[w.kkId] ? kkMap[w.kkId].namaKepala : "",
    alamat: kkMap[w.kkId] ? kkMap[w.kkId].alamat : "",
    noRumah: kkMap[w.kkId] ? String(kkMap[w.kkId].noRumah) : "",
    status: w.status, isAdminUtama: String(w.isAdminUtama) === "1",
    pinResetRequestedAt: w.pinResetRequestedAt || "",
    jabatanIds: ids,
    jabatan: jabatan.filter(function (j) { return ids.indexOf(j.id) >= 0; })
      .map(function (j) { return j.nama; }),
    fotoProfilUrl: w.fotoProfilUrl || "",
    fotoSampulUrl: w.fotoSampulUrl || "",
    createdAt: w.createdAt
  };
}

function listWarga_(me) {
  requireHak_(me, "kelola_warga");
  var kkMap = {};
  rows_("KK").forEach(function (k) { kkMap[k.id] = k; });
  var jabatan = listJabatan_();
  var warga = rows_("Warga").map(function (w) {
    return wargaRingkas_(w, kkMap, jabatan);
  });
  warga.sort(function (a, b) {
    var urut = { menunggu: 0, aktif: 1, nonaktif: 2, ditolak: 3 };
    return (urut[a.status] - urut[b.status]) ||
           String(a.nama).localeCompare(String(b.nama));
  });
  return { status: "ok", warga: warga };
}

function pengurusList_() {
  var jabatan = listJabatan_();
  return rows_("Warga")
    .filter(function (w) {
      return w.status === "aktif" &&
        parseJsonArray_(w.jabatanIds).length > 0;
    })
    .map(function (w) {
      var ids = parseJsonArray_(w.jabatanIds);
      return { nama: w.nama,
        jabatan: jabatan.filter(function (j) { return ids.indexOf(j.id) >= 0; })
          .map(function (j) { return j.nama; }) };
    });
}
function listPengurus_(me) {
  return { status: "ok", pengurus: pengurusList_() };
}

function bersihkanKKMenungguKosong_(kkId, kecualiWargaId) {
  // KK hasil pendaftaran (status menunggu) yang ditinggalkan karena
  // pengurus memilih KK lama saat persetujuan: hapus hanya bila benar
  // kosong; bila ada data bertagihan/peserta/pembayaran/janji, cukup
  // nonaktifkan agar riwayat tidak hilang.
  var kk = rows_("KK").filter(function (k) { return k.id === kkId; })[0];
  if (!kk || String(kk.status) !== "menunggu") return {};
  var masihAdaAkun = rows_("Warga").some(function (w) {
    return w.kkId === kkId && w.id !== kecualiWargaId;
  });
  if (masihAdaAkun) return {};
  var adaData = ["Tagihan", "PesertaIuran", "Pembayaran", "JanjiBayar"]
    .some(function (sheet) {
      return rows_(sheet).some(function (r) { return r.kkId === kkId; });
    });
  if (adaData) {
    updateRow_("KK", kkId, { status: "nonaktif", updatedAt: nowIso_() });
    return { kkDinonaktifkanId: kkId };
  }
  deleteRowsByIds_("KK", [kkId]);
  return { kkDibersihkanId: kkId };
}
function setStatusWarga_(req, me, statusBaru) {
  requireHak_(me, "kelola_warga");
  var target = rows_("Warga").filter(function (w) {
    return w.id === req.wargaId;
  })[0];
  if (!target) throw new Error("Warga tidak ditemukan");
  if (String(target.isAdminUtama) === "1" && statusBaru !== "aktif") {
    throw new Error("Ketua RT tidak bisa dinonaktifkan/ditolak; " +
      "serahterimakan jabatan Ketua RT dulu");
  }
  if (target.id === me.id && statusBaru !== "aktif") {
    throw new Error("Akun sendiri tidak bisa dinonaktifkan/ditolak");
  }
  if (statusBaru === "ditolak" &&
      !String(req.alasan || "").trim()) {
    throw new Error("Alasan penolakan wajib diisi agar warga tahu " +
      "kenapa pendaftarannya belum disetujui");
  }
  var kkTujuan = null;
  if (statusBaru === "aktif" && req.kkId) {
    kkTujuan = rows_("KK").filter(function (k) {
      return k.id === req.kkId; })[0];
    if (!kkTujuan) throw new Error("KK yang dipilih tidak ditemukan");
    if (String(kkTujuan.status) === "nonaktif" &&
        kkTujuan.id !== target.kkId) {
      throw new Error("KK tujuan sedang nonaktif; pilih KK aktif " +
        "atau data baru dari pendaftaran");
    }
  }
  if (target.status === statusBaru &&
      !(statusBaru === "aktif" && req.kkId && req.kkId !== target.kkId)) {
    return { status: "ok", duplikat: true, kkId: target.kkId };
  }
  var kkLamaId = target.kkId;
  var patch = { status: statusBaru };
  var hasil = { status: "ok" };
  if (statusBaru === "aktif") {
    patch.approvedAt = nowIso_(); patch.approvedBy = me.id;
    if (req.kkId) patch.kkId = req.kkId;
    if (!patch.kkId && !target.kkId) {
      patch.kkId = buatKK_(target.nama, "", "", "aktif").id;
    }
    updateRow_("KK", patch.kkId || target.kkId,
               { status: "aktif", updatedAt: nowIso_() });
    hasil.kkId = patch.kkId || target.kkId;
  }
  updateRow_("Warga", target.id, patch);
  if (statusBaru === "aktif" && req.kkId && req.kkId !== kkLamaId) {
    var bersih = bersihkanKKMenungguKosong_(kkLamaId, target.id);
    Object.keys(bersih).forEach(function (k) { hasil[k] = bersih[k]; });
  }
  if (statusBaru !== "aktif") {
    // Sesi login langsung dicabut (tidak menunggu kedaluwarsa).
    cabutSesiWarga_(target.id, "");
    if (statusBaru === "ditolak" && kkLamaId) {
      // KK menunggu hasil pendaftaran yang ditolak jangan jadi
      // yatim di daftar warga: hapus bila kosong, nonaktifkan
      // bila sudah ada data transaksi.
      var bersihTolak = bersihkanKKMenungguKosong_(kkLamaId,
        target.id);
      Object.keys(bersihTolak).forEach(function (k) {
        hasil[k] = bersihTolak[k]; });
      if (bersihTolak.kkDibersihkanId) {
        updateRow_("Warga", target.id, { kkId: "" });
        hasil.kkId = "";
      }
    }
  }
  audit_(me, "status_warga_" + statusBaru, target.id, target.nama);
  // v0.1.0-beta: token pendaftar ditangkap sejak pendaftaran/login
  // menunggu, jadi push keputusan ini sampai ke HP-nya walau
  // belum pernah login. Judul push memuat nama wilayah
  // (kirimPush_); ketuk membuka layar masuk RT ini (menu
  // beranda -> belum login diarahkan ke layar masuk profil RT
  // tujuan). Push sebelum token dicabut untuk ditolak/nonaktif.
  // Duplikat persetujuan sudah kembali lebih dulu di atas dan
  // status sama tidak masuk cabang ini: tanpa push dobel.
  if (target.status !== statusBaru) {
    var alasanTolak = String(req.alasan || "").trim().slice(0, 200);
    pushKe_([target.id], me,
      statusBaru === "aktif" ? "Pendaftaran disetujui"
        : statusBaru === "ditolak" ? "Pendaftaran belum disetujui"
        : "Akun dinonaktifkan",
      statusBaru === "aktif"
        ? "Pendaftaran Anda disetujui pengurus. Silakan login " +
          "dengan nomor HP dan PIN Anda."
        : statusBaru === "ditolak"
        ? "Pendaftaran Anda belum disetujui. Hubungi pengurus RT" +
          (alasanTolak ? ". Alasan: " + alasanTolak : " untuk keterangan.")
        : "Akun Anda dinonaktifkan pengurus. Hubungi pengurus RT " +
          "untuk keterangan.",
      "beranda");
  }
  if (statusBaru === "aktif") {
    var tokenTarget = tokenPerangkatAktif_().filter(function (t) {
      return t.wargaId === target.id; });
    if (tokenTarget.length) sinkronTokenKeRelay_(tokenTarget, me);
  } else {
    // Ditolak/nonaktif: token perangkat dinonaktifkan di server
    // dan dicabut dari relay agar tidak menerima notifikasi RT.
    var patchToken = {};
    rows_("Perangkat").forEach(function (x) {
      if (x.wargaId === target.id && String(x.aktif) === "1") {
        patchToken[x.id] = { aktif: "0", updatedAt: nowIso_() };
      }
    });
    batchPatchByIds_("Perangkat", patchToken);
    cabutTokenKeRelay_([target.id], [], me);
  }
  return hasil;
}

function updateWargaJabatan_(req, me) {
  requireHak_(me, "kelola_jabatan");
  var target = rows_("Warga").filter(function (w) {
    return w.id === req.wargaId;
  })[0];
  if (!target) throw new Error("Warga tidak ditemukan");
  var validIds = listJabatan_().map(function (j) { return j.id; });
  var diminta = req.jabatanIds || [];
  var tidakValid = diminta.filter(function (id) {
    return validIds.indexOf(id) < 0;
  });
  if (tidakValid.length) {
    // Termasuk jabatan yang sudah dihapus: jangan sukses palsu
    // dengan diam-diam membuangnya dari daftar.
    throw new Error("Ada jabatan yang sudah dihapus/tidak dikenal; " +
      "segarkan layar lalu coba lagi");
  }
  var ids = [];
  diminta.forEach(function (id) {
    if (ids.indexOf(id) < 0) ids.push(id); // tanpa dobel
  });
  if (String(target.isAdminUtama) === "1") {
    if (ids.indexOf(jabatanKetuaRt_()) < 0) {
      ids.push(jabatanKetuaRt_());
    }
  } else {
    // Jabatan Ketua RT membawa semua hak: hanya Ketua RT
    // (pendaftar pertama) sendiri yang boleh memegangnya.
    ids = ids.filter(function (id) {
      return id !== jabatanKetuaRt_();
    });
  }
  var lamaIds = parseJsonArray_(target.jabatanIds);
  if (lamaIds.length === ids.length && ids.every(function (id) {
        return lamaIds.indexOf(id) >= 0; })) {
    return { status: "ok", duplikat: true }; // nilai sama: tanpa audit
  }
  updateRow_("Warga", target.id, { jabatanIds: JSON.stringify(ids) });
  delete HAK_CACHE[target.id];
  audit_(me, "ubah_jabatan_warga", target.id, target.nama);
  var namaJabatanBaru = listJabatan_().filter(function (j) {
    return ids.indexOf(j.id) >= 0;
  }).map(function (j) { return j.nama; });
  pushKe_([target.id], me, "Jabatan Anda berubah",
    namaJabatanBaru.length
      ? "Jabatan Anda sekarang: " + namaJabatanBaru.join(", ") + "."
      : "Jabatan Anda sudah dicabut pengurus.",
    "jabatan");
  return { status: "ok" };
}

function wargaBootstrap_(me) {
  // Satu request untuk layar Warga (dulu listWarga+listKK+listJabatan).
  var pengganti = penggantiJabatanUntuk_(me);
  return { status: "ok", warga: listWarga_(me).warga,
           kk: listKK_(me).kk, jabatan: listJabatan_(),
           penggantiJabatan: pengganti.penggantiJabatan,
           bolehPutuskan: pengganti.bolehPutuskan,
           jabatanSaya: pengganti.jabatanSaya,
           calonPengganti: pengganti.calonPengganti };
}
function berandaBootstrap_(me) {
  // Satu request untuk layar Beranda. dashboard_ sendiri sudah membawa
  // pengurus; field pengurus di luar disediakan agar aplikasi tidak
  // perlu membongkar dashboard untuk daftar pengurusnya.
  // v0.1.0-beta: Beranda = umpan kabar. umpan membawa status/laporan/
  // polling terbaru secukupnya (30 tiap jenis, komentar + suka ikut)
  // + cerita foto kegiatan terbaru, agar umpan langsung tampil
  // cache-first tanpa menunggu laporanBootstrap/kegiatanBootstrap.
  // Muat lagi memakai laporanBootstrap (daftar lebih panjang).
  return { status: "ok", dashboard: dashboard_(me),
           pengurus: listPengurus_(me).pengurus,
           umpan: umpanBerandaOut_(me, 30) };
}
function lainnyaBootstrap_(me) {
  // Satu request untuk layar Lainnya. Warga/KK hanya untuk pemegang
  // kelola_warga (selain itu array kosong, bukan error, agar layar
  // tetap terbuka untuk warga biasa); metode mengikuti aturan
  // listMetodePembayaran (semua untuk pengurus berhak, aktif saja
  // untuk warga biasa).
  var bolehWarga = hakAksesWarga_(me).indexOf("kelola_warga") >= 0;
  var pengganti = penggantiJabatanUntuk_(me);
  return { status: "ok",
    warga: bolehWarga ? listWarga_(me).warga : [],
    kk: bolehWarga ? listKK_(me).kk : [],
    jabatan: listJabatan_(),
    metode: listMetodePembayaran_(me).metode,
    wilayah: wilayah_(),
    penggantiJabatan: pengganti.penggantiJabatan,
    bolehPutuskan: pengganti.bolehPutuskan,
    jabatanSaya: pengganti.jabatanSaya,
    calonPengganti: pengganti.calonPengganti };
}
function akunPerKK_() {
  // Akun HP aktif (sheet Warga) per KK (Data Warga utama).
  var map = {};
  rows_("Warga").forEach(function (w) {
    if (w.status !== "aktif" || !w.kkId) return;
    if (!map[w.kkId]) map[w.kkId] = [];
    map[w.kkId].push(String(w.nama || ""));
  });
  return map;
}
var fotoSampulMap_ = null;
function muatFotoSampulMap_() {
  fotoSampulMap_ = {};
  rows_("Warga").forEach(function (w) {
    if (w.fotoSampulUrl) fotoSampulMap_[w.id] = String(w.fotoSampulUrl);
  });
  return fotoSampulMap_;
}
function fotoProfilMap_() {
  // v0.1.0-beta: URL foto profil per wargaId (kosong = tampil inisial).
  var map = {};
  rows_("Warga").forEach(function (w) {
    if (w.fotoProfilUrl) map[w.id] = String(w.fotoProfilUrl);
  });
  return map;
}
function listKK_(me) {
  requireHak_(me, "kelola_warga");
  var akun = akunPerKK_();
  var jabatan = listJabatan_();
  var akunDetail = {};
  rows_("Warga").forEach(function (w) {
    if (!w.kkId) return;
    var ids = parseJsonArray_(w.jabatanIds);
    (akunDetail[w.kkId] = akunDetail[w.kkId] || []).push({
      id: w.id, nama: w.nama, hp: String(w.hp || ""),
      status: w.status,
      fotoProfilUrl: w.fotoProfilUrl || "",
      fotoSampulUrl: w.fotoSampulUrl || "",
      isAdminUtama: String(w.isAdminUtama) === "1",
      jabatanIds: ids,
      jabatan: jabatan.filter(function (j) {
        return ids.indexOf(j.id) >= 0;
      }).map(function (j) { return j.nama; }) });
  });
  Object.keys(akunDetail).forEach(function (kkId) {
    var urutAkun = { aktif: 0, menunggu: 1, nonaktif: 2, ditolak: 3 };
    akunDetail[kkId].sort(function (a, b) {
      var ua = urutAkun[a.status] === undefined ? 9 : urutAkun[a.status];
      var ub = urutAkun[b.status] === undefined ? 9 : urutAkun[b.status];
      return (ua - ub) ||
        String(a.nama).localeCompare(String(b.nama));
    });
  });
  return { status: "ok", kk: rows_("KK").map(function (k) {
    var nama = akun[k.id] || [];
    var detail = akunDetail[k.id] || [];
    var utama = detail.filter(function (a) {
      return a.status === "aktif"; })[0] || null;
    return { id: k.id, namaKepala: k.namaKepala, alamat: k.alamat,
             noRumah: String(k.noRumah), urutanRute: k.urutanRute,
             status: k.status, qrPayload: payloadQrKK_(k),
             punyaAkun: nama.length > 0, jumlahAkun: nama.length,
             akunNama: nama, akunDetail: detail,
             hp: utama ? utama.hp : "",
             fotoProfilUrl: utama ? utama.fotoProfilUrl : "",
             fotoSampulUrl: utama ? utama.fotoSampulUrl : "",
             jabatan: utama ? utama.jabatan : [] };
  }) };
}

function saveKK_(req, me) {
  requireHak_(me, "kelola_warga");
  var ref = clientRef_(req), existing = null;
  if (req.id) {
    existing = rows_("KK").filter(function (k) {
      return k.id === req.id; })[0] || null;
    if (!existing) throw new Error("KK tidak ditemukan");
    if (ref && String(existing.clientRef || "") === ref) {
      return { status: "ok", id: req.id, duplikat: true };
    }
  } else if (ref) {
    var lama = cariByClientRef_("KK", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true };
  }
  var namaKepala = String(req.namaKepala || "").trim();
  if (!namaKepala) throw new Error("Nama kepala keluarga wajib diisi");
  if (req.id) {
    updateRow_("KK", req.id, { namaKepala: namaKepala,
      alamat: req.alamat === undefined
        ? String(existing.alamat || "")
        : String(req.alamat || "").trim(),
      noRumah: req.noRumah === undefined
        ? String(existing.noRumah || "")
        : String(req.noRumah || "").trim(),
      urutanRute: req.urutanRute === undefined
        ? String(existing.urutanRute || "")
        : req.urutanRute,
      updatedAt: nowIso_(),
      clientRef: ref || String(existing.clientRef || "") });
    audit_(me, "ubah_kk", req.id, namaKepala);
    return { status: "ok", id: req.id,
             qrPayload: payloadQrKK_(kkById_(req.id)) };
  }
  var kk = buatKK_(namaKepala, req.alamat, req.noRumah, "aktif", ref);
  if (req.urutanRute) {
    updateRow_("KK", kk.id, { urutanRute: req.urutanRute });
  }
  audit_(me, "tambah_kk", kk.id, namaKepala);
  return { status: "ok", id: kk.id, qrPayload: payloadQrKK_(kk) };
}

/* v0.1.0-beta: foto profil warga berakun. Warga mengunggah/mengganti
   foto sendiri (dikompres di aplikasi, simpan Drive RT folder
   WargaKu/Foto Profil, siapa pun dengan tautan boleh melihat
   seperti foto lain); pengurus kelola_warga boleh menghapus foto
   warga yang tidak pantas. Foto lama dipindah ke sampah Drive.
   clientRef idempoten: retry unggahan yang sama tidak membuat
   file Drive dobel. */
function unggahFotoProfil_(req, me) {
  var ref = clientRef_(req);
  var saya = rows_("Warga").filter(function (w) {
    return w.id === me.id; })[0] || me;
  if (ref && String(saya.fotoProfilClientRef || "") === ref &&
      saya.fotoProfilUrl) {
    return { status: "ok", duplikat: true,
      fotoProfilUrl: String(saya.fotoProfilUrl),
      message: "Foto profil ini sudah terunggah sebelumnya." };
  }
  var unggah = unggahFotoDrive_(req.dataBase64 || req.base64 || "",
    req.mimeType || req.contentType || "", ["Foto Profil"],
    "profil-" + namaAmanDrive_(me.nama, 40));
  var fileLama = String(saya.fotoProfilFileId || "");
  try {
    updateRow_("Warga", me.id, {
      fotoProfilUrl: unggah.thumbnailUrl,
      fotoProfilFileId: unggah.driveFileId,
      fotoProfilClientRef: ref || "" });
  } catch (e) {
    try { sampahDrive_(unggah.driveFileId); } catch (e2) {}
    throw e;
  }
  if (fileLama && fileLama !== unggah.driveFileId) {
    try { sampahDrive_(fileLama); } catch (e) {}
  }
  audit_(me, "unggah_foto_profil", me.id,
    "Foto profil " + me.nama + " diperbarui");
  return { status: "ok", fotoProfilUrl: unggah.thumbnailUrl,
    message: "Foto profil tersimpan." };
}
function hapusFotoProfil_(req, me) {
  var targetId = String(req.wargaId || me.id);
  var target = rows_("Warga").filter(function (w) {
    return w.id === targetId; })[0];
  if (!target) throw new Error("Warga tidak ditemukan");
  var sendiri = targetId === me.id;
  if (!sendiri && hakAksesWarga_(me).indexOf("kelola_warga") < 0) {
    throw new Error("Hanya pemilik akun atau pengurus kelola " +
      "warga yang bisa menghapus foto profil ini");
  }
  if (!target.fotoProfilUrl && !target.fotoProfilFileId) {
    return { status: "ok", duplikat: true, fotoProfilUrl: "",
      message: "Foto profil sudah tidak ada." };
  }
  if (target.fotoProfilFileId) sampahDrive_(target.fotoProfilFileId);
  updateRow_("Warga", targetId, { fotoProfilUrl: "",
    fotoProfilFileId: "", fotoProfilClientRef: "" });
  audit_(me, "hapus_foto_profil", targetId,
    "Foto profil " + (target.nama || "") + " dihapus oleh " +
    me.nama);
  return { status: "ok", fotoProfilUrl: "",
    message: "Foto profil dihapus." };
}

/* v0.1.0-beta: foto sampul profil (gaya Facebook). Sama seperti foto
   profil: unggah/ganti sendiri, Drive WargaKu/Foto Sampul, lama ke
   sampah, clientRef idempoten; hapus oleh sendiri/pengurus. */
function unggahFotoSampul_(req, me) {
  var ref = clientRef_(req);
  var saya = rows_("Warga").filter(function (w) {
    return w.id === me.id; })[0] || me;
  if (ref && String(saya.fotoSampulClientRef || "") === ref &&
      saya.fotoSampulUrl) {
    return { status: "ok", duplikat: true,
      fotoSampulUrl: String(saya.fotoSampulUrl),
      message: "Foto sampul ini sudah terunggah sebelumnya." };
  }
  var unggah = unggahFotoDrive_(req.dataBase64 || req.base64 || "",
    req.mimeType || req.contentType || "", ["Foto Sampul"],
    "sampul-" + namaAmanDrive_(me.nama, 40));
  var fileLama = String(saya.fotoSampulFileId || "");
  try {
    updateRow_("Warga", me.id, {
      fotoSampulUrl: unggah.thumbnailUrl,
      fotoSampulFileId: unggah.driveFileId,
      fotoSampulClientRef: ref || "" });
  } catch (e) {
    try { sampahDrive_(unggah.driveFileId); } catch (e2) {}
    throw e;
  }
  if (fileLama && fileLama !== unggah.driveFileId) {
    try { sampahDrive_(fileLama); } catch (e) {}
  }
  audit_(me, "unggah_foto_sampul", me.id,
    "Foto sampul " + me.nama + " diperbarui");
  return { status: "ok", fotoSampulUrl: unggah.thumbnailUrl,
    message: "Foto sampul tersimpan." };
}
function hapusFotoSampul_(req, me) {
  var targetId = String(req.wargaId || me.id);
  var target = rows_("Warga").filter(function (w) {
    return w.id === targetId; })[0];
  if (!target) throw new Error("Warga tidak ditemukan");
  var sendiri = targetId === me.id;
  if (!sendiri && hakAksesWarga_(me).indexOf("kelola_warga") < 0) {
    throw new Error("Hanya pemilik akun atau pengurus kelola " +
      "warga yang bisa menghapus foto sampul ini");
  }
  if (!target.fotoSampulUrl && !target.fotoSampulFileId) {
    return { status: "ok", duplikat: true, fotoSampulUrl: "",
      message: "Foto sampul sudah tidak ada." };
  }
  if (target.fotoSampulFileId) sampahDrive_(target.fotoSampulFileId);
  updateRow_("Warga", targetId, { fotoSampulUrl: "",
    fotoSampulFileId: "", fotoSampulClientRef: "" });
  audit_(me, "hapus_foto_sampul", targetId,
    "Foto sampul " + (target.nama || "") + " dihapus oleh " + me.nama);
  return { status: "ok", fotoSampulUrl: "",
    message: "Foto sampul dihapus." };
}

function simpanPengaturan_(key, value, actor) {
  simpanBanyakPengaturan_({ }, actor, key, value);
}
function simpanBanyakPengaturan_(map, actor, satuKey, satuValue) {
  if (satuKey !== undefined) { map = {}; map[satuKey] = satuValue; }
  var keys = Object.keys(map);
  if (!keys.length) return;
  var sh = sheet_("Pengaturan");
  var last = sh.getLastRow();
  var now = nowIso_(), oleh = actor ? actor.nama : "sistem";
  var barisBaru = [];
  if (last >= 2) {
    var data = sh.getRange(2, 1, last - 1, 4).getValues();
    var ada = {};
    data.forEach(function (r, i) {
      if (map.hasOwnProperty(String(r[0]))) {
        ada[String(r[0])] = true;
        data[i][1] = map[String(r[0])]; data[i][2] = now; data[i][3] = oleh;
      }
    });
    sh.getRange(2, 1, last - 1, 4).setValues(data);
    keys.forEach(function (k) {
      if (!ada[k]) barisBaru.push({ key: k, value: map[k],
        updatedAt: now, updatedBy: oleh });
    });
  } else {
    keys.forEach(function (k) {
      barisBaru.push({ key: k, value: map[k], updatedAt: now, updatedBy: oleh });
    });
  }
  if (barisBaru.length) appendMany_("Pengaturan", barisBaru);
  invalidateRows_("Pengaturan");
  invalidateBootstrap_();
}

function updatePengaturan_(req, me) {
  requireHak_(me, "kelola_pengaturan");
  var boleh = ["namaWilayah", "namaSatuan", "nomorSatuan", "namaInduk",
    "nomorInduk", "desaKelurahan", "kecamatan", "kabupatenKota",
    "logoUrl", "warnaTema", "relayUrl"];
  var map = {};
  boleh.forEach(function (key) {
    if (req[key] !== undefined) map[key] = String(req[key]).trim();
  });
  var sekarang = pengaturanMap_(), berubah = {};
  Object.keys(map).forEach(function (key) {
    if (String(sekarang[key] || "") !== map[key]) berubah[key] = map[key];
  });
  if (!Object.keys(berubah).length) {
    return { status: "ok", duplikat: true, wilayah: wilayah_() };
  }
  if (berubah.relayUrl !== undefined &&
      berubah.relayUrl &&
      !validUrlRelay_(berubah.relayUrl)) {
    throw new Error("URL relay harus " +
      "https://script.google.com/macros/s/.../exec");
  }
  simpanBanyakPengaturan_(berubah, me);
  audit_(me, "ubah_pengaturan", "", "Identitas wilayah diperbarui");
  var hasil = { status: "ok", wilayah: wilayah_() };
  if (berubah.relayUrl !== undefined) {
    if (berubah.relayUrl) daftarRTKeRelay_(me);
    else catatStatusRelay_(false);
    hasil.relay = statusRelayOut_();
  }
  return hasil;
}

function saveMetodePembayaran_(req, me) {
  if (hakAksesWarga_(me).indexOf("kelola_kas") < 0 &&
      hakAksesWarga_(me).indexOf("kelola_pengaturan") < 0) {
    throw new Error("Anda tidak punya hak akses mengatur metode pembayaran");
  }
  var ref = clientRef_(req), existing = null;
  if (req.id) {
    existing = rows_("MetodePembayaran").filter(function (m) {
      return m.id === req.id; })[0] || null;
    if (!existing) throw new Error("Metode pembayaran tidak ditemukan");
    if (ref && String(existing.clientRef || "") === ref) {
      return { status: "ok", id: req.id, duplikat: true };
    }
  } else if (ref) {
    var lama = cariByClientRef_("MetodePembayaran", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true };
  }
  var nama = String(req.nama || "").trim();
  if (!nama) throw new Error("Nama metode pembayaran wajib diisi");
  // v0.1.0-beta: metode bayar cukup Tunai + Transfer. Jenis lain (QRIS,
  // e-wallet, lainnya) ditolak; detail QRIS/e-wallet ditulis di
  // detail Transfer. Edit tanpa field jenis mempertahankan jenis lama.
  var jenis = String(req.jenis === undefined || req.jenis === null
    ? "" : req.jenis).trim().toLowerCase();
  if (!jenis && existing) jenis = String(existing.jenis || "");
  if (jenis !== "tunai" && jenis !== "transfer") {
    throw new Error("Jenis metode pembayaran hanya boleh Tunai atau " +
      "Transfer. QRIS/e-wallet bukan metode terpisah lagi: aktifkan " +
      "Transfer dan tulis detail QRIS/e-wallet di detail Transfer.");
  }
  var bentrok = rows_("MetodePembayaran").some(function (m) {
    return String(m.jenis) === jenis &&
      (!existing || m.id !== existing.id);
  });
  if (bentrok) {
    throw new Error("Metode " + (jenis === "tunai" ? "Tunai" : "Transfer") +
      " sudah ada. Ubah metode yang ada, jangan buat baru.");
  }
  var now = nowIso_();
  var aktif = req.aktif === undefined
    ? (existing ? String(existing.aktif) : "0") : (req.aktif ? "1" : "0");
  var detail = req.detail === undefined
    ? (existing ? String(existing.detail || "") : "")
    : String(req.detail || "");
  var urutan = req.urutan === undefined
    ? (existing ? Number(existing.urutan) || 99 : 99)
    : Number(req.urutan) || 99;
  detail = String(detail || "").trim().slice(0, 1000);
  if (jenis === "transfer" && aktif === "1" && !detail) {
    throw new Error("Transfer aktif wajib mengisi detail tujuan " +
      "(nomor rekening/e-wallet/QRIS dan nama pemiliknya) agar " +
      "warga tahu harus transfer ke mana.");
  }
  if (req.id) {
    updateRow_("MetodePembayaran", req.id, { nama: nama,
      jenis: jenis,
      aktif: aktif, detail: detail,
      urutan: urutan, updatedAt: now,
      clientRef: ref || String(existing.clientRef || "") });
    audit_(me, "ubah_metode_pembayaran", req.id, nama);
    return { status: "ok", id: req.id };
  }
  var id = uid_();
  append_("MetodePembayaran", { id: id, nama: nama,
    jenis: jenis, aktif: aktif,
    detail: detail, urutan: urutan,
    createdAt: now, updatedAt: now, clientRef: ref });
  audit_(me, "tambah_metode_pembayaran", id, nama);
  return { status: "ok", id: id };
}

function ensureRtId_(sheets) {
  // rtId = identitas unik server RT ini (bukan rahasia), disimpan di
  // ScriptProperties + sheet Pengaturan agar tahan migrasi.
  var sh = sheets.Pengaturan;
  var last = sh.getLastRow();
  if (last >= 2) {
    var data = sh.getRange(2, 1, last - 1, 2).getValues();
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][0]) === "rtId" && data[i][1]) {
        propSet_("RT_ID", String(data[i][1]));
        return;
      }
    }
  }
  var rt = propGet_("RT_ID") || uid_();
  sh.appendRow(["rtId", rt, nowIso_(), "sistem"]);
  propSet_("RT_ID", rt);
  invalidateRows_("Pengaturan");
}

function rtId_() {
  var rt = propGet_("RT_ID");
  if (rt) return rt;
  rt = pengaturanMap_().rtId || "";
  if (rt) propSet_("RT_ID", rt);
  return rt;
}

/* ---------------- Kartu QR KK (v0.1.0-beta) ----------------
 * Kode QR unik acak per KK tersimpan di kolom KK.qrKode. Payload
 * kartu: WARGAKU-KK-v1|<rtId>|<kkId>|<qrKode> — tanpa PIN/data
 * sensitif. QR hanya memilih KK; transaksi tetap dicatat/disetujui
 * pengurus dan server memvalidasi kode (QR lama/asing ditolak). */
function kodeQrBaru_() {
  return sha256Hex_(uid_() + ":" + uid_() + ":" + nowIso_()).slice(0, 24);
}
function payloadQrKK_(kk) {
  if (!kk || !kk.qrKode) return "";
  return "WARGAKU-KK-v1|" + rtId_() + "|" + kk.id + "|" + kk.qrKode;
}
function ensureQrKodeKK_() {
  var semua = rows_("KK");
  var terpakai = {}, patch = {};
  semua.forEach(function (k) {
    if (k.qrKode) terpakai[String(k.qrKode)] = true;
  });
  semua.forEach(function (k) {
    if (k.qrKode) return;
    var kode = kodeQrBaru_();
    while (terpakai[kode]) kode = kodeQrBaru_();
    terpakai[kode] = true;
    patch[k.id] = { qrKode: kode, updatedAt: nowIso_() };
  });
  if (Object.keys(patch).length) batchPatchByIds_("KK", patch);
}
function parsePayloadQrKK_(teks) {
  var bagian = String(teks || "").trim().split("|");
  if (bagian.length !== 4 || bagian[0] !== "WARGAKU-KK-v1" ||
      !bagian[1] || !bagian[2] || !bagian[3]) return null;
  return { rtId: bagian[1], kkId: bagian[2], kode: bagian[3] };
}
function kkDariQr_(payload) {
  var parsed = parsePayloadQrKK_(payload);
  if (!parsed) {
    throw new Error("QR itu bukan Kartu QR KK WargaKu. " +
      "Pindai kartu KK warga, atau pilih nama secara manual.");
  }
  if (parsed.rtId !== rtId_()) {
    throw new Error("Kartu QR ini milik RT lain, tidak bisa dipakai " +
      "di RT ini.");
  }
  var kk = kkById_(parsed.kkId);
  if (!kk || String(kk.qrKode || "") !== parsed.kode) {
    throw new Error("Kartu QR tidak dikenal atau sudah diganti. " +
      "Minta kartu terbaru, atau pilih nama secara manual.");
  }
  if (String(kk.status) !== "aktif") {
    throw new Error("Kartu QR milik " + kk.namaKepala +
      " tidak aktif (status KK: " + kk.status + "), tidak bisa " +
      "dipakai untuk transaksi. Hubungi pengurus RT.");
  }
  return kk;
}
// Sumber transaksi pengurus: "qr" bila payload kartu dikirim dan
// cocok dengan KK transaksi; selain itu "manual". QR salah/asing/
// milik KK lain menolak transaksi agar tidak salah orang.
function sumberTransaksi_(req, kkId) {
  var payload = String((req && req.qrPayload) || "").trim();
  if (!payload) return "manual";
  var kk = kkDariQr_(payload);
  if (kk.id !== kkId) {
    throw new Error("Kartu QR milik " + kk.namaKepala +
      (kk.noRumah ? " (No. rumah " + kk.noRumah + ")" : "") +
      ", bukan KK yang dipilih. Transaksi dibatalkan agar tidak " +
      "salah orang.");
  }
  return "qr";
}
function bolehScanQr_(me) {
  var hak = hakAksesWarga_(me);
  if (hak.indexOf("kelola_warga") >= 0 ||
      hak.indexOf("kelola_kas") >= 0 ||
      hak.indexOf("kelola_tabungan") >= 0) return true;
  return rows_("ProgramIuran").some(function (pr) {
    return String(pr.aktif) === "1" && isPetugas_(me, pr);
  });
}
function validasiQrKK_(req, me) {
  if (!bolehScanQr_(me)) {
    throw new Error("Hanya pengurus terkait yang bisa memindai " +
      "Kartu QR KK untuk transaksi.");
  }
  var kk = kkDariQr_(req.qrPayload);
  return { status: "ok", kk: { id: kk.id, namaKepala: kk.namaKepala,
    alamat: kk.alamat || "", noRumah: String(kk.noRumah || ""),
    status: kk.status, qrPayload: payloadQrKK_(kk) } };
}
function buatUlangQrKK_(req, me) {
  requireHak_(me, "kelola_warga");
  var kk = kkById_(req.kkId);
  if (!kk) throw new Error("KK tidak ditemukan");
  if (String(kk.status) !== "aktif") {
    throw new Error("Kartu QR KK yang tidak aktif tidak bisa " +
      "dibuat ulang; aktifkan dulu KK-nya");
  }
  var ref = clientRef_(req);
  // Idempoten per clientRef: retry klik yang sama tidak mengganti
  // kode dua kali (penanda disimpan di audit target+detail ref).
  if (ref) {
    var lama = rows_("Audit").filter(function (a) {
      return a.action === "buat_ulang_qr_kk" && a.target === kk.id &&
        String(a.detail || "").indexOf("ref:" + ref) >= 0;
    })[0];
    if (lama) {
      return { status: "ok", id: kk.id, duplikat: true,
        qrPayload: payloadQrKK_(kk),
        message: "Kode QR sudah dibuat ulang sebelumnya." };
    }
  }
  var terpakai = {};
  rows_("KK").forEach(function (k) {
    if (k.id !== kk.id && k.qrKode) terpakai[String(k.qrKode)] = true;
  });
  var kode = kodeQrBaru_();
  while (terpakai[kode] || kode === String(kk.qrKode || "")) {
    kode = kodeQrBaru_();
  }
  updateRow_("KK", kk.id, { qrKode: kode, updatedAt: nowIso_() });
  kk.qrKode = kode;
  audit_(me, "buat_ulang_qr_kk", kk.id,
    kk.namaKepala + (ref ? " ref:" + ref : ""));
  pushKe_(wargaAktifDariKK_([kk.id]), me,
    "Kartu QR diterbitkan ulang",
    "Kartu QR warga Anda diterbitkan ulang pengurus. Kartu QR " +
      "lama tidak berlaku lagi; minta kartu baru ke pengurus.",
    "beranda");
  return { status: "ok", id: kk.id, qrPayload: payloadQrKK_(kk),
    message: "Kode QR baru dibuat. Kartu QR lama tidak berlaku lagi." };
}
function listMetodePembayaran_(me) {
  var hak = hakAksesWarga_(me);
  var bolehSemua = hak.indexOf("kelola_kas") >= 0 ||
                   hak.indexOf("kelola_tabungan") >= 0 ||
                   hak.indexOf("kelola_pengaturan") >= 0;
  // Warga biasa hanya melihat metode AKTIF; metode mati (mis. transfer
  // yang tidak disediakan RT) tidak ditampilkan sama sekali.
  var metode = rows_("MetodePembayaran").filter(function (m) {
    return bolehSemua || String(m.aktif) === "1";
  });
  return { status: "ok", metode: metode };
}

function registerPerangkat_(req, me) {
  // Token FCM dari APK, terikat warga yang login + rtId server ini.
  var token = String(req.token || "").trim();
  if (!token) return { status: "ok", id: "", message: "Token kosong" };
  simpanTokenPerangkatWarga_(me, token, req.platform, req.appVersion);
  var baris = rows_("Perangkat").filter(function (x) {
    return x.token === token; })[0];
  return { status: "ok", id: baris ? baris.id : "", rtId: rtId_() };
}

function unregisterPerangkat_(req, me) {
  // Dipanggil saat logout: token HP ini tidak lagi menerima push untuk
  // warga yang keluar dari server RT ini.
  var token = String(req.token || "").trim();
  var now = nowIso_();
  var patch = {}, tokenMilikSaya = false;
  rows_("Perangkat").forEach(function (x) {
    if (x.wargaId === me.id && (!token || x.token === token)) {
      patch[x.id] = { aktif: "0", updatedAt: now };
      if (token && x.token === token) tokenMilikSaya = true;
    }
  });
  batchPatchByIds_("Perangkat", patch);
  // Token HP ini bisa sudah berpindah ke akun warga lain di RT
  // yang sama (HP dipakai bergantian): jangan cabut tokennya
  // dari relay bila barisnya bukan lagi milik saya.
  if (!token) {
    cabutTokenKeRelay_([me.id], [], me);
  } else if (tokenMilikSaya) {
    cabutTokenKeRelay_([], [token], me);
  }
  return { status: "ok" };
}

function qrSayaDashboard_(me) {
  var kk = kkById_(me.kkId);
  if (!kk) return null;
  return { id: kk.id, namaKepala: kk.namaKepala,
    alamat: kk.alamat || "", noRumah: String(kk.noRumah || ""),
    status: kk.status,
    qrPayload: String(kk.status) === "aktif"
      ? payloadQrKK_(kk) : "" };
}
function qrDirektoriDashboard_(me, hak) {
  // Direktori scan Beranda hanya untuk pengurus terkait; warga biasa
  // hanya menerima QR KK-nya sendiri (qrSaya), bukan kode KK lain.
  var boleh = hak.indexOf("kelola_warga") >= 0 ||
    hak.indexOf("kelola_kas") >= 0 ||
    hak.indexOf("kelola_tabungan") >= 0 ||
    rows_("ProgramIuran").some(function (pr) {
      return String(pr.aktif) === "1" && isPetugas_(me, pr);
    });
  if (!boleh) return [];
  return rows_("KK").filter(function (k) {
    return k.status === "aktif";
  }).map(function (k) {
    return { id: k.id, namaKepala: k.namaKepala,
      alamat: k.alamat || "", noRumah: String(k.noRumah || ""),
      qrPayload: payloadQrKK_(k) };
  });
}
function dashboard_(me) {
  var warga = rows_("Warga");
  var hak = hakAksesWarga_(me);
  var malamIni = rondaEfektif_(tanggalHariIni_());
  var terdekat = kegiatanTerdekat_(me);
  var izinMenunggu = hak.indexOf("kelola_ronda") >= 0
    ? rows_("RondaPengecualian").filter(function (x) {
        return x.status === "menunggu"; }).length : 0;
  var fotoMenunggu = hak.indexOf("kelola_kegiatan") >= 0
    ? rows_("FotoKegiatan").filter(function (x) {
        return x.status === "menunggu"; }).length : 0;
  // v0.1.0-beta: badge laporan lingkungan + jimpitan + pengganti jabatan.
  var laporanBadge = badgeLaporanLingkungan_(me, hak);
  var jimpitanMenunggu = hak.indexOf("kelola_kas") >= 0
    ? rows_("JimpitanSesi").filter(function (x) {
        return x.status === "dilaporkan"; }).length : 0;
  var penggantiMenunggu = rows_("PenggantiJabatan").filter(
    function (x) {
      return bolehPutuskanPengganti_(x, me).setujui;
    }).length;
  // Pengumuman diturunkan dari data ronda/kegiatan nyata (bukan
  // push: relay pengirim belum dibangun, jadi hanya dalam aplikasi).
  var pengumuman = [];
  if (malamIni.libur) {
    pengumuman.push("Ronda malam ini (" + malamIni.namaHari +
      ") libur" + (malamIni.alasanLibur
        ? ": " + malamIni.alasanLibur : "") + ".");
  } else if (malamIni.nama.length) {
    pengumuman.push("Ronda malam ini (" + malamIni.namaHari + "): " +
      malamIni.nama.join(", ") + ".");
  }
  if (terdekat) {
    pengumuman.push("Kegiatan terdekat: " + terdekat.judul + ", " +
      terdekat.tanggal + (terdekat.jam ? " pukul " + terdekat.jam : "") +
      (terdekat.lokasi ? " di " + terdekat.lokasi : "") + ".");
  }
  if (izinMenunggu) {
    pengumuman.push(izinMenunggu +
      " pengajuan izin/tukar ronda menunggu keputusan.");
  }
  if (fotoMenunggu) {
    pengumuman.push(fotoMenunggu +
      " foto kegiatan menunggu persetujuan.");
  }
  if (laporanBadge.baru) {
    pengumuman.push(laporanBadge.baru +
      " laporan lingkungan baru menunggu ditangani" +
      (laporanBadge.mendesak
        ? " (" + laporanBadge.mendesak + " mendesak)" : "") + ".");
  }
  if (laporanBadge.sayaBerubah) {
    pengumuman.push("Laporan lingkungan Anda ada perkembangan status.");
  }
  if (jimpitanMenunggu) {
    pengumuman.push(jimpitanMenunggu +
      " jimpitan ronda dilaporkan menunggu konfirmasi bendahara.");
  }
  if (penggantiMenunggu) {
    pengumuman.push(penggantiMenunggu +
      " pengajuan pengganti jabatan menunggu keputusan.");
  }
  return {
    status: "ok", wilayah: wilayah_(),
    jumlahWargaAktif: warga.filter(function (w) {
      return w.status === "aktif"; }).length,
    jumlahKK: rows_("KK").filter(function (k) {
      return k.status === "aktif"; }).length,
    menungguPersetujuan: hak.indexOf("kelola_warga") >= 0
      ? warga.filter(function (w) { return w.status === "menunggu"; }).length
      : 0,
    permintaanResetPin: hak.indexOf("kelola_warga") >= 0
      ? warga.filter(function (w) { return !!w.pinResetRequestedAt; }).length
      : 0,
    kas: kasRingkasanDashboard_(me, hak),
    tabungan: tabunganRingkasanDashboard_(me, hak),
    qrSaya: qrSayaDashboard_(me),
    qrDirektori: qrDirektoriDashboard_(me, hak),
    petugasKas: rows_("ProgramIuran").some(function (pr) {
      return String(pr.aktif) === "1" && isPetugas_(me, pr); }),
    pengurus: pengurusList_(),
    rondaMalamIni: { tanggal: malamIni.tanggal, hari: malamIni.hari,
      namaHari: malamIni.namaHari, kkIds: malamIni.kkIds,
      nama: malamIni.nama, libur: malamIni.libur,
      alasanLibur: malamIni.alasanLibur || "",
      adaReguTerjadwal: malamIni.adaReguTerjadwal,
      ketuaKkId: malamIni.ketuaKkId, ketuaNama: malamIni.ketuaNama },
    // Kartu feed "🌙 Ronda Malam Ini" tampil 18.00-05.59: hariIni
    // untuk 18.00-23.59, kemarin untuk 00.00-05.59 (malam berjalan).
    // Isi hanya nama petugas + ketua + libur, tanpa data pengurus.
    rondaFeed: (function () {
      function out(r) {
        return { tanggal: r.tanggal, hari: r.hari,
          namaHari: r.namaHari, nama: r.nama, kkIds: r.kkIds,
          libur: r.libur, alasanLibur: r.alasanLibur || "",
          adaReguTerjadwal: r.adaReguTerjadwal,
          ketuaKkId: r.ketuaKkId, ketuaNama: r.ketuaNama };
      }
      return { hariIni: out(malamIni),
        kemarin: out(rondaEfektif_(
          tambahHari_(malamIni.tanggal, -1))) };
    })(),
    kegiatanTerdekat: terdekat,
    pengumuman: pengumuman,
    jadwalTerdekat: terdekat ? [terdekat] : [],
    izinRondaMenunggu: izinMenunggu,
    fotoMenunggu: fotoMenunggu,
    laporanBaru: laporanBadge.baru,
    laporanMendesak: laporanBadge.mendesak,
    laporanSayaBerubah: laporanBadge.sayaBerubah,
    laporanUnik: laporanBadge.unik,
    polingBelumDipilih: laporanBadge.polingBelumDipilih || 0,
    jimpitanMenungguKonfirmasi: jimpitanMenunggu,
    penggantiJabatanMenunggu: penggantiMenunggu,
    badges: { izinRondaMenunggu: izinMenunggu,
              fotoMenunggu: fotoMenunggu,
              laporanBaru: laporanBadge.baru,
              laporanMendesak: laporanBadge.mendesak,
              laporanSayaBerubah: laporanBadge.sayaBerubah,
              laporanUnik: laporanBadge.unik,
              polingBelumDipilih: laporanBadge.polingBelumDipilih || 0,
              jimpitanMenungguKonfirmasi: jimpitanMenunggu,
              penggantiJabatanMenunggu: penggantiMenunggu }
  };
}

/* ================= Tahap 2: Kas / Iuran / Tarikan =================
 * Jenis iuran dinamis per RT; peserta per program (program kebersihan
 * hanya menagih KK yang ikut). Tarikan per program, tidak diasumsikan
 * semua program ditagih sekaligus. Metode pembayaran dinamis: yang
 * tidak diaktifkan pengurus tidak tampil dan ditolak server.
 * Pembayaran mandiri non-tunai berstatus menunggu_verifikasi dengan
 * referensi bukti (teks); unggah foto bukti belum ada di v0.2.
 */

var PERIODE_IURAN = ["sekali", "mingguan", "bulanan", "tahunan", "fleksibel"];
var NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function num_(v) { var n = Number(v); return isNaN(n) ? 0 : n; }
function uang_(v, label) {
  var n = Math.round(num_(v));
  if (!isFinite(n) || !(n > 0) || n > 1000000000000) {
    throw new Error((label || "Jumlah") +
      " harus lebih dari 0 dan wajar");
  }
  return n;
}
function programById_(id) {
  return rows_("ProgramIuran").filter(function (x) {
    return x.id === id; })[0] || null;
}
function kkById_(id) {
  return rows_("KK").filter(function (x) { return x.id === id; })[0] || null;
}
function metodeById_(id) {
  return rows_("MetodePembayaran").filter(function (x) {
    return x.id === id; })[0] || null;
}
function canKas_(me) { return hakAksesWarga_(me).indexOf("kelola_kas") >= 0; }
function isPetugas_(me, program) {
  return !!program && parseJsonArray_(program.petugasIds).indexOf(me.id) >= 0;
}
function requireKasAtauPetugas_(me, program) {
  if (!canKas_(me) && !isPetugas_(me, program)) {
    throw new Error("Anda bukan bendahara/petugas penarik jenis iuran ini");
  }
}
function kasCtx_() {
  // Peta dibangun SEKALI per request dari rows_ yang ter-cache; helper
  // di bawah memakainya bersama, bukan membaca sheet berulang.
  var ctx = { programMap: {}, kkMap: {}, wargaMap: {}, wargaNamaMap: {},
              metodeRows: rows_("MetodePembayaran") };
  rows_("ProgramIuran").forEach(function (x) { ctx.programMap[x.id] = x; });
  rows_("KK").forEach(function (x) { ctx.kkMap[x.id] = x; });
  rows_("Warga").forEach(function (x) {
    ctx.wargaMap[x.id] = x; ctx.wargaNamaMap[x.id] = x.nama;
  });
  return ctx;
}
function metodeAktifProgram_(program, metodeRows) {
  var dipilih = parseJsonArray_(program.metodeIds);
  return (metodeRows || rows_("MetodePembayaran")).filter(function (m) {
    return String(m.aktif) === "1" &&
      (String(m.jenis) === "tunai" || String(m.jenis) === "transfer") &&
      (dipilih.length === 0 || dipilih.indexOf(m.id) >= 0);
  }).sort(function (a, b) { return num_(a.urutan) - num_(b.urutan); });
}
function metodeOut_(m) {
  return { id: m.id, nama: m.nama, jenis: m.jenis, detail: m.detail || "" };
}
function programOut_(program, me, ctx) {
  ctx = ctx || kasCtx_();
  var wargaMap = ctx.wargaNamaMap;
  return {
    id: program.id, nama: program.nama, deskripsi: program.deskripsi || "",
    nominal: num_(program.nominal), periode: program.periode,
    jatuhTempoHari: program.jatuhTempoHari || "",
    jatuhTempoTanggal: tanggalIsoWib_(program.jatuhTempoTanggal) ||
      String(program.jatuhTempoTanggal || ""),
    pesertaMode: program.pesertaMode,
    petugasIds: parseJsonArray_(program.petugasIds),
    petugas: parseJsonArray_(program.petugasIds).map(function (id) {
      return wargaMap[id] || ""; }).filter(Boolean),
    metodeIds: parseJsonArray_(program.metodeIds),
    metodeAktif: metodeAktifProgram_(program, ctx.metodeRows).map(metodeOut_),
    aktif: String(program.aktif) === "1",
    periodeMulaiKey: String(program.periodeMulaiKey || ""),
    tagihanPertamaLabel: labelTagihanPertama_(program),
    sayaPetugas: isPetugas_(me, program)
  };
}

function saveProgramIuran_(req, me) {
  requireHak_(me, "kelola_kas");
  var ref = clientRef_(req), existing = null;
  if (req.id) {
    existing = programById_(req.id);
    if (!existing) throw new Error("Jenis iuran tidak ditemukan");
    if (ref && String(existing.clientRef || "") === ref) {
      return { status: "ok", id: req.id, duplikat: true };
    }
  } else if (ref) {
    var lama = cariByClientRef_("ProgramIuran", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true };
  }
  var nama = String(req.nama || "").trim();
  if (!nama) throw new Error("Nama jenis iuran wajib diisi");
  var periode = String(req.periode || "bulanan");
  if (PERIODE_IURAN.indexOf(periode) < 0) {
    throw new Error("Periode tidak dikenal: " + periode);
  }
  var pesertaMode = req.pesertaMode === "peserta" ? "peserta" : "semua";
  var nominal = Math.round(num_(req.nominal));
  if (!isFinite(nominal) || nominal < 0 || nominal > 1000000000000) {
    throw new Error("Nominal tidak valid");
  }
  if (req.jatuhTempoHari !== undefined && req.jatuhTempoHari !== "" &&
      req.jatuhTempoHari !== null) {
    var jth = Number(req.jatuhTempoHari);
    if (!isFinite(jth) || jth < 1 || jth > 28 ||
        Math.round(jth) !== jth) {
      throw new Error("Tanggal jatuh tempo harus 1-28");
    }
  }
  if (req.jatuhTempoTanggal &&
      !validTanggal_(String(req.jatuhTempoTanggal).slice(0, 10))) {
    throw new Error("Tanggal jatuh tempo tidak valid");
  }
  var wargaAktif = rows_("Warga").filter(function (w) {
    return w.status === "aktif"; }).map(function (w) { return w.id; });
  var petugasIds = (req.petugasIds || []).filter(function (id) {
    return wargaAktif.indexOf(id) >= 0; });
  var metodeAda = {};
  rows_("MetodePembayaran").forEach(function (m) { metodeAda[m.id] = true; });
  var metodeIds = (req.metodeIds || []).filter(function (id) {
    return !!metodeAda[id]; });
  var now = nowIso_();
  var data = {
    nama: nama, deskripsi: String(req.deskripsi || ""), nominal: nominal,
    periode: periode,
    jatuhTempoHari: req.jatuhTempoHari ? Number(req.jatuhTempoHari) : "",
    jatuhTempoTanggal: String(req.jatuhTempoTanggal || ""),
    pesertaMode: pesertaMode,
    petugasIds: JSON.stringify(petugasIds),
    metodeIds: JSON.stringify(metodeIds),
    // Edit tanpa field aktif tidak mengaktifkan lagi program arsip.
    aktif: req.aktif === undefined
      ? (existing ? String(existing.aktif) : "1")
      : (req.aktif === false || req.aktif === 0 || req.aktif === "0"
         ? "0" : "1"),
    updatedAt: now,
    clientRef: ref || (existing ? String(existing.clientRef || "") : ""),
    // v0.1.0-beta: program baru mulai ditagih periode berikutnya, bukan
    // periode berjalan (jangan terasa utang bulan ini). Edit yang
    // mengganti jenis periode juga mulai periode berikutnya; edit
    // lain mempertahankan batas yang sudah ada.
    periodeMulaiKey: !existing
      ? periodeMulaiKeyUntuk_(periode, new Date())
      : (String(existing.periode) !== periode
         ? periodeMulaiKeyUntuk_(periode, new Date())
         : String(existing.periodeMulaiKey || ""))
  };
  if (req.id) {
    if (data.aktif === "0") jagaProgramJimpitan_(req.id);
    updateRow_("ProgramIuran", req.id, data);
    audit_(me, "ubah_program_iuran", req.id, nama);
    return { status: "ok", id: req.id,
      periodeMulaiKey: data.periodeMulaiKey,
      tagihanPertamaLabel: labelTagihanPertama_(
        Object.assign({}, existing, data)) };
  }
  var id = uid_();
  data.id = id; data.createdAt = now; data.createdBy = me.id;
  append_("ProgramIuran", data);
  audit_(me, "tambah_program_iuran", id, nama);
  // Program baru: peserta berakun (mode semua = semua KK aktif;
  // mode peserta menyusul lewat savePesertaIuran) + petugasnya.
  // Program baru bersifat umum: semua warga berakun aktif.
  pushKe_(semuaWargaAktifIds_(), me, "Jenis iuran baru",
    "Jenis iuran baru: " + nama + ". " +
    (labelTagihanPertama_(data)
       ? labelTagihanPertama_(data) + ". " : "") +
    "Lihat di menu Kas.", "kas");
  return { status: "ok", id: id,
    periodeMulaiKey: data.periodeMulaiKey,
    tagihanPertamaLabel: labelTagihanPertama_(data) };
}

function jagaProgramJimpitan_(programId) {
  var atur = jimpitanPengaturanRow_();
  if (atur && String(atur.aktif) === "1" &&
      String(atur.programKasId || "") === String(programId || "")) {
    throw new Error("Kas ini menampung hasil jimpitan yang sedang " +
      "aktif. Matikan jimpitan dulu (menu Kegiatan > Ronda) " +
      "sebelum mengarsipkan/menghapus kas ini.");
  }
}
function arsipProgramIuran_(req, me) {
  requireHak_(me, "kelola_kas");
  var program = programById_(req.programId || req.id);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  jagaProgramJimpitan_(program.id);
  if (String(program.aktif) !== "1") {
    return { status: "ok", id: program.id, duplikat: true };
  }
  // Riwayat tetap; ensureTagihanBerjalan hanya membuat tagihan program
  // aktif, jadi program arsip tidak ditagih periode berikutnya.
  updateRow_("ProgramIuran", program.id,
             { aktif: "0", updatedAt: nowIso_() });
  audit_(me, "arsip_program_iuran", program.id, program.nama);
  pushKe_(pesertaProgramIuranIds_(program), me,
    "Jenis iuran diarsipkan",
    "Jenis iuran " + program.nama + " diarsipkan dan tidak ditagih " +
      "lagi. Riwayat tetap tersimpan.", "kas");
  return { status: "ok", id: program.id,
    message: "Jenis iuran \"" + program.nama + "\" diarsipkan. Riwayat tetap " +
      "tersimpan dan tagihan baru tidak dibuat." };
}
function aktifkanProgramIuran_(req, me) {
  requireHak_(me, "kelola_kas");
  var program = programById_(req.programId || req.id);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  if (String(program.aktif) === "1") {
    return { status: "ok", id: program.id, duplikat: true };
  }
  updateRow_("ProgramIuran", program.id,
             { aktif: "1", updatedAt: nowIso_() });
  audit_(me, "aktifkan_program_iuran", program.id, program.nama);
  pushKe_(pesertaProgramIuranIds_(program), me,
    "Jenis iuran aktif lagi",
    "Jenis iuran " + program.nama + " diaktifkan lagi.", "kas");
  return { status: "ok", id: program.id,
    message: "Jenis iuran \"" + program.nama + "\" diaktifkan lagi." };
}
function hapusProgramIuran_(req, me) {
  requireHak_(me, "kelola_kas");
  var program = programById_(req.programId || req.id);
  if (program) jagaProgramJimpitan_(program.id);
  if (!program) {
    return { status: "ok", duplikat: true,
      message: "Jenis iuran sudah terhapus sebelumnya." };
  }
  // Pembayaran aktif = uang/riwayat nyata: tidak boleh hilang permanen.
  // Tagihan otomatis yang belum dibayar BUKAN penghalang: program
  // duplikat biasanya sudah terlanjur dibuatkan tagihan saat menu Kas
  // dibuka, jadi tagihan itu ikut dibersihkan bersama programnya.
  var pembayaran = rows_("Pembayaran").filter(function (x) {
    return x.programId === program.id; });
  var pembayaranAktif = pembayaran.filter(function (x) {
    return x.status === "tercatat" || x.status === "terverifikasi" ||
      x.status === "menunggu_verifikasi"; });
  if (pembayaranAktif.length) {
    var err = new Error("Jenis iuran \"" + program.nama + "\" tidak bisa " +
      "dihapus permanen karena sudah ada " + pembayaranAktif.length +
      " pembayaran. Arsipkan jenis iuran saja: riwayat tetap tersimpan " +
      "dan tagihan baru tidak dibuat.");
    err.code = "PROGRAM_ADA_PEMBAYARAN";
    err.arsipTersedia = true;
    err.jumlahPembayaran = pembayaranAktif.length;
    throw err;
  }
  var adaMutasi = rows_("KasMutasi").some(function (m) {
    return m.programId === program.id; });
  var adaSerah = rows_("SerahTerima").some(function (x) {
    return x.programId === program.id; });
  if (adaMutasi || adaSerah) {
    var errM = new Error("Jenis iuran \"" + program.nama + "\" tidak bisa " +
      "dihapus permanen karena sudah ada mutasi kas/serah terima. " +
      "Arsipkan jenis iuran saja agar saldo tetap terjelaskan.");
    errM.code = "PROGRAM_ADA_PEMBAYARAN";
    errM.arsipTersedia = true;
    throw errM;
  }
  var tagihan = rows_("Tagihan").filter(function (t) {
    return t.programId === program.id; });
  var janji = rows_("JanjiBayar").filter(function (j) {
    return j.programId === program.id; });
  var peserta = pesertaRows_(program.id);
  // Pembayaran ditolak/dikoreksi (bukan uang aktif) ikut dibersihkan
  // agar tidak ada baris yatim menunjuk program yang sudah hilang.
  var pembayaranNonaktif = pembayaran.filter(function (x) {
    return pembayaranAktif.indexOf(x) < 0; });
  deleteRowsByIds_("JanjiBayar", janji.map(function (x) { return x.id; }));
  deleteRowsByIds_("Pembayaran",
    pembayaranNonaktif.map(function (x) { return x.id; }));
  deleteRowsByIds_("Tagihan", tagihan.map(function (x) { return x.id; }));
  deleteRowsByIds_("PesertaIuran", peserta.map(function (x) { return x.id; }));
  deleteRowsByIds_("ProgramIuran", [program.id]);
  audit_(me, "hapus_program_iuran", program.id,
    program.nama + " (tagihan belum dibayar terhapus: " + tagihan.length +
    ", peserta: " + peserta.length + ", janji: " + janji.length + ")");
  return { status: "ok", id: program.id,
    jumlahTagihanTerhapus: tagihan.length,
    jumlahPesertaTerhapus: peserta.length,
    jumlahJanjiTerhapus: janji.length,
    message: "Jenis iuran \"" + program.nama + "\" dihapus permanen" +
      (tagihan.length ? " beserta " + tagihan.length +
        " tagihan yang belum dibayar" : "") + "." };
}
function pesertaRows_(programId) {
  return rows_("PesertaIuran").filter(function (x) {
    return x.programId === programId; });
}
// Akun peserta jenis iuran yang berhak menerima kabar program.
function pesertaProgramIuranIds_(program) {
  var kkIds;
  if (program.pesertaMode === "peserta") {
    kkIds = pesertaRows_(program.id).filter(function (x) {
      return String(x.aktif) === "1";
    }).map(function (x) { return x.kkId; });
  } else {
    kkIds = kkAktifRows_().map(function (k) { return k.id; });
  }
  return wargaAktifDariKK_(kkIds).concat(
    parseJsonArray_(program.petugasIds));
}
// Helper bersama getPesertaIuran + kasBootstrap.pesertaMap agar bentuk
// peserta identik. Pengelompokan sekali per request dari rows_ cache.
function pesertaByProgram_() {
  var hasil = {};
  rows_("PesertaIuran").forEach(function (x) {
    (hasil[x.programId] = hasil[x.programId] || {})[x.kkId] = x;
  });
  return hasil;
}
function kkAktifRows_() {
  return rows_("KK").filter(function (k) { return k.status === "aktif"; });
}
function pesertaKkList_(program, kkAktif, pesertaByKk) {
  var map = pesertaByKk || {};
  return kkAktif.map(function (k) {
    var x = map[k.id];
    return { kkId: k.id, namaKepala: k.namaKepala,
      alamat: k.alamat || "", noRumah: String(k.noRumah || ""),
      urutanRute: k.urutanRute || "", qrPayload: payloadQrKK_(k),
      peserta: x ? String(x.aktif) === "1" : program.pesertaMode === "semua",
      nominalKhusus: x && x.nominalKhusus !== "" && x.nominalKhusus !== null
        ? num_(x.nominalKhusus) : null,
      keterangan: x ? (x.keterangan || "") : "" };
  });
}
function getPesertaIuran_(req, me) {
  requireHak_(me, "kelola_kas");
  var program = programById_(req.programId);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  return { status: "ok", program: programOut_(program, me, kasCtx_()),
    kk: pesertaKkList_(program, kkAktifRows_(),
                       pesertaByProgram_()[program.id]) };
}
function savePesertaIuran_(req, me) {
  requireHak_(me, "kelola_kas");
  var program = programById_(req.programId);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  var now = nowIso_();
  var map = {}, kkAda = {};
  pesertaRows_(program.id).forEach(function (x) { map[x.kkId] = x; });
  rows_("KK").forEach(function (k) { kkAda[k.id] = true; });
  var updates = {}, inserts = [], itemMap = {}, pesertaBaruKk = [];
  (req.peserta || []).forEach(function (item) {
    if (item && item.kkId) itemMap[item.kkId] = item; // KK dobel: terakhir menang
  });
  Object.keys(itemMap).forEach(function (kkId) {
    if (!kkAda[kkId]) return;
    var item = itemMap[kkId];
    if (item.nominalKhusus !== null && item.nominalKhusus !== undefined &&
        item.nominalKhusus !== "" &&
        (!isFinite(Number(item.nominalKhusus)) ||
         Number(item.nominalKhusus) < 0)) {
      throw new Error("Nominal khusus tidak boleh negatif");
    }
    var patch = {
      aktif: item.peserta ? "1" : "0",
      nominalKhusus: item.nominalKhusus === null ||
        item.nominalKhusus === undefined || item.nominalKhusus === ""
        ? "" : Math.max(0, Math.round(num_(item.nominalKhusus))),
      keterangan: String(item.keterangan || ""), updatedAt: now
    };
    var lama = map[kkId];
    if (lama) {
      var nominalLama = lama.nominalKhusus === "" ||
          lama.nominalKhusus === null || lama.nominalKhusus === undefined
        ? "" : Math.max(0, Math.round(num_(lama.nominalKhusus)));
      if (String(lama.aktif) === patch.aktif &&
          nominalLama === patch.nominalKhusus &&
          String(lama.keterangan || "") === patch.keterangan) {
        return; // tidak berubah: jangan tulis/audit ulang
      }
      if (patch.aktif === "1" && String(lama.aktif) !== "1") {
        pesertaBaruKk.push(kkId);
        // Peserta yang baru diaktifkan di tengah periode mulai
        // ditagih periode berikutnya, bukan periode berjalan.
        patch.periodeMulaiKey =
          periodeMulaiKeyUntuk_(program.periode, new Date());
      }
      updates[lama.id] = patch;
    } else {
      patch.id = uid_(); patch.programId = program.id;
      patch.kkId = kkId; patch.createdAt = now;
      // Mode "semua": baris baru hanya catatan pengecualian/nominal,
      // warga itu sudah peserta sejak program dibuat, jadi tidak
      // diberi batas mulai. Mode "peserta": baris aktif = peserta
      // baru, mulai ditagih periode berikutnya.
      patch.periodeMulaiKey = patch.aktif === "1" &&
          program.pesertaMode === "peserta"
        ? periodeMulaiKeyUntuk_(program.periode, new Date()) : "";
      if (patch.aktif === "1" && program.pesertaMode === "peserta") {
        pesertaBaruKk.push(kkId);
      }
      inserts.push(patch);
    }
  });
  batchPatchByIds_("PesertaIuran", updates);
  appendMany_("PesertaIuran", inserts);
  if (!Object.keys(updates).length && !inserts.length) {
    return { status: "ok", duplikat: true };
  }
  audit_(me, "atur_peserta_iuran", program.id, program.nama);
  if (pesertaBaruKk.length) {
    pushKe_(wargaAktifDariKK_(pesertaBaruKk), me,
      "Anda peserta jenis iuran",
      "Anda kini peserta jenis iuran " + program.nama +
        ". Tagihan pertama mulai periode berikutnya. " +
        "Lihat di menu Kas.", "kas");
  }
  return { status: "ok" };
}

/* ---- periode & tagihan ---- */
function periodeKeyUntuk_(program, tanggal) {
  var d = tanggal || new Date();
  var y = d.getFullYear(), m = d.getMonth() + 1;
  if (program.periode === "sekali") return "sekali";
  if (program.periode === "bulanan") {
    return y + "-" + ("0" + m).slice(-2);
  }
  if (program.periode === "tahunan") return String(y);
  if (program.periode === "mingguan") {
    var t = new Date(Date.UTC(y, d.getMonth(), d.getDate()));
    var hari = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - hari);
    var awal = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var minggu = Math.ceil(((t - awal) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + "-W" + ("0" + minggu).slice(-2);
  }
  return ""; // fleksibel: periode ditentukan manual pengurus
}
function tanggalDariNilaiPeriode_(v) {
  // Nilai periode bisa Date (sel tanggal Sheet), string ISO mentah
  // mis. "2026-11-30T17:00:00.000Z" (= 1 Des 2026 WIB), atau teks
  // tanggal mentah bahasa Inggris dari data lama, mis.
  // "Tue Dec 01 2026 00:00:00 GMT+0700 (Waktu Indonesia Barat)".
  // Semua dikenali di sini agar tampilan selalu bahasa Indonesia.
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  var s = String(v || "").trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}([T ].*)?$/.test(s)) {
    var t = Date.parse(s.indexOf("T") >= 0 || s.indexOf(" ") >= 0
      ? s.replace(" ", "T") : s + "T00:00:00+07:00");
    return isNaN(t) ? null : new Date(t);
  }
  var bulanIndo = { januari: "Jan", februari: "Feb", maret: "Mar",
    april: "Apr", mei: "May", juni: "Jun", juli: "Jul",
    agustus: "Aug", september: "Sep", oktober: "Oct",
    november: "Nov", desember: "Dec" };
  var s2 = s.replace(/\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\b/gi,
    function (m) { return bulanIndo[m.toLowerCase()]; });
  if (/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(s2) &&
      /\d{4}/.test(s2)) {
    var t2 = Date.parse(s2);
    return isNaN(t2) ? null : new Date(t2);
  }
  return null;
}
var NAMA_HARI_INDO = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis",
  "Jumat", "Sabtu"];
function tanggalIndo_(v, denganHari) {
  // "1 Desember 2026" / "Selasa, 1 Desember 2026" (zona WIB).
  var d = tanggalDariNilaiPeriode_(v);
  if (!d) return "";
  var b = bagianWib_(d);
  var inti = b.tanggal + " " + NAMA_BULAN[b.bulan - 1] + " " + b.tahun;
  if (!denganHari) return inti;
  var hari = new Date(Date.UTC(b.tahun, b.bulan - 1, b.tanggal))
    .getUTCDay();
  return NAMA_HARI_INDO[hari] + ", " + inti;
}
function tanggalIsoWib_(v) {
  var d = tanggalDariNilaiPeriode_(v);
  if (!d) return "";
  var b = bagianWib_(d);
  return b.tahun + "-" + ("0" + b.bulan).slice(-2) + "-" +
    ("0" + b.tanggal).slice(-2);
}
// v0.1.0-beta: periode pertama yang boleh ditagih untuk program/peserta
// yang dibuat pada `tanggal` = periode BERIKUTNYA, bukan periode
// berjalan, agar warga tidak langsung terasa berutang bulan ini.
// Sekali/fleksibel: "" (sesuai tanggal/pilihan pengurus).
function periodeMulaiKeyUntuk_(periode, tanggal) {
  var d = tanggalDariNilaiPeriode_(tanggal) || new Date();
  var b = bagianWib_(d);
  if (periode === "bulanan") {
    var bln = b.bulan === 12 ? 1 : b.bulan + 1;
    var thn = b.bulan === 12 ? b.tahun + 1 : b.tahun;
    return thn + "-" + ("0" + bln).slice(-2);
  }
  if (periode === "tahunan") return String(b.tahun + 1);
  if (periode === "mingguan") {
    return periodeKeyUntuk_({ periode: "mingguan" },
      new Date(b.tahun, b.bulan - 1, b.tanggal + 7));
  }
  return "";
}
function labelTagihanPertama_(program) {
  if (!program || !program.periodeMulaiKey) return "";
  var key = String(program.periodeMulaiKey);
  var label = labelPeriode_(program, key);
  var tempo = jatuhTempoUntuk_(program, key);
  return "Tagihan pertama: " + label +
    (tempo ? ", jatuh tempo " + tanggalIndo_(tempo) : "");
}
function bagianWib_(d) {
  var w = new Date(d.getTime() + 7 * 3600 * 1000);
  return { tahun: w.getUTCFullYear(), bulan: w.getUTCMonth() + 1,
           tanggal: w.getUTCDate() };
}
function labelBulanTahunWib_(v) {
  var d = tanggalDariNilaiPeriode_(v);
  if (!d) return "";
  var b = bagianWib_(d);
  return NAMA_BULAN[b.bulan - 1] + " " + b.tahun;
}
function periodeKeyNormal_(program, key) {
  // Kunci ISO mentah dinormalkan sesuai periode program (bulan WIB);
  // kunci manual fleksibel (mis. 2026-kerja-bakti) dibiarkan.
  var d = tanggalDariNilaiPeriode_(key);
  if (!d || !program) return String(key || "");
  var b = bagianWib_(d);
  if (program.periode === "sekali") return "sekali";
  if (program.periode === "bulanan") {
    return b.tahun + "-" + ("0" + b.bulan).slice(-2);
  }
  if (program.periode === "tahunan") return String(b.tahun);
  if (program.periode === "mingguan") {
    return periodeKeyUntuk_(program,
      new Date(b.tahun, b.bulan - 1, b.tanggal));
  }
  return String(key || "");
}
function labelPeriode_(program, key) {
  var normal = periodeKeyNormal_(program, key);
  if (program.periode === "sekali") return "Sekali bayar";
  if (program.periode === "bulanan" && /^\d{4}-\d{2}$/.test(normal)) {
    return NAMA_BULAN[Number(normal.slice(5)) - 1] + " " +
      normal.slice(0, 4);
  }
  if (program.periode === "mingguan") {
    var cocokMinggu = /^(\d{4})-W(\d{2})$/.exec(normal);
    return cocokMinggu
      ? "Minggu ke-" + Number(cocokMinggu[2]) + " tahun " +
        cocokMinggu[1]
      : "Minggu " + normal;
  }
  if (program.periode === "tahunan") return "Tahun " + normal;
  // Fleksibel/unknown: label ISO mentah tetap jadi bulan WIB.
  return labelBulanTahunWib_(key) || normal;
}
function labelPeriodeTersimpan_(program, label, key) {
  // Label tersimpan bisa ISO mentah dari data lama; jangan tampilkan
  // apa adanya. Utamakan turunan periodeKey bila bisa dikenali.
  var dariKey = program ? labelPeriode_(program, key) : "";
  var labelS = String(label || "").trim();
  if (tanggalDariNilaiPeriode_(labelS)) {
    // Label lama mentah Inggris/GMT/ISO tidak pernah ditampilkan
    // apa adanya; turunan kunci periode paling tepat.
    if (dariKey) return dariKey;
    return program && program.periode === "bulanan"
      ? labelBulanTahunWib_(labelS)
      : (tanggalIndo_(labelS) || labelBulanTahunWib_(labelS));
  }
  if (labelS) return labelS;
  return dariKey || labelBulanTahunWib_(key) || String(key || "");
}
function jatuhTempoUntuk_(program, key) {
  key = periodeKeyNormal_(program, key);
  if (program.jatuhTempoTanggal &&
      (program.periode === "sekali" || program.periode === "fleksibel")) {
    return tanggalIsoWib_(program.jatuhTempoTanggal) ||
      String(program.jatuhTempoTanggal);
  }
  var hari = Number(program.jatuhTempoHari) || 10;
  if (program.periode === "bulanan" && /^\d{4}-\d{2}$/.test(key)) {
    return key + "-" + ("0" + Math.min(hari, 28)).slice(-2);
  }
  if (program.periode === "tahunan" && /^\d{4}$/.test(key)) {
    return key + "-01-" + ("0" + Math.min(hari, 28)).slice(-2);
  }
  return "";
}
function kkYangDitagih_(program, key, otomatis) {
  var map = {};
  pesertaRows_(program.id).forEach(function (x) { map[x.kkId] = x; });
  return rows_("KK").filter(function (k) { return k.status === "aktif"; })
    .filter(function (k) {
      var x = map[k.id];
      if (program.pesertaMode === "peserta") {
        if (!x || String(x.aktif) !== "1") return false;
      } else if (x && String(x.aktif) !== "1") {
        return false; // semua kecuali dikecualikan
      }
      if (!otomatis || !key) return true;
      // v0.1.0-beta: tagihan otomatis tidak menagih periode sebelum
      // periode mulai program/peserta/warga itu. Program dibuat
      // 31 Des -> mulai Januari; peserta/warga baru di tengah
      // periode -> mulai periode berikutnya. Baris lama tanpa
      // periodeMulaiKey tidak dibatasi (tagihan lama utuh).
      var mulai = String(program.periodeMulaiKey || "");
      if (x && String(x.periodeMulaiKey || "") > mulai) {
        mulai = String(x.periodeMulaiKey);
      }
      if (k.createdAt) {
        var mulaiKk = periodeMulaiKeyUntuk_(program.periode,
                                            k.createdAt);
        // Warga yang baru terdaftar sesudah program berjalan mulai
        // periode berikutnya; warga lama tidak dibatasi oleh ini
        // karena periode mulainya sudah lewat.
        var tKk = tanggalDariNilaiPeriode_(k.createdAt);
        var tProg = tanggalDariNilaiPeriode_(program.createdAt);
        if (mulaiKk > mulai && tKk && (!tProg || tKk > tProg)) {
          mulai = mulaiKk;
        }
      }
      return !mulai || key >= mulai;
    }).map(function (k) {
      var x = map[k.id];
      var nominal = x && x.nominalKhusus !== "" && x.nominalKhusus !== null
        ? Math.max(0, Math.round(num_(x.nominalKhusus)))
        : num_(program.nominal);
      return { kk: k, nominal: nominal };
    });
}
function validasiPeriodeKey_(program, keyMentah) {
  var key = String(keyMentah || "").trim();
  if (!key) return;
  var cocok = true, contoh = "";
  if (program.periode === "bulanan") {
    cocok = /^\d{4}-(0[1-9]|1[0-2])$/.test(key); contoh = "2026-01";
  } else if (program.periode === "tahunan") {
    cocok = /^\d{4}$/.test(key); contoh = "2026";
  } else if (program.periode === "mingguan") {
    cocok = /^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/.test(key);
    contoh = "2026-W03";
  } else if (program.periode === "sekali") {
    cocok = key === "sekali"; contoh = "sekali";
  }
  if (!cocok) {
    throw new Error("Label periode \"" + key + "\" tidak sesuai " +
      "periode " + program.periode + " (contoh: " + contoh + "). " +
      "Periksa agar tagihan tidak dobel.");
  }
}
function generateTagihan_(me, program, periodeKey, adaKeys, eksplisit) {
  if (eksplisit) validasiPeriodeKey_(program, periodeKey);
  var key = periodeKeyNormal_(program,
    String(periodeKey || periodeKeyUntuk_(program)));
  if (!key) {
    throw new Error("Jenis iuran fleksibel: isi label periode manual, " +
      "mis. 2026-kerja-bakti");
  }
  // adaKeys boleh dibagi antar-program oleh ensureTagihanBerjalan_
  // agar sheet Tagihan tidak dibaca ulang tiap program sesudah
  // appendMany menginvalidasi cache barisnya.
  var ada = adaKeys || {};
  if (!adaKeys) {
    rows_("Tagihan").forEach(function (t) { ada[t.idempotencyKey] = true; });
  }
  var now = nowIso_(), baru = [];
  // Periode eksplisit dari bendahara (aksi manual dengan periodeKey
  // diisi) adalah keputusan sadar, mis. menagih periode lampau;
  // pembuatan otomatis/tombol Buat tagihan tanpa periode mengikuti
  // aturan periode pertama v0.1.0-beta.
  kkYangDitagih_(program, key, !eksplisit).forEach(function (item) {
    var idem = program.id + "|" + item.kk.id + "|" + key;
    if (ada[idem]) return; // idempoten: tidak dobel
    ada[idem] = true;
    baru.push({
      id: uid_(), programId: program.id, kkId: item.kk.id,
      periodeKey: key, labelPeriode: labelPeriode_(program, key),
      nominal: item.nominal, terbayar: 0,
      status: item.nominal === 0 ? "bebas" : "belum",
      jatuhTempo: jatuhTempoUntuk_(program, key),
      idempotencyKey: idem, createdAt: now, updatedAt: now
    });
  });
  appendMany_("Tagihan", baru);
  var dibuat = baru.length;
  if (dibuat > 0) {
    audit_(me, "buat_tagihan", program.id,
      program.nama + " periode " + key + ": " + dibuat + " tagihan");
    // Push tagihan baru ringkas: satu kiriman per kelompok nominal
    // ke peserta berakun (tanpa rincian tunggakan orang lain).
    var perNominal = {};
    baru.forEach(function (t) {
      if (num_(t.nominal) <= 0) return;
      (perNominal[t.nominal] = perNominal[t.nominal] || [])
        .push(t.kkId);
    });
    Object.keys(perNominal).forEach(function (nominal) {
      pushKe_(wargaAktifDariKK_(perNominal[nominal]), me,
        "Tagihan baru",
        program.nama + " periode " + labelPeriode_(program, key) +
          " sebesar Rp" + nominal + ".", "kas");
    });
  }
  return { periodeKey: key, dibuat: dibuat };
}
function generateTagihanAction_(req, me) {
  requireHak_(me, "kelola_kas");
  var program = programById_(req.programId);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  if (String(program.aktif) !== "1") {
    throw new Error("Jenis iuran ini sudah diarsipkan; aktifkan lagi dulu " +
      "bila ingin membuat tagihan baru.");
  }
  var hasil = generateTagihan_(me, program, req.periodeKey, null,
                               !!req.periodeKey);
  var labelPertama = labelTagihanPertama_(program);
  return { status: "ok", periodeKey: hasil.periodeKey, dibuat: hasil.dibuat,
    tagihanPertamaLabel: labelPertama,
    message: hasil.dibuat
      ? hasil.dibuat + " tagihan dibuat untuk periode " +
        labelPeriode_(program, hasil.periodeKey) +
        " (yang sudah ada tidak didobel)."
      : "Belum ada tagihan yang dibuat" +
        (labelPertama && !req.periodeKey
           ? ". " + labelPertama +
             ", jadi periode ini belum ditagih."
           : " untuk periode " +
             labelPeriode_(program, hasil.periodeKey) + ".") };
}
function ensureTagihanBerjalan_(me, onlyProgramId) {
  // Hanya dipanggil kasBootstrap (semua program) dan tarikan (program
  // itu saja). Aksi lain tidak membayar biaya ini. Kunci idempotensi
  // tagihan yang sudah ada dikumpulkan SEKALI untuk semua program.
  var ada = {};
  rows_("Tagihan").forEach(function (t) { ada[t.idempotencyKey] = true; });
  rows_("ProgramIuran").forEach(function (program) {
    if (onlyProgramId && program.id !== onlyProgramId) return;
    if (String(program.aktif) === "1" && program.periode !== "fleksibel") {
      generateTagihan_(me, program, null, ada);
    }
  });
}
function tagihanOut_(t, ctx) {
  ctx = ctx || kasCtx_();
  var program = ctx.programMap[t.programId];
  var kk = ctx.kkMap[t.kkId];
  var nominal = num_(t.nominal), terbayar = num_(t.terbayar);
  return {
    id: t.id, programId: t.programId,
    programNama: program ? program.nama : "(jenis iuran terhapus)",
    kkId: t.kkId, kkNama: kk ? kk.namaKepala : "",
    alamat: kk ? (kk.alamat || "") : "",
    noRumah: kk ? String(kk.noRumah || "") : "",
    urutanRute: kk ? (kk.urutanRute || "") : "",
    periodeKey: program ? periodeKeyNormal_(program, t.periodeKey)
                         : String(t.periodeKey || ""),
    labelPeriode: labelPeriodeTersimpan_(program, t.labelPeriode,
                                         t.periodeKey),
    nominal: nominal, terbayar: terbayar,
    sisa: Math.max(0, nominal - terbayar),
    status: t.status,
    jatuhTempo: tanggalIsoWib_(t.jatuhTempo) || ""
  };
}
function listTagihan_(req, me) {
  // Tanpa ensureTagihan: tagihan periode berjalan dibuat saat kas
  // dibuka (kasBootstrap) atau manual oleh bendahara.
  var semua = rows_("Tagihan");
  var hasil;
  if (canKas_(me)) {
    hasil = semua;
  } else if (req.programId && isPetugas_(me, programById_(req.programId))) {
    hasil = semua.filter(function (t) { return t.programId === req.programId; });
  } else {
    hasil = semua.filter(function (t) { return t.kkId === me.kkId; });
  }
  if (req.programId) {
    hasil = hasil.filter(function (t) { return t.programId === req.programId; });
  }
  if (req.hanyaBelumLunas) {
    hasil = hasil.filter(function (t) {
      return t.status === "belum" || t.status === "sebagian"; });
  }
  hasil.sort(function (a, b) {
    return String(b.periodeKey).localeCompare(String(a.periodeKey)) ||
      String(a.createdAt).localeCompare(String(b.createdAt));
  });
  var ctx = kasCtx_();
  return { status: "ok", tagihan: hasil.map(function (t) {
    return tagihanOut_(t, ctx); }) };
}

/* ---- pembayaran ---- */
function recomputeTagihan_(tagihanId) {
  var t = rows_("Tagihan").filter(function (x) {
    return x.id === tagihanId; })[0];
  if (!t) return;
  var terbayar = 0;
  rows_("Pembayaran").forEach(function (p) {
    if (p.tagihanId === tagihanId &&
        (p.status === "tercatat" || p.status === "terverifikasi")) {
      terbayar += num_(p.jumlah);
    }
  });
  var nominal = num_(t.nominal);
  var status = nominal === 0 ? "bebas"
    : terbayar >= nominal ? "lunas"
    : terbayar > 0 ? "sebagian" : "belum";
  updateRow_("Tagihan", tagihanId, {
    terbayar: terbayar, status: status, updatedAt: nowIso_() });
}
function kasMutasiAdd_(programId, jenis, jumlah, keterangan, refType, refId,
                       me, clientRef) {
  var id = uid_();
  append_("KasMutasi", {
    id: id, programId: programId, jenis: jenis, jumlah: jumlah,
    keterangan: keterangan || "", refType: refType || "", refId: refId || "",
    actorId: me ? me.id : "", actorNama: me ? me.nama : "sistem",
    createdAt: nowIso_(), clientRef: clientRef || ""
  });
  return id;
}
function catatKasPembayaran_(pembayaran, me) {
  // Tunai yang dicatat petugas (bukan bendahara) masih di tangan petugas:
  // masuk sub-kas saat serah terima dikonfirmasi bendahara.
  if (pembayaran.metodeJenis === "tunai" && !canKas_(me)) return;
  kasMutasiAdd_(pembayaran.programId, "pemasukan", num_(pembayaran.jumlah),
    "Iuran " + pembayaran.metodeNama, "pembayaran", pembayaran.id, me);
}
function buatPembayaran_(me, tagihan, jumlah, metode, status, buktiRef,
                         keterangan, clientRef, sumber) {
  var now = nowIso_();
  var pembayaran = {
    id: uid_(), tagihanId: tagihan.id, programId: tagihan.programId,
    kkId: tagihan.kkId, jumlah: jumlah, metodeId: metode.id,
    metodeNama: metode.nama, metodeJenis: metode.jenis, status: status,
    buktiRef: buktiRef || "", keterangan: keterangan || "",
    dicatatOlehId: me.id, dicatatOlehNama: me.nama,
    diverifikasiOleh: "", diverifikasiAt: "",
    clientRef: clientRef || "", serahTerimaId: "",
    createdAt: now, updatedAt: now, sumber: sumber || "manual"
  };
  append_("Pembayaran", pembayaran);
  if (status === "tercatat") catatKasPembayaran_(pembayaran, me);
  recomputeTagihan_(tagihan.id);
  return pembayaran;
}
function pembayaranOut_(p, ctx) {
  ctx = ctx || kasCtx_();
  var program = ctx.programMap[p.programId];
  var kk = ctx.kkMap[p.kkId];
  return {
    id: p.id, tagihanId: p.tagihanId, programId: p.programId,
    programNama: program ? program.nama : "", kkId: p.kkId,
    kkNama: kk ? kk.namaKepala : "", jumlah: num_(p.jumlah),
    metodeNama: p.metodeNama, metodeJenis: p.metodeJenis,
    status: p.status, buktiRef: p.buktiRef || "",
    keterangan: p.keterangan || "",
    dicatatOlehNama: p.dicatatOlehNama || "",
    serahTerimaId: p.serahTerimaId || "", createdAt: p.createdAt,
    sumber: p.sumber || "manual"
  };
}
function bayarTagihan_(req, me) {
  // Tanpa ensureTagihan: yang dibayar tagihan yang sudah ada.
  var clientRef = String(req.clientRef || "");
  if (clientRef) {
    var lama = rows_("Pembayaran").filter(function (p) {
      return p.clientRef === clientRef ||
        String(p.clientRef).indexOf(clientRef + ":") === 0;
    });
    if (lama.length) {
      var ctxDup = kasCtx_();
      return { status: "ok", duplikat: true,
        pembayaran: lama.map(function (x) { return pembayaranOut_(x, ctxDup); }),
        message: "Pembayaran ini sudah tercatat sebelumnya (tidak didobel)." };
    }
  }
  // Susun item: eksplisit, satu tagihan, atau alokasi tertua (beberapa periode).
  var items = [];
  if (req.items && req.items.length) {
    items = req.items.map(function (it) {
      return { tagihanId: it.tagihanId, jumlah: Math.round(num_(it.jumlah)) };
    });
  } else if (req.tagihanId) {
    items = [{ tagihanId: req.tagihanId,
               jumlah: Math.round(num_(req.jumlah)) }];
  } else if (req.programId && req.kkId) {
    var sisaUang = uang_(req.jumlah, "Jumlah bayar");
    var antre = rows_("Tagihan").filter(function (t) {
      return t.programId === req.programId && t.kkId === req.kkId &&
        (t.status === "belum" || t.status === "sebagian");
    }).sort(function (a, b) {
      return String(a.periodeKey).localeCompare(String(b.periodeKey));
    });
    if (!antre.length) throw new Error("Tidak ada tagihan belum lunas");
    var reservasiAlokasi = {};
    rows_("Pembayaran").forEach(function (p) {
      if (p.status === "menunggu_verifikasi") {
        reservasiAlokasi[p.tagihanId] =
          (reservasiAlokasi[p.tagihanId] || 0) + num_(p.jumlah);
      }
    });
    antre.forEach(function (t) {
      if (sisaUang <= 0) return;
      var sisa = num_(t.nominal) - num_(t.terbayar) -
        (reservasiAlokasi[t.id] || 0);
      var bayar = Math.min(sisa, sisaUang);
      if (bayar > 0) { items.push({ tagihanId: t.id, jumlah: bayar }); sisaUang -= bayar; }
    });
    if (sisaUang > 0) {
      throw new Error("Jumlah melebihi total tunggakan jenis iuran ini");
    }
  } else {
    throw new Error("Tentukan tagihan yang dibayar");
  }
  if (!items.length) throw new Error("Tidak ada pembayaran");

  var ctx = kasCtx_();
  var tagihanMap = {}, metodeMap = {}, metodeAktifCache = {};
  rows_("Tagihan").forEach(function (t) { tagihanMap[t.id] = t; });
  ctx.metodeRows.forEach(function (m) { metodeMap[m.id] = m; });
  var hasil = [];
  var rencana = [];
  var sisaReservasi = {};
  rows_("Pembayaran").forEach(function (p) {
    if (p.status === "menunggu_verifikasi") {
      sisaReservasi[p.tagihanId] =
        (sisaReservasi[p.tagihanId] || 0) + num_(p.jumlah);
    }
  });
  items.forEach(function (item) {
    var tagihan = tagihanMap[item.tagihanId];
    if (!tagihan) throw new Error("Tagihan tidak ditemukan");
    var program = ctx.programMap[tagihan.programId];
    if (!program) throw new Error("Jenis iuran tidak ditemukan");
    var metode = metodeMap[req.metodeId];
    if (!metode || String(metode.aktif) !== "1") {
      throw new Error("Metode pembayaran tidak aktif di RT ini");
    }
    if (String(metode.jenis) !== "tunai" &&
        String(metode.jenis) !== "transfer") {
      // Jaga-jaga baris QRIS/e-wallet/lainnya yang lolos migrasi:
      // pembayaran baru hanya Tunai atau Transfer.
      throw new Error("Metode " + metode.nama + " sudah tidak dipakai. " +
        "Gunakan Tunai atau Transfer (detail QRIS/e-wallet ada di " +
        "detail Transfer).");
    }
    if (!metodeAktifCache[program.id]) {
      metodeAktifCache[program.id] =
        metodeAktifProgram_(program, ctx.metodeRows);
    }
    var bolehMetode = metodeAktifCache[program.id].some(function (m) {
      return m.id === metode.id; });
    if (!bolehMetode) {
      throw new Error("Metode " + metode.nama +
        " tidak disediakan untuk jenis iuran " + program.nama);
    }
    var pencatat = canKas_(me) || isPetugas_(me, program);
    var sumberBayar = pencatat
      ? sumberTransaksi_(req, tagihan.kkId) : "manual";
    var milikSendiri = tagihan.kkId === me.kkId;
    if (!pencatat && !milikSendiri) {
      throw new Error("Anda hanya bisa membayar tagihan KK sendiri");
    }
    // Pembayaran menunggu verifikasi ikut mereservasi sisa agar
    // tidak bisa bayar dobel lalu keduanya disetujui.
    var sisa = num_(tagihan.nominal) - num_(tagihan.terbayar) -
      (sisaReservasi[tagihan.id] || 0);
    if (!(item.jumlah > 0) || !isFinite(item.jumlah)) {
      throw new Error("Jumlah bayar harus lebih dari 0");
    }
    if (item.jumlah > sisa) {
      throw new Error("Jumlah melebihi sisa tagihan (" +
        Math.max(0, sisa) + ")" +
        ((sisaReservasi[tagihan.id] || 0) > 0
          ? "; ada pembayaran menunggu diperiksa bendahara" : ""));
    }
    var status, buktiRef = String(req.buktiRef || "").trim();
    if (pencatat && !(milikSendiri && req.mandiri) &&
        !(milikSendiri && !canKas_(me) &&
          String(metode.jenis) === "transfer")) {
      status = "tercatat"; // dicatat bendahara/petugas di tempat
    } else {
      // Bayar mandiri warga: tunai tidak bisa (harus lewat petugas),
      // non-tunai menunggu verifikasi bendahara dengan referensi bukti.
      if (metode.jenis === "tunai") {
        throw new Error("Pembayaran tunai dicatat petugas penarik/bendahara");
      }
      if (!buktiRef) {
        throw new Error("Isi referensi bukti (mis. 4 digit terakhir " +
          "nomor referensi transfer) agar bendahara bisa memeriksa");
      }
      status = "menunggu_verifikasi";
    }
    rencana.push({ tagihan: tagihan, jumlah: item.jumlah,
      metode: metode, status: status, buktiRef: buktiRef,
      sumber: sumberBayar });
    sisaReservasi[tagihan.id] =
      (sisaReservasi[tagihan.id] || 0) + item.jumlah;
  });
  // Semua item tervalidasi dulu; baru ditulis (tidak separuh jalan).
  rencana.forEach(function (r) {
    var ref = clientRef ? clientRef + ":" + r.tagihan.id : "";
    hasil.push(buatPembayaran_(me, r.tagihan, r.jumlah, r.metode,
      r.status, r.buktiRef, String(req.keterangan || ""), ref,
      r.sumber));
  });
  // Kabar pembayaran baru: menunggu verifikasi -> bendahara;
  // tercatat oleh petugas -> warga pemilik tagihan.
  var adaMenunggu = hasil.some(function (x) {
    return x.status === "menunggu_verifikasi"; });
  if (adaMenunggu) {
    pushKe_(wargaAktifDenganHak_("kelola_kas"), me,
      "Pembayaran menunggu diperiksa",
      "Ada pembayaran iuran menunggu diperiksa bendahara.", "kas");
  } else {
    var kkBayar = [];
    hasil.forEach(function (x) {
      if (kkBayar.indexOf(x.kkId) < 0) kkBayar.push(x.kkId);
    });
    pushKe_(wargaAktifDariKK_(kkBayar), me,
      "Pembayaran iuran tercatat",
      "Pembayaran iuran Anda sudah tercatat. Terima kasih.", "kas");
  }
  audit_(me, "bayar_iuran", hasil[0].programId,
    "sumber:" + (hasil[0].sumber || "manual") + " " +
    hasil.length + " pembayaran, total " +
    hasil.reduce(function (a, p) { return a + num_(p.jumlah); }, 0));
  return { status: "ok",
    pembayaran: hasil.map(function (x) { return pembayaranOut_(x, ctx); }),
    message: hasil[0].status === "menunggu_verifikasi"
      ? "Pembayaran tercatat, menunggu diperiksa bendahara."
      : "Pembayaran tercatat. Terima kasih." };
}
function verifikasiPembayaran_(req, me) {
  requireHak_(me, "kelola_kas");
  var p = rows_("Pembayaran").filter(function (x) {
    return x.id === req.pembayaranId; })[0];
  if (!p) throw new Error("Pembayaran tidak ditemukan");
  if ((p.status === "terverifikasi" && req.setujui) ||
      (p.status === "ditolak" && !req.setujui)) {
    return { status: "ok", duplikat: true }; // arah sama: sudah diproses
  }
  if (p.status !== "menunggu_verifikasi") {
    throw new Error(p.status === "terverifikasi" || p.status === "ditolak"
      ? "Pembayaran ini sudah diproses"
      : "Pembayaran ini tidak sedang menunggu pemeriksaan");
  }
  cekBukanKeputusanSendiri_(me, "kelola_kas", null, p.kkId,
    p.dicatatOlehId);
  if (req.setujui) {
    var tVer = rows_("Tagihan").filter(function (x) {
      return x.id === p.tagihanId; })[0];
    if (tVer && num_(tVer.terbayar) + num_(p.jumlah) >
        num_(tVer.nominal)) {
      throw new Error("Pembayaran ini melebihi sisa tagihan " +
        "(mungkin sudah dibayar lewat jalur lain); tolak pengajuan ini.");
    }
  }
  var now = nowIso_();
  if (req.setujui) {
    updateRow_("Pembayaran", p.id, { status: "terverifikasi",
      diverifikasiOleh: me.nama, diverifikasiAt: now, updatedAt: now });
    p.status = "terverifikasi";
    kasMutasiAdd_(p.programId, "pemasukan", num_(p.jumlah),
      "Iuran " + p.metodeNama + " (terverifikasi)", "pembayaran", p.id, me);
    audit_(me, "verifikasi_pembayaran", p.id,
      "Disetujui " + num_(p.jumlah));
    pushKe_(wargaAktifDariKK_([p.kkId]), me,
      "Pembayaran terverifikasi",
      "Pembayaran iuran Anda sudah diverifikasi bendahara.", "kas");
  } else {
    updateRow_("Pembayaran", p.id, { status: "ditolak",
      diverifikasiOleh: me.nama, diverifikasiAt: now, updatedAt: now,
      keterangan: (p.keterangan || "") + " [Ditolak: " +
        String(req.alasan || "bukti tidak cocok") + "]" });
    audit_(me, "verifikasi_pembayaran", p.id, "Ditolak");
    pushKe_(wargaAktifDariKK_([p.kkId]), me,
      "Pembayaran ditolak",
      "Pembayaran iuran Anda ditolak bendahara. Lihat keterangan " +
        "di menu Kas.", "kas");
  }
  recomputeTagihan_(p.tagihanId);
  return { status: "ok" };
}
function koreksiPembayaran_(req, me) {
  requireHak_(me, "kelola_kas");
  var p = rows_("Pembayaran").filter(function (x) {
    return x.id === req.pembayaranId; })[0];
  if (!p) throw new Error("Pembayaran tidak ditemukan");
  if (p.status === "dikoreksi") return { status: "ok", duplikat: true };
  var alasan = String(req.alasan || "").trim();
  if (!alasan) throw new Error("Koreksi wajib disertai alasan");
  if (p.status !== "tercatat" && p.status !== "terverifikasi") {
    throw new Error("Hanya pembayaran tercatat/terverifikasi yang bisa dikoreksi");
  }
  var now = nowIso_();
  // Lepas dari serah terima yang masih menunggu + sesuaikan totalnya.
  if (p.serahTerimaId) {
    var st = rows_("SerahTerima").filter(function (x) {
      return x.id === p.serahTerimaId; })[0];
    if (st && st.status === "menunggu") {
      updateRow_("SerahTerima", st.id, {
        jumlah: num_(st.jumlah) - num_(p.jumlah),
        jumlahPembayaran: num_(st.jumlahPembayaran) - 1, updatedAt: now });
    }
  }
  // Balik mutasi kas bila pembayaran ini sudah masuk sub-kas.
  var adaMutasi = rows_("KasMutasi").some(function (m) {
    return m.refType === "pembayaran" && m.refId === p.id &&
      m.jenis === "pemasukan";
  });
  if (!adaMutasi && p.serahTerimaId) {
    var stKoreksi = rows_("SerahTerima").filter(function (x) {
      return x.id === p.serahTerimaId; })[0];
    if (stKoreksi && stKoreksi.status === "dikonfirmasi") {
      adaMutasi = true; // uang sudah masuk kas lewat serah terima
    }
  }
  if (adaMutasi) {
    kasMutasiAdd_(p.programId, "koreksi", -num_(p.jumlah),
      "Koreksi pembayaran: " + alasan, "pembayaran", p.id, me);
  }
  updateRow_("Pembayaran", p.id, { status: "dikoreksi", serahTerimaId: "",
    keterangan: (p.keterangan || "") + " [Dikoreksi " + me.nama + ": " +
      alasan + "]", updatedAt: now });
  recomputeTagihan_(p.tagihanId);
  audit_(me, "koreksi_pembayaran", p.id, alasan);
  pushKe_(wargaAktifDariKK_([p.kkId]), me,
    "Pembayaran iuran dikoreksi",
    "Pembayaran iuran Anda dikoreksi pengurus: " + alasan, "kas");
  return { status: "ok", message: "Pembayaran dikoreksi dan tercatat di audit." };
}
function listPembayaran_(req, me) {
  var semua = rows_("Pembayaran");
  var hasil;
  if (canKas_(me)) hasil = semua;
  else {
    hasil = semua.filter(function (p) {
      return p.kkId === me.kkId || p.dicatatOlehId === me.id;
    });
  }
  if (req.programId) {
    hasil = hasil.filter(function (p) { return p.programId === req.programId; });
  }
  if (req.status) {
    hasil = hasil.filter(function (p) { return p.status === req.status; });
  }
  hasil.sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt)); });
  var ctx = kasCtx_();
  return { status: "ok", pembayaran: hasil.slice(0, 200).map(function (x) {
    return pembayaranOut_(x, ctx); }) };
}

/* ---- tarikan & serah terima ---- */
function uangDiTangan_(petugasId, programId) {
  var pencatatUang = rows_("Warga").filter(function (w) {
    return w.id === petugasId; })[0];
  if (pencatatUang && canKas_(pencatatUang)) {
    return { total: 0, jumlahPembayaran: 0 };
  }
  var total = 0, jumlah = 0;
  rows_("Pembayaran").forEach(function (p) {
    if (p.dicatatOlehId === petugasId && p.metodeJenis === "tunai" &&
        p.status === "tercatat" && !p.serahTerimaId &&
        (!programId || p.programId === programId)) {
      total += num_(p.jumlah); jumlah++;
    }
  });
  return { total: total, jumlahPembayaran: jumlah };
}
// Helper bersama tarikan + kasBootstrap.tarikanMap agar bentuk
// belumBayar identik. Pengelompokan sekali per request dari rows_
// cache, bukan memindai sheet yang sama untuk tiap program.
function janjiByProgram_() {
  var hasil = {};
  rows_("JanjiBayar").forEach(function (j) {
    (hasil[j.programId] = hasil[j.programId] || {})[j.kkId] = j;
  }); // terakhir menang
  return hasil;
}
function uangDiTanganByProgram_(petugasId) {
  var hasil = {};
  var pencatatUang2 = rows_("Warga").filter(function (w) {
    return w.id === petugasId; })[0];
  if (pencatatUang2 && canKas_(pencatatUang2)) return hasil;
  rows_("Pembayaran").forEach(function (p) {
    if (p.dicatatOlehId === petugasId && p.metodeJenis === "tunai" &&
        p.status === "tercatat" && !p.serahTerimaId) {
      var u = hasil[p.programId] ||
        (hasil[p.programId] = { total: 0, jumlahPembayaran: 0 });
      u.total += num_(p.jumlah); u.jumlahPembayaran++;
    }
  });
  return hasil;
}
function tarikanBelumBayar_(tagihanProgram, janjiByKk, ctx) {
  var janjiMap = janjiByKk || {};
  var daftar = tagihanProgram.filter(function (t) {
    return t.status === "belum" || t.status === "sebagian";
  }).map(function (t) {
    var o = tagihanOut_(t, ctx);
    // Daftar tarikan hanya untuk bendahara/petugas program: payload
    // kartu disertakan agar scan memilih KK dari data termuat.
    o.qrPayload = ctx.kkMap[t.kkId] ? payloadQrKK_(ctx.kkMap[t.kkId]) : "";
    var j = janjiMap[t.kkId];
    o.janjiTerakhir = j ? { jenis: j.jenis,
      tanggalJanji: j.tanggalJanji || "", keterangan: j.keterangan || "",
      createdAt: j.createdAt } : null;
    return o;
  });
  daftar.sort(function (a, b) {
    var ra = num_(a.urutanRute) || 9999, rb = num_(b.urutanRute) || 9999;
    return ra - rb ||
      String(a.alamat).localeCompare(String(b.alamat)) ||
      String(a.noRumah).localeCompare(String(b.noRumah), undefined,
        { numeric: true }) ||
      String(a.periodeKey).localeCompare(String(b.periodeKey));
  });
  return daftar;
}
function tarikan_(req, me) {
  var program = programById_(req.programId);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  requireKasAtauPetugas_(me, program);
  ensureTagihanBerjalan_(me, program.id);
  var ctxTarikan = kasCtx_();
  var daftar = tarikanBelumBayar_(
    rows_("Tagihan").filter(function (t) {
      return t.programId === program.id; }),
    janjiByProgram_()[program.id], ctxTarikan);
  return { status: "ok", program: programOut_(program, me, ctxTarikan),
    belumBayar: daftar, uangDiTanganSaya: uangDiTangan_(me.id, program.id) };
}
function catatJanjiBayar_(req, me) {
  var ref = clientRef_(req);
  if (ref) {
    var lama = rows_("JanjiBayar").filter(function (j) {
      return String(j.clientRef || "") === ref && j.dicatatOlehId === me.id;
    })[0];
    if (lama) return { status: "ok", id: lama.id, duplikat: true };
  }
  var program = programById_(req.programId);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  requireKasAtauPetugas_(me, program);
  var jenis = req.jenis === "rumah_kosong" ? "rumah_kosong" : "janji";
  var kkJanji = kkById_(req.kkId);
  if (!kkJanji || kkJanji.status !== "aktif") {
    throw new Error("KK tidak ditemukan atau tidak aktif");
  }
  if (req.tagihanId) {
    var tJanji = rows_("Tagihan").filter(function (t) {
      return t.id === req.tagihanId; })[0];
    if (!tJanji || tJanji.kkId !== req.kkId ||
        tJanji.programId !== program.id) {
      throw new Error("Tagihan janji bayar tidak cocok");
    }
  }
  if (req.tanggalJanji &&
      (!validTanggal_(String(req.tanggalJanji).slice(0, 10)) ||
       String(req.tanggalJanji).slice(0, 10) < tanggalHariIni_())) {
    throw new Error("Tanggal janji harus hari ini atau sesudahnya");
  }
  var id = uid_();
  append_("JanjiBayar", {
    id: id, programId: program.id, kkId: req.kkId,
    tagihanId: String(req.tagihanId || ""), jenis: jenis,
    tanggalJanji: String(req.tanggalJanji || ""),
    keterangan: String(req.keterangan || ""),
    dicatatOlehId: me.id, dicatatOlehNama: me.nama,
    status: "tercatat", createdAt: nowIso_(), clientRef: ref
  });
  audit_(me, "catat_" + jenis, program.id, program.nama);
  if (jenis === "janji") {
    pushKe_(wargaAktifDariKK_([req.kkId]), me,
      "Janji bayar tercatat",
      "Janji bayar iuran " + program.nama + " tercatat" +
        (req.tanggalJanji ? " untuk " + req.tanggalJanji : "") + ".",
      "kas");
  }
  return { status: "ok", id: id };
}
function buatSerahTerima_(req, me) {
  var ref = clientRef_(req);
  if (ref) { // sebelum cek "tidak ada uang": retry mengembalikan yang lama
    var lama = rows_("SerahTerima").filter(function (x) {
      return String(x.clientRef || "") === ref && x.petugasId === me.id;
    })[0];
    if (lama) {
      return { status: "ok", duplikat: true, id: lama.id,
        jumlah: num_(lama.jumlah),
        jumlahPembayaran: num_(lama.jumlahPembayaran),
        message: "Serah terima dibuat. Bendahara mengonfirmasi setelah " +
          "menerima uang tunainya." };
    }
  }
  var program = programById_(req.programId);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  if (canKas_(me)) {
    throw new Error("Tunai yang dicatat bendahara sudah langsung " +
      "masuk kas; serah terima hanya untuk petugas penarik.");
  }
  // Pencatat yang sudah dicabut dari petugas / program arsip tetap
  // boleh menyerahkan uang yang masih di tangannya.
  var pembayaran = rows_("Pembayaran").filter(function (p) {
    return p.programId === program.id && p.dicatatOlehId === me.id &&
      p.metodeJenis === "tunai" && p.status === "tercatat" &&
      !p.serahTerimaId;
  });
  if (!pembayaran.length) {
    throw new Error("Tidak ada uang tunai jenis iuran ini di tangan Anda");
  }
  var total = pembayaran.reduce(function (a, p) {
    return a + num_(p.jumlah); }, 0);
  var now = nowIso_(), id = uid_();
  append_("SerahTerima", {
    id: id, programId: program.id, petugasId: me.id, petugasNama: me.nama,
    jumlah: total, jumlahPembayaran: pembayaran.length,
    status: "menunggu", dikonfirmasiOleh: "", dikonfirmasiAt: "",
    keterangan: String(req.keterangan || ""),
    createdAt: now, updatedAt: now, clientRef: ref
  });
  var patchSerah = {};
  pembayaran.forEach(function (p) {
    patchSerah[p.id] = { serahTerimaId: id, updatedAt: now };
  });
  batchPatchByIds_("Pembayaran", patchSerah);
  audit_(me, "buat_serah_terima", id, program.nama + " " + total);
  pushKe_(wargaAktifDenganHak_("kelola_kas"), me,
    "Serah terima menunggu konfirmasi",
    me.nama + " menyerahkan uang tarikan " + program.nama +
      " dan menunggu konfirmasi bendahara.", "kas");
  return { status: "ok", id: id, jumlah: total,
    jumlahPembayaran: pembayaran.length,
    message: "Serah terima dibuat. Bendahara mengonfirmasi setelah " +
      "menerima uang tunainya." };
}
function konfirmasiSerahTerima_(req, me) {
  requireHak_(me, "kelola_kas");
  var st = rows_("SerahTerima").filter(function (x) {
    return x.id === req.serahTerimaId; })[0];
  if (!st) throw new Error("Serah terima tidak ditemukan");
  if ((st.status === "dikonfirmasi" && req.setujui) ||
      (st.status === "ditolak" && !req.setujui)) {
    return { status: "ok", duplikat: true }; // arah sama: sudah diproses
  }
  if (st.status !== "menunggu") {
    throw new Error("Serah terima ini sudah diproses");
  }
  cekBukanKeputusanSendiri_(me, "kelola_kas", st.petugasId, null, null);
  var now = nowIso_();
  if (req.setujui) {
    updateRow_("SerahTerima", st.id, { status: "dikonfirmasi",
      dikonfirmasiOleh: me.nama, dikonfirmasiAt: now, updatedAt: now });
    kasMutasiAdd_(st.programId, "pemasukan", num_(st.jumlah),
      "Serah terima tunai dari " + st.petugasNama, "serah_terima", st.id, me);
    audit_(me, "konfirmasi_serah_terima", st.id, String(num_(st.jumlah)));
  } else {
    var patchLepas = {};
    rows_("Pembayaran").forEach(function (p) {
      if (p.serahTerimaId === st.id) {
        patchLepas[p.id] = { serahTerimaId: "", updatedAt: now };
      }
    });
    batchPatchByIds_("Pembayaran", patchLepas);
    updateRow_("SerahTerima", st.id, { status: "ditolak",
      dikonfirmasiOleh: me.nama, dikonfirmasiAt: now, updatedAt: now,
      keterangan: (st.keterangan || "") + " [Ditolak: " +
        String(req.alasan || "jumlah tidak cocok") + "]" });
    audit_(me, "tolak_serah_terima", st.id, String(req.alasan || ""));
  }
  pushKe_([st.petugasId], me,
    req.setujui ? "Serah terima dikonfirmasi"
                : "Serah terima ditolak",
    req.setujui
      ? "Serah terima uang tarikan Anda sudah dikonfirmasi bendahara."
      : "Serah terima uang tarikan Anda ditolak bendahara. " +
        "Hubungi bendahara untuk memeriksa jumlahnya.",
    "kas");
  return { status: "ok" };
}

/* ---- kas per program & laporan ---- */
function saldoProgram_(programId) {
  var saldo = 0;
  rows_("KasMutasi").forEach(function (m) {
    if (m.programId !== programId) return;
    if (m.jenis === "pemasukan" || m.jenis === "transfer_masuk" ||
        m.jenis === "koreksi") saldo += num_(m.jumlah);
    else if (m.jenis === "pengeluaran" || m.jenis === "transfer_keluar") {
      saldo -= num_(m.jumlah);
    }
  });
  return saldo;
}
function kasLaporan_() {
  // Satu lintasan per sheet (dulu: baca ulang per program/pembayaran).
  var agg = {};
  rows_("ProgramIuran").forEach(function (program) {
    agg[program.id] = { program: program, pemasukan: 0, pengeluaran: 0,
      totalTagihan: 0, totalTerbayar: 0, jumlahTunggakan: 0,
      totalTunggakan: 0, tunaiDiPetugas: 0, menungguVerifikasi: 0,
      jumlahTagihan: 0, jumlahPembayaran: 0 };
  });
  rows_("KasMutasi").forEach(function (m) {
    var a = agg[m.programId]; if (!a) return;
    if (m.jenis === "pemasukan" || m.jenis === "transfer_masuk" ||
        m.jenis === "koreksi") a.pemasukan += num_(m.jumlah);
    else a.pengeluaran += num_(m.jumlah);
  });
  rows_("Tagihan").forEach(function (t) {
    var a = agg[t.programId]; if (!a) return;
    a.jumlahTagihan++;
    a.totalTagihan += num_(t.nominal);
    a.totalTerbayar += num_(t.terbayar);
    if (t.status === "belum" || t.status === "sebagian") {
      a.jumlahTunggakan++;
      a.totalTunggakan += num_(t.nominal) - num_(t.terbayar);
    }
  });
  var wargaMap = {};
  rows_("Warga").forEach(function (w) { wargaMap[w.id] = w; });
  rows_("Pembayaran").forEach(function (p) {
    var a = agg[p.programId]; if (!a) return;
    if (p.status === "tercatat" || p.status === "terverifikasi" ||
        p.status === "menunggu_verifikasi") a.jumlahPembayaran++;
    if (p.status === "menunggu_verifikasi") a.menungguVerifikasi++;
    if (p.metodeJenis === "tunai" && p.status === "tercatat" &&
        !p.serahTerimaId) {
      var pencatat = wargaMap[p.dicatatOlehId];
      if (pencatat && !canKas_(pencatat)) a.tunaiDiPetugas += num_(p.jumlah);
    }
  });
  var program = Object.keys(agg).map(function (id) {
    var a = agg[id];
    return {
      programId: id, nama: a.program.nama,
      aktif: String(a.program.aktif) === "1",
      pemasukan: a.pemasukan, pengeluaran: a.pengeluaran,
      saldo: a.pemasukan - a.pengeluaran,
      totalTagihan: a.totalTagihan, totalTerbayar: a.totalTerbayar,
      jumlahTunggakan: a.jumlahTunggakan,
      totalTunggakan: a.totalTunggakan,
      tunaiDiPetugas: a.tunaiDiPetugas,
      menungguVerifikasi: a.menungguVerifikasi,
      jumlahTagihan: a.jumlahTagihan,
      jumlahPembayaran: a.jumlahPembayaran
    };
  });
  // Urutan tampil mengikuti urutan program dibuat.
  var urutan = {};
  rows_("ProgramIuran").forEach(function (x, i) { urutan[x.id] = i; });
  program.sort(function (a, b) { return urutan[a.programId] - urutan[b.programId]; });
  return { program: program,
    totalSaldo: program.reduce(function (a, x) { return a + x.saldo; }, 0) };
}

/* ---- laporan PDF Kas & Tabungan (v0.1.0-beta) ----
 * Satu request gabungan per laporan: riwayat periode lama yang belum
 * termuat di layar diambil sekaligus dari server, dan total dihitung
 * dari mutasi yang sama dengan saldo aplikasi (rekonsiliasi).
 * Hak: nama penunggak hanya kelola_kas/petugas programnya; laporan
 * tabungan semua nama hanya kelola_tabungan, warga biasa hanya
 * KK-nya sendiri (nama KK lain tidak ikut terkirim). */
function tanggalWib_(iso) {
  var t = Date.parse(String(iso || ""));
  if (isNaN(t)) return String(iso || "").slice(0, 10);
  return new Date(t + 7 * 3600 * 1000).toISOString().slice(0, 10);
}
function rentangLaporan_(req) {
  var mulai = String((req && req.mulai) || "").trim();
  var selesai = String((req && req.selesai) || "").trim();
  if (mulai && !validTanggal_(mulai)) {
    throw new Error("Tanggal mulai laporan tidak valid");
  }
  if (selesai && !validTanggal_(selesai)) {
    throw new Error("Tanggal selesai laporan tidak valid");
  }
  if (mulai && selesai && mulai > selesai) {
    throw new Error("Tanggal mulai laporan sesudah tanggal selesai");
  }
  return { mulai: mulai, selesai: selesai };
}
function dalamPeriode_(tanggal, rentang) {
  if (rentang.mulai && tanggal < rentang.mulai) return false;
  if (rentang.selesai && tanggal > rentang.selesai) return false;
  return true;
}
function penandaTangan_() {
  var jabatan = listJabatan_();
  var warga = rows_("Warga").filter(function (w) {
    return w.status === "aktif"; });
  function cari(pola, hakCadangan, labelBawaan) {
    var cocok = jabatan.filter(function (j) { return pola.test(j.nama); });
    if (!cocok.length && hakCadangan) {
      cocok = jabatan.filter(function (j) {
        return !namaJabatanKetua_(j.nama) &&
          j.hakAkses.indexOf(hakCadangan) >= 0; });
    }
    for (var i = 0; i < cocok.length; i++) {
      var pemegang = warga.filter(function (w) {
        return parseJsonArray_(w.jabatanIds).indexOf(cocok[i].id) >= 0;
      })[0];
      if (pemegang) return { jabatan: cocok[i].nama, nama: pemegang.nama };
    }
    return { jabatan: cocok.length ? cocok[0].nama : labelBawaan, nama: "" };
  }
  return {
    bendahara: cari(/bendahara/i, "kelola_kas", "Bendahara"),
    ketua: cari(/ketua|kepala|pimpinan/i, null, "Ketua RT")
  };
}
function laporanKasPdf_(req, me) {
  var rentang = rentangLaporan_(req);
  var bolehKas = canKas_(me);
  var semuaProgram = rows_("ProgramIuran");
  var dipilih = String(req.programId || "");
  var programRows = semuaProgram.filter(function (pr) {
    if (dipilih && dipilih !== "semua" && pr.id !== dipilih) return false;
    if (bolehKas) return true;
    if (isPetugas_(me, pr)) return true;
    return String(pr.aktif) === "1"; // warga: program aktif, transparan
  });
  if (dipilih && dipilih !== "semua" && !programRows.length) {
    throw new Error("Jenis iuran tidak ditemukan atau tidak bisa Anda " +
      "lihat laporannya");
  }
  var ctx = kasCtx_();
  var pembayaranMap = {};
  rows_("Pembayaran").forEach(function (x) { pembayaranMap[x.id] = x; });
  var mutasi = rows_("KasMutasi").slice().sort(function (a, b) {
    return String(a.createdAt).localeCompare(String(b.createdAt));
  });
  var tagihanRows = rows_("Tagihan");
  var program = programRows.map(function (pr) {
    var bolehNama = bolehKas || isPetugas_(me, pr);
    var ring = { programId: pr.id, nama: pr.nama,
      aktif: String(pr.aktif) === "1", saldoAwal: 0,
      pemasukanIuran: 0, pemasukanLain: 0, pengeluaran: 0,
      transferMasuk: 0, transferKeluar: 0, koreksi: 0, saldoAkhir: 0,
      saldoSekarang: saldoProgram_(pr.id),
      jumlahLunas: 0, jumlahBelum: 0, totalTagihan: 0,
      totalTerbayar: 0, totalTunggakan: 0 };
    var rincian = [];
    mutasi.forEach(function (m) {
      if (m.programId !== pr.id) return;
      var tgl = tanggalWib_(m.createdAt);
      var jumlah = num_(m.jumlah);
      var delta = (m.jenis === "pemasukan" ||
                   m.jenis === "transfer_masuk" || m.jenis === "koreksi")
        ? jumlah : -jumlah;
      if (rentang.mulai && tgl < rentang.mulai) {
        ring.saldoAwal += delta; return;
      }
      if (!dalamPeriode_(tgl, rentang)) return;
      if (m.jenis === "pemasukan" &&
          (m.refType === "pembayaran" || m.refType === "serah_terima")) {
        ring.pemasukanIuran += jumlah;
      } else if (m.jenis === "pemasukan") ring.pemasukanLain += jumlah;
      else if (m.jenis === "pengeluaran") ring.pengeluaran += jumlah;
      else if (m.jenis === "transfer_masuk") ring.transferMasuk += jumlah;
      else if (m.jenis === "transfer_keluar") ring.transferKeluar += jumlah;
      else if (m.jenis === "koreksi") ring.koreksi += jumlah;
      var bayar = m.refType === "pembayaran" ? pembayaranMap[m.refId] : null;
      var kk = bayar ? ctx.kkMap[bayar.kkId] : null;
      var namaTampil = "";
      if (bayar) {
        namaTampil = (bolehNama || bayar.kkId === me.kkId)
          ? (kk ? kk.namaKepala : "") : "Iuran warga";
      }
      rincian.push({ tanggal: tgl, jenis: m.jenis,
        nama: namaTampil,
        noRumah: (bayar && (bolehNama || bayar.kkId === me.kkId) && kk)
          ? String(kk.noRumah || "") : "",
        keterangan: (m.jenis === "koreksi" && !bolehNama &&
                     !(bayar && bayar.kkId === me.kkId))
          ? "Koreksi pembayaran" : (m.keterangan || ""),
        metode: bayar ? (bayar.metodeNama || bayar.metodeJenis || "")
          : (m.refType === "serah_terima" ? "Tunai" : ""),
        jumlah: delta, dicatatOleh: m.actorNama || "" });
    });
    ring.saldoAkhir = ring.saldoAwal + ring.pemasukanIuran +
      ring.pemasukanLain - ring.pengeluaran + ring.transferMasuk -
      ring.transferKeluar + ring.koreksi;
    var tagihan = [];
    // Posisi tagihan pada AKHIR periode: terbayar dihitung dari
    // pembayaran tercatat/terverifikasi bertanggal <= selesai,
    // bukan nilai terkini. Tagihan yang dibuat sesudah selesai
    // tidak masuk, walau label bulannya masuk rentang.
    var terbayarPerTagihan = {};
    rows_("Pembayaran").forEach(function (x) {
      if (x.programId !== pr.id) return;
      if (x.status !== "tercatat" && x.status !== "terverifikasi") return;
      if (rentang.selesai &&
          tanggalWib_(x.createdAt) > rentang.selesai) return;
      terbayarPerTagihan[x.tagihanId] =
        (terbayarPerTagihan[x.tagihanId] || 0) + num_(x.jumlah);
    });
    tagihanRows.forEach(function (t) {
      if (t.programId !== pr.id) return;
      var bulan = periodeKeyNormal_(pr, t.periodeKey).slice(0, 7);
      var tglBuat = tanggalWib_(t.createdAt);
      if (rentang.selesai && tglBuat > rentang.selesai) return;
      var masuk = dalamPeriode_(tglBuat, rentang) ||
        (/^\d{4}-\d{2}$/.test(bulan) &&
         (!rentang.mulai || bulan >= rentang.mulai.slice(0, 7)) &&
         (!rentang.selesai || bulan <= rentang.selesai.slice(0, 7)));
      if (!masuk) return;
      var nominal = num_(t.nominal);
      var terbayar = Math.min(nominal,
        terbayarPerTagihan[t.id] || 0);
      var statusAkhir = nominal === 0 ? "bebas"
        : terbayar >= nominal ? "lunas"
        : terbayar > 0 ? "sebagian" : "belum";
      ring.totalTagihan += nominal;
      ring.totalTerbayar += terbayar;
      if (statusAkhir === "lunas" || statusAkhir === "bebas") {
        ring.jumlahLunas++;
      } else {
        ring.jumlahBelum++;
        ring.totalTunggakan += Math.max(0, nominal - terbayar);
      }
      if (bolehNama || t.kkId === me.kkId) {
        var k2 = ctx.kkMap[t.kkId];
        tagihan.push({ kkNama: k2 ? k2.namaKepala : "",
          noRumah: k2 ? String(k2.noRumah || "") : "",
          labelPeriode: labelPeriodeTersimpan_(pr, t.labelPeriode,
                                               t.periodeKey),
          nominal: nominal, terbayar: terbayar,
          sisa: Math.max(0, nominal - terbayar), status: statusAkhir });
      }
    });
    tagihan.sort(function (a, b) {
      return String(a.status).localeCompare(String(b.status)) ||
        String(a.kkNama).localeCompare(String(b.kkNama));
    });
    return { ringkasan: ring, tagihan: tagihan, rincian: rincian,
             bolehNama: bolehNama };
  });
  var total = { saldoAwal: 0, pemasukanIuran: 0, pemasukanLain: 0,
    pengeluaran: 0, transferMasuk: 0, transferKeluar: 0, koreksi: 0,
    saldoAkhir: 0, saldoSekarang: 0 };
  program.forEach(function (x) {
    Object.keys(total).forEach(function (k) {
      total[k] += x.ringkasan[k] || 0; });
  });
  return { status: "ok", jenis: "kas", wilayah: wilayah_(),
    periode: rentang, tanggalCetak: tanggalHariIni_(),
    program: program, total: total, penandaTangan: penandaTangan_(),
    bolehNama: bolehKas };
}
function laporanTabunganPdf_(req, me) {
  var rentang = rentangLaporan_(req);
  var boleh = canTabungan_(me);
  var dipilih = String(req.programId || "");
  var ctx = tabunganCtx_();
  var transaksi = rows_("TransaksiTabungan").slice().sort(function (a, b) {
    return String(a.createdAt).localeCompare(String(b.createdAt));
  });
  var programRows = rows_("ProgramTabungan").filter(function (pr) {
    if (dipilih && dipilih !== "semua" && pr.id !== dipilih) return false;
    if (boleh) return true;
    return isPesertaTabungan_(pr, me.kkId) || transaksi.some(function (t) {
      return t.programId === pr.id && t.kkId === me.kkId; });
  });
  if (dipilih && dipilih !== "semua" && !programRows.length) {
    throw new Error("Jenis tabungan tidak ditemukan atau bukan " +
      "jenis tabungan KK Anda");
  }
  var program = programRows.map(function (pr) {
    var relevan = transaksi.filter(function (t) {
      return t.programId === pr.id && (boleh || t.kkId === me.kkId);
    });
    var ring = { programId: pr.id, nama: pr.nama,
      aktif: String(pr.aktif) === "1", model: pr.model,
      saldoAwal: 0, setor: 0, tarik: 0, koreksi: 0, saldoAkhir: 0,
      totalTitipanSekarang: 0 };
    relevan.forEach(function (t) {
      if (t.status !== "tercatat") return;
      var tgl = tanggalWib_(t.createdAt);
      var jumlah = num_(t.jumlah);
      ring.totalTitipanSekarang += jumlah;
      if (rentang.mulai && tgl < rentang.mulai) {
        ring.saldoAwal += jumlah; return;
      }
      if (!dalamPeriode_(tgl, rentang)) return;
      if (t.jenis === "setor") ring.setor += jumlah;
      else if (t.jenis === "tarik") ring.tarik += Math.abs(jumlah);
      else ring.koreksi += jumlah;
    });
    ring.saldoAkhir = ring.saldoAwal + ring.setor - ring.tarik +
      ring.koreksi;
    // Saldo per KK pada akhir periode (warga: hanya KK sendiri).
    var kkIds = {};
    if (boleh) {
      pesertaTabunganIds_(pr).forEach(function (id) { kkIds[id] = true; });
    } else kkIds[me.kkId] = true;
    relevan.forEach(function (t) { kkIds[t.kkId] = true; });
    var saldoPerKK = Object.keys(kkIds).map(function (kkId) {
      var kk = ctx.kkMap[kkId] || {};
      var saldo = relevan.reduce(function (a, t) {
        if (t.kkId !== kkId || t.status !== "tercatat") return a;
        var tgl = tanggalWib_(t.createdAt);
        if (rentang.selesai && tgl > rentang.selesai) return a;
        return a + num_(t.jumlah);
      }, 0);
      return { kkId: kkId, namaKepala: kk.namaKepala || "",
        noRumah: String(kk.noRumah || ""), saldo: saldo };
    }).sort(function (a, b) {
      return String(a.namaKepala).localeCompare(String(b.namaKepala)); });
    function baris(t) {
      var kk = ctx.kkMap[t.kkId] || {};
      return { tanggal: tanggalWib_(t.createdAt), kkNama: kk.namaKepala || "",
        noRumah: String(kk.noRumah || ""), jenis: t.jenis,
        jumlah: num_(t.jumlah), status: t.status,
        metode: t.metodeNama || t.metodeJenis || "",
        keterangan: t.keterangan || t.alasan || "",
        sumber: t.sumber || "manual",
        dicatatOleh: t.dicatatOlehNama || "" };
    }
    var rincian = relevan.filter(function (t) {
      return t.status !== "menunggu_verifikasi" &&
        t.status !== "menunggu_persetujuan" &&
        dalamPeriode_(tanggalWib_(t.createdAt), rentang);
    }).map(baris);
    var menunggu = relevan.filter(function (t) {
      return (t.status === "menunggu_verifikasi" ||
              t.status === "menunggu_persetujuan") &&
        (!rentang.selesai ||
         tanggalWib_(t.createdAt) <= rentang.selesai);
    }).map(baris);
    return { ringkasan: ring, saldoPerKK: saldoPerKK,
             rincian: rincian, menunggu: menunggu };
  });
  var total = { saldoAwal: 0, setor: 0, tarik: 0, koreksi: 0,
    saldoAkhir: 0, totalTitipanSekarang: 0 };
  program.forEach(function (x) {
    Object.keys(total).forEach(function (k) {
      total[k] += x.ringkasan[k] || 0; });
  });
  return { status: "ok", jenis: "tabungan", wilayah: wilayah_(),
    periode: rentang, tanggalCetak: tanggalHariIni_(),
    program: program, total: total, penandaTangan: penandaTangan_(),
    bolehSemuaNama: boleh,
    // v0.1.0-beta: pencocokan terakhir + riwayat periode, hanya pengurus
    // tabungan (bolehSemuaNama); warga biasa menerima null.
    pencocokan: boleh ? pencocokanUntukLaporan_(rentang) : null };
}
function kasPengeluaran_(req, me) {
  requireHak_(me, "kelola_kas");
  var ref = clientRef_(req);
  if (ref) {
    var lama = cariByClientRef_("KasMutasi", ref);
    if (lama && lama.jenis === "pengeluaran") {
      return { status: "ok", duplikat: true, id: lama.id,
               saldo: saldoProgram_(lama.programId) };
    }
  }
  var program = programById_(req.programId);
  if (!program) throw new Error("Jenis iuran tidak ditemukan");
  var jumlah = uang_(req.jumlah, "Jumlah pengeluaran");
  var keterangan = String(req.keterangan || "").trim();
  if (!keterangan) throw new Error("Keterangan pengeluaran wajib diisi");
  if (saldoProgram_(program.id) < jumlah) {
    throw new Error("Saldo " + program.nama + " tidak cukup untuk " +
      "pengeluaran ini (saldo Rp" + saldoProgram_(program.id) + "). " +
      "Periksa nominalnya; pengeluaran tidak boleh membuat saldo minus.");
  }
  var id = kasMutasiAdd_(program.id, "pengeluaran", jumlah, keterangan,
    "manual", "", me, ref);
  audit_(me, "kas_pengeluaran", program.id, jumlah + " " + keterangan);
  pushKe_(wargaAktifDenganHak_("kelola_kas"), me,
    "Pengeluaran kas baru",
    "Pengeluaran kas " + program.nama + ": " + keterangan + ".",
    "kas");
  return { status: "ok", id: id, saldo: saldoProgram_(program.id) };
}
function koreksiKasMutasi_(req, me) {
  requireHak_(me, "kelola_kas");
  var ref = clientRef_(req);
  if (ref) {
    var lamaK = cariByClientRef_("KasMutasi", ref);
    if (lamaK) return { status: "ok", duplikat: true, id: lamaK.id };
  }
  var asal = rows_("KasMutasi").filter(function (m) {
    return m.id === req.mutasiId; })[0];
  if (!asal) throw new Error("Mutasi tidak ditemukan");
  if (asal.jenis !== "pengeluaran" && asal.jenis !== "pemasukan") {
    throw new Error("Hanya mutasi pengeluaran/pemasukan manual " +
      "yang bisa dikoreksi di sini");
  }
  if (asal.refType && asal.refType !== "manual") {
    throw new Error("Mutasi ini berasal dari pembayaran/serah terima; " +
      "koreksi lewat pembayaran asalnya.");
  }
  var alasan = String(req.alasan || "").trim();
  if (!alasan) throw new Error("Alasan koreksi wajib diisi");
  var sudah = rows_("KasMutasi").some(function (m) {
    return m.refType === "koreksi_mutasi" && m.refId === asal.id; });
  if (sudah) throw new Error("Mutasi ini sudah pernah dikoreksi");
  var delta = asal.jenis === "pengeluaran"
    ? num_(asal.jumlah) : -num_(asal.jumlah);
  var id = kasMutasiAdd_(asal.programId, "koreksi", delta,
    "Koreksi mutasi: " + alasan, "koreksi_mutasi", asal.id, me, ref);
  audit_(me, "koreksi_kas_mutasi", asal.id, alasan);
  pushKe_(wargaAktifDenganHak_("kelola_kas"), me,
    "Koreksi mutasi kas", "Mutasi kas dikoreksi: " + alasan + ".", "kas");
  return { status: "ok", id: id, saldo: saldoProgram_(asal.programId) };
}
function kasTransferAntarProgram_(req, me) {
  requireHak_(me, "kelola_kas");
  var ref = clientRef_(req);
  if (ref) {
    // Dua baris mutasi memakai ref turunan; retry tidak mendobelkan
    // keduanya, dan melengkapi sisi yang hilang bila request pertama
    // terputus di tengah (audit memang belum tertulis saat itu).
    var keluar = cariByClientRef_("KasMutasi", ref + ":keluar");
    var masuk = cariByClientRef_("KasMutasi", ref + ":masuk");
    if (keluar && masuk) return { status: "ok", duplikat: true };
    if (keluar || masuk) {
      var jumlahLama = num_((keluar || masuk).jumlah);
      var dariId = keluar ? keluar.programId : req.dariProgramId;
      var keId = masuk ? masuk.programId : req.keProgramId;
      var dariP = programById_(dariId), keP = programById_(keId);
      if (!dariP || !keP) throw new Error("Jenis iuran tidak ditemukan");
      var ketLama = String(req.keterangan || "").trim() ||
        ("Transfer ke " + keP.nama);
      if (!keluar) {
        kasMutasiAdd_(dariId, "transfer_keluar", jumlahLama, ketLama,
          "transfer", keId, me, ref + ":keluar");
      }
      if (!masuk) {
        kasMutasiAdd_(keId, "transfer_masuk", jumlahLama,
          "Transfer dari " + dariP.nama + ": " + ketLama,
          "transfer", dariId, me, ref + ":masuk");
      }
      audit_(me, "kas_transfer_antar_program", dariId,
        jumlahLama + " ke " + keP.nama);
      return { status: "ok", duplikat: true };
    }
  }
  var dari = programById_(req.dariProgramId);
  var ke = programById_(req.keProgramId);
  if (!dari || !ke) throw new Error("Jenis iuran tidak ditemukan");
  if (dari.id === ke.id) throw new Error("Jenis iuran asal dan tujuan sama");
  var jumlah = uang_(req.jumlah, "Jumlah transfer");
  if (saldoProgram_(dari.id) < jumlah) {
    throw new Error("Saldo " + dari.nama + " tidak cukup");
  }
  var keterangan = String(req.keterangan || "").trim() ||
    ("Pindah saldo ke " + ke.nama);
  kasMutasiAdd_(dari.id, "transfer_keluar", jumlah, keterangan,
    "transfer", ke.id, me, ref ? ref + ":keluar" : "");
  kasMutasiAdd_(ke.id, "transfer_masuk", jumlah,
    "Pindah saldo dari " + dari.nama + ": " + keterangan, "transfer", dari.id,
    me, ref ? ref + ":masuk" : "");
  audit_(me, "kas_transfer_antar_program", dari.id,
    jumlah + " ke " + ke.nama);
  pushKe_(wargaAktifDenganHak_("kelola_kas"), me,
    "Pindah saldo antar jenis iuran",
    "Saldo kas dipindah dari " + dari.nama + " ke " + ke.nama + ": " +
      keterangan + ".", "kas");
  return { status: "ok" };
}
function kasRingkasanDashboard_(me, hak) {
  var saya = rows_("Tagihan").filter(function (t) {
    return t.kkId === me.kkId &&
      (t.status === "belum" || t.status === "sebagian");
  });
  return {
    tagihanSayaBelumLunas: saya.length,
    totalTagihanSaya: saya.reduce(function (a, t) {
      return a + num_(t.nominal) - num_(t.terbayar); }, 0),
    menungguVerifikasi: hak.indexOf("kelola_kas") >= 0
      ? rows_("Pembayaran").filter(function (p) {
          return p.status === "menunggu_verifikasi"; }).length : 0,
    serahTerimaMenunggu: hak.indexOf("kelola_kas") >= 0
      ? rows_("SerahTerima").filter(function (x) {
          return x.status === "menunggu"; }).length : 0
  };
}

/* Riwayat kas per jenis iuran, berpaginasi di server.
   kasBootstrap hanya mengirim pembayaran/mutasi terbaru lintas jenis
   untuk ringkasan; panel Riwayat memakai endpoint ini agar jenis yang
   jarang transaksi tidak tampak kosong dan daftar tidak dimuat semua
   sekaligus. Offset pembayaran dan mutasi terpisah karena tombol
   "Muat lagi" keduanya berdiri sendiri. */
function kasRiwayat_(req, me) {
  requireHak_(me, "kelola_kas");
  var programId = String(req.programId || "");
  if (!programId || !programById_(programId)) {
    throw new Error("Jenis iuran tidak ditemukan");
  }
  var limit = Math.max(1, Math.min(50, Math.round(num_(req.limit)) || 20));
  var offBayar = Math.max(0, Math.round(num_(req.offsetPembayaran)) || 0);
  var offMutasi = Math.max(0, Math.round(num_(req.offsetMutasi)) || 0);
  var arah = String(req.arah || "semua"); // semua | masuk | keluar
  var bulan = String(req.bulan || ""); // YYYY-MM, kosong = semua
  var q = String(req.q || "").trim().toLowerCase();
  var ctx = kasCtx_();
  function cocokBulan(createdAt) {
    return !bulan || String(tanggalWib_(createdAt) || "").slice(0, 7) === bulan;
  }
  function deltaMutasi(m) {
    var jumlah = num_(m.jumlah);
    if (m.jenis === "pemasukan" || m.jenis === "transfer_masuk") {
      return Math.abs(jumlah);
    }
    if (m.jenis === "pengeluaran" || m.jenis === "transfer_keluar") {
      return -Math.abs(jumlah);
    }
    return jumlah; // koreksi sudah bertanda
  }
  var pembayaranAll = rows_("Pembayaran").filter(function (x) {
    if (x.programId !== programId || !cocokBulan(x.createdAt)) return false;
    if (arah === "keluar") return false;
    if (!q) return true;
    var kk = ctx.kkMap[x.kkId];
    return ((kk ? kk.namaKepala : "") + " " + (x.keterangan || "") + " " +
      (x.buktiRef || "") + " " + (x.dicatatOlehNama || ""))
      .toLowerCase().indexOf(q) >= 0;
  }).sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
  var mutasiAll = rows_("KasMutasi").filter(function (m) {
    if (m.programId !== programId || !cocokBulan(m.createdAt)) return false;
    var d = deltaMutasi(m);
    if (arah === "masuk" && d < 0) return false;
    if (arah === "keluar" && d >= 0) return false;
    if (!q) return true;
    return ((m.keterangan || "") + " " + (m.actorNama || "") + " " +
      (m.jenis || "")).toLowerCase().indexOf(q) >= 0;
  }).sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
  return {
    status: "ok", programId: programId, limit: limit,
    pembayaran: pembayaranAll.slice(offBayar, offBayar + limit)
      .map(function (x) { return pembayaranOut_(x, ctx); }),
    pembayaranTotal: pembayaranAll.length,
    pembayaranOffsetBerikut: offBayar + limit < pembayaranAll.length
      ? offBayar + limit : null,
    mutasi: mutasiAll.slice(offMutasi, offMutasi + limit).map(function (m) {
      var pr = ctx.programMap[m.programId];
      return { id: m.id, programId: m.programId,
        programNama: pr ? pr.nama : "", jenis: m.jenis,
        jumlah: num_(m.jumlah), delta: deltaMutasi(m),
        keterangan: m.keterangan || "", refType: m.refType || "",
        createdAt: m.createdAt, actorNama: m.actorNama || "" };
    }),
    mutasiTotal: mutasiAll.length,
    mutasiOffsetBerikut: offMutasi + limit < mutasiAll.length
      ? offMutasi + limit : null
  };
}

function kasBootstrap_(me) {
  // Satu request untuk seluruh layar Kas: program + pesertaMap +
  // tarikanMap, jadi membuka panel peserta/tarikan tidak perlu
  // request getPesertaIuran/tarikan lagi. ensureTagihan SEKALI di
  // awal untuk semua program aktif; sesudah itu semua dibaca dari
  // rows_ ter-cache dan dikelompokkan sekali, bukan per program.
  ensureTagihanBerjalan_(me);
  var ctx = kasCtx_();
  var bolehKas = canKas_(me);
  var programRows = rows_("ProgramIuran").filter(function (x) {
    if (String(x.aktif) === "1" || bolehKas) return true;
    if (isPetugas_(me, x)) return true;
    return rows_("Tagihan").some(function (t) {
      return t.programId === x.id && t.kkId === me.kkId &&
        (t.status === "belum" || t.status === "sebagian"); });
  });
  var program = programRows.map(function (x) {
    return programOut_(x, me, ctx); });
  var tagihanRows = rows_("Tagihan");
  var pembayaranRows = rows_("Pembayaran");
  var uangByProgram = uangDiTanganByProgram_(me.id);
  var uangTotal = { total: 0, jumlahPembayaran: 0 };
  Object.keys(uangByProgram).forEach(function (pid) {
    uangTotal.total += uangByProgram[pid].total;
    uangTotal.jumlahPembayaran += uangByProgram[pid].jumlahPembayaran;
  });
  // pesertaMap: sama seperti getPesertaIuran (khusus kelola_kas),
  // semua program termasuk arsip. tarikanMap: kelola_kas semua
  // program (aktif+arsip), petugas hanya program tugasnya yang
  // aktif, warga biasa kosong. Keduanya selalu ada ({} bila kosong).
  var pesertaMap = {}, tarikanMap = {}, kkAktif = null;
  if (bolehKas) {
    kkAktif = kkAktifRows_();
    var pesertaGrouped = pesertaByProgram_();
    programRows.forEach(function (x) {
      pesertaMap[x.id] = pesertaKkList_(x, kkAktif, pesertaGrouped[x.id]);
    });
  }
  var programTarikan = programRows.filter(function (x) {
    return bolehKas || isPetugas_(me, x);
  });
  if (programTarikan.length) {
    var tagihanByProgram = {};
    tagihanRows.forEach(function (t) {
      (tagihanByProgram[t.programId] =
        tagihanByProgram[t.programId] || []).push(t);
    });
    var janjiGrouped = janjiByProgram_();
    programTarikan.forEach(function (x) {
      tarikanMap[x.id] = {
        belumBayar: tarikanBelumBayar_(
          tagihanByProgram[x.id] || [], janjiGrouped[x.id], ctx),
        uangDiTanganSaya: uangByProgram[x.id] ||
          { total: 0, jumlahPembayaran: 0 }
      };
    });
  }
  var hasil = {
    status: "ok", program: program,
    pesertaMap: pesertaMap, tarikanMap: tarikanMap,
    metodeAktif: ctx.metodeRows.filter(function (m) {
      return String(m.aktif) === "1" &&
        (String(m.jenis) === "tunai" || String(m.jenis) === "transfer");
    }).map(metodeOut_),
    tagihanSaya: tagihanRows.filter(function (t) {
      return t.kkId === me.kkId; })
      .sort(function (a, b) {
        return String(b.periodeKey).localeCompare(String(a.periodeKey)); })
      .map(function (t) { return tagihanOut_(t, ctx); }),
    pembayaranSaya: pembayaranRows.filter(function (p) {
      return p.kkId === me.kkId; })
      .sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt)); })
      .slice(0, 50).map(function (x) { return pembayaranOut_(x, ctx); }),
    bolehKelolaKas: bolehKas,
    programTugasSaya: program.filter(function (x) { return x.sayaPetugas; })
      .map(function (x) { return x.id; }),
    uangDiTanganSaya: uangTotal
  };
  if (bolehKas) {
    hasil.laporan = kasLaporan_();
    hasil.menungguVerifikasi = pembayaranRows.filter(function (p) {
      return p.status === "menunggu_verifikasi"; })
      .map(function (x) { return pembayaranOut_(x, ctx); });
    hasil.serahTerimaMenunggu = rows_("SerahTerima").filter(function (x) {
      return x.status === "menunggu"; }).map(function (x) {
        var pr = ctx.programMap[x.programId];
        return { id: x.id, programId: x.programId,
          programNama: pr ? pr.nama : "", petugasNama: x.petugasNama,
          jumlah: num_(x.jumlah),
          jumlahPembayaran: num_(x.jumlahPembayaran),
          createdAt: x.createdAt };
      });
    hasil.pembayaranTerbaru = pembayaranRows.slice()
      .sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt)); })
      .slice(0, 100).map(function (x) { return pembayaranOut_(x, ctx); });
    hasil.mutasiTerbaru = rows_("KasMutasi").slice()
      .sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt)); })
      .slice(0, 50).map(function (m) {
        var prM = ctx.programMap[m.programId];
        return { id: m.id, programId: m.programId,
          programNama: prM ? prM.nama : "", jenis: m.jenis,
          jumlah: num_(m.jumlah), keterangan: m.keterangan || "",
          refType: m.refType || "", createdAt: m.createdAt,
          actorNama: m.actorNama || "" };
      });
    hasil.wargaAktif = rows_("Warga").filter(function (w) {
      return w.status === "aktif"; }).map(function (w) {
        return { id: w.id, nama: w.nama }; });
    hasil.kkAktif = kkAktif.map(function (k) {
      return { id: k.id, namaKepala: k.namaKepala,
        alamat: k.alamat || "", noRumah: String(k.noRumah || ""),
        qrPayload: payloadQrKK_(k) }; });
    hasil.semuaMetode = ctx.metodeRows.map(function (m) {
      return { id: m.id, nama: m.nama, jenis: m.jenis,
        aktif: String(m.aktif) === "1", detail: m.detail || "" }; });
  }
  return hasil;
}

/* ================= Tahap 3: Tabungan Warga =================
 * Program dinamis per RT: model "bebas" (setor/tarik kapan saja) dan
 * "target" (terkunci; tarik hanya sejak tanggalTarikDibuka, kecuali
 * tarik darurat pengurus beralasan + audit). Saldo per KK per program
 * dihitung dari TransaksiTabungan berstatus tercatat (setor +, tarik -,
 * koreksi delta bertanda), TERPISAH total dari kas/iuran. Pengajuan
 * tarik menunggu mengurangi saldo tersedia agar tidak dobel tarik.
 * Setor transfer mandiri warga menunggu verifikasi bendahara.
 * Hak kelola_tabungan dari jabatan; migrasi TIDAK menambah hak ke
 * jabatan lama. Push relay belum dibangun: pemberitahuan dalam
 * aplikasi saja (badge/pesan), bukan push.
 */

function canTabungan_(me) {
  return hakAksesWarga_(me).indexOf("kelola_tabungan") >= 0;
}
// Ada pemegang hak aktif lain selain me? Dipakai mencegah persetujuan
// sendiri tanpa membuat macet bila hanya ada satu pengurus.
function adaPemegangHakLain_(me, hak) {
  return wargaAktifDenganHak_(hak).some(function (id) {
    return id !== me.id; });
}
function cekBukanKeputusanSendiri_(me, hak, pemilikWargaId, kkId,
                                   dicatatOlehId) {
  var sendiri = (pemilikWargaId && pemilikWargaId === me.id) ||
    (dicatatOlehId && dicatatOlehId === me.id) ||
    (kkId && me.kkId && kkId === me.kkId);
  if (sendiri && adaPemegangHakLain_(me, hak)) {
    throw new Error("Pengajuan ini tidak boleh diputuskan sendiri; " +
      "minta pengurus lain yang memutuskan.");
  }
}
function programTabunganById_(id) {
  return rows_("ProgramTabungan").filter(function (x) {
    return x.id === id; })[0] || null;
}
function tanggalHariIni_() {
  try {
    return Utilities.formatDate(new Date(), TIMEZONE, "yyyy-MM-dd");
  } catch (e) {
    return new Date().toISOString().slice(0, 10);
  }
}
function validTanggal_(v) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ""));
  if (!m) return false;
  var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] &&
    d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
function pesertaTabunganIds_(program) {
  if (String(program.pesertaMode) === "semua") {
    return rows_("KK").filter(function (k) {
      return k.status === "aktif"; }).map(function (k) { return k.id; });
  }
  return rows_("PesertaTabungan").filter(function (x) {
    return x.programId === program.id && String(x.aktif) === "1";
  }).map(function (x) { return x.kkId; });
}
function isPesertaTabungan_(program, kkId) {
  return pesertaTabunganIds_(program).indexOf(kkId) >= 0;
}
function saldoTabungan_(programId, kkId) {
  return rows_("TransaksiTabungan").reduce(function (a, t) {
    return (t.programId === programId && t.kkId === kkId &&
            t.status === "tercatat") ? a + num_(t.jumlah) : a;
  }, 0);
}
function pendingTarikTabungan_(programId, kkId) {
  return rows_("TransaksiTabungan").reduce(function (a, t) {
    return (t.programId === programId && t.kkId === kkId &&
            t.jenis === "tarik" && t.status === "menunggu_persetujuan")
      ? a + Math.abs(num_(t.jumlah)) : a;
  }, 0);
}
function tersediaTabungan_(programId, kkId) {
  return saldoTabungan_(programId, kkId) -
         pendingTarikTabungan_(programId, kkId);
}
function metodeTabunganValid_(program, metodeId) {
  var metode = metodeById_(metodeId);
  if (!metode || String(metode.aktif) !== "1" ||
      (String(metode.jenis) !== "tunai" &&
       String(metode.jenis) !== "transfer")) {
    throw new Error("Metode pembayaran tidak tersedia di RT ini");
  }
  var dipilih = parseJsonArray_(program.metodeIds);
  if (dipilih.length && dipilih.indexOf(metode.id) < 0) {
    throw new Error("Metode " + metode.nama +
                    " tidak dipakai jenis tabungan ini");
  }
  return metode;
}
function terkunciTabungan_(program) {
  return String(program.model) === "target" &&
    tanggalHariIni_() < String(program.tanggalTarikDibuka || "");
}
function cekTarikDibuka_(program) {
  if (String(program.model) === "target" &&
      tanggalHariIni_() < String(program.tanggalTarikDibuka || "")) {
    throw new Error("Tabungan " + program.nama +
      " masih terkunci. Uang dibagi mulai " +
      program.tanggalTarikDibuka + ".");
  }
}
function transaksiTabunganOut_(t, ctx) {
  var kk = ctx.kkMap[t.kkId], pr = ctx.programMap[t.programId];
  return {
    id: t.id, programId: t.programId, programNama: pr ? pr.nama : "",
    kkId: t.kkId, kkNama: kk ? kk.namaKepala : "",
    noRumah: kk ? String(kk.noRumah || "") : "",
    jenis: t.jenis, jumlah: num_(t.jumlah), status: t.status,
    metodeId: t.metodeId || "", metodeNama: t.metodeNama || "",
    metodeJenis: t.metodeJenis || "", buktiRef: t.buktiRef || "",
    keterangan: t.keterangan || "", alasan: t.alasan || "",
    dicatatOlehNama: t.dicatatOlehNama || "",
    diverifikasiOleh: t.diverifikasiOleh || "",
    diverifikasiOlehNama: (ctx.wargaMap &&
      ctx.wargaMap[t.diverifikasiOleh])
      ? ctx.wargaMap[t.diverifikasiOleh].nama : "",
    diverifikasiAt: t.diverifikasiAt || "",
    refTransaksiId: t.refTransaksiId || "",
    darurat: String(t.darurat) === "1",
    sumber: t.sumber || "manual",
    createdAt: t.createdAt, updatedAt: t.updatedAt
  };
}
function tabunganCtx_() {
  var ctx = { programMap: {}, kkMap: {}, wargaMap: {} };
  rows_("ProgramTabungan").forEach(function (x) {
    ctx.programMap[x.id] = x; });
  rows_("KK").forEach(function (x) { ctx.kkMap[x.id] = x; });
  rows_("Warga").forEach(function (x) { ctx.wargaMap[x.id] = x; });
  return ctx;
}
function programTabunganOut_(program, me, ctx, transaksi) {
  var boleh = canTabungan_(me);
  var pesertaIds = pesertaTabunganIds_(program);
  var saldoSaya = saldoTabungan_(program.id, me.kkId);
  var out = {
    id: program.id, nama: program.nama,
    deskripsi: program.deskripsi || "", model: program.model,
    tanggalMulai: program.tanggalMulai || "",
    tanggalTarikDibuka: program.tanggalTarikDibuka || "",
    tanggalSelesai: program.tanggalSelesai || "",
    targetNominal: num_(program.targetNominal),
    setoranMinimum: num_(program.setoranMinimum),
    pesertaMode: program.pesertaMode, pesertaKkIds: pesertaIds,
    metodeIds: parseJsonArray_(program.metodeIds),
    metodeAktif: metodeAktifProgram_(program).map(metodeOut_),
    aktif: String(program.aktif) === "1",
    terkunci: String(program.model) === "target" &&
      tanggalHariIni_() < String(program.tanggalTarikDibuka || ""),
    sayaPeserta: pesertaIds.indexOf(me.kkId) >= 0,
    saldoSaya: saldoSaya,
    tersediaSaya: tersediaTabungan_(program.id, me.kkId),
    progresSaya: num_(program.targetNominal) > 0
      ? Math.min(100, Math.round(saldoSaya * 100 /
          num_(program.targetNominal))) : null
  };
  if (boleh) {
    out.totalTitipan = transaksi.reduce(function (a, t) {
      return (t.programId === program.id && t.status === "tercatat")
        ? a + num_(t.jumlah) : a; }, 0);
    out.peserta = pesertaIds.map(function (kkId) {
      var kk = ctx.kkMap[kkId] || {};
      return { kkId: kkId, namaKepala: kk.namaKepala || "",
        alamat: kk.alamat || "", noRumah: String(kk.noRumah || ""),
        qrPayload: payloadQrKK_(kk),
        saldo: saldoTabungan_(program.id, kkId),
        tersedia: tersediaTabungan_(program.id, kkId) };
    }).sort(function (a, b) {
      return String(a.namaKepala).localeCompare(String(b.namaKepala)); });
  }
  return out;
}
function tabunganBootstrap_(me) {
  var boleh = canTabungan_(me);
  var ctx = tabunganCtx_();
  var transaksi = rows_("TransaksiTabungan");
  var programRows = rows_("ProgramTabungan").filter(function (pr) {
    if (boleh) return true;
    var adaRiwayat = transaksi.some(function (t) {
      return t.programId === pr.id && t.kkId === me.kkId; });
    // Peserta yang dicabut / program arsip tetap tampil bila masih
    // ada saldo/riwayat KK itu, agar titipan tidak hilang.
    if (adaRiwayat) return true;
    return isPesertaTabungan_(pr, me.kkId) &&
      String(pr.aktif) === "1";
  });
  var urut = transaksi.filter(function (t) {
    return boleh || t.kkId === me.kkId; })
    .sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt)); });
  // Semua pengajuan menunggu selalu disertakan (panel bendahara
  // tidak boleh kehilangan pengajuan lama); riwayat lain maks 500.
  var menungguTab = urut.filter(function (t) {
    return t.status === "menunggu_verifikasi" ||
           t.status === "menunggu_persetujuan"; });
  var relevan = menungguTab.concat(urut.filter(function (t) {
    return menungguTab.indexOf(t) < 0; }).slice(0, 500));
  var program = programRows.map(function (pr) {
    return programTabunganOut_(pr, me, ctx, transaksi); });
  return {
    status: "ok", program: program,
    transaksi: relevan.map(function (t) {
      return transaksiTabunganOut_(t, ctx); }),
    metodeAktif: rows_("MetodePembayaran").filter(function (m) {
      return String(m.aktif) === "1" &&
        (String(m.jenis) === "tunai" || String(m.jenis) === "transfer");
    }).map(metodeOut_),
    bolehKelolaTabungan: boleh,
    // v0.1.0-beta: pencocokan uang titipan hanya kelola_tabungan;
    // warga biasa menerima null (angka titipan tidak bocor).
    pencocokan: boleh ? pencocokanTabunganBootstrap_() : null,
    kkAktif: boleh ? rows_("KK").filter(function (k) {
      return k.status === "aktif"; }).map(function (k) {
        return { id: k.id, namaKepala: k.namaKepala,
          alamat: k.alamat || "", noRumah: String(k.noRumah || ""),
          qrPayload: payloadQrKK_(k) };
      }) : [],
    ringkasan: tabunganRingkasanDashboard_(me, hakAksesWarga_(me))
  };
}
function tabunganRingkasanDashboard_(me, hak) {
  var transaksi = rows_("TransaksiTabungan");
  var saldoSaya = 0;
  var programSaya = {};
  transaksi.forEach(function (t) {
    if (t.kkId === me.kkId && t.status === "tercatat") {
      saldoSaya += num_(t.jumlah); programSaya[t.programId] = true;
    }
  });
  return {
    saldoSaya: saldoSaya,
    jumlahProgramSaya: Object.keys(programSaya).length,
    pengajuanMenungguSaya: transaksi.filter(function (t) {
      return t.kkId === me.kkId &&
        (t.status === "menunggu_verifikasi" ||
         t.status === "menunggu_persetujuan"); }).length,
    menungguPengurus: hak.indexOf("kelola_tabungan") >= 0
      ? transaksi.filter(function (t) {
          return t.status === "menunggu_verifikasi" ||
                 t.status === "menunggu_persetujuan"; }).length : 0
  };
}
function simpanPesertaTabungan_(programId, kkIds) {
  var now = nowIso_();
  var lama = rows_("PesertaTabungan").filter(function (x) {
    return x.programId === programId; });
  var patch = {}, pesertaBaruKk = [];
  lama.forEach(function (x) {
    var aktifBaru = kkIds.indexOf(x.kkId) >= 0 ? "1" : "0";
    if (String(x.aktif) !== aktifBaru) {
      patch[x.id] = { aktif: aktifBaru, updatedAt: now };
      if (aktifBaru === "1") pesertaBaruKk.push(x.kkId);
    }
  });
  batchPatchByIds_("PesertaTabungan", patch);
  var ada = {};
  lama.forEach(function (x) { ada[x.kkId] = true; });
  appendMany_("PesertaTabungan", kkIds.filter(function (id) {
    return !ada[id]; }).map(function (kkId) {
      pesertaBaruKk.push(kkId);
      return { id: uid_(), programId: programId, kkId: kkId, aktif: "1",
        createdAt: now, updatedAt: now };
    }));
  return pesertaBaruKk;
}
function saveProgramTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var ref = clientRef_(req), existing = null;
  if (req.id) {
    existing = programTabunganById_(req.id);
    if (!existing) throw new Error("Jenis tabungan tidak ditemukan");
    if (ref && String(existing.clientRef || "") === ref) {
      return { status: "ok", id: req.id, duplikat: true };
    }
  } else if (ref) {
    var lamaRef = cariByClientRef_("ProgramTabungan", ref);
    if (lamaRef) return { status: "ok", id: lamaRef.id, duplikat: true };
  }
  var nama = String(req.nama || "").trim();
  if (!nama) throw new Error("Nama jenis tabungan wajib diisi");
  var model = String(req.model || "bebas");
  if (model !== "bebas" && model !== "target") {
    throw new Error("Model tabungan harus Bebas atau Target terkunci");
  }
  var mulai = String(req.tanggalMulai || tanggalHariIni_());
  if (!validTanggal_(mulai)) throw new Error("Tanggal mulai tidak valid");
  var buka = String(req.tanggalTarikDibuka || "");
  if (model === "target") {
    if (!validTanggal_(buka)) {
      throw new Error("Jenis target terkunci wajib punya tanggal dibagi");
    }
    if (buka < mulai) {
      throw new Error("Tanggal dibagi tidak boleh sebelum tanggal mulai");
    }
  } else buka = "";
  // Tanggal selesai tidak dipakai lagi: sesudah tanggal dibagi
  // program dianggap selesai (pengurus mengarsipkannya). Nilai
  // lama dikosongkan saat program disimpan/diubah; kolom sheet
  // tetap ada demi kompatibilitas skema.
  var pesertaMode = String(req.pesertaMode || "semua");
  if (pesertaMode !== "semua" && pesertaMode !== "pilihan") {
    throw new Error("Peserta harus Semua KK atau Pilihan");
  }
  if (Array.isArray(req.metodeIds) && !req.metodeIds.length) {
    throw new Error("Pilih minimal satu cara bayar jenis tabungan ini");
  }
  var metodeIds = (req.metodeIds || []).filter(function (id) {
    var m = metodeById_(id);
    return m && (String(m.jenis) === "tunai" ||
                 String(m.jenis) === "transfer");
  });
  if (Array.isArray(req.metodeIds) && req.metodeIds.length &&
      !metodeIds.length) {
    throw new Error("Metode pembayaran yang dipilih tidak tersedia");
  }
  var data = {
    nama: nama, deskripsi: String(req.deskripsi || ""), model: model,
    tanggalMulai: mulai, tanggalTarikDibuka: buka,
    tanggalSelesai: "",
    targetNominal: Math.max(0, Math.round(num_(req.targetNominal))),
    setoranMinimum: Math.max(0, Math.round(num_(req.setoranMinimum))),
    pesertaMode: pesertaMode, metodeIds: JSON.stringify(metodeIds),
    updatedAt: nowIso_(), clientRef: ref || (existing
      ? String(existing.clientRef || "") : "")
  };
  var id;
  if (existing) {
    id = existing.id;
    updateRow_("ProgramTabungan", id, data);
    audit_(me, "ubah_program_tabungan", id, nama);
  } else {
    id = uid_();
    append_("ProgramTabungan", Object.assign({}, data, {
      id: id, aktif: "1", createdAt: nowIso_(), createdBy: me.id }));
    audit_(me, "buat_program_tabungan", id, nama);
  }
  var pesertaBaruKk = [];
  if (pesertaMode === "pilihan" && Array.isArray(req.pesertaKkIds)) {
    var kkValid = {};
    rows_("KK").forEach(function (k) {
      if (k.status === "aktif") kkValid[k.id] = true; });
    pesertaBaruKk = simpanPesertaTabungan_(id,
      req.pesertaKkIds.filter(function (kkId) {
        return kkValid[kkId]; }));
  }
  if (!existing) {
    pushKe_(semuaWargaAktifIds_(), me, "Jenis tabungan baru",
      "Jenis tabungan baru: " + nama + ". Lihat di menu Tabungan.",
      "tabungan");
  } else if (pesertaBaruKk.length) {
    pushKe_(wargaAktifDariKK_(pesertaBaruKk), me,
      "Anda peserta jenis tabungan",
      "Anda kini peserta jenis tabungan " + nama + ".",
      "tabungan");
  }
  return { status: "ok", id: id };
}
function ubahStatusProgramTabungan_(req, me, aktif) {
  requireHak_(me, "kelola_tabungan");
  var program = programTabunganById_(req.id);
  if (!program) throw new Error("Jenis tabungan tidak ditemukan");
  if ((String(program.aktif) === "1") === aktif) {
    return { status: "ok", id: program.id, duplikat: true };
  }
  updateRow_("ProgramTabungan", program.id,
    { aktif: aktif ? "1" : "0", updatedAt: nowIso_() });
  audit_(me, aktif ? "aktifkan_program_tabungan"
                   : "arsip_program_tabungan", program.id, program.nama);
  var kkPesertaTab = program.pesertaMode === "pilihan"
    ? rows_("PesertaTabungan").filter(function (x) {
        return x.programId === program.id && String(x.aktif) === "1";
      }).map(function (x) { return x.kkId; })
    : kkAktifRows_().map(function (k) { return k.id; });
  pushKe_(wargaAktifDariKK_(kkPesertaTab), me,
    aktif ? "Jenis tabungan aktif lagi"
          : "Jenis tabungan diarsipkan",
    "Jenis tabungan " + program.nama +
      (aktif ? " diaktifkan lagi."
             : " diarsipkan. Saldo titipan tetap tercatat."),
    "tabungan");
  return { status: "ok", id: program.id };
}
function hapusProgramTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var program = programTabunganById_(req.id);
  if (!program) return { status: "ok", duplikat: true };
  var adaTransaksi = rows_("TransaksiTabungan").some(function (t) {
    return t.programId === program.id; });
  if (adaTransaksi) {
    var err = new Error("Jenis tabungan " + program.nama +
      " sudah punya transaksi tabungan, jadi tidak bisa dihapus " +
      "permanen agar riwayat titipan warga tetap ada. Arsipkan saja.");
    err.code = "PROGRAM_TABUNGAN_ADA_TRANSAKSI";
    err.arsipTersedia = true;
    throw err;
  }
  deleteRowsByIds_("PesertaTabungan", rows_("PesertaTabungan")
    .filter(function (x) { return x.programId === program.id; })
    .map(function (x) { return x.id; }));
  deleteRowsByIds_("ProgramTabungan", [program.id]);
  audit_(me, "hapus_program_tabungan", program.id, program.nama);
  return { status: "ok", id: program.id };
}
function tambahTransaksiTabungan_(me, program, kkId, jenis, jumlah,
                                 status, metode, req, extra) {
  var now = nowIso_();
  var t = Object.assign({
    id: uid_(), programId: program.id, kkId: kkId, jenis: jenis,
    jumlah: jumlah, status: status,
    metodeId: metode ? metode.id : "",
    metodeNama: metode ? metode.nama : "",
    metodeJenis: metode ? metode.jenis : "",
    buktiRef: String((req && req.buktiRef) || ""),
    keterangan: String((req && req.keterangan) || ""),
    alasan: String((req && req.alasan) || ""),
    dicatatOlehId: me.id, dicatatOlehNama: me.nama,
    diverifikasiOleh: "", diverifikasiAt: "", refTransaksiId: "",
    darurat: "0", createdAt: now, updatedAt: now,
    clientRef: clientRef_(req),
    sumber: (req && req._sumberTransaksi) || "manual"
  }, extra || {});
  append_("TransaksiTabungan", t);
  return t;
}
function programTabunganAktif_(id) {
  var program = programTabunganById_(id);
  if (!program) throw new Error("Jenis tabungan tidak ditemukan");
  if (String(program.aktif) !== "1") {
    throw new Error("Jenis tabungan " + program.nama + " sudah diarsipkan");
  }
  return program;
}
function cekPesertaDanMinimum_(program, kkId, jumlah) {
  if (!kkById_(kkId)) throw new Error("KK tidak ditemukan");
  if (!isPesertaTabungan_(program, kkId)) {
    throw new Error("KK ini bukan peserta jenis tabungan " + program.nama);
  }
  if (num_(program.setoranMinimum) > 0 &&
      jumlah < num_(program.setoranMinimum)) {
    throw new Error("Setoran minimum jenis tabungan ini " +
      num_(program.setoranMinimum));
  }
}
function catatSetorTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var ref = clientRef_(req);
  if (ref) {
    var lama = cariByClientRef_("TransaksiTabungan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true,
      saldo: saldoTabungan_(lama.programId, lama.kkId) };
  }
  var program = programTabunganAktif_(req.programId);
  req._sumberTransaksi = sumberTransaksi_(req, req.kkId);
  var jumlah = uang_(req.jumlah, "Jumlah setor");
  cekPesertaDanMinimum_(program, req.kkId, jumlah);
  var metode = metodeTabunganValid_(program, req.metodeId);
  var t = tambahTransaksiTabungan_(me, program, req.kkId, "setor",
    jumlah, "tercatat", metode, req);
  audit_(me, "setor_tabungan", t.id,
    "sumber:" + req._sumberTransaksi + " " +
    program.nama + " " + jumlah + " KK " + req.kkId);
  pushKe_(wargaAktifDariKK_([req.kkId]), me,
    "Setoran tabungan tercatat",
    "Setoran tabungan " + program.nama + " Anda sudah tercatat.",
    "tabungan");
  return { status: "ok", id: t.id,
    saldo: saldoTabungan_(program.id, req.kkId) };
}
function ajukanSetorTabungan_(req, me) {
  var ref = clientRef_(req);
  if (ref) {
    var lama = cariByClientRef_("TransaksiTabungan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true };
  }
  var program = programTabunganAktif_(req.programId);
  var jumlah = uang_(req.jumlah, "Jumlah setor");
  cekPesertaDanMinimum_(program, me.kkId, jumlah);
  var metode = metodeTabunganValid_(program, req.metodeId);
  if (String(metode.jenis) !== "transfer") {
    throw new Error("Setor tunai dicatat pengurus/bendahara. " +
      "Dari aplikasi, ajukan setor transfer dengan bukti.");
  }
  if (!String(req.buktiRef || "").trim()) {
    throw new Error("Bukti transfer (referensi) wajib diisi");
  }
  var t = tambahTransaksiTabungan_(me, program, me.kkId, "setor",
    jumlah, "menunggu_verifikasi", metode, req);
  audit_(me, "ajukan_setor_tabungan", t.id,
    program.nama + " " + jumlah);
  pushKe_(wargaAktifDenganHak_("kelola_tabungan"), me,
    "Pengajuan setor tabungan",
    "Ada pengajuan setor " + program.nama +
      " menunggu diperiksa bendahara.", "tabungan");
  return { status: "ok", id: t.id,
    message: "Pengajuan setor terkirim. Saldo bertambah sesudah " +
             "bendahara memverifikasi." };
}
function verifikasiSetorTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var t = rows_("TransaksiTabungan").filter(function (x) {
    return x.id === req.transaksiId; })[0];
  if (!t || t.jenis !== "setor") {
    throw new Error("Pengajuan setor tidak ditemukan");
  }
  var statusBaru = req.setujui ? "tercatat" : "ditolak";
  if (t.status === statusBaru) return { status: "ok", duplikat: true };
  if (t.status !== "menunggu_verifikasi") {
    throw new Error("Pengajuan setor ini sudah diputuskan");
  }
  if (!req.setujui && !String(req.alasan || "").trim()) {
    throw new Error("Alasan penolakan wajib diisi");
  }
  cekBukanKeputusanSendiri_(me, "kelola_tabungan", null, t.kkId,
    t.dicatatOlehId);
  updateRow_("TransaksiTabungan", t.id, {
    status: statusBaru, alasan: String(req.alasan || ""),
    diverifikasiOleh: me.id, diverifikasiAt: nowIso_(),
    updatedAt: nowIso_() });
  audit_(me, req.setujui ? "verifikasi_setor_tabungan"
                         : "tolak_setor_tabungan", t.id,
    String(req.alasan || ""));
  pushKe_(wargaAktifDariKK_([t.kkId]), me,
    req.setujui ? "Setor tabungan terverifikasi"
                : "Setor tabungan ditolak",
    req.setujui
      ? "Setoran tabungan Anda sudah diverifikasi bendahara."
      : "Pengajuan setor tabungan Anda ditolak. Lihat alasan di aplikasi.",
    "tabungan");
  return { status: "ok", id: t.id,
    saldo: saldoTabungan_(t.programId, t.kkId) };
}
function ajukanTarikTabungan_(req, me) {
  var ref = clientRef_(req);
  if (ref) {
    var lama = cariByClientRef_("TransaksiTabungan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true,
      transaksiStatus: lama.status,
      darurat: String(lama.darurat) === "1" };
  }
  // Tarik boleh dari program arsip / sesudah dicabut dari peserta,
  // khusus mengembalikan titipan yang masih ada. Setor baru tetap
  // wajib program aktif + peserta (cek di ajukan/catat setor).
  var program = programTabunganById_(req.programId);
  if (!program) throw new Error("Jenis tabungan tidak ditemukan");
  var darurat = !!req.darurat;
  var alasan = String(req.alasan || "").trim();
  if (terkunciTabungan_(program) && !darurat) {
    cekTarikDibuka_(program); // tarik normal terkunci: ditolak server
  }
  if (darurat && !alasan) {
    throw new Error("Tarik mendesak wajib memakai alasan");
  }
  var jumlah = uang_(req.jumlah, "Jumlah tarik");
  if (!isPesertaTabungan_(program, me.kkId) &&
      saldoTabungan_(program.id, me.kkId) <= 0) {
    throw new Error("KK Anda bukan peserta jenis tabungan " + program.nama);
  }
  if (tersediaTabungan_(program.id, me.kkId) < jumlah) {
    throw new Error("Saldo yang bisa ditarik tidak cukup (pengajuan " +
      "menunggu ikut mengurangi saldo yang bisa ditarik)");
  }
  // Darurat pun menunggu_persetujuan (belum cair) sampai disetujui
  // pemegang kelola_tabungan lewat putuskanTarikTabungan.
  var t = tambahTransaksiTabungan_(me, program, me.kkId, "tarik",
    -jumlah, "menunggu_persetujuan", null, req,
    { darurat: darurat ? "1" : "0", alasan: alasan });
  pushKe_(wargaAktifDenganHak_("kelola_tabungan"), me,
    darurat ? "Pengajuan tarik mendesak tabungan"
            : "Pengajuan tarik tabungan",
    "Ada pengajuan tarik " + program.nama +
      (darurat ? " (mendesak)" : "") + " menunggu persetujuan.",
    "tabungan");
  audit_(me, darurat ? "ajukan_tarik_darurat_tabungan"
                     : "ajukan_tarik_tabungan", t.id,
    program.nama + " " + jumlah +
    (darurat ? " darurat alasan: " + alasan : ""));
  return { status: "ok", id: t.id, darurat: darurat,
    transaksiStatus: "menunggu_persetujuan",
    message: darurat
      ? "Pengajuan tarik darurat terkirim dan menunggu persetujuan " +
        "pengurus tabungan. Dana belum cair sebelum disetujui."
      : "Pengajuan tarik terkirim ke bendahara." };
}
function catatTarikTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var ref = clientRef_(req);
  if (ref) {
    var lama = cariByClientRef_("TransaksiTabungan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true,
      transaksiStatus: lama.status,
      darurat: String(lama.darurat) === "1",
      saldo: saldoTabungan_(lama.programId, lama.kkId) };
  }
  var program = programTabunganById_(req.programId);
  if (!program) throw new Error("Jenis tabungan tidak ditemukan");
  // Program arsip: tarik langsung tetap boleh agar titipan bisa
  // dikembalikan; setor baru yang ditolak.
  var darurat = !!req.darurat;
  var alasan = String(req.alasan || "").trim();
  if (terkunciTabungan_(program) && !darurat) {
    cekTarikDibuka_(program); // tarik normal terkunci: ditolak server
  }
  if (darurat && !alasan) {
    throw new Error("Tarik mendesak wajib memakai alasan");
  }
  req._sumberTransaksi = sumberTransaksi_(req, req.kkId);
  var jumlah = uang_(req.jumlah, "Jumlah tarik");
  if (!kkById_(req.kkId)) throw new Error("KK tidak ditemukan");
  if (tersediaTabungan_(program.id, req.kkId) < jumlah) {
    throw new Error("Saldo yang bisa ditarik tidak cukup (pengajuan " +
      "menunggu ikut mengurangi saldo yang bisa ditarik)");
  }
  var metode = req.metodeId
    ? metodeTabunganValid_(program, req.metodeId) : null;
  // Darurat dicatat pengurus pun dua langkah: menunggu_persetujuan,
  // belum cair, sampai disetujui pemegang kelola_tabungan.
  var statusT = darurat ? "menunggu_persetujuan" : "tercatat";
  var t = tambahTransaksiTabungan_(me, program, req.kkId, "tarik",
    -jumlah, statusT, metode, req,
    { darurat: darurat ? "1" : "0", alasan: alasan });
  audit_(me, darurat ? "catat_tarik_darurat_tabungan"
                     : "tarik_tabungan",
    t.id, "sumber:" + req._sumberTransaksi + " " +
    program.nama + " " + jumlah + " KK " + req.kkId +
    (darurat ? " darurat menunggu persetujuan alasan: " + alasan
             : (alasan ? " alasan: " + alasan : "")));
  if (darurat) {
    pushKe_(wargaAktifDenganHak_("kelola_tabungan"), me,
      "Tarik darurat tabungan menunggu persetujuan",
      "Ada tarik darurat " + program.nama +
        " menunggu persetujuan pengurus tabungan.", "tabungan");
  } else {
    pushKe_(wargaAktifDariKK_([req.kkId]), me,
      "Penarikan tabungan tercatat",
      "Penarikan tabungan " + program.nama + " Anda sudah tercatat.",
      "tabungan");
  }
  return { status: "ok", id: t.id, darurat: darurat,
    transaksiStatus: statusT,
    perluPersetujuan: darurat,
    saldo: saldoTabungan_(program.id, req.kkId),
    message: darurat
      ? "Tarik darurat tercatat sebagai pengajuan dan menunggu " +
        "persetujuan pengurus tabungan. Dana belum cair sebelum " +
        "disetujui."
      : "Penarikan tercatat." };
}
function putuskanTarikTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var t = rows_("TransaksiTabungan").filter(function (x) {
    return x.id === req.transaksiId; })[0];
  if (!t || t.jenis !== "tarik") {
    throw new Error("Pengajuan tarik tidak ditemukan");
  }
  var statusBaru = req.setujui ? "tercatat" : "ditolak";
  if (t.status === statusBaru) return { status: "ok", duplikat: true,
    id: t.id, transaksiStatus: t.status,
    saldo: saldoTabungan_(t.programId, t.kkId) };
  if (t.status !== "menunggu_persetujuan") {
    throw new Error("Pengajuan tarik ini sudah diputuskan");
  }
  var alasanKeputusan = String(req.alasan || "").trim();
  if (!req.setujui && !alasanKeputusan) {
    throw new Error("Alasan penolakan wajib diisi");
  }
  cekBukanKeputusanSendiri_(me, "kelola_tabungan", null, t.kkId,
    t.dicatatOlehId);
  var program = programTabunganById_(t.programId);
  var darurat = String(t.darurat) === "1";
  if (req.setujui && program && terkunciTabungan_(program) && !darurat) {
    throw new Error("Tabungan " + program.nama +
      " masih terkunci. Pengajuan tarik normal belum bisa disetujui " +
      "sebelum tanggal dibagi (" +
      program.tanggalTarikDibuka + "). Hanya tarik darurat beralasan " +
      "yang bisa disetujui sebelum tanggal itu.");
  }
  if (req.setujui &&
      saldoTabungan_(t.programId, t.kkId) < Math.abs(num_(t.jumlah))) {
    throw new Error("Saldo tidak cukup untuk menyetujui tarik ini");
  }
  // Alasan awal (terutama darurat) dipertahankan; alasan keputusan
  // ditambahkan, tidak menimpa.
  var alasanAwal = String(t.alasan || "").trim();
  var alasanBaru = alasanAwal;
  if (alasanKeputusan) {
    alasanBaru = alasanAwal
      ? alasanAwal + (req.setujui ? " | Persetujuan: " : " | Ditolak: ") +
        alasanKeputusan
      : alasanKeputusan;
  }
  var now = nowIso_();
  updateRow_("TransaksiTabungan", t.id, {
    status: statusBaru, alasan: alasanBaru,
    diverifikasiOleh: me.id, diverifikasiAt: now, updatedAt: now });
  audit_(me, req.setujui ? "setujui_tarik_tabungan"
                         : "tolak_tarik_tabungan", t.id,
    (program ? program.nama : t.programId) + " " +
    Math.abs(num_(t.jumlah)) + " KK " + t.kkId +
    (darurat ? " darurat" : "") +
    (alasanAwal ? " alasan: " + alasanAwal : "") +
    (alasanKeputusan
      ? (req.setujui ? " catatan persetujuan: " : " alasan penolakan: ") +
        alasanKeputusan : "") +
    " diputuskan oleh " + me.nama + " (" + me.id + ")");
  pushKe_(wargaAktifDariKK_([t.kkId]), me,
    req.setujui ? "Tarik tabungan disetujui"
                : "Tarik tabungan ditolak",
    req.setujui
      ? "Pengajuan tarik tabungan Anda disetujui."
      : "Pengajuan tarik tabungan Anda ditolak. Lihat alasan di aplikasi.",
    "tabungan");
  return { status: "ok", id: t.id, transaksiStatus: statusBaru,
    darurat: darurat,
    saldo: saldoTabungan_(t.programId, t.kkId),
    message: req.setujui
      ? "Penarikan disetujui dan tercatat cair."
      : "Pengajuan tarik ditolak." };
}
function koreksiTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var ref = clientRef_(req);
  if (ref) {
    var lama = cariByClientRef_("TransaksiTabungan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true,
      saldo: saldoTabungan_(lama.programId, lama.kkId) };
  }
  var asal = rows_("TransaksiTabungan").filter(function (x) {
    return x.id === req.transaksiId; })[0];
  if (!asal) throw new Error("Transaksi asal tidak ditemukan");
  if (asal.status !== "tercatat") {
    throw new Error("Hanya transaksi tercatat yang bisa dikoreksi");
  }
  var delta = Math.round(num_(req.jumlah));
  if (!delta) throw new Error("Jumlah koreksi tidak boleh 0");
  if (!String(req.alasan || "").trim()) {
    throw new Error("Alasan koreksi wajib diisi");
  }
  if (saldoTabungan_(asal.programId, asal.kkId) + delta < 0) {
    throw new Error("Koreksi membuat saldo minus, ditolak");
  }
  // Koreksi negatif tidak boleh menembus pengajuan tarik menunggu:
  // saldo tersedia sesudah koreksi tidak boleh minus.
  if (tersediaTabungan_(asal.programId, asal.kkId) + delta < 0) {
    throw new Error("Koreksi membuat saldo tersedia minus karena " +
      "ada pengajuan tarik menunggu; putuskan pengajuan itu dulu.");
  }
  // Pembalikan transaksi asal dibatasi magnitude asal secara
  // kumulatif (termasuk pada program terkunci: koreksi hanya
  // membetulkan catatan asal, bukan jalan tarik terselubung).
  var jumlahAsal = num_(asal.jumlah);
  if ((jumlahAsal > 0 && delta < 0) || (jumlahAsal < 0 && delta > 0)) {
    var sudahDibalik = rows_("TransaksiTabungan").reduce(
      function (a, x) {
        return (x.refTransaksiId === asal.id &&
                x.status === "tercatat" &&
                ((jumlahAsal > 0 && num_(x.jumlah) < 0) ||
                 (jumlahAsal < 0 && num_(x.jumlah) > 0)))
          ? a + Math.abs(num_(x.jumlah)) : a;
      }, 0);
    if (sudahDibalik + Math.abs(delta) > Math.abs(jumlahAsal)) {
      throw new Error("Koreksi melebihi nominal transaksi asal (" +
        Math.abs(jumlahAsal) + "); koreksi hanya untuk membetulkan " +
        "transaksi itu. Penarikan memakai menu Tarik.");
    }
  }
  var program = programTabunganById_(asal.programId);
  var t = tambahTransaksiTabungan_(me, program, asal.kkId, "koreksi",
    delta, "tercatat", null, req, { refTransaksiId: asal.id });
  audit_(me, "koreksi_tabungan", t.id,
    "delta " + delta + " dari " + asal.id + " alasan: " + req.alasan);
  pushKe_(wargaAktifDariKK_([asal.kkId]), me,
    "Tabungan Anda dikoreksi",
    "Tabungan " + (program ? program.nama : "") +
      " Anda dikoreksi pengurus: " + String(req.alasan).trim(),
    "tabungan");
  return { status: "ok", id: t.id,
    saldo: saldoTabungan_(asal.programId, asal.kkId) };
}

/* ================= Tahap 4: Ronda + Kegiatan (v0.1.0-beta) =================
 * Ronda: regu per hari 1=Senin..7=Minggu berisi KK dari Data Warga
 * (sheet KK, termasuk KK tanpa HP/akun); satu KK maks sekali
 * seminggu. Pengecualian per tanggal: libur membatalkan malam itu,
 * tukar mengganti KK dengan pengganti, izin disetujui mengeluarkan
 * KK (pengganti opsional menggantikan). Pengurus kelola_ronda
 * mencatat pengecualian langsung disetujui; warga mengajukan
 * izin/tukar untuk KK-nya sendiri (menunggu), diputuskan pengurus.
 * Kegiatan: semua KK atau pilihan, RSVP KK sendiri, kehadiran oleh
 * pengurus kelola_kegiatan, foto ke Google Drive RT dengan
 * persetujuan. Nama peserta/respon/kehadiran kegiatan hanya untuk
 * pengurus (warga melihat KK-nya sendiri + hitungan rekap); jadwal
 * ronda malam ini memang untuk diketahui semua warga RT.
 * Semua tulis idempoten clientRef / upsert kunci alami + audit.
 * Push dari server belum ada (relay belum dibangun).
 */

var NAMA_HARI = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat",
                 "Sabtu", "Minggu"];
function canRonda_(me) {
  return hakAksesWarga_(me).indexOf("kelola_ronda") >= 0;
}
function canKegiatan_(me) {
  return hakAksesWarga_(me).indexOf("kelola_kegiatan") >= 0;
}
function tglStr_(v) {
  // Tanggal tersimpan bisa string yyyy-MM-dd (normal) atau Date dari
  // sel tanggal Sheet yang diisi manual; samakan ke tanggal WIB.
  if (v instanceof Date && !isNaN(v.getTime())) {
    var b = bagianWib_(v);
    return b.tahun + "-" + ("0" + b.bulan).slice(-2) + "-" +
      ("0" + b.tanggal).slice(-2);
  }
  return String(v || "").trim().slice(0, 10);
}
function jamStr_(v) {
  if (v instanceof Date && !isNaN(v.getTime())) {
    var w = new Date(v.getTime() + 7 * 3600 * 1000);
    return ("0" + w.getUTCHours()).slice(-2) + ":" +
      ("0" + w.getUTCMinutes()).slice(-2);
  }
  var s = String(v || "").trim();
  var m = /^(\d{1,2}):(\d{2})/.exec(s);
  return m ? ("0" + Number(m[1])).slice(-2) + ":" + m[2] : s;
}
function validTanggalKetat_(v) {
  var s = String(v || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  var y = Number(s.slice(0, 4)), m = Number(s.slice(5, 7)),
      d = Number(s.slice(8, 10));
  if (m < 1 || m > 12 || d < 1) return false;
  var maks = [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0))
    ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  return d <= maks;
}
function hariDariTanggal_(tanggal) {
  var d = new Date(tglStr_(tanggal) + "T12:00:00Z");
  var hari = d.getUTCDay(); // 0=Minggu
  return hari === 0 ? 7 : hari;
}
function tambahHari_(tanggal, n) {
  var d = new Date(tglStr_(tanggal) + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function kkMapSemua_() {
  var map = {};
  rows_("KK").forEach(function (k) { map[k.id] = k; });
  return map;
}
function kkAktifOut_(k, akun) {
  var nama = (akun && akun[k.id]) || [];
  return { id: k.id, namaKepala: k.namaKepala,
    noRumah: String(k.noRumah || ""), alamat: k.alamat || "",
    punyaAkun: nama.length > 0, jumlahAkun: nama.length,
    akunNama: nama };
}
function validasiKkIdsAktif_(ids, label) {
  var map = kkMapSemua_(), hasil = [], lihat = {};
  (Array.isArray(ids) ? ids : []).forEach(function (id) {
    id = String(id || "");
    if (!id || lihat[id]) return;
    lihat[id] = true;
    var kk = map[id];
    if (!kk) throw new Error((label || "KK") + " tidak ditemukan: " + id);
    if (kk.status !== "aktif") {
      throw new Error("KK " + kk.namaKepala + " tidak aktif, " +
        "tidak bisa dipilih");
    }
    hasil.push(id);
  });
  return hasil;
}
function anggotaOut_(kkIds, kkMap, akun) {
  return kkIds.map(function (id) {
    var kk = kkMap[id] || {};
    var nama = (akun && akun[id]) || [];
    return { kkId: id, namaKepala: kk.namaKepala || "",
      noRumah: String(kk.noRumah || ""), alamat: kk.alamat || "",
      punyaAkun: nama.length > 0 };
  });
}

/* ---- Ronda: regu ---- */
function rondaReguRows_() {
  var perHari = {};
  rows_("RondaRegu").forEach(function (r) {
    perHari[Number(r.hari)] = r;
  });
  return perHari;
}
function rondaReguOut_() {
  var perHari = rondaReguRows_();
  var kkMap = kkMapSemua_(), akun = akunPerKK_();
  var hasil = [];
  for (var hari = 1; hari <= 7; hari++) {
    var row = perHari[hari];
    var kkIds = row ? parseJsonArray_(row.kkIds) : [];
    var anggota = anggotaOut_(kkIds, kkMap, akun);
    hasil.push({ id: row ? row.id : "", hari: hari,
      namaHari: NAMA_HARI[hari], kkIds: kkIds, anggota: anggota,
      nama: anggota.map(function (a) { return a.namaKepala; }) });
  }
  return hasil;
}
function saveRondaRegu_(req, me) {
  requireHak_(me, "kelola_ronda");
  var ref = clientRef_(req);
  if (ref) {
    var lamaRef = cariByClientRef_("RondaRegu", ref);
    if (lamaRef) return { status: "ok", duplikat: true,
      id: lamaRef.id, regu: rondaReguOut_() };
  }
  var daftar = Array.isArray(req.regu) ? req.regu
    : Array.isArray(req.jadwal) ? req.jadwal
    : [{ hari: req.hari,
         kkIds: req.kkIds || req.anggotaKkIds || req.pesertaKkIds }];
  if (!daftar.length) throw new Error("Regu ronda kosong");
  var usulan = {}, hariLihat = {};
  daftar.forEach(function (item) {
    var hari = Number(item && item.hari);
    if (!(hari >= 1 && hari <= 7) || Math.floor(hari) !== hari) {
      throw new Error("Hari ronda harus 1 (Senin) sampai 7 (Minggu)");
    }
    if (hariLihat[hari]) {
      throw new Error("Hari " + NAMA_HARI[hari] + " disebut dua kali");
    }
    hariLihat[hari] = true;
    usulan[hari] = validasiKkIdsAktif_(
      item.kkIds || item.anggotaKkIds || item.pesertaKkIds || [],
      "Anggota regu " + NAMA_HARI[hari]);
  });
  // Satu KK maks sekali seminggu pada jadwal hasil akhir.
  var perHari = rondaReguRows_(), kkMap = kkMapSemua_(), terpakai = {};
  for (var h = 1; h <= 7; h++) {
    var ids = usulan[h] !== undefined ? usulan[h]
      : (perHari[h] ? parseJsonArray_(perHari[h].kkIds) : []);
    ids.forEach(function (kkId) {
      if (terpakai[kkId]) {
        throw new Error("KK " +
          (kkMap[kkId] ? kkMap[kkId].namaKepala : kkId) +
          " sudah ronda hari " + NAMA_HARI[terpakai[kkId]] +
          "; satu KK maksimal ronda sekali seminggu. " +
          "Pindahkan dulu dari hari itu.");
      }
      terpakai[kkId] = h;
    });
  }
  var now = nowIso_(), berubah = [], idPertama = "",
      kkTerpengaruh = [];
  Object.keys(usulan).forEach(function (hariStr) {
    var hari = Number(hariStr), ids = usulan[hari];
    var row = perHari[hari];
    var sama = row && JSON.stringify(parseJsonArray_(row.kkIds)) ===
      JSON.stringify(ids);
    if (!sama) {
      (row ? parseJsonArray_(row.kkIds) : []).concat(ids)
        .forEach(function (kkId) {
          if (kkTerpengaruh.indexOf(kkId) < 0) {
            kkTerpengaruh.push(kkId);
          }
        });
    }
    if (row) {
      idPertama = idPertama || row.id;
      if (!sama) {
        updateRow_("RondaRegu", row.id, {
          kkIds: JSON.stringify(ids), updatedAt: now,
          updatedBy: me.id, clientRef: ref || String(row.clientRef || "") });
        berubah.push(hari);
      }
    } else {
      var id = uid_();
      idPertama = idPertama || id;
      append_("RondaRegu", { id: id, hari: hari,
        kkIds: JSON.stringify(ids), createdAt: now, updatedAt: now,
        updatedBy: me.id, clientRef: ref });
      berubah.push(hari);
    }
  });
  if (!berubah.length) {
    return { status: "ok", duplikat: true, id: idPertama,
      regu: rondaReguOut_() };
  }
  // v0.1.0-beta: ketua regu yang KK-nya keluar dari regu hari itu
  // dilepas otomatis agar tidak ada ketua di luar regu.
  berubah.forEach(function (hari) {
    var ketua = ketuaReguRow_(hari);
    if (!ketua || !ketua.ketuaWargaId) return;
    var wargaKetua = wargaById_(ketua.ketuaWargaId);
    if (!wargaKetua || usulan[hari].indexOf(wargaKetua.kkId) < 0) {
      updateRow_("KetuaRegu", ketua.id, { ketuaWargaId: "",
        ketuaNama: "", updatedAt: now, updatedBy: me.id });
      if (ketua.ketuaWargaId) {
        pushKe_([ketua.ketuaWargaId], me, "Ketua regu ronda dilepas",
          "Anda tidak lagi ketua regu ronda " + NAMA_HARI[hari] +
            " karena keluar dari regu hari itu.", "ronda");
      }
    }
  });
  audit_(me, "atur_regu_ronda", "",
    berubah.map(function (hari) {
      return NAMA_HARI[hari] + ": " + usulan[hari].length + " KK";
    }).join(", "));
  pushKe_(semuaWargaAktifIds_(), me,
    "Jadwal ronda berubah",
    "Regu ronda " + berubah.map(function (hari) {
      return NAMA_HARI[hari]; }).join(", ") +
      " diubah pengurus. Periksa jadwal ronda Anda.", "ronda");
  return { status: "ok", id: idPertama, regu: rondaReguOut_(),
    message: "Regu ronda tersimpan." };
}

/* ---- Ronda: pengecualian & jadwal efektif ---- */
function pengecualianOut_(x, me, kkMap) {
  var bolehAlasan = canRonda_(me) || x.kkId === me.kkId ||
    x.jenis === "libur";
  var kk = kkMap[x.kkId], pengganti = kkMap[x.penggantiKkId];
  return { id: x.id, tanggal: tglStr_(x.tanggal),
    hari: hariDariTanggal_(x.tanggal),
    namaHari: NAMA_HARI[hariDariTanggal_(x.tanggal)],
    jenis: x.jenis, kkId: x.kkId || "",
    kkNama: kk ? kk.namaKepala : "",
    penggantiKkId: x.penggantiKkId || "",
    penggantiNama: pengganti ? pengganti.namaKepala : "",
    alasan: bolehAlasan ? (x.alasan || "") : "",
    status: x.status,
    diajukanOlehNama: (canRonda_(me) || x.kkId === me.kkId)
      ? (x.diajukanOlehNama || "") : "",
    alasanKeputusan: bolehAlasan ? (x.alasanKeputusan || "") : "",
    createdAt: x.createdAt, updatedAt: x.updatedAt };
}
function rondaEfektif_(tanggal) {
  tanggal = tglStr_(tanggal);
  var hari = hariDariTanggal_(tanggal);
  var perHari = rondaReguRows_();
  var kkIds = perHari[hari]
    ? parseJsonArray_(perHari[hari].kkIds).slice() : [];
  var kkMap = kkMapSemua_();
  kkIds = kkIds.filter(function (id) {
    return kkMap[id] && kkMap[id].status === "aktif"; });
  // Regu terjadwal hari itu (sebelum libur/izin/tukar): membedakan
  // "libur pada hari berregu" dari "hari memang kosong" untuk kartu
  // feed ronda dan notifikasi jam 18.00.
  var kkTerjadwal = kkIds.slice();
  var libur = false, alasanLibur = "";
  var pengecualian = rows_("RondaPengecualian").filter(function (x) {
    return tglStr_(x.tanggal) === tanggal && x.status === "disetujui";
  });
  pengecualian.forEach(function (x) {
    if (x.jenis === "libur") {
      libur = true; alasanLibur = String(x.alasan || "");
    }
  });
  if (libur) kkIds = [];
  else pengecualian.forEach(function (x) {
    var idx = kkIds.indexOf(x.kkId);
    if (x.jenis === "tukar") {
      if (idx >= 0 && x.penggantiKkId) kkIds[idx] = x.penggantiKkId;
      else if (x.penggantiKkId &&
               kkIds.indexOf(x.penggantiKkId) < 0) {
        kkIds.push(x.penggantiKkId);
      }
    } else if (x.jenis === "izin") {
      if (idx >= 0) {
        if (x.penggantiKkId) kkIds[idx] = x.penggantiKkId;
        else kkIds.splice(idx, 1);
      } else if (x.penggantiKkId &&
                 kkIds.indexOf(x.penggantiKkId) < 0) {
        kkIds.push(x.penggantiKkId);
      }
    }
  });
  var lihat = {};
  kkIds = kkIds.filter(function (id) {
    if (lihat[id] || !kkMap[id] || kkMap[id].status !== "aktif") {
      return false;
    }
    lihat[id] = true; return true;
  });
  var anggota = anggotaOut_(kkIds, kkMap, akunPerKK_());
  // Ketua regu hari itu (ditandai ⭐⭐⭐ di aplikasi). Hanya berlaku
  // bila KK ketua masih bertugas efektif malam itu; ketua izin
  // tanpa pengganti / libur = tidak ada bintang.
  var ketuaRow = ketuaReguRow_(hari);
  var ketuaWarga = ketuaRow && ketuaRow.ketuaWargaId
    ? wargaById_(ketuaRow.ketuaWargaId) : null;
  var ketuaEfektif = !!(ketuaWarga &&
    kkIds.indexOf(String(ketuaWarga.kkId || "")) >= 0);
  return { tanggal: tanggal, hari: hari, namaHari: NAMA_HARI[hari],
    kkIds: kkIds, anggota: anggota,
    nama: anggota.map(function (a) { return a.namaKepala; }),
    libur: libur, alasanLibur: alasanLibur,
    adaReguTerjadwal: kkTerjadwal.length > 0,
    kkTerjadwalIds: kkTerjadwal,
    ketuaKkId: ketuaEfektif ? String(ketuaWarga.kkId || "") : "",
    ketuaWargaId: ketuaEfektif ? ketuaWarga.id : "",
    ketuaNama: ketuaEfektif ? String(ketuaWarga.nama || "") : "" };
}
function validasiPengecualian_(jenis, kkId, penggantiKkId, wajibAlasan,
                               alasan) {
  if (["libur", "tukar", "izin"].indexOf(jenis) < 0) {
    throw new Error("Jenis pengecualian harus libur, tukar, atau izin");
  }
  if (jenis === "libur") return { kkId: "", penggantiKkId: "" };
  if (!kkId) throw new Error("KK yang " + jenis + " wajib dipilih");
  validasiKkIdsAktif_([kkId], "KK");
  if (jenis === "tukar" && !penggantiKkId) {
    throw new Error("Tukar ronda wajib memilih KK pengganti");
  }
  if (penggantiKkId) {
    if (penggantiKkId === kkId) {
      throw new Error("KK pengganti tidak boleh sama dengan KK yang " +
        jenis);
    }
    validasiKkIdsAktif_([penggantiKkId], "KK pengganti");
  }
  if (wajibAlasan && !String(alasan || "").trim()) {
    throw new Error("Alasan " + jenis + " ronda wajib diisi");
  }
  return { kkId: kkId, penggantiKkId: penggantiKkId || "" };
}
function validasiJadwalPengecualian_(tanggal, jenis, v) {
  if (tanggal < tanggalHariIni_()) {
    throw new Error("Tanggal pengecualian ronda sudah lewat");
  }
  if (jenis === "libur") return;
  var regu = rondaReguRows_()[hariDariTanggal_(tanggal)];
  var anggota = regu ? parseJsonArray_(regu.kkIds) : [];
  if (anggota.indexOf(v.kkId) < 0) {
    throw new Error("KK itu tidak terjadwal ronda pada tanggal " +
      tanggal + ", jadi tidak perlu izin/tukar");
  }
  if (v.penggantiKkId && anggota.indexOf(v.penggantiKkId) >= 0) {
    throw new Error("KK pengganti sudah terjadwal ronda malam itu; " +
      "pilih pengganti dari regu hari lain");
  }
}
function pushPengecualianRonda_(me, jenis, tanggal, v) {
  var kkIds = [];
  if (jenis === "libur") {
    var regu = rondaReguRows_()[hariDariTanggal_(tanggal)];
    kkIds = regu ? parseJsonArray_(regu.kkIds) : [];
  } else {
    if (v.kkId) kkIds.push(v.kkId);
    if (v.penggantiKkId) kkIds.push(v.penggantiKkId);
  }
  pushKe_(wargaAktifDariKK_(kkIds), me,
    jenis === "libur" ? "Ronda libur" : "Pengecualian ronda",
    jenis === "libur"
      ? "Ronda " + tanggal + " diliburkan pengurus."
      : "Ada pengecualian ronda (" + jenis + ") pada " + tanggal +
        " yang menyangkut Anda. Periksa menu Ronda.",
    "ronda");
}
function saveRondaPengecualian_(req, me) {
  requireHak_(me, "kelola_ronda");
  var ref = clientRef_(req);
  var kkMap = kkMapSemua_();
  if (req.id) {
    var ada = rows_("RondaPengecualian").filter(function (x) {
      return x.id === req.id; })[0];
    if (!ada) throw new Error("Pengecualian ronda tidak ditemukan");
    if (ref && String(ada.clientRef || "") === ref) {
      return { status: "ok", duplikat: true, id: ada.id,
        pengecualian: pengecualianOut_(ada, me, kkMap) };
    }
  } else if (ref) {
    var lamaRef = cariByClientRef_("RondaPengecualian", ref);
    if (lamaRef) return { status: "ok", duplikat: true, id: lamaRef.id,
      pengecualian: pengecualianOut_(lamaRef, me, kkMap) };
  }
  var tanggal = tglStr_(req.tanggal);
  if (!validTanggalKetat_(tanggal)) {
    throw new Error("Tanggal pengecualian ronda tidak valid");
  }
  var jenis = String(req.jenis || "").trim().toLowerCase();
  var v = validasiPengecualian_(jenis, String(req.kkId || ""),
    String(req.penggantiKkId || ""), false, req.alasan);
  if (!req.id) validasiJadwalPengecualian_(tanggal, jenis, v);
  var alasan = String(req.alasan || "").trim();
  var now = nowIso_();
  // Upsert kunci alami tanggal+jenis+KK (pengajuan menunggu warga
  // yang sama ikut menjadi disetujui, tidak dobel).
  var existing = req.id
    ? rows_("RondaPengecualian").filter(function (x) {
        return x.id === req.id; })[0]
    : rows_("RondaPengecualian").filter(function (x) {
        return tglStr_(x.tanggal) === tanggal && x.jenis === jenis &&
          String(x.kkId || "") === v.kkId &&
          x.status !== "ditolak";
      })[0];
  if (existing) {
    var sama = tglStr_(existing.tanggal) === tanggal &&
      existing.jenis === jenis &&
      String(existing.kkId || "") === v.kkId &&
      String(existing.penggantiKkId || "") === v.penggantiKkId &&
      String(existing.alasan || "") === alasan &&
      existing.status === "disetujui";
    if (sama) return { status: "ok", duplikat: true, id: existing.id,
      pengecualian: pengecualianOut_(existing, me, kkMap) };
    updateRow_("RondaPengecualian", existing.id, {
      tanggal: tanggal, jenis: jenis, kkId: v.kkId,
      penggantiKkId: v.penggantiKkId, alasan: alasan,
      status: "disetujui", diputuskanOleh: me.id, diputuskanAt: now,
      updatedAt: now,
      clientRef: ref || String(existing.clientRef || "") });
    audit_(me, "pengecualian_ronda", existing.id,
      jenis + " " + tanggal +
      (v.kkId && kkMap[v.kkId] ? " " + kkMap[v.kkId].namaKepala : "") +
      (alasan ? " alasan: " + alasan : ""));
    pushPengecualianRonda_(me, jenis, tanggal, v);
    var segar = rows_("RondaPengecualian").filter(function (x) {
      return x.id === existing.id; })[0];
    return { status: "ok", id: existing.id,
      pengecualian: pengecualianOut_(segar, me, kkMap),
      message: "Pengecualian ronda tersimpan." };
  }
  var row = { id: uid_(), tanggal: tanggal, jenis: jenis,
    kkId: v.kkId, penggantiKkId: v.penggantiKkId, alasan: alasan,
    status: "disetujui", diajukanOlehId: me.id,
    diajukanOlehNama: me.nama, diputuskanOleh: me.id,
    diputuskanAt: now, alasanKeputusan: "", createdAt: now,
    updatedAt: now, clientRef: ref };
  append_("RondaPengecualian", row);
  audit_(me, "pengecualian_ronda", row.id,
    jenis + " " + tanggal +
    (v.kkId && kkMap[v.kkId] ? " " + kkMap[v.kkId].namaKepala : "") +
    (alasan ? " alasan: " + alasan : ""));
  pushPengecualianRonda_(me, jenis, tanggal, v);
  return { status: "ok", id: row.id,
    pengecualian: pengecualianOut_(row, me, kkMap),
    message: "Pengecualian ronda tersimpan." };
}
function batalPengecualianRonda_(req, me) {
  requireHak_(me, "kelola_ronda");
  var x = rows_("RondaPengecualian").filter(function (r) {
    return r.id === String(req.id || req.pengecualianId || ""); })[0];
  if (!x) throw new Error("Pengecualian ronda tidak ditemukan");
  if (x.status === "dibatalkan") {
    return { status: "ok", duplikat: true, id: x.id };
  }
  updateRow_("RondaPengecualian", x.id, { status: "dibatalkan",
    diputuskanOleh: me.id, diputuskanAt: nowIso_(),
    updatedAt: nowIso_() });
  audit_(me, "batal_pengecualian_ronda", x.id,
    x.jenis + " " + tglStr_(x.tanggal));
  pushPengecualianRonda_(me, x.jenis, tglStr_(x.tanggal),
    { kkId: x.kkId, penggantiKkId: x.penggantiKkId });
  return { status: "ok", id: x.id,
    message: "Pengecualian ronda dibatalkan; jadwal kembali normal." };
}
function ajukanIzinRonda_(req, me) {
  var ref = clientRef_(req);
  var kkMap = kkMapSemua_();
  if (ref) {
    var lamaRef = cariByClientRef_("RondaPengecualian", ref);
    if (lamaRef) return { status: "ok", duplikat: true, id: lamaRef.id,
      pengecualian: pengecualianOut_(lamaRef, me, kkMap) };
  }
  if (req.kkId && String(req.kkId) !== String(me.kkId)) {
    throw new Error("Anda hanya bisa mengajukan izin/tukar ronda " +
      "untuk KK Anda sendiri");
  }
  var tanggal = tglStr_(req.tanggal);
  if (!validTanggalKetat_(tanggal)) {
    throw new Error("Tanggal izin/tukar ronda tidak valid");
  }
  var jenis = String(req.jenis || "izin").trim().toLowerCase();
  if (jenis !== "izin" && jenis !== "tukar") {
    throw new Error("Warga hanya bisa mengajukan izin atau tukar " +
      "ronda; libur ditetapkan pengurus");
  }
  var alasan = String(req.alasan || "").trim();
  var v = validasiPengecualian_(jenis, String(me.kkId || ""),
    String(req.penggantiKkId || ""), true, alasan);
  validasiJadwalPengecualian_(tanggal, jenis, v);
  var sudahDisetujui = rows_("RondaPengecualian").some(function (x) {
    return tglStr_(x.tanggal) === tanggal && x.kkId === me.kkId &&
      x.status === "disetujui" && x.jenis !== "libur";
  });
  if (sudahDisetujui) {
    throw new Error("Sudah ada pengecualian ronda disetujui untuk " +
      "KK Anda pada tanggal itu");
  }
  var now = nowIso_();
  var pending = rows_("RondaPengecualian").filter(function (x) {
    return tglStr_(x.tanggal) === tanggal && x.kkId === me.kkId &&
      x.status === "menunggu";
  })[0];
  if (pending) {
    updateRow_("RondaPengecualian", pending.id, {
      jenis: jenis, penggantiKkId: v.penggantiKkId, alasan: alasan,
      diajukanOlehId: me.id, diajukanOlehNama: me.nama,
      updatedAt: now, clientRef: ref || String(pending.clientRef || "") });
    audit_(me, "ajukan_izin_ronda", pending.id,
      jenis + " " + tanggal + " alasan: " + alasan);
    pushKe_(wargaAktifDenganHak_("kelola_ronda"), me,
      "Pengajuan " + jenis + " ronda",
      me.nama + " mengajukan " + jenis + " ronda " + tanggal + ".",
      "ronda");
    var segar = rows_("RondaPengecualian").filter(function (x) {
      return x.id === pending.id; })[0];
    return { status: "ok", id: pending.id,
      pengecualian: pengecualianOut_(segar, me, kkMap),
      message: "Pengajuan " + jenis + " ronda terkirim dan " +
        "menunggu keputusan pengurus ronda." };
  }
  var row = { id: uid_(), tanggal: tanggal, jenis: jenis,
    kkId: me.kkId, penggantiKkId: v.penggantiKkId, alasan: alasan,
    status: "menunggu", diajukanOlehId: me.id,
    diajukanOlehNama: me.nama, diputuskanOleh: "", diputuskanAt: "",
    alasanKeputusan: "", createdAt: now, updatedAt: now,
    clientRef: ref };
  append_("RondaPengecualian", row);
  audit_(me, "ajukan_izin_ronda", row.id,
    jenis + " " + tanggal + " alasan: " + alasan);
  pushKe_(wargaAktifDenganHak_("kelola_ronda"), me,
    "Pengajuan " + jenis + " ronda",
    me.nama + " mengajukan " + jenis + " ronda " + tanggal + ".",
    "ronda");
  return { status: "ok", id: row.id,
    pengecualian: pengecualianOut_(row, me, kkMap),
    message: "Pengajuan " + jenis + " ronda terkirim dan " +
      "menunggu keputusan pengurus ronda." };
}
function putuskanIzinRonda_(req, me) {
  requireHak_(me, "kelola_ronda");
  var id = String(req.id || req.pengecualianId || "");
  var x = rows_("RondaPengecualian").filter(function (r) {
    return r.id === id; })[0];
  if (!x) throw new Error("Pengajuan izin/tukar ronda tidak ditemukan");
  var setujui = req.setujui !== undefined ? !!req.setujui
    : String(req.keputusan || "") === "disetujui";
  var statusBaru = setujui ? "disetujui" : "ditolak";
  var kkMap = kkMapSemua_();
  if (x.status === statusBaru) {
    return { status: "ok", duplikat: true, id: x.id,
      pengecualian: pengecualianOut_(x, me, kkMap) };
  }
  if (x.status !== "menunggu") {
    throw new Error("Pengajuan ini sudah diputuskan");
  }
  var alasanKeputusan = String(req.alasanKeputusan || req.alasan ||
    "").trim();
  if (!setujui && !alasanKeputusan) {
    throw new Error("Alasan penolakan wajib diisi");
  }
  cekBukanKeputusanSendiri_(me, "kelola_ronda", x.diajukanOlehId,
    x.kkId, null);
  var now = nowIso_();
  updateRow_("RondaPengecualian", x.id, { status: statusBaru,
    diputuskanOleh: me.id, diputuskanAt: now,
    alasanKeputusan: alasanKeputusan, updatedAt: now });
  audit_(me, setujui ? "setujui_izin_ronda" : "tolak_izin_ronda", x.id,
    x.jenis + " " + tglStr_(x.tanggal) + " " +
    (kkMap[x.kkId] ? kkMap[x.kkId].namaKepala : x.kkId) +
    " alasan: " + (x.alasan || "") +
    (alasanKeputusan ? " keputusan: " + alasanKeputusan : "") +
    " diputuskan oleh " + me.nama);
  pushKe_([x.diajukanOlehId].concat(
      x.penggantiKkId ? wargaAktifDariKK_([x.penggantiKkId]) : []), me,
    "Keputusan " + x.jenis + " ronda",
    "Pengajuan " + x.jenis + " ronda " + tglStr_(x.tanggal) + " " +
      (setujui ? "disetujui." : "ditolak."), "ronda");
  var segar = rows_("RondaPengecualian").filter(function (r) {
    return r.id === x.id; })[0];
  return { status: "ok", id: x.id,
    pengecualian: pengecualianOut_(segar, me, kkMap),
    message: setujui ? "Pengajuan disetujui." : "Pengajuan ditolak." };
}

/* ---- Ronda: kehadiran ---- */
function kehadiranRondaOut_(x, kkMap) {
  var kk = kkMap[x.kkId];
  return { id: x.id, tanggal: tglStr_(x.tanggal), kkId: x.kkId,
    kkNama: kk ? kk.namaKepala : "",
    noRumah: kk ? String(kk.noRumah || "") : "",
    status: x.status, keterangan: x.keterangan || "",
    dicatatOlehNama: x.dicatatOlehNama || "",
    createdAt: x.createdAt, updatedAt: x.updatedAt };
}
function catatKehadiranRonda_(req, me) {
  requireHak_(me, "kelola_ronda");
  var tanggal = tglStr_(req.tanggal || tanggalHariIni_());
  if (!validTanggalKetat_(tanggal)) {
    throw new Error("Tanggal kehadiran ronda tidak valid");
  }
  if (tanggal > tanggalHariIni_()) {
    throw new Error("Kehadiran ronda tanggal mendatang belum bisa dicatat");
  }
  var daftar = Array.isArray(req.kehadiran) ? req.kehadiran
    : Array.isArray(req.daftar) ? req.daftar
    : [{ kkId: req.kkId, status: req.status,
         keterangan: req.keterangan }];
  if (!daftar.length) throw new Error("Kehadiran ronda kosong");
  var efektifKehadiran = rondaEfektif_(tanggal).kkIds;
  var ref = clientRef_(req), kkMap = kkMapSemua_();
  var entries = daftar.map(function (item) {
    var kkId = String((item && item.kkId) || "");
    var status = String((item && item.status) || "").trim().toLowerCase();
    if (["hadir", "izin", "tidak_hadir"].indexOf(status) < 0) {
      throw new Error("Status kehadiran ronda harus hadir, izin, " +
        "atau tidak_hadir");
    }
    validasiKkIdsAktif_([kkId], "KK kehadiran ronda");
    if (efektifKehadiran.indexOf(kkId) < 0) {
      throw new Error("KK itu tidak bertugas ronda pada " + tanggal);
    }
    return { kkId: kkId, status: status,
      keterangan: String((item && item.keterangan) || "") };
  });
  var existingMap = {};
  rows_("RondaKehadiran").forEach(function (x) {
    if (tglStr_(x.tanggal) === tanggal) existingMap[x.kkId] = x;
  });
  if (ref && entries.every(function (e) {
        return existingMap[e.kkId] &&
          String(existingMap[e.kkId].clientRef || "") === ref;
      })) {
    return { status: "ok", duplikat: true, tanggal: tanggal,
      kehadiran: entries.map(function (e) {
        return kehadiranRondaOut_(existingMap[e.kkId], kkMap); }) };
  }
  var now = nowIso_(), berubah = 0, hasil = [];
  entries.forEach(function (e) {
    var ada = existingMap[e.kkId];
    if (ada) {
      if (ada.status !== e.status ||
          String(ada.keterangan || "") !== e.keterangan) {
        updateRow_("RondaKehadiran", ada.id, { status: e.status,
          keterangan: e.keterangan, dicatatOlehId: me.id,
          dicatatOlehNama: me.nama, updatedAt: now,
          clientRef: ref || String(ada.clientRef || "") });
        berubah++;
        ada = rows_("RondaKehadiran").filter(function (x) {
          return x.id === ada.id; })[0];
      }
      hasil.push(kehadiranRondaOut_(ada, kkMap));
    } else {
      var row = { id: uid_(), tanggal: tanggal, kkId: e.kkId,
        status: e.status, keterangan: e.keterangan,
        dicatatOlehId: me.id, dicatatOlehNama: me.nama,
        createdAt: now, updatedAt: now, clientRef: ref };
      append_("RondaKehadiran", row);
      berubah++;
      hasil.push(kehadiranRondaOut_(row, kkMap));
    }
  });
  if (berubah) {
    audit_(me, "kehadiran_ronda", tanggal,
      entries.map(function (e) {
        return (kkMap[e.kkId] ? kkMap[e.kkId].namaKepala : e.kkId) +
          "=" + e.status;
      }).join(", "));
  }
  return { status: "ok", duplikat: !berubah, tanggal: tanggal,
    kehadiran: hasil, message: "Kehadiran ronda tersimpan." };
}

/* ---- Kegiatan ---- */
function kegiatanById_(id) {
  return rows_("Kegiatan").filter(function (x) {
    return x.id === id; })[0] || null;
}
function pesertaKegiatanIds_(keg) {
  if (String(keg.pesertaMode) === "semua") {
    return rows_("KK").filter(function (k) {
      return k.status === "aktif"; }).map(function (k) { return k.id; });
  }
  return parseJsonArray_(keg.pesertaKkIds);
}
function isPesertaKegiatan_(keg, kkId) {
  return pesertaKegiatanIds_(keg).indexOf(kkId) >= 0;
}
function kegiatanRingkas_(keg, me) {
  return { id: keg.id, judul: keg.judul,
    tanggal: tglStr_(keg.tanggal), jam: jamStr_(keg.jam),
    lokasi: keg.lokasi || "", keterangan: keg.keterangan || "",
    pesertaMode: keg.pesertaMode,
    aktif: String(keg.aktif) === "1",
    sayaPeserta: isPesertaKegiatan_(keg, me.kkId) };
}
function kegiatanTerdekat_(me) {
  var hariIni = tanggalHariIni_();
  var kandidat = rows_("Kegiatan").filter(function (keg) {
    return String(keg.aktif) === "1" &&
      tglStr_(keg.tanggal) >= hariIni &&
      (canKegiatan_(me) || isPesertaKegiatan_(keg, me.kkId));
  }).sort(function (a, b) {
    return (tglStr_(a.tanggal) + jamStr_(a.jam))
      .localeCompare(tglStr_(b.tanggal) + jamStr_(b.jam));
  });
  return kandidat.length ? kegiatanRingkas_(kandidat[0], me) : null;
}
function saveKegiatan_(req, me) {
  requireHak_(me, "kelola_kegiatan");
  var ref = clientRef_(req), existing = null;
  if (req.id) {
    existing = kegiatanById_(req.id);
    if (!existing) throw new Error("Kegiatan tidak ditemukan");
    if (ref && String(existing.clientRef || "") === ref) {
      return { status: "ok", id: req.id, duplikat: true };
    }
  } else if (ref) {
    var lama = cariByClientRef_("Kegiatan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true };
  }
  var judul = String(req.judul || "").trim();
  if (!judul) throw new Error("Judul kegiatan wajib diisi");
  var tanggal = tglStr_(req.tanggal);
  if (!validTanggalKetat_(tanggal)) {
    throw new Error("Tanggal kegiatan tidak valid");
  }
  var jam = jamStr_(req.jam || "");
  if (jam && !/^([01]\d|2[0-3]):[0-5]\d$/.test(jam)) {
    throw new Error("Jam kegiatan harus format HH:MM");
  }
  var pesertaMode = String(req.pesertaMode || "semua").trim().toLowerCase();
  if (pesertaMode !== "semua" && pesertaMode !== "pilihan") {
    throw new Error("Peserta kegiatan harus semua atau pilihan");
  }
  var pesertaKkIds = pesertaMode === "pilihan"
    ? validasiKkIdsAktif_(req.pesertaKkIds || [], "Peserta kegiatan")
    : [];
  if (pesertaMode === "pilihan" && !pesertaKkIds.length) {
    throw new Error("Pilih minimal satu KK peserta kegiatan");
  }
  var aktif = req.aktif === undefined
    ? (existing ? String(existing.aktif) : "1")
    : (req.aktif === true || String(req.aktif) === "1" ? "1" : "0");
  var now = nowIso_();
  var data = { judul: judul, tanggal: tanggal, jam: jam,
    lokasi: String(req.lokasi || ""),
    keterangan: String(req.keterangan || ""),
    pesertaMode: pesertaMode,
    pesertaKkIds: JSON.stringify(pesertaKkIds), aktif: aktif,
    updatedAt: now,
    clientRef: ref || (existing ? String(existing.clientRef || "") : "") };
  if (existing) {
    var jadwalBerubah =
      String(existing.judul || "") !== judul ||
      tglStr_(existing.tanggal) !== tanggal ||
      jamStr_(existing.jam || "") !== jam ||
      String(existing.lokasi || "") !== data.lokasi ||
      String(existing.aktif) !== aktif;
    updateRow_("Kegiatan", existing.id, data);
    audit_(me, "ubah_kegiatan", existing.id, judul + " " + tanggal);
    if (jadwalBerubah) {
      var kegUbah = Object.assign({}, existing, data);
      pushKe_(semuaWargaAktifIds_(), me,
        aktif === "1" ? "Kegiatan diubah" : "Kegiatan dibatalkan",
        judul + ", " + tanggal + (jam ? " pukul " + jam : "") +
          (data.lokasi ? " di " + data.lokasi : "") + ".",
        "kegiatan");
    }
    return { status: "ok", id: existing.id,
      message: "Kegiatan tersimpan." };
  }
  var id = uid_();
  var kegBaru = Object.assign({}, data,
    { id: id, createdAt: now, createdBy: me.id });
  append_("Kegiatan", kegBaru);
  audit_(me, "buat_kegiatan", id, judul + " " + tanggal);
  pushKe_(semuaWargaAktifIds_(), me,
    "Kegiatan baru",
    judul + ", " + tanggal + (jam ? " pukul " + jam : "") +
      (data.lokasi ? " di " + data.lokasi : "") + ".", "kegiatan");
  return { status: "ok", id: id, message: "Kegiatan tersimpan." };
}
function arsipKegiatan_(req, me) {
  requireHak_(me, "kelola_kegiatan");
  var keg = kegiatanById_(String(req.id || req.kegiatanId || ""));
  if (!keg) throw new Error("Kegiatan tidak ditemukan");
  if (String(keg.aktif) !== "1") {
    return { status: "ok", id: keg.id, duplikat: true };
  }
  updateRow_("Kegiatan", keg.id, { aktif: "0", updatedAt: nowIso_() });
  audit_(me, "arsip_kegiatan", keg.id, keg.judul);
  pushKe_(semuaWargaAktifIds_(), me,
    "Kegiatan dibatalkan/diarsipkan",
    "Kegiatan " + keg.judul + " (" + tglStr_(keg.tanggal) +
      ") diarsipkan pengurus.", "kegiatan");
  return { status: "ok", id: keg.id, message: "Kegiatan diarsipkan." };
}
function responKegiatan_(req, me) {
  var keg = kegiatanById_(String(req.kegiatanId || req.id || ""));
  if (!keg) throw new Error("Kegiatan tidak ditemukan");
  if (String(keg.aktif) !== "1") {
    throw new Error("Kegiatan ini sudah diarsipkan");
  }
  if (!isPesertaKegiatan_(keg, me.kkId)) {
    throw new Error("KK Anda bukan peserta kegiatan ini");
  }
  var status = String(req.status || "").trim().toLowerCase();
  if (status !== "hadir" && status !== "berhalangan") {
    throw new Error("Respon harus hadir atau berhalangan");
  }
  var alasan = String(req.alasan || "").trim();
  if (status === "berhalangan" && !alasan) {
    throw new Error("Alasan berhalangan wajib diisi");
  }
  var ref = clientRef_(req), now = nowIso_();
  var ada = rows_("KegiatanRespon").filter(function (x) {
    return x.kegiatanId === keg.id && x.kkId === me.kkId; })[0];
  if (ada && ref && String(ada.clientRef || "") === ref) {
    return { status: "ok", id: ada.id, duplikat: true,
      responSaya: { status: ada.status, alasan: ada.alasan || "" } };
  }
  if (ada) {
    if (ada.status === status && String(ada.alasan || "") === alasan) {
      return { status: "ok", id: ada.id, duplikat: true,
        responSaya: { status: status, alasan: alasan } };
    }
    updateRow_("KegiatanRespon", ada.id, { status: status,
      alasan: alasan, updatedAt: now,
      clientRef: ref || String(ada.clientRef || "") });
    audit_(me, "respon_kegiatan", keg.id, keg.judul + " " + status +
      (alasan ? " alasan: " + alasan : ""));
    pushKe_(wargaAktifDenganHak_("kelola_kegiatan"), me,
      "Respon kegiatan baru",
      me.nama + " menjawab " + status + " untuk " + keg.judul + ".",
      "kegiatan");
    return { status: "ok", id: ada.id,
      responSaya: { status: status, alasan: alasan },
      message: "Respon tersimpan." };
  }
  var row = { id: uid_(), kegiatanId: keg.id, kkId: me.kkId,
    status: status, alasan: alasan, createdAt: now, updatedAt: now,
    clientRef: ref };
  append_("KegiatanRespon", row);
  audit_(me, "respon_kegiatan", keg.id, keg.judul + " " + status +
    (alasan ? " alasan: " + alasan : ""));
  pushKe_(wargaAktifDenganHak_("kelola_kegiatan"), me,
    "Respon kegiatan baru",
    me.nama + " menjawab " + status + " untuk " + keg.judul + ".",
    "kegiatan");
  return { status: "ok", id: row.id,
    responSaya: { status: status, alasan: alasan },
    message: "Respon tersimpan." };
}
function catatKehadiranKegiatan_(req, me) {
  requireHak_(me, "kelola_kegiatan");
  var keg = kegiatanById_(String(req.kegiatanId || req.id || ""));
  if (!keg) throw new Error("Kegiatan tidak ditemukan");
  if (String(keg.aktif) !== "1") {
    throw new Error("Kegiatan ini sudah diarsipkan");
  }
  var daftar = Array.isArray(req.kehadiran) ? req.kehadiran
    : Array.isArray(req.daftar) ? req.daftar
    : [{ kkId: req.kkId, status: req.status,
         keterangan: req.keterangan }];
  if (!daftar.length) throw new Error("Kehadiran kegiatan kosong");
  var ref = clientRef_(req), kkMap = kkMapSemua_();
  var entries = daftar.map(function (item) {
    var kkId = String((item && item.kkId) || "");
    var status = String((item && item.status) || "").trim().toLowerCase();
    if (["hadir", "berhalangan", "diwakilkan", "tidak_hadir"]
        .indexOf(status) < 0) {
      throw new Error("Status kehadiran kegiatan harus hadir, " +
        "berhalangan, diwakilkan, atau tidak_hadir");
    }
    validasiKkIdsAktif_([kkId], "KK kehadiran kegiatan");
    if (!isPesertaKegiatan_(keg, kkId)) {
      throw new Error("KK itu bukan peserta kegiatan ini");
    }
    return { kkId: kkId, status: status,
      keterangan: String((item && item.keterangan) || "") };
  });
  var existingMap = {};
  rows_("KegiatanKehadiran").forEach(function (x) {
    if (x.kegiatanId === keg.id) existingMap[x.kkId] = x;
  });
  function out(x) {
    var kk = kkMap[x.kkId];
    return { id: x.id, kegiatanId: keg.id, kkId: x.kkId,
      kkNama: kk ? kk.namaKepala : "", status: x.status,
      keterangan: x.keterangan || "" };
  }
  if (ref && entries.every(function (e) {
        return existingMap[e.kkId] &&
          String(existingMap[e.kkId].clientRef || "") === ref;
      })) {
    return { status: "ok", duplikat: true, kegiatanId: keg.id,
      kehadiran: entries.map(function (e) {
        return out(existingMap[e.kkId]); }) };
  }
  var now = nowIso_(), berubah = 0, hasil = [];
  entries.forEach(function (e) {
    var ada = existingMap[e.kkId];
    if (ada) {
      if (ada.status !== e.status ||
          String(ada.keterangan || "") !== e.keterangan) {
        updateRow_("KegiatanKehadiran", ada.id, { status: e.status,
          keterangan: e.keterangan, dicatatOlehId: me.id,
          dicatatOlehNama: me.nama, updatedAt: now,
          clientRef: ref || String(ada.clientRef || "") });
        berubah++;
        ada = rows_("KegiatanKehadiran").filter(function (x) {
          return x.id === ada.id; })[0];
      }
      hasil.push(out(ada));
    } else {
      var row = { id: uid_(), kegiatanId: keg.id, kkId: e.kkId,
        status: e.status, keterangan: e.keterangan,
        dicatatOlehId: me.id, dicatatOlehNama: me.nama,
        createdAt: now, updatedAt: now, clientRef: ref };
      append_("KegiatanKehadiran", row);
      berubah++;
      hasil.push(out(row));
    }
  });
  if (berubah) {
    audit_(me, "kehadiran_kegiatan", keg.id, keg.judul + ": " +
      entries.map(function (e) {
        return (kkMap[e.kkId] ? kkMap[e.kkId].namaKepala : e.kkId) +
          "=" + e.status;
      }).join(", "));
  }
  return { status: "ok", duplikat: !berubah, kegiatanId: keg.id,
    kehadiran: hasil, message: "Kehadiran kegiatan tersimpan." };
}

/* ---- Foto Kegiatan (Google Drive) ---- */
function fotoOut_(f, kkMap, me) {
  var kk = kkMap[f.kkId];
  return { id: f.id, kegiatanId: f.kegiatanId, kkId: f.kkId,
    kkNama: kk ? kk.namaKepala : "",
    diunggahOlehNama: f.diunggahOlehNama || "",
    sayaPengunggah: !!(me && String(f.diunggahOlehId || "") ===
      String(me.id)),
    jenisFoto: f.jenisFoto, keterangan: f.keterangan || "",
    status: f.status,
    url: f.status === "ditolak" || f.status === "dihapus"
      ? "" : (f.url || ""),
    thumbnailUrl: f.status === "ditolak" || f.status === "dihapus"
      ? "" : (f.thumbnailUrl || ""),
    mimeType: f.mimeType || "", ukuran: num_(f.ukuran),
    alasanPenolakan: f.alasanPenolakan || "",
    createdAt: f.createdAt, updatedAt: f.updatedAt };
}
function namaAmanDrive_(s, maks) {
  return String(s || "").replace(/[\\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ").trim().slice(0, maks || 60) || "tanpa-nama";
}
function folderDrive_(induk, nama) {
  var it = induk ? induk.getFoldersByName(nama)
                 : DriveApp.getFoldersByName(nama);
  if (it && it.hasNext()) return it.next();
  return induk ? induk.createFolder(nama) : DriveApp.createFolder(nama);
}
// Helper foto Drive bersama (kegiatan + laporan lingkungan):
// validasi base64/JPEG-PNG/maks 1,5 MB di server, simpan ke folder
// WargaKu/<folder...>, siapa pun dengan tautan boleh melihat.
// Mengembalikan {driveFileId,url,thumbnailUrl,mimeType,ukuran}.
function unggahFotoDrive_(dataMentah, mimeDimintaMentah, folderNames,
                          namaDasar) {
  var data = String(dataMentah || "").trim();
  var mimeDariData = "";
  var cocokData = /^data:([^;,]+);base64,(.*)$/.exec(data);
  if (cocokData) { mimeDariData = cocokData[1]; data = cocokData[2]; }
  data = data.replace(/\s+/g, "");
  if (!data) throw new Error("Foto wajib diisi");
  if (data.length > 2200000) {
    throw new Error("Ukuran foto melebihi batas 1,5 MB. " +
      "Perkecil/kompres foto dulu lalu unggah lagi.");
  }
  var bytes;
  try { bytes = Utilities.base64Decode(data); }
  catch (e) { throw new Error("Data foto tidak valid (base64 rusak)"); }
  var ukuran = bytes ? bytes.length : 0;
  if (!ukuran) throw new Error("Data foto kosong");
  if (ukuran > 1572864) {
    throw new Error("Ukuran foto melebihi batas 1,5 MB. " +
      "Perkecil/kompres foto dulu lalu unggah lagi.");
  }
  function byteKe(i) { return bytes[i] & 0xff; }
  var mime = "";
  if (ukuran >= 3 && byteKe(0) === 0xff && byteKe(1) === 0xd8 &&
      byteKe(2) === 0xff) mime = "image/jpeg";
  else if (ukuran >= 4 && byteKe(0) === 0x89 && byteKe(1) === 0x50 &&
           byteKe(2) === 0x4e && byteKe(3) === 0x47) mime = "image/png";
  if (!mime) throw new Error("Foto harus berformat JPEG atau PNG");
  var mimeDiminta = String(mimeDimintaMentah || mimeDariData || "")
    .toLowerCase();
  if (mimeDiminta === "image/jpg") mimeDiminta = "image/jpeg";
  if (mimeDiminta && mimeDiminta !== mime) {
    throw new Error("Format foto tidak sesuai: data terbaca " + mime);
  }
  var file = null;
  try {
    if (typeof DriveApp === "undefined") {
      throw new Error("DriveApp tidak tersedia");
    }
    var folder = folderDrive_(null, "WargaKu");
    (folderNames || []).forEach(function (nama) {
      folder = folderDrive_(folder, nama);
    });
    var ekstensi = mime === "image/png" ? ".png" : ".jpg";
    var namaFile = namaAmanDrive_(namaDasar, 60) + "-" +
      Utilities.formatDate(new Date(), TIMEZONE, "yyyyMMdd-HHmmss") +
      "-" + uid_().slice(0, 8) + ekstensi;
    file = folder.createFile(Utilities.newBlob(bytes, mime, namaFile));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,
                    DriveApp.Permission.VIEW);
  } catch (e) {
    if (file) { try { file.setTrashed(true); } catch (e2) {} }
    throw new Error("Google Drive tidak tersedia untuk menyimpan " +
      "foto. Pastikan izin Google Drive sudah disetujui pengurus " +
      "saat deploy versi baru Apps Script, lalu coba lagi. (" +
      String(e && e.message || e) + ")");
  }
  var fileId = String(file.getId());
  var url;
  try { url = file.getUrl(); }
  catch (e) {
    url = "https://drive.google.com/file/d/" + fileId + "/view";
  }
  return { driveFileId: fileId, url: url,
    thumbnailUrl: "https://drive.google.com/thumbnail?id=" + fileId +
      "&sz=w600",
    mimeType: mime, ukuran: ukuran };
}
function uploadFotoKegiatan_(req, me) {
  var keg = kegiatanById_(String(req.kegiatanId || req.id || ""));
  if (!keg) throw new Error("Kegiatan tidak ditemukan");
  if (String(keg.aktif) !== "1") {
    throw new Error("Kegiatan ini sudah diarsipkan; foto baru " +
      "tidak diterima");
  }
  var manager = canKegiatan_(me);
  if (!manager && !isPesertaKegiatan_(keg, me.kkId)) {
    throw new Error("Hanya peserta kegiatan atau pengurus kegiatan " +
      "yang bisa mengunggah foto kegiatan ini");
  }
  var ref = clientRef_(req), kkMap = kkMapSemua_();
  // Idempoten diperiksa SEBELUM unggah ke Drive: retry tidak
  // membuat file Drive dobel.
  if (ref) {
    var lama = cariByClientRef_("FotoKegiatan", ref);
    if (lama) return { status: "ok", id: lama.id, duplikat: true,
      foto: fotoOut_(lama, kkMap, me),
      message: "Foto ini sudah terunggah sebelumnya." };
  }
  var jenisFoto = String(req.jenisFoto || "umum").trim().toLowerCase();
  if (["sebelum", "sesudah", "umum"].indexOf(jenisFoto) < 0) {
    throw new Error("Jenis foto harus sebelum, sesudah, atau umum");
  }
  var jumlahFoto = rows_("FotoKegiatan").filter(function (f) {
    return f.kegiatanId === keg.id && f.status !== "dihapus";
  }).length;
  if (jumlahFoto >= 30) {
    throw new Error("Foto kegiatan ini sudah mencapai batas 30 foto");
  }
  var unggah = unggahFotoDrive_(req.dataBase64 || req.base64 || "",
    req.mimeType || req.contentType || "",
    ["Foto Kegiatan", namaAmanDrive_(keg.judul, 60) + "-" + keg.id],
    jenisFoto + "-" + namaAmanDrive_(kkMap[me.kkId]
      ? kkMap[me.kkId].namaKepala : me.nama, 40));
  var now = nowIso_();
  var row = { id: uid_(), kegiatanId: keg.id, kkId: me.kkId,
    diunggahOlehId: me.id, diunggahOlehNama: me.nama,
    jenisFoto: jenisFoto,
    keterangan: String(req.keterangan || ""),
    status: manager ? "disetujui" : "menunggu",
    driveFileId: unggah.driveFileId, url: unggah.url,
    thumbnailUrl: unggah.thumbnailUrl,
    mimeType: unggah.mimeType, ukuran: unggah.ukuran,
    diverifikasiOleh: manager ? me.id : "",
    diverifikasiAt: manager ? now : "", alasanPenolakan: "",
    createdAt: now, updatedAt: now, clientRef: ref };
  try { append_("FotoKegiatan", row); }
  catch (e) {
    try { sampahDrive_(unggah.driveFileId); } catch (e2) {}
    throw e;
  }
  audit_(me, "unggah_foto_kegiatan", row.id,
    keg.judul + " " + jenisFoto + " status " + row.status);
  if (row.status === "menunggu") {
    pushKe_(wargaAktifDenganHak_("kelola_kegiatan"), me,
      "Foto kegiatan menunggu persetujuan",
      me.nama + " mengunggah foto " + keg.judul +
        " menunggu persetujuan pengurus.", "kegiatan");
  } else {
    pushKe_(semuaWargaAktifIds_(), me,
      "Foto kegiatan baru",
      "Foto dokumentasi baru untuk " + keg.judul + ".", "kegiatan");
  }
  return { status: "ok", id: row.id, foto: fotoOut_(row, kkMap, me),
    message: manager
      ? "Foto kegiatan terunggah dan langsung tampil."
      : "Foto terunggah dan menunggu persetujuan pengurus kegiatan " +
        "sebelum tampil untuk semua warga." };
}
function sampahDrive_(fileId) {
  if (!fileId) return;
  try {
    if (typeof DriveApp === "undefined") {
      throw new Error("DriveApp tidak tersedia");
    }
    DriveApp.getFileById(String(fileId)).setTrashed(true);
  } catch (e) {
    if (/not found|tidak ditemukan|no item|invalid argument/i
        .test(String(e && e.message || e))) return; // sudah hilang

    throw new Error("Google Drive tidak tersedia untuk menghapus " +
      "file foto. Pastikan izin Google Drive sudah disetujui " +
      "pengurus, lalu coba lagi. (" +
      String(e && e.message || e) + ")");
  }
}
function putuskanFotoKegiatan_(req, me) {
  requireHak_(me, "kelola_kegiatan");
  var id = String(req.id || req.fotoId || "");
  var f = rows_("FotoKegiatan").filter(function (x) {
    return x.id === id; })[0];
  if (!f) throw new Error("Foto kegiatan tidak ditemukan");
  var setujui = req.setujui !== undefined ? !!req.setujui
    : String(req.keputusan || "") === "disetujui";
  var statusBaru = setujui ? "disetujui" : "ditolak";
  var kkMap = kkMapSemua_();
  if (f.status === statusBaru) {
    return { status: "ok", duplikat: true, id: f.id,
      foto: fotoOut_(f, kkMap, me) };
  }
  if (f.status !== "menunggu") {
    throw new Error("Foto ini sudah diputuskan");
  }
  var alasan = String(req.alasan || req.alasanPenolakan || "").trim();
  if (!setujui) sampahDrive_(f.driveFileId); // ditolak: file ke sampah
  var now = nowIso_();
  updateRow_("FotoKegiatan", f.id, { status: statusBaru,
    diverifikasiOleh: me.id, diverifikasiAt: now,
    alasanPenolakan: setujui ? "" : alasan, updatedAt: now });
  audit_(me, setujui ? "setujui_foto_kegiatan" : "tolak_foto_kegiatan",
    f.id, (alasan ? "alasan: " + alasan + " " : "") +
    "diputuskan oleh " + me.nama);
  var kegFoto = kegiatanById_(f.kegiatanId);
  if (setujui) {
    pushKe_(semuaWargaAktifIds_(), me, "Foto kegiatan baru",
      "Foto dokumentasi baru untuk " +
        (kegFoto ? kegFoto.judul : "kegiatan") + ".", "kegiatan");
  }
  pushKe_([f.diunggahOlehId], me,
    setujui ? "Foto kegiatan disetujui" : "Foto kegiatan ditolak",
    setujui
      ? "Foto Anda untuk " + (kegFoto ? kegFoto.judul : "kegiatan") +
        " disetujui dan tampil untuk warga."
      : "Foto Anda untuk " + (kegFoto ? kegFoto.judul : "kegiatan") +
        " ditolak pengurus.",
    "kegiatan");
  var segar = rows_("FotoKegiatan").filter(function (x) {
    return x.id === f.id; })[0];
  return { status: "ok", id: f.id, foto: fotoOut_(segar, kkMap, me),
    message: setujui ? "Foto disetujui dan tampil untuk warga."
                     : "Foto ditolak dan file Drive dihapus." };
}
function hapusFotoKegiatan_(req, me) {
  var id = String(req.id || req.fotoId || "");
  var f = rows_("FotoKegiatan").filter(function (x) {
    return x.id === id; })[0];
  if (!f) throw new Error("Foto kegiatan tidak ditemukan");
  if (!canKegiatan_(me) &&
      !(f.diunggahOlehId === me.id && f.status === "menunggu")) {
    throw new Error("Hanya pengurus kegiatan, atau pengunggah foto " +
      "yang masih menunggu, yang bisa menghapus foto ini");
  }
  if (f.status === "dihapus") {
    return { status: "ok", id: f.id, duplikat: true };
  }
  sampahDrive_(f.driveFileId);
  updateRow_("FotoKegiatan", f.id, { status: "dihapus",
    updatedAt: nowIso_() });
  audit_(me, "hapus_foto_kegiatan", f.id,
    "jenis " + f.jenisFoto + " oleh " + f.diunggahOlehNama);
  return { status: "ok", id: f.id,
    message: "Foto dihapus dari Drive dan daftar kegiatan." };
}

/* ---- Bootstrap Tahap 4: satu payload per layar ---- */
function kegiatanOut_(me, keg, data) {
  var manager = canKegiatan_(me);
  var kkMap = data.kkMap, akun = data.akun;
  var pesertaIds = pesertaKegiatanIds_(keg);
  var pesertaAktifSet = {};
  pesertaIds.forEach(function (id) {
    if (kkMap[id] && kkMap[id].status === "aktif") {
      pesertaAktifSet[id] = true;
    }
  });
  var respon = data.respon.filter(function (x) {
    return x.kegiatanId === keg.id && pesertaAktifSet[x.kkId]; });
  var kehadiran = data.kehadiranKegiatan.filter(function (x) {
    return x.kegiatanId === keg.id && pesertaAktifSet[x.kkId]; });
  var responSaya = respon.filter(function (x) {
    return x.kkId === me.kkId; })[0] || null;
  var rekap = { peserta: Object.keys(pesertaAktifSet).length, responHadir: 0,
    responBerhalangan: 0, totalRespon: respon.length,
    hadir: 0, berhalangan: 0, diwakilkan: 0, tidakHadir: 0 };
  respon.forEach(function (x) {
    if (x.status === "hadir") rekap.responHadir++;
    else if (x.status === "berhalangan") rekap.responBerhalangan++;
  });
  kehadiran.forEach(function (x) {
    if (x.status === "hadir") rekap.hadir++;
    else if (x.status === "berhalangan") rekap.berhalangan++;
    else if (x.status === "diwakilkan") rekap.diwakilkan++;
    else if (x.status === "tidak_hadir") rekap.tidakHadir++;
  });
  var foto = data.foto.filter(function (f) {
    if (f.kegiatanId !== keg.id || f.status === "dihapus") return false;
    if (manager) return true;
    return f.status === "disetujui" || f.kkId === me.kkId;
  }).sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  }).map(function (f) { return fotoOut_(f, kkMap, me); });
  var out = kegiatanRingkas_(keg, me);
  out.pesertaKkIds = manager ? pesertaIds : [];
  out.peserta = manager ? anggotaOut_(
    pesertaIds.filter(function (id) { return pesertaAktifSet[id]; }),
    kkMap, akun) : [];
  out.responSaya = responSaya
    ? { status: responSaya.status, alasan: responSaya.alasan || "" }
    : null;
  out.rekap = rekap;
  out.respon = manager ? respon.map(function (x) {
    var kk = kkMap[x.kkId];
    return { kkId: x.kkId, kkNama: kk ? kk.namaKepala : "",
      status: x.status, alasan: x.alasan || "" };
  }) : [];
  out.kehadiran = kehadiran.filter(function (x) {
    return manager || x.kkId === me.kkId;
  }).map(function (x) {
    var kk = kkMap[x.kkId];
    return { kkId: x.kkId, kkNama: kk ? kk.namaKepala : "",
      status: x.status, keterangan: x.keterangan || "" };
  });
  out.foto = foto;
  out.createdAt = keg.createdAt; out.updatedAt = keg.updatedAt;
  return out;
}
function kegiatanBootstrap_(me) {
  var bolehRonda = canRonda_(me), bolehKegiatan = canKegiatan_(me);
  var hariIni = tanggalHariIni_();
  var kkMap = kkMapSemua_(), akun = akunPerKK_();
  var data = { kkMap: kkMap, akun: akun,
    respon: rows_("KegiatanRespon"),
    kehadiranKegiatan: rows_("KegiatanKehadiran"),
    foto: rows_("FotoKegiatan") };
  // Riwayat KK sendiri membuat kegiatan lama tetap terlihat warga.
  var riwayatSaya = {};
  data.respon.concat(data.kehadiranKegiatan).concat(data.foto)
    .forEach(function (x) {
      if (x.kkId === me.kkId) riwayatSaya[x.kegiatanId] = true;
    });
  var kegiatan = rows_("Kegiatan").filter(function (keg) {
    if (bolehKegiatan) return true;
    if (riwayatSaya[keg.id]) return true;
    return String(keg.aktif) === "1" &&
      isPesertaKegiatan_(keg, me.kkId);
  }).sort(function (a, b) {
    return (tglStr_(a.tanggal) + jamStr_(a.jam))
      .localeCompare(tglStr_(b.tanggal) + jamStr_(b.jam));
  }).map(function (keg) { return kegiatanOut_(me, keg, data); });

  var pengecualian = rows_("RondaPengecualian").filter(function (x) {
    if (x.status === "menunggu") {
      return bolehRonda || x.kkId === me.kkId;
    }
    if (tglStr_(x.tanggal) < hariIni) return false;
    if (x.status === "disetujui") return true;
    return x.kkId === me.kkId; // ditolak mendatang: hanya KK sendiri
  }).sort(function (a, b) {
    return tglStr_(a.tanggal).localeCompare(tglStr_(b.tanggal)) ||
      String(a.createdAt).localeCompare(String(b.createdAt));
  }).map(function (x) { return pengecualianOut_(x, me, kkMap); });

  var sejak = tambahHari_(hariIni, -14);
  var kehadiran = rows_("RondaKehadiran").filter(function (x) {
    return tglStr_(x.tanggal) >= sejak &&
      (bolehRonda || x.kkId === me.kkId);
  }).sort(function (a, b) {
    return tglStr_(b.tanggal).localeCompare(tglStr_(a.tanggal)) ||
      String(b.createdAt).localeCompare(String(a.createdAt));
  }).slice(0, 200).map(function (x) {
    return kehadiranRondaOut_(x, kkMap); });

  var izinMenunggu = bolehRonda
    ? rows_("RondaPengecualian").filter(function (x) {
        return x.status === "menunggu" &&
          tglStr_(x.tanggal) >= hariIni; }).length : 0;
  var fotoMenunggu = bolehKegiatan
    ? data.foto.filter(function (f) {
        return f.status === "menunggu"; }).length : 0;
  return {
    status: "ok",
    bolehKelolaRonda: bolehRonda,
    bolehKelolaKegiatan: bolehKegiatan,
    bolehKelolaKas: canKas_(me),
    kkAktif: rows_("KK").filter(function (k) {
        return k.status === "aktif"; })
        .map(function (k) {
          return (bolehRonda || bolehKegiatan)
            ? kkAktifOut_(k, akun)
            : { id: k.id, namaKepala: k.namaKepala,
                noRumah: String(k.noRumah || ""), alamat: "",
                punyaAkun: false, jumlahAkun: 0, akunNama: [] };
        }),
    ronda: {
      hariIni: hariDariTanggal_(hariIni),
      namaHariIni: NAMA_HARI[hariDariTanggal_(hariIni)],
      tanggalHariIni: hariIni,
      regu: rondaReguOut_(),
      malamIni: rondaEfektif_(hariIni),
      pengecualian: pengecualian,
      kehadiran: kehadiran
    },
    kegiatan: kegiatan,
    izinRondaMenunggu: izinMenunggu,
    fotoMenunggu: fotoMenunggu,
    // v0.1.0-beta: jimpitan ronda + pilihan program kas tujuan.
    jimpitan: jimpitanBootstrap_(me),
    programKas: programKasPilihan_(me),
    badges: { izinRondaMenunggu: izinMenunggu,
              fotoMenunggu: fotoMenunggu }
  };
}

/* ================= v0.1.0-beta: Jimpitan / Pengganti Jabatan /
 * Bayar Pertemuan / Pencocokan Tabungan / Laporan Lingkungan ====
 * Prinsip sama: clientRef idempoten, audit, hak akses di server,
 * Data Warga = KK, metode hanya Tunai/Transfer. */

function wargaById_(id) {
  return rows_("Warga").filter(function (w) {
    return w.id === id; })[0] || null;
}
function isAdminUtama_(me) { return String(me.isAdminUtama) === "1"; }
function punyaHak_(me, hak) {
  return hakAksesWarga_(me).indexOf(hak) >= 0;
}
function requireSalahSatuHak_(me, daftarHak, pesan) {
  var hak = hakAksesWarga_(me);
  var boleh = daftarHak.some(function (h) {
    return hak.indexOf(h) >= 0; });
  if (!boleh) {
    throw new Error(pesan ||
      ("Anda tidak punya hak akses: " + daftarHak.join(" / ")));
  }
}
function boolReq_(v, bawaan) {
  if (v === undefined || v === null || v === "") return !!bawaan;
  return v === true || String(v) === "1" ||
    String(v).toLowerCase() === "true";
}
function uangNonNegatif_(v, label) {
  var n = Math.round(num_(v));
  if (!isFinite(n) || n > 1000000000000 ||
      !(n >= 0) || String(v === undefined ? "" : v).trim() === "") {
    throw new Error((label || "Jumlah") + " harus 0 atau lebih");
  }
  return n;
}
function wargaAktifDenganHak_(hak) {
  return rows_("Warga").filter(function (w) {
    return w.status === "aktif" &&
      hakAksesWarga_(w).indexOf(hak) >= 0;
  }).map(function (w) { return w.id; });
}
function wargaAktifDariKK_(kkIds) {
  var mau = {};
  (kkIds || []).forEach(function (id) { mau[id] = true; });
  return rows_("Warga").filter(function (w) {
    return w.status === "aktif" && mau[w.kkId];
  }).map(function (w) { return w.id; });
}
// v0.1.0-beta audit notifikasi: kirim push tanpa pengirim sendiri,
// penerima dibuang dobelnya oleh kirimPush_. Best-effort.
function pushKe_(penerimaIds, me, judul, isi, menu) {
  var saya = me ? String(me.id || "") : "";
  return kirimPush_((penerimaIds || []).filter(function (id) {
    return id && String(id) !== saya;
  }), judul, isi, menu);
}
function semuaWargaAktifIds_() {
  return rows_("Warga").filter(function (w) {
    return w.status === "aktif";
  }).map(function (w) { return w.id; });
}

/* ---- Jimpitan ronda ---- */
function jimpitanPengaturanRow_() {
  return rows_("JimpitanPengaturan")[0] || null;
}
function jimpitanPengaturanOut_() {
  var row = jimpitanPengaturanRow_();
  var program = row && row.programKasId
    ? programById_(row.programKasId) : null;
  return {
    aktif: !!(row && String(row.aktif) === "1"),
    nominalAnjuran: row ? num_(row.nominalAnjuran) : 0,
    programKasId: row ? String(row.programKasId || "") : "",
    programKasNama: program ? program.nama : ""
  };
}
// Jimpitan terkunci OFF; mengaktifkan otomatis memakai kas bernama
// persis "Keamanan" (trim, tidak peka huruf besar/kecil): yang aktif
// dipakai, yang terarsip dihidupkan lagi, belum ada dibuat baru
// TANPA tarikan iuran (nominal 0, tanpa peserta/tagihan otomatis).
// Tidak ada pilihan kas tujuan dari klien: programKasId kiriman
// aplikasi lama diabaikan, server yang menentukan. RT lama yang
// jimpitannya sudah ON dengan kas tujuan lain TIDAK dipindahkan
// diam-diam: tujuan lama tetap dipakai selama masih ON; aturan
// Keamanan baru berlaku sesudah dimatikan lalu diaktifkan lagi.
function kasKeamananJimpitan_(me) {
  var cocok = rows_("ProgramIuran").filter(function (p) {
    return String(p.nama || "").trim().toLowerCase() === "keamanan";
  });
  var aktif = cocok.filter(function (p) {
    return String(p.aktif) === "1"; })[0];
  if (aktif) return { program: aktif, cara: "dipakai" };
  var arsip = cocok[0];
  if (arsip) {
    updateRow_("ProgramIuran", arsip.id, { aktif: "1",
      updatedAt: nowIso_() });
    arsip.aktif = "1";
    return { program: arsip, cara: "dihidupkan" };
  }
  var metode = rows_("MetodePembayaran").filter(function (m) {
    return String(m.aktif) === "1"; });
  var tunai = metode.filter(function (m) {
    return String(m.nama || "").toLowerCase().indexOf("tunai") >= 0;
  })[0];
  var metodeIds = tunai ? [tunai.id]
    : (metode.length ? [metode[0].id] : []);
  var now = nowIso_();
  var data = { id: uid_(), nama: "Keamanan",
    deskripsi: "Penampung hasil jimpitan ronda.",
    nominal: 0, periode: "fleksibel",
    jatuhTempoHari: "", jatuhTempoTanggal: "",
    pesertaMode: "peserta", petugasIds: "[]",
    metodeIds: JSON.stringify(metodeIds), aktif: "1",
    createdAt: now, updatedAt: now, createdBy: me.id, clientRef: "",
    periodeMulaiKey: periodeMulaiKeyUntuk_("fleksibel", new Date()) };
  append_("ProgramIuran", data);
  return { program: data, cara: "dibuat" };
}
function saveJimpitanPengaturan_(req, me) {
  requireSalahSatuHak_(me, ["kelola_ronda", "kelola_kas"],
    "Hanya pengurus ronda/bendahara yang bisa mengatur jimpitan");
  var ref = clientRef_(req);
  var row = jimpitanPengaturanRow_();
  if (row && ref && String(row.clientRef || "") === ref) {
    return { status: "ok", duplikat: true,
             pengaturan: jimpitanPengaturanOut_() };
  }
  var aktif = boolReq_(req.aktif, false);
  var nominal = uangNonNegatif_(
    req.nominalAnjuran === undefined ? 0 : req.nominalAnjuran,
    "Nominal anjuran jimpitan");
  if (nominal > 1000000) {
    throw new Error("Nominal anjuran jimpitan tidak masuk akal");
  }
  // programKasId dari klien sengaja diabaikan: kas tujuan ditentukan
  // server (Keamanan otomatis), bukan pilihan pengguna.
  var programKasId = row ? String(row.programKasId || "") : "";
  var pesanKas = "";
  var tetapOn = !!(row && String(row.aktif) === "1" && programKasId &&
    programById_(programKasId));
  if (aktif && !tetapOn) {
    var hasil = kasKeamananJimpitan_(me);
    programKasId = hasil.program.id;
    pesanKas = hasil.cara === "dibuat"
      ? " Kas Keamanan dibuat otomatis sebagai penampung jimpitan."
      : hasil.cara === "dihidupkan"
        ? " Kas Keamanan yang terarsip dihidupkan lagi."
        : " Hasil jimpitan masuk kas Keamanan.";
  }
  var now = nowIso_();
  var data = { aktif: aktif ? "1" : "0", nominalAnjuran: nominal,
    programKasId: programKasId, updatedAt: now, updatedBy: me.id,
    clientRef: ref || (row ? String(row.clientRef || "") : "") };
  if (row) updateRow_("JimpitanPengaturan", row.id, data);
  else append_("JimpitanPengaturan",
    Object.assign({ id: uid_() }, data));
  var program = programKasId ? programById_(programKasId) : null;
  audit_(me, "atur_jimpitan", programKasId,
    (aktif ? "aktif" : "nonaktif") + " anjuran " + nominal +
    (program ? " ke " + program.nama : ""));
  return { status: "ok", pengaturan: jimpitanPengaturanOut_(),
    message: (aktif ? "Jimpitan diaktifkan."
                    : "Jimpitan dimatikan.") + pesanKas };
}
function ketuaReguRow_(hari) {
  return rows_("KetuaRegu").filter(function (r) {
    return Number(r.hari) === Number(hari); })[0] || null;
}
function ketuaReguOut_() {
  var hasil = [];
  for (var hari = 1; hari <= 7; hari++) {
    var row = ketuaReguRow_(hari);
    var warga = row && row.ketuaWargaId
      ? wargaById_(row.ketuaWargaId) : null;
    hasil.push({ hari: hari, namaHari: NAMA_HARI[hari],
      ketuaWargaId: warga ? warga.id : "",
      ketuaNama: warga ? warga.nama : "",
      ketuaKkId: warga ? warga.kkId : "" });
  }
  return hasil;
}
function saveKetuaRegu_(req, me) {
  requireHak_(me, "kelola_ronda");
  var hari = Number(req.hari);
  if (!(hari >= 1 && hari <= 7) || Math.floor(hari) !== hari) {
    throw new Error("Hari ketua regu harus 1 (Senin) sampai 7 (Minggu)");
  }
  var ref = clientRef_(req);
  var row = ketuaReguRow_(hari);
  if (row && ref && String(row.clientRef || "") === ref) {
    return { status: "ok", duplikat: true, ketuaRegu: ketuaReguOut_() };
  }
  var ketuaWargaId = String(req.ketuaWargaId || "").trim();
  var warga = null;
  if (ketuaWargaId) {
    warga = wargaById_(ketuaWargaId);
    if (!warga || warga.status !== "aktif") {
      throw new Error("Ketua regu harus warga dengan akun aktif");
    }
    var regu = rondaReguRows_()[hari];
    var anggota = regu ? parseJsonArray_(regu.kkIds) : [];
    if (anggota.indexOf(warga.kkId) < 0) {
      throw new Error(warga.nama + " bukan anggota regu " +
        NAMA_HARI[hari] + "; ketua regu harus dari regu hari itu");
    }
  }
  if (row && String(row.ketuaWargaId || "") === ketuaWargaId) {
    return { status: "ok", duplikat: true, ketuaRegu: ketuaReguOut_() };
  }
  var now = nowIso_();
  var data = { hari: hari, ketuaWargaId: ketuaWargaId,
    ketuaNama: warga ? warga.nama : "", updatedAt: now,
    updatedBy: me.id,
    clientRef: ref || (row ? String(row.clientRef || "") : "") };
  if (row) updateRow_("KetuaRegu", row.id, data);
  else append_("KetuaRegu",
    Object.assign({ id: uid_(), createdAt: now }, data));
  audit_(me, "atur_ketua_regu", String(hari),
    NAMA_HARI[hari] + ": " + (warga ? warga.nama : "(dikosongkan)"));
  if (warga) {
    pushKe_([warga.id], me, "Anda ketua regu ronda",
      "Anda ditunjuk ketua regu ronda " + NAMA_HARI[hari] +
        ". Anda yang mencatat dan melaporkan jimpitan malam itu.",
      "ronda");
  } else if (row && row.ketuaWargaId) {
    pushKe_([row.ketuaWargaId], me, "Ketua regu ronda dilepas",
      "Anda tidak lagi ketua regu ronda " + NAMA_HARI[hari] + ".",
      "ronda");
  }
  return { status: "ok", ketuaRegu: ketuaReguOut_(),
    message: warga
      ? warga.nama + " menjadi ketua regu " + NAMA_HARI[hari] + "."
      : "Ketua regu " + NAMA_HARI[hari] + " dikosongkan." };
}
function rumahJimpitan_() {
  // Rumah yang didatangi = Data Warga (KK) aktif, urutan rute.
  return rows_("KK").filter(function (k) {
    return k.status === "aktif";
  }).sort(function (a, b) {
    var ra = num_(a.urutanRute) || 9999, rb = num_(b.urutanRute) || 9999;
    return ra - rb ||
      String(a.namaKepala).localeCompare(String(b.namaKepala));
  });
}
function jimpitanCatatanSesi_(sesiId) {
  return rows_("JimpitanCatatan").filter(function (c) {
    return c.sesiId === sesiId;
  }).sort(function (a, b) { return num_(a.urutan) - num_(b.urutan); });
}
function jimpitanSesiOut_(sesi, me, kkMap, programMap) {
  var catatan = jimpitanCatatanSesi_(sesi.id);
  var ketuaHariSesi = me
    ? ketuaReguRow_(Number(sesi.hari) || hariDariTanggal_(sesi.tanggal))
    : null;
  var bolehDetail = !me || punyaHak_(me, "kelola_kas") ||
    punyaHak_(me, "kelola_ronda") || sesi.ketuaWargaId === me.id ||
    (ketuaHariSesi && ketuaHariSesi.ketuaWargaId === me.id);
  function baris(c) {
    var kk = kkMap[c.kkId] || {};
    return { kkId: c.kkId, nama: kk.namaKepala || "",
      noRumah: String(kk.noRumah || ""), status: c.status,
      nominal: num_(c.nominal), keterangan: c.keterangan || "" };
  }
  var program = programMap[sesi.programKasId];
  return {
    id: sesi.id, tanggal: tglStr_(sesi.tanggal),
    hari: Number(sesi.hari) || hariDariTanggal_(sesi.tanggal),
    namaHari: NAMA_HARI[Number(sesi.hari) ||
      hariDariTanggal_(sesi.tanggal)],
    ketuaWargaId: sesi.ketuaWargaId || "",
    ketuaNama: sesi.ketuaNama || "",
    ketuaKkId: sesi.ketuaKkId || "",
    programKasId: sesi.programKasId || "",
    programKasNama: program ? program.nama : "",
    nominalAnjuran: num_(sesi.nominalAnjuran),
    total: num_(sesi.total),
    jumlahAda: num_(sesi.jumlahAda),
    jumlahKosong: num_(sesi.jumlahKosong),
    kosong: catatan.filter(function (c) {
      return c.status === "kosong"; }).map(baris),
    catatan: bolehDetail ? catatan.map(baris) : [],
    status: sesi.status,
    dikonfirmasiOleh: sesi.dikonfirmasiOleh || "",
    dikonfirmasiAt: sesi.dikonfirmasiAt || "",
    createdAt: sesi.createdAt, updatedAt: sesi.updatedAt
  };
}
function programKasPilihan_(me) {
  if (!punyaHak_(me, "kelola_ronda") && !punyaHak_(me, "kelola_kas")) {
    return [];
  }
  return rows_("ProgramIuran").filter(function (p) {
    return String(p.aktif) === "1";
  }).map(function (p) { return { id: p.id, nama: p.nama }; });
}
function jimpitanBootstrap_(me) {
  var pengaturan = jimpitanPengaturanOut_();
  var bolehAturPengaturan = punyaHak_(me, "kelola_ronda") ||
    punyaHak_(me, "kelola_kas");
  var bolehAturKetua = punyaHak_(me, "kelola_ronda");
  var ketuaRegu = ketuaReguOut_();
  var hariSaya = ketuaRegu.filter(function (k) {
    return k.ketuaWargaId === me.id; }).map(function (k) { return k.hari; });
  var hariIniJimp = hariDariTanggal_(tanggalHariIni_());
  var bolehLapor = bolehAturKetua ||
    hariSaya.indexOf(hariIniJimp) >= 0;
  var kkMap = kkMapSemua_(), programMap = {};
  rows_("ProgramIuran").forEach(function (p) { programMap[p.id] = p; });
  var sesiUrut = rows_("JimpitanSesi").filter(function (s) {
    // Draft hanya ketua sesi itu + pengurus; dilaporkan/selesai
    // transparan untuk semua warga aktif.
    return s.status !== "draft" || s.ketuaWargaId === me.id ||
      punyaHak_(me, "kelola_kas") || punyaHak_(me, "kelola_ronda");
  }).sort(function (a, b) {
    return tglStr_(b.tanggal).localeCompare(tglStr_(a.tanggal)) ||
      String(b.createdAt).localeCompare(String(a.createdAt));
  });
  var sesiMenungguJimp = sesiUrut.filter(function (s) {
    return s.status === "draft" || s.status === "dilaporkan"; });
  var sesi = sesiMenungguJimp.concat(sesiUrut.filter(function (s) {
    return sesiMenungguJimp.indexOf(s) < 0; }).slice(0, 60))
    .map(function (s) {
      return jimpitanSesiOut_(s, me, kkMap, programMap); });
  var menunggu = rows_("JimpitanSesi").filter(function (s) {
    if (s.status !== "dilaporkan") return false;
    if (punyaHak_(me, "kelola_kas") || punyaHak_(me, "kelola_ronda")) {
      return true;
    }
    return s.ketuaWargaId === me.id;
  }).length;
  var ketuaSesiBelumSelesai = sesiUrut.some(function (x) {
    return (x.status === "draft" || x.status === "dilaporkan") &&
      x.ketuaWargaId === me.id;
  });
  return {
    pengaturan: pengaturan,
    ketuaRegu: ketuaRegu,
    sesi: sesi,
    rumah: bolehLapor || bolehAturPengaturan || hariSaya.length > 0 ||
        ketuaSesiBelumSelesai
      ? rumahJimpitan_().map(function (k) {
          return { kkId: k.id, nama: k.namaKepala,
            noRumah: String(k.noRumah || ""),
            alamat: k.alamat || "", urutanRute: k.urutanRute || "" };
        }) : [],
    programKas: programKasPilihan_(me),
    // Pilihan ketua regu: akun aktif (hanya pengurus ronda yang
    // menerima daftarnya; array selalu ada agar UI stabil).
    akunAktif: bolehAturKetua
      ? rows_("Warga").filter(function (w) {
          return w.status === "aktif";
        }).map(function (w) {
          return { id: w.id, wargaId: w.id, nama: w.nama,
                   kkId: w.kkId }; })
      : [],
    tanggalHariIni: tanggalHariIni_(),
    hariSaya: hariSaya,
    bolehAtur: bolehAturPengaturan,
    bolehAturPengaturan: bolehAturPengaturan,
    bolehAturKetua: bolehAturKetua,
    bolehLapor: bolehLapor,
    bolehKonfirmasi: punyaHak_(me, "kelola_kas"),
    bolehPdf: punyaHak_(me, "kelola_kas") ||
      punyaHak_(me, "kelola_ronda"),
    menungguKonfirmasi: menunggu
  };
}
function saveJimpitanSesi_(req, me) {
  var tanggal = tglStr_(req.tanggal);
  if (!validTanggalKetat_(tanggal)) {
    throw new Error("Tanggal jimpitan tidak valid");
  }
  var hari = hariDariTanggal_(tanggal);
  var ref = clientRef_(req);
  if (ref) {
    var lamaRef = cariByClientRef_("JimpitanSesi", ref);
    if (lamaRef) {
      var kkMap0 = kkMapSemua_(), programMap0 = {};
      rows_("ProgramIuran").forEach(function (p) {
        programMap0[p.id] = p; });
      return { status: "ok", duplikat: true, id: lamaRef.id,
        sesi: jimpitanSesiOut_(lamaRef, me, kkMap0, programMap0),
        message: "Jimpitan tanggal ini sudah tersimpan sebelumnya." };
    }
  }
  var pengaturan = jimpitanPengaturanOut_();
  if (!pengaturan.aktif) {
    throw new Error("Jimpitan belum diaktifkan pengurus ronda/bendahara");
  }
  if (tanggal > tanggalHariIni_()) {
    throw new Error("Jimpitan tanggal mendatang belum bisa dicatat");
  }
  var program = programById_(pengaturan.programKasId);
  if (!program) {
    throw new Error("Program kas tujuan jimpitan belum diatur");
  }
  if (String(program.aktif) !== "1") {
    throw new Error("Program kas tujuan jimpitan sudah diarsipkan; " +
      "pengurus perlu memilih program kas aktif dulu");
  }
  var ketuaRow = ketuaReguRow_(hari);
  var ketuaId = ketuaRow ? String(ketuaRow.ketuaWargaId || "") : "";
  var existing = rows_("JimpitanSesi").filter(function (s) {
    return tglStr_(s.tanggal) === tanggal; })[0] || null;
  var sayaKetua = me.id === ketuaId ||
    (existing && existing.ketuaWargaId === me.id);
  if (!sayaKetua && !punyaHak_(me, "kelola_ronda")) {
    throw new Error("Hanya ketua regu " + NAMA_HARI[hari] +
      (ketuaId ? " (" + (wargaById_(ketuaId) || {}).nama + ")" : "") +
      " atau pengurus ronda yang bisa mencatat jimpitan tanggal ini");
  }
  var lapor = boolReq_(req.lapor, false);
  if (existing && existing.status === "selesai") {
    throw new Error("Jimpitan " + tanggal +
      " sudah dikonfirmasi bendahara dan tidak bisa diubah lagi");
  }
  if (existing && existing.status === "dilaporkan" && !lapor) {
    throw new Error("Jimpitan " + tanggal +
      " sudah dilaporkan ke bendahara; tidak bisa kembali jadi draft");
  }
  if (!Array.isArray(req.catatan)) {
    throw new Error("Catatan jimpitan per rumah wajib diisi");
  }
  if (lapor && !req.catatan.length && rumahJimpitan_().length) {
    throw new Error("Catatan jimpitan kosong; periksa daftar rumah " +
      "dulu sebelum melapor agar tidak semua tercatat kosong");
  }
  var rumah = rumahJimpitan_();
  var rumahMap = {};
  rumah.forEach(function (k) { rumahMap[k.id] = k; });
  var masukan = {};
  req.catatan.forEach(function (c) {
    var kkId = String((c && c.kkId) || "");
    if (!rumahMap[kkId]) {
      throw new Error("Rumah pada catatan jimpitan bukan Data Warga aktif: " +
        kkId);
    }
    if (masukan[kkId]) {
      throw new Error("Rumah " + rumahMap[kkId].namaKepala +
        " tercatat dua kali pada jimpitan ini");
    }
    var status = String((c && c.status) || "").trim().toLowerCase();
    if (status !== "ada" && status !== "kosong") {
      throw new Error("Status rumah " + rumahMap[kkId].namaKepala +
        " harus ada atau kosong");
    }
    var nominal = status === "kosong" ? 0
      : uang_(c.nominal === undefined ? 0 : c.nominal,
          "Nominal jimpitan " + rumahMap[kkId].namaKepala);
    masukan[kkId] = { kkId: kkId, status: status, nominal: nominal,
      keterangan: String((c && c.keterangan) || "").trim() };
  });
  // Rumah aktif yang tidak disebut dianggap kosong, agar daftar
  // kosong selalu lengkap menurut Data Warga aktif urutan rute.
  var catatan = rumah.map(function (k, i) {
    var c = masukan[k.id] || { kkId: k.id, status: "kosong",
      nominal: 0, keterangan: "" };
    c.urutan = i + 1;
    return c;
  });
  var total = catatan.reduce(function (a, c) {
    return a + c.nominal; }, 0);
  var jumlahAda = catatan.filter(function (c) {
    return c.status === "ada"; }).length;
  var jumlahKosong = catatan.length - jumlahAda;
  var statusBaru = lapor ? "dilaporkan" : "draft";
  // Pemegang uang: ketua regu hari itu; pengurus ronda yang mencatat
  // atas nama ketua tidak mengambil alih uangnya. Sesi lama
  // mempertahankan ketua semula.
  var ketua = existing
    ? { id: existing.ketuaWargaId, nama: existing.ketuaNama,
        kkId: existing.ketuaKkId }
    : (ketuaId && wargaById_(ketuaId)
        ? { id: ketuaId, nama: wargaById_(ketuaId).nama,
            kkId: wargaById_(ketuaId).kkId }
        : { id: me.id, nama: me.nama, kkId: me.kkId });
  var tandaTangan = JSON.stringify({ status: statusBaru,
    catatan: catatan.map(function (c) {
      return [c.kkId, c.status, c.nominal, c.keterangan]; }) });
  var kkMap = kkMapSemua_(), programMap = {};
  rows_("ProgramIuran").forEach(function (p) { programMap[p.id] = p; });
  if (existing) {
    var lamaCatatan = jimpitanCatatanSesi_(existing.id);
    var tandaLama = JSON.stringify({ status: existing.status,
      catatan: lamaCatatan.map(function (c) {
        return [c.kkId, c.status, num_(c.nominal),
                String(c.keterangan || "")]; }) });
    if (tandaLama === tandaTangan) {
      return { status: "ok", duplikat: true, id: existing.id,
        sesi: jimpitanSesiOut_(existing, me, kkMap, programMap),
        message: "Jimpitan tanggal ini tidak berubah." };
    }
  }
  var now = nowIso_();
  var sesiId = existing ? existing.id : uid_();
  var dataSesi = { tanggal: tanggal, hari: hari,
    ketuaWargaId: ketua.id, ketuaNama: ketua.nama,
    ketuaKkId: ketua.kkId, programKasId: program.id,
    nominalAnjuran: pengaturan.nominalAnjuran, total: total,
    jumlahAda: jumlahAda, jumlahKosong: jumlahKosong,
    status: statusBaru, updatedAt: now,
    clientRef: ref || (existing
      ? String(existing.clientRef || "") : "") };
  if (existing) {
    updateRow_("JimpitanSesi", sesiId, dataSesi);
    deleteRowsByIds_("JimpitanCatatan",
      jimpitanCatatanSesi_(sesiId).map(function (c) { return c.id; }));
  } else {
    append_("JimpitanSesi", Object.assign({ id: sesiId,
      dikonfirmasiOleh: "", dikonfirmasiAt: "", kasMutasiId: "",
      createdAt: now }, dataSesi));
  }
  appendMany_("JimpitanCatatan", catatan.map(function (c) {
    return { id: uid_(), sesiId: sesiId, kkId: c.kkId,
      status: c.status, nominal: c.nominal,
      keterangan: c.keterangan, urutan: c.urutan,
      createdAt: now, updatedAt: now };
  }));
  audit_(me, lapor ? "lapor_jimpitan" : "simpan_jimpitan", sesiId,
    tanggal + " total " + total + " ada " + jumlahAda +
    " kosong " + jumlahKosong + " ketua " + ketua.nama);
  if (lapor) {
    pushKe_(wargaAktifDenganHak_("kelola_kas"), me,
      "Jimpitan dilaporkan",
      "Jimpitan " + tanggal + " total Rp" + total +
        " menunggu konfirmasi bendahara.", "jimpitan");
  }
  var segar = rows_("JimpitanSesi").filter(function (s) {
    return s.id === sesiId; })[0];
  return { status: "ok", id: sesiId,
    sesi: jimpitanSesiOut_(segar, me, kkMap, programMap),
    message: lapor
      ? "Jimpitan dilaporkan. Uang dipegang ketua regu sampai " +
        "bendahara mengonfirmasi."
      : "Draft jimpitan tersimpan." };
}
function konfirmasiJimpitan_(req, me) {
  requireHak_(me, "kelola_kas");
  var id = String(req.id || req.sesiId || "");
  var sesi = rows_("JimpitanSesi").filter(function (s) {
    return s.id === id; })[0];
  if (!sesi) throw new Error("Sesi jimpitan tidak ditemukan");
  var kkMap = kkMapSemua_(), programMap = {};
  rows_("ProgramIuran").forEach(function (p) { programMap[p.id] = p; });
  if (sesi.status === "selesai") {
    return { status: "ok", duplikat: true, id: sesi.id,
      sesi: jimpitanSesiOut_(sesi, me, kkMap, programMap),
      message: "Jimpitan ini sudah dikonfirmasi sebelumnya " +
        "(tidak masuk kas dua kali)." };
  }
  if (sesi.status !== "dilaporkan") {
    throw new Error("Jimpitan ini masih draft, belum dilaporkan " +
      "ketua regu");
  }
  cekBukanKeputusanSendiri_(me, "kelola_kas", sesi.ketuaWargaId,
    null, null);
  var program = programById_(sesi.programKasId);
  if (!program) {
    throw new Error("Program kas tujuan jimpitan tidak ditemukan");
  }
  if (String(program.aktif) !== "1") {
    throw new Error("Program kas tujuan jimpitan sudah diarsipkan; " +
      "aktifkan lagi atau ganti tujuan jimpitan dulu");
  }
  var now = nowIso_(), kasMutasiId = "";
  if (num_(sesi.total) > 0) {
    kasMutasiId = kasMutasiAdd_(program.id, "pemasukan",
      num_(sesi.total),
      "Jimpitan ronda " + tglStr_(sesi.tanggal) + " dari ketua regu " +
        sesi.ketuaNama,
      "jimpitan", sesi.id, me, clientRef_(req));
  }
  updateRow_("JimpitanSesi", sesi.id, { status: "selesai",
    dikonfirmasiOleh: me.nama, dikonfirmasiAt: now,
    kasMutasiId: kasMutasiId, updatedAt: now });
  audit_(me, "konfirmasi_jimpitan", sesi.id,
    tglStr_(sesi.tanggal) + " " + num_(sesi.total) + " ke " +
    program.nama + " dari ketua " + sesi.ketuaNama);
  pushKe_([sesi.ketuaWargaId], me, "Jimpitan dikonfirmasi",
    "Jimpitan " + tglStr_(sesi.tanggal) +
      " sudah dikonfirmasi bendahara dan masuk kas " +
      program.nama + ".", "jimpitan");
  var segar = rows_("JimpitanSesi").filter(function (s) {
    return s.id === sesi.id; })[0];
  return { status: "ok", id: sesi.id,
    sesi: jimpitanSesiOut_(segar, me, kkMap, programMap),
    message: "Jimpitan dikonfirmasi dan masuk kas " + program.nama + "." };
}
function laporanJimpitanPdf_(req, me) {
  requireSalahSatuHak_(me, ["kelola_kas", "kelola_ronda"],
    "Hanya bendahara/pengurus ronda yang bisa melihat laporan jimpitan");
  var dari = String(req.dari || req.mulai || "").trim();
  var sampai = String(req.sampai || req.selesai || "").trim();
  if (dari && !validTanggalKetat_(dari)) {
    throw new Error("Tanggal dari laporan jimpitan tidak valid");
  }
  if (sampai && !validTanggalKetat_(sampai)) {
    throw new Error("Tanggal sampai laporan jimpitan tidak valid");
  }
  if (dari && sampai && dari > sampai) {
    throw new Error("Tanggal dari sesudah tanggal sampai");
  }
  var kkMap = kkMapSemua_(), programMap = {};
  rows_("ProgramIuran").forEach(function (p) { programMap[p.id] = p; });
  var sesi = rows_("JimpitanSesi").filter(function (s) {
    var tgl = tglStr_(s.tanggal);
    return s.status !== "draft" &&
      (!dari || tgl >= dari) && (!sampai || tgl <= sampai);
  }).sort(function (a, b) {
    return tglStr_(a.tanggal).localeCompare(tglStr_(b.tanggal));
  }).map(function (s) {
    return jimpitanSesiOut_(s, me, kkMap, programMap); });
  function jumlah(fn) {
    return sesi.reduce(function (a, s) { return a + fn(s); }, 0);
  }
  var totalPeriode = jumlah(function (s) { return s.total; });
  return { status: "ok", jenis: "jimpitan", wilayah: wilayah_(),
    periode: { dari: dari, sampai: sampai, mulai: dari,
               selesai: sampai },
    tanggalCetak: tanggalHariIni_(), sesi: sesi,
    total: totalPeriode, totalPeriode: totalPeriode,
    totalSelesai: jumlah(function (s) {
      return s.status === "selesai" ? s.total : 0; }),
    totalMenunggu: jumlah(function (s) {
      return s.status === "dilaporkan" ? s.total : 0; }),
    jumlahSesi: sesi.length,
    jumlahAda: jumlah(function (s) { return s.jumlahAda; }),
    jumlahKosong: jumlah(function (s) { return s.jumlahKosong; }),
    penandaTangan: penandaTangan_() };
}

/* ---- Pengganti jabatan ---- */
function jabatanRowById_(id) {
  return rows_("Jabatan").filter(function (j) {
    return j.id === id; })[0] || null;
}
function iniPenggantiKetuaRt_(x) {
  return namaJabatanKetua_(x.jabatanNama) ||
    (!!x.jabatanId && x.jabatanId === jabatanKetuaRt_());
}
// Siapa boleh memutuskan pengajuan pengganti:
// - Ketua RT: HANYA calon pengganti yang bisa menyetujui
//   (menerima jabatan); calon bisa menolak, pengaju bisa
//   membatalkan. Pengurus lain tidak bisa menyetujui pemindahan
//   Ketua RT (cegah kudeta), ketua pengaju tidak menyetujui
//   pengajuannya sendiri.
// - Jabatan biasa: Ketua RT/pengurus kelola_jabatan yang tidak
//   terlibat (pengaju/calon tidak memutuskan sendiri).
function bolehPutuskanPengganti_(x, me) {
  if (!me || x.status !== "pending") {
    return { setujui: false, tolak: false };
  }
  if (iniPenggantiKetuaRt_(x)) {
    return { setujui: x.penggantiWargaId === me.id,
             tolak: x.penggantiWargaId === me.id ||
                    x.pengajuWargaId === me.id };
  }
  var boleh = (isAdminUtama_(me) ||
      punyaHak_(me, "kelola_jabatan")) &&
    x.pengajuWargaId !== me.id && x.penggantiWargaId !== me.id;
  return { setujui: boleh, tolak: boleh };
}
function penggantiJabatanOut_(x, me) {
  var putusan = bolehPutuskanPengganti_(x, me);
  var bolehPutuskan = putusan.setujui || putusan.tolak;
  return { id: x.id, jabatanId: x.jabatanId,
    jabatanNama: x.jabatanNama || "",
    pengajuWargaId: x.pengajuWargaId,
    pengajuNama: x.pengajuNama || "",
    dariNama: x.pengajuNama || "",
    penggantiWargaId: x.penggantiWargaId,
    penggantiNama: x.penggantiNama || "",
    keNama: x.penggantiNama || "",
    alasan: x.alasan || "", status: x.status,
    catatanKeputusan: x.catatanKeputusan || "",
    catatan: x.catatanKeputusan || "",
    diputuskanOlehNama: x.diputuskanOlehNama || "",
    diputuskanAt: x.diputuskanAt || "",
    createdAt: x.createdAt, updatedAt: x.updatedAt,
    iniKetuaRt: iniPenggantiKetuaRt_(x),
    bolehSetujui: putusan.setujui, bolehTolak: putusan.tolak,
    bolehPutuskan: bolehPutuskan };
}
function penggantiJabatanUntuk_(me) {
  var bolehLihatSemua = isAdminUtama_(me) ||
    punyaHak_(me, "kelola_jabatan");
  var terlihat = rows_("PenggantiJabatan").filter(function (x) {
    return bolehLihatSemua || x.pengajuWargaId === me.id ||
      x.penggantiWargaId === me.id;
  }).sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
  // Semua yang pending selalu ikut; riwayat dibatasi 50 terbaru
  // agar pending lama tidak tenggelam di bawah riwayat.
  var daftar = terlihat.filter(function (x) {
      return x.status === "pending";
    }).concat(terlihat.filter(function (x) {
      return x.status !== "pending";
    }).slice(0, 50)).map(function (x) {
      return penggantiJabatanOut_(x, me); });
  var jabatan = listJabatan_();
  var idsSaya = parseJsonArray_(me.jabatanIds);
  // Semua jabatan yang dipegang, termasuk Ketua RT: semuanya
  // bisa diserahterimakan lewat menu pengganti.
  var jabatanSaya = jabatan.filter(function (j) {
      return idsSaya.indexOf(j.id) >= 0 &&
        (isAdminUtama_(me) || !namaJabatanKetua_(j.nama));
    }).map(function (j) { return { id: j.id, nama: j.nama }; });
  return {
    penggantiJabatan: daftar,
    bolehPutuskan: bolehLihatSemua,
    jabatanSaya: jabatanSaya,
    calonPengganti: jabatanSaya.length
      ? rows_("Warga").filter(function (w) {
          return w.status === "aktif" && w.id !== me.id &&
            String(w.isAdminUtama) !== "1";
        }).map(function (w) {
          return { id: w.id, nama: w.nama, kkId: w.kkId,
            jabatanIds: parseJsonArray_(w.jabatanIds) }; })
      : []
  };
}
function ajukanPenggantiJabatan_(req, me) {
  var ref = clientRef_(req);
  if (ref) {
    var lamaRef = cariByClientRef_("PenggantiJabatan", ref);
    if (lamaRef) {
      return { status: "ok", duplikat: true, id: lamaRef.id,
        penggantiJabatan: penggantiJabatanOut_(lamaRef, me),
        message: "Pengajuan pengganti jabatan sudah terkirim." };
    }
  }
  var jabatan = jabatanRowById_(String(req.jabatanId || ""));
  if (!jabatan || String(jabatan.aktif) !== "1") {
    throw new Error("Jabatan tidak ditemukan");
  }
  var iniKetua = namaJabatanKetua_(jabatan.nama);
  if (iniKetua && !isAdminUtama_(me)) {
    throw new Error("Hanya Ketua RT yang bisa mengajukan " +
      "pengganti Ketua RT");
  }
  if (parseJsonArray_(me.jabatanIds).indexOf(jabatan.id) < 0) {
    throw new Error("Hanya pemegang jabatan " + jabatan.nama +
      " yang bisa mengajukan penggantinya");
  }
  var pengganti = wargaById_(String(req.penggantiWargaId || ""));
  if (!pengganti || pengganti.status !== "aktif") {
    throw new Error("Pengganti harus warga dengan akun aktif");
  }
  if (pengganti.id === me.id) {
    throw new Error("Pengganti tidak boleh diri sendiri");
  }
  if (!iniKetua && String(pengganti.isAdminUtama) === "1") {
    throw new Error("Ketua RT tidak bisa menjadi calon " +
      "pengganti jabatan biasa");
  }
  if (parseJsonArray_(pengganti.jabatanIds).indexOf(jabatan.id) >= 0) {
    throw new Error(pengganti.nama + " sudah memegang jabatan " +
      jabatan.nama);
  }
  var alasan = String(req.alasan || "").trim();
  if (!alasan) throw new Error("Alasan penggantian wajib diisi");
  var pending = rows_("PenggantiJabatan").filter(function (x) {
    return x.status === "pending" && x.jabatanId === jabatan.id &&
      x.pengajuWargaId === me.id;
  })[0];
  if (pending) {
    throw new Error("Sudah ada pengajuan pengganti " + jabatan.nama +
      " yang menunggu keputusan (calon: " + pending.penggantiNama +
      "). Tunggu keputusan dulu.");
  }
  var now = nowIso_(), id = uid_();
  var row = { id: id, jabatanId: jabatan.id,
    jabatanNama: jabatan.nama, pengajuWargaId: me.id,
    pengajuNama: me.nama, penggantiWargaId: pengganti.id,
    penggantiNama: pengganti.nama, alasan: alasan,
    status: "pending", catatanKeputusan: "", diputuskanOleh: "",
    diputuskanOlehNama: "", diputuskanAt: "", createdAt: now,
    updatedAt: now, clientRef: ref, keputusanClientRef: "" };
  append_("PenggantiJabatan", row);
  audit_(me, "ajukan_pengganti_jabatan", id,
    jabatan.nama + " -> " + pengganti.nama + ": " + alasan);
  if (iniKetua) {
    pushKe_([pengganti.id], me,
      "Serah terima Ketua RT",
      me.nama + " mengajukan Anda menjadi Ketua RT. Buka menu " +
        "Jabatan untuk menerima atau menolak; jabatan berpindah " +
        "hanya bila Anda menyetujui.", "pengganti_jabatan");
  } else {
    pushKe_(wargaAktifDenganHak_("kelola_jabatan")
      .concat([pengganti.id]), me,
      "Pengajuan pengganti jabatan",
      me.nama + " mengajukan " + pengganti.nama + " menggantikan " +
        jabatan.nama + ".", "pengganti_jabatan");
  }
  return { status: "ok", id: id,
    penggantiJabatan: penggantiJabatanOut_(row, me),
    message: iniKetua
      ? "Pengajuan serah terima Ketua RT terkirim, menunggu " +
        "persetujuan " + pengganti.nama + "."
      : "Pengajuan terkirim, menunggu keputusan Ketua RT/" +
        "pengurus jabatan." };
}
function penghalangPengganti_(pengaju, jabatanId) {
  // Uang yang masih dipegang pengaju harus beres dulu sebelum
  // jabatan berpindah, agar tidak ada uang tanpa penanggung jawab.
  var penghalang = [];
  var serah = rows_("SerahTerima").filter(function (x) {
    return x.petugasId === pengaju.id && x.status === "menunggu"; });
  if (serah.length) {
    penghalang.push({ jenis: "serah_terima", jumlah: serah.length,
      total: serah.reduce(function (a, x) {
        return a + num_(x.jumlah); }, 0),
      keterangan: serah.length + " serah terima tunai menunggu " +
        "konfirmasi bendahara" });
  }
  var jimpitan = rows_("JimpitanSesi").filter(function (x) {
    return x.ketuaWargaId === pengaju.id &&
      x.status === "dilaporkan"; });
  if (jimpitan.length) {
    penghalang.push({ jenis: "jimpitan", jumlah: jimpitan.length,
      total: jimpitan.reduce(function (a, x) {
        return a + num_(x.total); }, 0),
      keterangan: jimpitan.length + " jimpitan dilaporkan belum " +
        "dikonfirmasi bendahara" });
  }
  // Tunai yang dicatat bendahara (kelola_kas) sudah masuk kas,
  // bukan uang di tangan pribadi; yang menghalangi hanya tunai
  // petugas yang belum diserahterimakan.
  if (!canKas_(pengaju)) {
    var tunai = rows_("Pembayaran").filter(function (p) {
      return p.dicatatOlehId === pengaju.id &&
        p.metodeJenis === "tunai" && p.status === "tercatat" &&
        !p.serahTerimaId; });
    if (tunai.length) {
      penghalang.push({ jenis: "tunai_belum_serah_terima",
        jumlah: tunai.length,
        total: tunai.reduce(function (a, p) {
          return a + num_(p.jumlah); }, 0),
        keterangan: tunai.length + " pembayaran tunai belum " +
          "diserahterimakan ke bendahara" });
    }
  }
  // Tabungan: menghalangi bila pengaju akan KEHILANGAN hak
  // kelola_tabungan dan masih ada pengajuan menunggu.
  var hakSekarang = hakAksesWarga_(pengaju);
  if (hakSekarang.indexOf("kelola_tabungan") >= 0 &&
      !isAdminUtama_(pengaju)) {
    var sisaIds = parseJsonArray_(pengaju.jabatanIds)
      .filter(function (id) { return id !== jabatanId; });
    var masihBisa = listJabatan_().some(function (j) {
      return sisaIds.indexOf(j.id) >= 0 &&
        j.hakAkses.indexOf("kelola_tabungan") >= 0; });
    if (!masihBisa) {
      var menunggu = rows_("TransaksiTabungan").filter(function (t) {
        return t.status === "menunggu_verifikasi" ||
          t.status === "menunggu_persetujuan"; });
      if (menunggu.length) {
        penghalang.push({ jenis: "tabungan_menunggu",
          jumlah: menunggu.length, total: 0,
          keterangan: menunggu.length + " pengajuan tabungan " +
            "menunggu diperiksa/disetujui" });
      }
    }
  }
  return penghalang;
}
function putuskanPenggantiJabatan_(req, me) {
  var id = String(req.id || "");
  var x = rows_("PenggantiJabatan").filter(function (r) {
    return r.id === id; })[0];
  if (!x) throw new Error("Pengajuan pengganti jabatan tidak ditemukan");
  var ref = clientRef_(req);
  if (ref && String(x.keputusanClientRef || "") === ref) {
    return { status: "ok", duplikat: true, id: x.id,
      penggantiJabatan: penggantiJabatanOut_(x, me) };
  }
  var setujui = boolReq_(req.setujui, false);
  if (x.status !== "pending") {
    if ((x.status === "disetujui" && setujui) ||
        (x.status === "ditolak" && !setujui)) {
      return { status: "ok", duplikat: true, id: x.id,
        penggantiJabatan: penggantiJabatanOut_(x, me) };
    }
    throw new Error("Pengajuan ini sudah diputuskan (" + x.status + ")");
  }
  var iniKetua = iniPenggantiKetuaRt_(x);
  var putusan = bolehPutuskanPengganti_(x, me);
  if (iniKetua) {
    if (setujui && !putusan.setujui) {
      throw new Error("Hanya calon pengganti yang bisa " +
        "menyetujui serah terima Ketua RT");
    }
    if (!setujui && !putusan.tolak) {
      throw new Error("Hanya calon pengganti atau Ketua RT " +
        "pengaju yang bisa menolak/membatalkan pengajuan ini");
    }
  } else {
    requireSalahSatuHak_(me, ["kelola_jabatan"],
      "Hanya Ketua RT/pengurus jabatan yang bisa memutuskan " +
      "pengganti jabatan");
    if (!putusan.setujui) {
      throw new Error("Anda tidak bisa memutuskan pengajuan " +
        "pengganti jabatan yang melibatkan diri Anda sendiri; " +
        "minta Ketua RT/pengurus jabatan lain memutuskan");
    }
  }
  var catatan = String(req.catatan || req.catatanKeputusan || "")
    .trim();
  if (!setujui && !catatan) {
    throw new Error("Alasan penolakan pengganti wajib diisi");
  }
  var now = nowIso_();
  if (setujui) {
    var pengaju = wargaById_(x.pengajuWargaId);
    var pengganti = wargaById_(x.penggantiWargaId);
    var jabatan = jabatanRowById_(x.jabatanId);
    if (!pengaju || !pengganti || !jabatan) {
      throw new Error("Data pengaju/pengganti/jabatan tidak ditemukan");
    }
    if (parseJsonArray_(pengaju.jabatanIds).indexOf(jabatan.id) < 0) {
      throw new Error(pengaju.nama + " sudah tidak memegang jabatan " +
        jabatan.nama + "; pengajuan tidak bisa disetujui");
    }
    if (pengganti.status !== "aktif") {
      throw new Error("Akun pengganti " + pengganti.nama +
        " sudah tidak aktif");
    }
    if (parseJsonArray_(pengganti.jabatanIds)
        .indexOf(jabatan.id) >= 0) {
      throw new Error(pengganti.nama + " sudah memegang jabatan " +
        jabatan.nama);
    }
    // Ketua RT: pengajuan menunggu tidak menghalangi karena
    // ketua baru mewarisi hak penuh untuk menyelesaikannya;
    // catatan uang atas nama ketua lama tetap atas namanya.
    var penghalang = iniKetua ? []
      : penghalangPengganti_(pengaju, jabatan.id);
    if (penghalang.length) {
      var err = new Error("Belum bisa disetujui: " + pengaju.nama +
        " masih memegang uang/tugas — " +
        penghalang.map(function (p) {
          return p.keterangan +
            (p.total ? " (Rp" + p.total + ")" : ""); }).join("; ") +
        ". Selesaikan dulu, lalu putuskan lagi.");
      err.code = "PENGGANTI_TERHALANG";
      err.penghalang = penghalang;
      throw err;
    }
    var patchPengaju = { jabatanIds: JSON.stringify(
      parseJsonArray_(pengaju.jabatanIds).filter(function (j) {
        return j !== jabatan.id; })) };
    var patchPengganti = { jabatanIds: JSON.stringify(
      parseJsonArray_(pengganti.jabatanIds).concat([jabatan.id])) };
    if (iniKetua) {
      // Status admin utama ikut berpindah mengikuti jabatan;
      // jabatan lain kedua pihak tetap melekat.
      patchPengaju.isAdminUtama = "0";
      patchPengganti.isAdminUtama = "1";
    }
    updateRow_("Warga", pengaju.id, patchPengaju);
    updateRow_("Warga", pengganti.id, patchPengganti);
    delete HAK_CACHE[pengaju.id];
    delete HAK_CACHE[pengganti.id];
    if (iniKetua) {
      // Sesi kedua pihak dicabut agar hak segar saat login lagi.
      cabutSesiWarga_(pengaju.id, "");
      cabutSesiWarga_(pengganti.id, "");
    }
  }
  updateRow_("PenggantiJabatan", x.id, {
    status: setujui ? "disetujui" : "ditolak",
    catatanKeputusan: catatan, diputuskanOleh: me.id,
    diputuskanOlehNama: me.nama, diputuskanAt: now, updatedAt: now,
    keputusanClientRef: ref || String(x.keputusanClientRef || "") });
  audit_(me, iniKetua && setujui ? "serah_terima_ketua_rt"
                     : setujui ? "setujui_pengganti_jabatan"
                     : "tolak_pengganti_jabatan", x.id,
    x.jabatanNama + ": " + x.pengajuNama + " -> " +
    x.penggantiNama + (catatan ? " (" + catatan + ")" : ""));
  pushKe_([x.pengajuWargaId, x.penggantiWargaId], me,
    iniKetua ? "Serah terima Ketua RT"
             : "Keputusan pengganti jabatan",
    iniKetua && setujui
      ? "Ketua RT kini dipegang " + x.penggantiNama +
        " beserta hak penuh pengurus server. Silakan login lagi."
      : "Pengajuan " + x.jabatanNama + " " +
        (setujui ? "disetujui. Jabatan kini dipegang " +
          x.penggantiNama + "." : "ditolak."), "pengganti_jabatan");
  var segar = rows_("PenggantiJabatan").filter(function (r) {
    return r.id === x.id; })[0];
  return { status: "ok", id: x.id,
    penggantiJabatan: penggantiJabatanOut_(segar, me),
    message: iniKetua && setujui
      ? "Ketua RT kini dipegang " + x.penggantiNama +
        " beserta hak penuh pengurus server. Sesi kedua pihak " +
        "dicabut; silakan login lagi."
      : setujui
      ? "Jabatan " + x.jabatanNama + " kini dipegang " +
        x.penggantiNama + "."
      : "Pengajuan pengganti jabatan ditolak." };
}

/* ---- Bayar pertemuan (semua tagihan satu KK lintas program) ---- */
function programTugasSaya_(me) {
  return rows_("ProgramIuran").filter(function (p) {
    return isPetugas_(me, p); });
}
function requireKasAtauPetugasProgramApaPun_(me) {
  if (!canKas_(me) && !programTugasSaya_(me).length) {
    throw new Error("Hanya bendahara/petugas program yang bisa " +
      "membuka pembayaran pertemuan");
  }
}
function kkDariReqPertemuan_(req) {
  var payload = String(req.qrPayload || "").trim();
  var kkQr = payload ? kkDariQr_(payload) : null;
  var kk = req.kkId ? kkById_(String(req.kkId)) : kkQr;
  if (req.kkId && !kk) throw new Error("KK tidak ditemukan");
  if (kkQr && kk && kkQr.id !== kk.id) {
    throw new Error("Kartu QR milik " + kkQr.namaKepala +
      ", bukan KK yang dipilih. Dibatalkan agar tidak salah orang.");
  }
  return { kk: kk, sumber: kkQr ? "qr" : "manual" };
}
function tagihanBelumLunasKK_(me, kkId) {
  var ctx = kasCtx_();
  return rows_("Tagihan").filter(function (t) {
    if (t.kkId !== kkId) return false;
    if (t.status !== "belum" && t.status !== "sebagian") return false;
    if (num_(t.nominal) - num_(t.terbayar) <= 0) return false;
    var program = ctx.programMap[t.programId];
    if (!program) return false;
    return canKas_(me) || isPetugas_(me, program);
  }).sort(function (a, b) {
    return String(a.periodeKey).localeCompare(String(b.periodeKey)) ||
      String(a.createdAt).localeCompare(String(b.createdAt));
  }).map(function (t) {
    var o = tagihanOut_(t, ctx);
    return { id: o.id, programId: o.programId,
      programNama: o.programNama, kkId: o.kkId,
      periodeKey: o.periodeKey, labelPeriode: o.labelPeriode,
      nominal: o.nominal, terbayar: o.terbayar, sisa: o.sisa,
      sisaTagihan: o.sisa,
      status: o.status, jatuhTempo: o.jatuhTempo };
  });
}
function metodePertemuan_(me, tagihan) {
  var programIds = {};
  (tagihan || []).forEach(function (t) {
    programIds[t.programId] = true; });
  var metodeMap = {};
  rows_("ProgramIuran").forEach(function (p) {
    if (Object.keys(programIds).length && !programIds[p.id]) return;
    metodeAktifProgram_(p).forEach(function (m) {
      metodeMap[m.id] = m; });
  });
  return Object.keys(metodeMap).map(function (id) {
    return metodeOut_(metodeMap[id]);
  }).sort(function (a, b) {
    return String(a.jenis).localeCompare(String(b.jenis)); });
}
function tagihanWarga_(req, me) {
  requireKasAtauPetugasProgramApaPun_(me);
  var dipilih = kkDariReqPertemuan_(req);
  if (!dipilih.kk) {
    throw new Error("Pilih warga atau pindai Kartu QR KK dulu");
  }
  // Tagihan periode berjalan dibuat dulu (aksi ini terkunci lock)
  // agar pertemuan tidak melewatkan tagihan bulan ini.
  ensureTagihanBerjalan_(me);
  var tagihan = tagihanBelumLunasKK_(me, dipilih.kk.id);
  var kkOut = { id: dipilih.kk.id, kkId: dipilih.kk.id,
    nama: dipilih.kk.namaKepala, namaKepala: dipilih.kk.namaKepala,
    noRumah: String(dipilih.kk.noRumah || ""),
    alamat: dipilih.kk.alamat || "" };
  return { status: "ok", kk: kkOut, warga: kkOut,
    tagihan: tagihan,
    totalSisa: tagihan.reduce(function (a, t) {
      return a + t.sisa; }, 0),
    metode: metodePertemuan_(me, tagihan) };
}
function bayarPertemuan_(req, me) {
  requireKasAtauPetugasProgramApaPun_(me);
  var ref = clientRef_(req);
  if (ref) {
    var lama = rows_("Pembayaran").filter(function (p) {
      return String(p.clientRef || "").indexOf(ref + ":") === 0; });
    if (lama.length) {
      var ctxDup = kasCtx_();
      return { status: "ok", duplikat: true,
        total: lama.reduce(function (a, p) {
          return a + num_(p.jumlah); }, 0),
        pembayaran: lama.map(function (p) {
          return pembayaranOut_(p, ctxDup); }),
        tagihan: tagihanBelumLunasKK_(me, lama[0].kkId),
        message: "Pembayaran pertemuan ini sudah tercatat " +
          "sebelumnya (tidak didobel)." };
    }
  }
  if (!Array.isArray(req.items) || !req.items.length) {
    throw new Error("Pilih minimal satu tagihan yang dibayar");
  }
  // --- Validasi SEMUA dulu; belum ada yang ditulis di tahap ini. ---
  var dipilih = kkDariReqPertemuan_(req);
  var tagihanMap = {};
  rows_("Tagihan").forEach(function (t) { tagihanMap[t.id] = t; });
  var gabung = {}, urutanItem = [];
  req.items.forEach(function (it) {
    var tagihanId = String((it && it.tagihanId) || "");
    var nominal = Math.round(num_(
      it && it.nominal !== undefined ? it.nominal
        : it && it.jumlah));
    if (!gabung[tagihanId]) {
      gabung[tagihanId] = { tagihanId: tagihanId, nominal: 0 };
      urutanItem.push(tagihanId);
    }
    gabung[tagihanId].nominal += nominal;
  });
  var metode = null;
  if (req.metodeId) metode = metodeById_(String(req.metodeId));
  else if (req.metodeJenis) {
    metode = rows_("MetodePembayaran").filter(function (m) {
      return String(m.jenis) === String(req.metodeJenis) &&
        String(m.aktif) === "1";
    }).sort(function (a, b) {
      return num_(a.urutan) - num_(b.urutan); })[0] || null;
  }
  if (!metode || String(metode.aktif) !== "1" ||
      (String(metode.jenis) !== "tunai" &&
       String(metode.jenis) !== "transfer")) {
    throw new Error("Metode pembayaran pertemuan harus Tunai atau " +
      "Transfer yang aktif di RT ini");
  }
  var rencana = urutanItem.map(function (tagihanId) {
    var item = gabung[tagihanId];
    var tagihan = tagihanMap[tagihanId];
    if (!tagihan) throw new Error("Tagihan tidak ditemukan: " + tagihanId);
    if (dipilih.kk && tagihan.kkId !== dipilih.kk.id) {
      throw new Error("Tagihan program " +
        ((programById_(tagihan.programId) || {}).nama || "") +
        " bukan milik KK yang dipilih");
    }
    var program = programById_(tagihan.programId);
    if (!program) throw new Error("Program tagihan tidak ditemukan");
    if (!canKas_(me) && !isPetugas_(me, program)) {
      throw new Error("Anda bukan bendahara/petugas program " +
        program.nama + "; tagihan program itu tidak bisa dibayar " +
        "lewat Anda");
    }
    var bolehMetode = metodeAktifProgram_(program).some(function (m) {
      return m.id === metode.id; });
    if (!bolehMetode) {
      throw new Error("Metode " + metode.nama +
        " tidak disediakan untuk jenis iuran " + program.nama);
    }
    var sisa = num_(tagihan.nominal) - num_(tagihan.terbayar);
    if (!(item.nominal > 0)) {
      throw new Error("Nominal bayar program " + program.nama +
        " harus lebih dari 0");
    }
    if (item.nominal > sisa) {
      throw new Error("Nominal bayar program " + program.nama +
        " melebihi sisa tagihan (" + sisa + ")");
    }
    return { tagihan: tagihan, program: program,
             nominal: item.nominal };
  });
  var kkId = dipilih.kk ? dipilih.kk.id : rencana[0].tagihan.kkId;
  if (rencana.some(function (r) { return r.tagihan.kkId !== kkId; })) {
    throw new Error("Semua tagihan pertemuan harus milik KK yang sama");
  }
  var kk = kkById_(kkId);
  // --- Semua valid: tulis pembayaran + tagihan + kas per program.
  // Transfer dicatat pengurus di pertemuan = uang diterima (lunas).
  // Tunai petugas bukan bendahara masuk serah terima seperti
  // bayarTagihan existing (kas saat bendahara konfirmasi). ---
  var buktiRef = String(req.buktiRef || req.referensi || "").trim();
  var hasil = rencana.map(function (r) {
    return buatPembayaran_(me, r.tagihan, r.nominal, metode,
      "tercatat", buktiRef,
      String(req.keterangan || "Bayar pertemuan"),
      ref ? ref + ":" + r.tagihan.id : "", dipilih.sumber);
  });
  var total = hasil.reduce(function (a, p) {
    return a + num_(p.jumlah); }, 0);
  pushKe_(wargaAktifDariKK_([kkId]), me,
    "Pembayaran iuran tercatat",
    "Pembayaran iuran Anda di pertemuan sudah tercatat. " +
      "Terima kasih.", "kas");
  audit_(me, "bayar_pertemuan", kkId,
    "sumber:" + dipilih.sumber + " " + hasil.length +
    " tagihan, total " + total + " via " + metode.nama);
  var ctx = kasCtx_();
  var kkHasil = { id: kkId, kkId: kkId,
    nama: kk ? kk.namaKepala : "",
    namaKepala: kk ? kk.namaKepala : "",
    noRumah: kk ? String(kk.noRumah || "") : "" };
  return { status: "ok", total: total, kk: kkHasil, warga: kkHasil,
    pembayaran: hasil.map(function (p) {
      return pembayaranOut_(p, ctx); }),
    tagihan: tagihanBelumLunasKK_(me, kkId),
    message: "Pembayaran pertemuan tercatat. Terima kasih." };
}

/* ---- Pencocokan tabungan ---- */
function pencocokanPerProgram_() {
  var totalPerProgram = {};
  rows_("TransaksiTabungan").forEach(function (t) {
    if (t.status !== "tercatat") return;
    totalPerProgram[t.programId] =
      (totalPerProgram[t.programId] || 0) + num_(t.jumlah);
  });
  return rows_("ProgramTabungan").filter(function (p) {
    return String(p.aktif) === "1" ||
      (totalPerProgram[p.id] || 0) !== 0;
  }).map(function (p) {
    return { programId: p.id, nama: p.nama,
      totalNasabah: totalPerProgram[p.id] || 0 };
  });
}
function pencocokanOut_(x) {
  if (!x) return null;
  var perProgram = [];
  try { perProgram = JSON.parse(x.perProgramJson || "[]"); }
  catch (e) { perProgram = []; }
  return { id: x.id, tanggal: tglStr_(x.tanggal),
    tunai: num_(x.tunai), rekening: num_(x.rekening),
    dipegang: num_(x.dipegang), totalNasabah: num_(x.totalNasabah),
    selisih: num_(x.selisih), status: x.status,
    catatan: x.catatan || "", pemeriksaId: x.pemeriksaId || "",
    pemeriksaNama: x.pemeriksaNama || "",
    perProgram: Array.isArray(perProgram) ? perProgram : [],
    createdAt: x.createdAt };
}
function pencocokanRowsUrut_() {
  // Balik dulu: createdAt sama (detik yang sama) -> baris yang
  // paling akhir ditambahkan dianggap paling baru.
  return rows_("PencocokanTabungan").slice().reverse()
    .sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
}
function pencocokanTabunganBootstrap_() {
  var perProgram = pencocokanPerProgram_();
  var riwayat = pencocokanRowsUrut_();
  return {
    perProgram: perProgram,
    totalNasabah: perProgram.reduce(function (a, p) {
      return a + p.totalNasabah; }, 0),
    terakhir: riwayat.length ? pencocokanOut_(riwayat[0]) : null,
    riwayat: riwayat.slice(0, 20).map(pencocokanOut_)
  };
}
function pencocokanUntukLaporan_(rentang) {
  var riwayat = pencocokanRowsUrut_();
  return {
    terakhir: riwayat.length ? pencocokanOut_(riwayat[0]) : null,
    riwayat: riwayat.filter(function (x) {
      return dalamPeriode_(tglStr_(x.tanggal), rentang);
    }).map(pencocokanOut_)
  };
}
function savePencocokanTabungan_(req, me) {
  requireHak_(me, "kelola_tabungan");
  var ref = clientRef_(req);
  if (ref) {
    var lamaRef = cariByClientRef_("PencocokanTabungan", ref);
    if (lamaRef) {
      return { status: "ok", duplikat: true, id: lamaRef.id,
        pencocokan: pencocokanOut_(lamaRef) };
    }
  }
  var tunai = uangNonNegatif_(req.tunai, "Uang tunai dipegang");
  var rekening = uangNonNegatif_(req.rekening, "Saldo rekening");
  var perProgram = pencocokanPerProgram_();
  var totalNasabah = perProgram.reduce(function (a, p) {
    return a + p.totalNasabah; }, 0);
  var dipegang = tunai + rekening;
  var selisih = dipegang - totalNasabah;
  var now = nowIso_(), id = uid_();
  var row = { id: id, tanggal: tanggalHariIni_(), tunai: tunai,
    rekening: rekening, dipegang: dipegang,
    totalNasabah: totalNasabah, selisih: selisih,
    status: selisih === 0 ? "cocok" : "selisih",
    catatan: String(req.catatan || "").trim(),
    pemeriksaId: me.id, pemeriksaNama: me.nama,
    perProgramJson: JSON.stringify(perProgram),
    createdAt: now, updatedAt: now, clientRef: ref };
  append_("PencocokanTabungan", row);
  audit_(me, "pencocokan_tabungan", id,
    "dipegang " + dipegang + " saldo tabungan warga " + totalNasabah +
    " selisih " + selisih);
  if (selisih !== 0) {
    pushKe_(wargaAktifDenganHak_("kelola_tabungan"), me,
      "Pencocokan tabungan ada selisih",
      "Pencocokan dana tabungan menemukan selisih. Periksa menu " +
        "Tabungan.", "tabungan");
  }
  return { status: "ok", id: id, pencocokan: pencocokanOut_(row),
    perProgram: perProgram, totalNasabah: totalNasabah,
    message: selisih === 0
      ? "Cocok: uang dipegang sama dengan total saldo tabungan warga."
      : "Selisih Rp" + selisih + " dari total saldo tabungan warga. " +
        "Periksa lagi tunai/rekening dan catat di catatan." };
}

/* ---- Laporan lingkungan ---- */
function canLaporan_(me) { return punyaHak_(me, "kelola_laporan"); }
function kategoriLaporanOut_(k) {
  return { id: k.id, nama: k.nama,
    aktif: String(k.aktif) === "1", urutan: num_(k.urutan) };
}
function saveKategoriLaporan_(req, me) {
  requireHak_(me, "kelola_laporan");
  var ref = clientRef_(req), existing = null;
  if (req.id) {
    existing = rows_("KategoriLaporan").filter(function (k) {
      return k.id === req.id; })[0] || null;
    if (!existing) throw new Error("Kategori laporan tidak ditemukan");
    if (ref && String(existing.clientRef || "") === ref) {
      return { status: "ok", duplikat: true, id: existing.id,
        kategori: kategoriLaporanOut_(existing) };
    }
  } else if (ref) {
    var lamaRef = cariByClientRef_("KategoriLaporan", ref);
    if (lamaRef) {
      return { status: "ok", duplikat: true, id: lamaRef.id,
        kategori: kategoriLaporanOut_(lamaRef) };
    }
  }
  var nama = String(req.nama || "").trim();
  if (!nama) throw new Error("Nama kategori laporan wajib diisi");
  var dobel = rows_("KategoriLaporan").some(function (k) {
    return (!existing || k.id !== existing.id) &&
      String(k.nama).trim().toLowerCase() === nama.toLowerCase();
  });
  if (dobel) throw new Error("Kategori " + nama + " sudah ada");
  var aktif = req.aktif === undefined
    ? (existing ? String(existing.aktif) : "1")
    : (boolReq_(req.aktif, false) ? "1" : "0");
  var urutan = req.urutan !== undefined ? num_(req.urutan)
    : (existing ? num_(existing.urutan)
      : rows_("KategoriLaporan").reduce(function (a, k) {
          return Math.max(a, num_(k.urutan)); }, 0) + 1);
  var now = nowIso_();
  var data = { nama: nama, aktif: aktif, urutan: urutan,
    updatedAt: now,
    clientRef: ref || (existing
      ? String(existing.clientRef || "") : "") };
  var id = existing ? existing.id : uid_();
  if (existing) updateRow_("KategoriLaporan", id, data);
  else append_("KategoriLaporan",
    Object.assign({ id: id, createdAt: now }, data));
  audit_(me, existing ? "ubah_kategori_laporan"
                      : "tambah_kategori_laporan", id, nama);
  var segar = rows_("KategoriLaporan").filter(function (k) {
    return k.id === id; })[0];
  return { status: "ok", id: id,
    kategori: kategoriLaporanOut_(segar) };
}
function statusLaporanNormal_(status) {
  // UI memakai baru/diproses/selesai/ditolak; diterima/ditangani
  // adalah alias lama yang digabung menjadi diproses.
  status = String(status || "").trim().toLowerCase();
  if (status === "diterima" || status === "ditangani") {
    return "diproses";
  }
  return status;
}
function laporanLingkunganOut_(x, me, kategoriMap, kegiatanMap,
                               fotoProfilMap) {
  var kategori = kategoriMap[x.kategoriId];
  var kegiatan = x.kegiatanId ? kegiatanMap[x.kegiatanId] : null;
  var bolehNama = canLaporan_(me) || x.pelaporWargaId === me.id;
  return { id: x.id, kategoriId: x.kategoriId,
    kategoriNama: kategori ? kategori.nama : "",
    lokasi: x.lokasi || "", keterangan: x.keterangan || "",
    mendesak: String(x.mendesak) === "1",
    status: statusLaporanNormal_(x.status),
    catatanStatus: x.catatanStatus || "",
    fotoUrl: x.fotoUrl || "",
    fotoThumbnailUrl: x.fotoThumbnailUrl || "",
    fotoSesudahUrl: x.fotoSesudahUrl || "",
    fotoSesudahThumbnailUrl: x.fotoSesudahThumbnailUrl || "",
    kegiatanId: x.kegiatanId || "",
    kegiatanJudul: kegiatan ? kegiatan.judul : "",
    // Privasi pelapor ditegakkan server: selain pengurus laporan
    // dan pelapor sendiri, nama tidak dikirim sama sekali.
    pelaporNama: bolehNama ? (x.pelaporNama || "") : "",
    // Foto profil pelapor hanya bila namanya boleh tampil.
    pelaporFotoUrl: bolehNama && fotoProfilMap
      ? (fotoProfilMap[x.pelaporWargaId] || "") : "",
    pelaporId: bolehNama ? (x.pelaporWargaId || "") : "",
    pelaporSampulUrl: bolehNama && fotoSampulMap_
      ? (fotoSampulMap_[x.pelaporWargaId] || "") : "",
    punyaSaya: x.pelaporWargaId === me.id,
    mediaTerhapusAt: x.mediaTerhapusAt || "",
    createdAt: x.createdAt, updatedAt: x.updatedAt };
}
function badgeLaporanLingkungan_(me, hak) {
  var semua = rows_("LaporanLingkungan");
  var kelola = (hak || hakAksesWarga_(me))
    .indexOf("kelola_laporan") >= 0;
  var baru = 0, mendesak = 0, sayaBerubah = 0, unikSet = {};
  semua.forEach(function (x) {
    var st = statusLaporanNormal_(x.status);
    var isBaru = kelola && st === "baru";
    var isMendesak = String(x.mendesak) === "1" &&
      st !== "selesai" && st !== "ditolak";
    var isSaya = x.pelaporWargaId === me.id && st !== "baru" &&
      String(x.updatedAt) > String(x.createdAt);
    if (isBaru) baru++;
    if (isMendesak) mendesak++;
    if (isSaya) sayaBerubah++;
    // unik = laporan berbeda yang kena badge apa pun, agar header
    // tidak menghitung laporan mendesak+baru/sayaBerubah dobel.
    if (isBaru || isMendesak || isSaya) unikSet[x.id] = true;
  });
  var unik = Object.keys(unikSet).length;
  var suaraSaya = {};
  rows_("SuaraPoling").forEach(function (v) {
    if (v.wargaId === me.id) suaraSaya[v.polingId] = true;
  });
  var polingBelumDipilih = rows_("Poling").filter(function (x) {
    return !polingDitutup_(x) && !suaraSaya[x.id];
  }).length;
  return { baru: baru, mendesak: mendesak,
           sayaBerubah: sayaBerubah, unik: unik,
           laporanBaru: baru, laporanMendesak: mendesak,
           laporanSayaBerubah: sayaBerubah, laporanUnik: unik,
           polingBelumDipilih: polingBelumDipilih };
}
function laporanBootstrap_(me) {
  var bolehKelola = canLaporan_(me);
  var kategoriMap = {}, kegiatanMap = {};
  rows_("KategoriLaporan").forEach(function (k) {
    kategoriMap[k.id] = k; });
  rows_("Kegiatan").forEach(function (k) { kegiatanMap[k.id] = k; });
  var kategori = rows_("KategoriLaporan").filter(function (k) {
    return bolehKelola || String(k.aktif) === "1";
  }).sort(function (a, b) {
    return num_(a.urutan) - num_(b.urutan) ||
      String(a.nama).localeCompare(String(b.nama));
  }).map(kategoriLaporanOut_);
  var petaSuka = petaSukaUmpan_(me);
  var fotoProfilMap = fotoProfilMap_();
  muatFotoSampulMap_();
  var petaKomentar = petaKomentarPerTarget_(me, petaSuka,
                                            fotoProfilMap);
  var aktivitasUmpan = petaAktivitasUmpan_();
  var semuaLaporanRows = rows_("LaporanLingkungan");
  var laporan = semuaLaporanRows.slice().sort(function (a, b) {
    // Slice memprioritaskan mendesak belum selesai, lalu baru,
    // agar tidak jatuh di luar 200 oleh aktivitas laporan lama.
    function peringkatLap(x) {
      var st = statusLaporanNormal_(x.status);
      if (String(x.mendesak) === "1" &&
          st !== "selesai" && st !== "ditolak") return 0;
      if (st === "baru") return 1;
      if (st === "diproses") return 2;
      return 3;
    }
    var bedaLap = peringkatLap(a) - peringkatLap(b);
    if (bedaLap) return bedaLap;
    return String(aktivitasLaporan_(b, aktivitasUmpan))
      .localeCompare(String(aktivitasLaporan_(a, aktivitasUmpan)));
  }).slice(0, 200).map(function (x) {
    var out = laporanLingkunganOut_(x, me, kategoriMap, kegiatanMap,
                                    fotoProfilMap);
    out.aktivitasTerakhirAt = aktivitasLaporan_(x, aktivitasUmpan);
    var aktLap = aktivitasUmpan["laporan|" + x.id];
    out.aktivitasJenis = aktLap &&
      String(aktLap.waktu) > String(x.updatedAt || x.createdAt || "")
      ? aktLap.jenis : "";
    out.komentar = petaKomentar["laporan|" + x.id] || [];
    var skLap = sukaTarget_(petaSuka, "laporan", x.id);
    out.jumlahSuka = skLap.jumlah; out.sayaSuka = skLap.saya;
    return out; });
  var kegiatan = rows_("Kegiatan").filter(function (k) {
    return String(k.aktif) === "1";
  }).sort(function (a, b) {
    return tglStr_(a.tanggal).localeCompare(tglStr_(b.tanggal));
  }).map(function (k) {
    return { id: k.id, judul: k.judul,
             tanggal: tglStr_(k.tanggal) }; });
  // v0.1.0-beta: laporan di sini tetap SATU baris keadaan terakhir per
  // laporan (menu Laporan untuk pengelolaan). riwayatStatus dipakai
  // aplikasi menyusun entri umpan Beranda (awal + tiap perubahan)
  // untuk muat lagi; statusWarga daftar lebih panjang dari umpan.
  return { status: "ok", kategori: kategori, laporan: laporan,
    statusWarga: daftarStatusWargaOut_(me, petaSuka, fotoProfilMap,
                                       petaKomentar, 100),
    riwayatStatus: rows_("RiwayatStatusLaporan").slice().sort(
      function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt));
      }).slice(0, 200).map(riwayatStatusOut_),
    poling: daftarPolingOut_(me, petaSuka, fotoProfilMap),
    kegiatan: kegiatan, bolehKelola: bolehKelola,
    diambilPada: nowIso_(),
    batasInfo: { laporanBatas: 200,
      laporanTotal: semuaLaporanRows.length,
      statusBatas: 100, polingBatas: 100, riwayatBatas: 200 },
    badges: badgeLaporanLingkungan_(me) };
}
function buatLaporanLingkungan_(req, me) {
  var ref = clientRef_(req);
  var kategoriMap = {}, kegiatanMap = {};
  rows_("KategoriLaporan").forEach(function (k) {
    kategoriMap[k.id] = k; });
  rows_("Kegiatan").forEach(function (k) { kegiatanMap[k.id] = k; });
  if (ref) {
    var lamaRef = cariByClientRef_("LaporanLingkungan", ref);
    if (lamaRef) {
      return { status: "ok", duplikat: true, id: lamaRef.id,
        laporan: laporanLingkunganOut_(lamaRef, me, kategoriMap,
                                       kegiatanMap),
        message: "Laporan ini sudah terkirim sebelumnya." };
    }
  }
  // v0.1.0-beta: kategori dihapus — kategoriId boleh kosong. Bila klien
  // lama tetap mengirim kategoriId yang valid, simpan apa adanya
  // agar data lama konsisten; yang tidak valid diabaikan, bukan
  // menggagalkan laporan warga.
  var kategori = kategoriMap[String(req.kategoriId || "")] || null;
  if (kategori && String(kategori.aktif) !== "1") kategori = null;
  var lokasi = String(req.lokasi || "").trim();
  if (!lokasi) throw new Error("Lokasi laporan wajib diisi");
  if (lokasi.length > 120) {
    throw new Error("Lokasi laporan maksimal 120 karakter");
  }
  var keterangan = String(req.keterangan || "").trim();
  if (!keterangan) throw new Error("Keterangan laporan wajib diisi");
  if (keterangan.length > 1000) {
    throw new Error("Keterangan laporan maksimal 1000 karakter");
  }
  var kegiatanId = String(req.kegiatanId || "").trim();
  if (kegiatanId && !kegiatanMap[kegiatanId]) {
    throw new Error("Kegiatan terkait tidak ditemukan");
  }
  var fotoData = req.fotoDataUrl || req.fotoBase64 ||
    req.dataBase64 || "";
  if (!String(fotoData).trim()) {
    throw new Error("Foto laporan wajib dilampirkan");
  }
  // Nama file Drive tanpa nama pelapor (privasi).
  var unggah = unggahFotoDrive_(fotoData, req.fotoMimeType || "",
    ["Laporan Lingkungan"],
    "laporan-" + namaAmanDrive_(
      kategori ? kategori.nama : lokasi, 40));
  var now = nowIso_(), id = uid_();
  var row = { id: id, kategoriId: kategori ? kategori.id : "",
    lokasi: lokasi,
    keterangan: keterangan,
    mendesak: boolReq_(req.mendesak, false) ? "1" : "0",
    status: "baru", catatanStatus: "",
    pelaporWargaId: me.id, pelaporNama: me.nama,
    pelaporKkId: me.kkId,
    fotoDriveFileId: unggah.driveFileId, fotoUrl: unggah.url,
    fotoThumbnailUrl: unggah.thumbnailUrl,
    fotoSesudahDriveFileId: "", fotoSesudahUrl: "",
    fotoSesudahThumbnailUrl: "", kegiatanId: kegiatanId,
    createdAt: now, updatedAt: now, clientRef: ref,
    statusClientRef: "" };
  try { append_("LaporanLingkungan", row); }
  catch (e) {
    try { sampahDrive_(unggah.driveFileId); } catch (e2) {}
    throw e;
  }
  audit_(me, "buat_laporan_lingkungan", id,
    "Laporan di " + lokasi + ": " + keterangan +
    (row.mendesak === "1" ? " (mendesak)" : ""));
  // Portal: siapa saja boleh kirim laporan, langsung tampil
  // tanpa persetujuan, dan notifikasinya ke semua APK warga
  // berakun aktif RT ini (selain pengirim).
  pushKe_(semuaWargaAktifIds_(), me,
    "Laporan lingkungan baru" +
      (row.mendesak === "1" ? " (Mendesak)" : ""),
    "Di " + lokasi + ": " + keterangan.slice(0, 120) +
      (row.mendesak === "1" ? " (Mendesak)" : "") + ".",
    "laporan_lingkungan");
  return { status: "ok", id: id,
    laporan: laporanLingkunganOut_(row, me, kategoriMap, kegiatanMap),
    badges: badgeLaporanLingkungan_(me),
    message: "Laporan terkirim. Nama Anda hanya terlihat pengurus " +
      "laporan." };
}
function ubahStatusLaporan_(req, me) {
  requireHak_(me, "kelola_laporan");
  var id = String(req.id || "");
  var x = rows_("LaporanLingkungan").filter(function (r) {
    return r.id === id; })[0];
  if (!x) throw new Error("Laporan lingkungan tidak ditemukan");
  var kategoriMap = {}, kegiatanMap = {};
  rows_("KategoriLaporan").forEach(function (k) {
    kategoriMap[k.id] = k; });
  rows_("Kegiatan").forEach(function (k) { kegiatanMap[k.id] = k; });
  var ref = clientRef_(req);
  if (ref && String(x.statusClientRef || "") === ref) {
    var riwayatRef = rows_("RiwayatStatusLaporan").filter(
      function (r) {
        return r.laporanId === x.id &&
          String(r.clientRef || "") === ref;
      })[0];
    return { status: "ok", duplikat: true, id: x.id,
      laporan: laporanLingkunganOut_(x, me, kategoriMap,
                                     kegiatanMap),
      riwayatStatus: riwayatRef
        ? riwayatStatusOut_(riwayatRef) : null,
      badges: badgeLaporanLingkungan_(me) };
  }
  var statusLama = statusLaporanNormal_(x.status);
  var statusBaru = statusLaporanNormal_(req.status);
  // "Baru" hanya sah sebagai status tetap laporan yang masih baru
  // (mengubah catatan); mundur ke baru tetap ditolak di bawah.
  if (["baru", "diproses", "selesai", "ditolak"]
        .indexOf(statusBaru) < 0 ||
      (statusBaru === "baru" && statusLama !== "baru")) {
    throw new Error("Status laporan harus diproses, selesai, " +
      "atau ditolak");
  }
  if (statusLama === "selesai" || statusLama === "ditolak") {
    throw new Error("Laporan ini sudah " + statusLama +
      " dan tidak bisa diubah statusnya");
  }
  var urutanStatus = { baru: 0, diproses: 1, selesai: 2 };
  if (statusBaru !== "ditolak" &&
      urutanStatus[statusBaru] < urutanStatus[statusLama]) {
    throw new Error("Status laporan tidak bisa mundur dari " +
      statusLama + " ke " + statusBaru);
  }
  // Catatan eksplisit kosong = catatan lama dihapus; field tidak
  // dikirim = catatan lama dipertahankan (klien lama/alias status
  // tidak boleh menghapus catatan tanpa sengaja).
  var catatanDikirim = req.catatanStatus !== undefined ||
    req.catatan !== undefined;
  var catatan = catatanDikirim
    ? String(req.catatanStatus !== undefined
        ? req.catatanStatus : req.catatan).trim()
    : String(x.catatanStatus || "").trim();
  if (catatan.length > 500) {
    throw new Error("Catatan status maksimal 500 karakter");
  }
  if (statusBaru === "ditolak" && !catatan) {
    throw new Error("Laporan ditolak wajib disertai catatan alasan");
  }
  var fotoSesudahData = req.fotoSesudahDataUrl ||
    req.fotoSesudahBase64 || "";
  var adaFotoBaru = !!String(fotoSesudahData).trim();
  if (adaFotoBaru && statusBaru !== "selesai") {
    throw new Error("Foto sesudah hanya boleh diunggah bila " +
      "status selesai");
  }
  if (statusBaru === "selesai" && !x.fotoSesudahUrl &&
      !adaFotoBaru) {
    throw new Error("Laporan selesai wajib foto sesudah " +
      "penanganan");
  }
  // Tidak ada yang berubah sama sekali: idempoten, tanpa entri
  // riwayat/push/audit baru.
  if (statusBaru === statusLama &&
      catatan === String(x.catatanStatus || "").trim() &&
      !adaFotoBaru) {
    return { status: "ok", duplikat: true, id: x.id,
      laporan: laporanLingkunganOut_(x, me, kategoriMap,
                                     kegiatanMap),
      badges: badgeLaporanLingkungan_(me),
      message: "Status laporan tidak berubah." };
  }
  var sekarangStatus = nowIso_();
  var patch = { status: statusBaru, catatanStatus: catatan,
    updatedAt: sekarangStatus,
    statusClientRef: ref || String(x.statusClientRef || "") };
  var unggahBaru = null;
  if (String(fotoSesudahData).trim()) {
    var kategori = kategoriMap[x.kategoriId];
    unggahBaru = unggahFotoDrive_(fotoSesudahData,
      req.fotoSesudahMimeType || "", ["Laporan Lingkungan"],
      "sesudah-" + namaAmanDrive_(
        kategori ? kategori.nama : "laporan", 40));
    patch.fotoSesudahDriveFileId = unggahBaru.driveFileId;
    patch.fotoSesudahUrl = unggahBaru.url;
    patch.fotoSesudahThumbnailUrl = unggahBaru.thumbnailUrl;
  }
  try { updateRow_("LaporanLingkungan", x.id, patch); }
  catch (e) {
    if (unggahBaru) {
      try { sampahDrive_(unggahBaru.driveFileId); } catch (e2) {}
    }
    throw e;
  }
  audit_(me, "ubah_status_laporan", x.id,
    statusLama + " -> " + statusBaru +
    (catatan ? ": " + catatan : ""));
  // v0.1.0-beta: perubahan status = entri umpan BARU (tidak menimpa
  // kartu awal). Riwayat disimpan agar umpan menyusun perjalanan
  // laporan urut waktu; komentar/suka entri ini menempel ke
  // laporan yang sama. Foto sesudah ikut di entri Selesai.
  var riwayatBaru = { id: uid_(), laporanId: x.id,
    status: statusBaru, catatan: catatan,
    // Foto sesudah hanya menempel di entri Selesai.
    fotoDriveFileId: statusBaru === "selesai"
      ? (patch.fotoSesudahDriveFileId ||
         x.fotoSesudahDriveFileId || "") : "",
    fotoUrl: statusBaru === "selesai"
      ? (patch.fotoSesudahUrl || x.fotoSesudahUrl || "") : "",
    fotoThumbnailUrl: statusBaru === "selesai"
      ? (patch.fotoSesudahThumbnailUrl ||
         x.fotoSesudahThumbnailUrl || "") : "",
    olehWargaId: me.id, olehNama: me.nama,
    createdAt: sekarangStatus, clientRef: ref };
  try { append_("RiwayatStatusLaporan", riwayatBaru); }
  catch (eRiwayat) {
    // Gagal catat riwayat: kembalikan baris laporan + buang foto
    // baru, agar tidak ada perubahan tanpa entri umpan.
    try {
      updateRow_("LaporanLingkungan", x.id, {
        status: x.status, catatanStatus: x.catatanStatus || "",
        updatedAt: x.updatedAt,
        statusClientRef: x.statusClientRef || "",
        fotoSesudahDriveFileId: x.fotoSesudahDriveFileId || "",
        fotoSesudahUrl: x.fotoSesudahUrl || "",
        fotoSesudahThumbnailUrl:
          x.fotoSesudahThumbnailUrl || "" });
    } catch (eRollback) {}
    if (unggahBaru) {
      try { sampahDrive_(unggahBaru.driveFileId); } catch (e2) {}
    }
    throw eRiwayat;
  }
  // Foto sesudah lama yang terganti dipindah ke sampah Drive.
  if (unggahBaru && x.fotoSesudahDriveFileId &&
      x.fotoSesudahDriveFileId !== unggahBaru.driveFileId) {
    try { sampahDrive_(x.fotoSesudahDriveFileId); } catch (e3) {}
  }
  // Notifikasi umum: semua warga berakun aktif selain pelaku
  // (bukan hanya pelapor), ketuk membuka umpan Beranda.
  pushKe_(semuaWargaAktifIds_(), me,
    "Laporan lingkungan kini " +
      statusBaru.charAt(0).toUpperCase() + statusBaru.slice(1),
    "Laporan di " + x.lokasi + " kini berstatus " + statusBaru +
      (catatan ? ": " + catatan.slice(0, 120) : "") + ".",
    "beranda");
  var segar = rows_("LaporanLingkungan").filter(function (r) {
    return r.id === x.id; })[0];
  return { status: "ok", id: x.id,
    laporan: laporanLingkunganOut_(segar, me, kategoriMap,
                                   kegiatanMap),
    riwayatStatus: riwayatStatusOut_(riwayatBaru),
    badges: badgeLaporanLingkungan_(me),
    message: statusBaru === statusLama
      ? "Catatan/foto laporan diperbarui."
      : "Status laporan menjadi " + statusBaru + "." };
}

/* v0.1.0-beta: hapus laporan HANYA dari Riwayat (>30 hari selesai/
   ditolak) oleh pengurus kelola_laporan. Server memeriksa ulang
   izin + status + umur, tidak percaya UI. Foto sebelum/sesudah
   dipindah ke trash Drive, baris dihapus, audit tercatat.
   Idempoten: laporan yang sudah hilang dianggap sudah terhapus. */
function hapusLaporanLingkungan_(req, me) {
  var id = String(req.id || req.laporanId || "");
  if (!id) throw new Error("Laporan yang akan dihapus tidak disebut");
  var x = rows_("LaporanLingkungan").filter(function (r) {
    return r.id === id; })[0];
  if (!x) {
    return { status: "ok", id: id, duplikat: true,
      message: "Laporan sudah tidak ada (sudah terhapus)." };
  }
  var status = statusLaporanNormal_(x.status);
  // v0.1.0-beta: pengurus kelola_laporan/Ketua RT bisa menghapus
  // laporan dari umpan kapan pun bila memang harus (salah/
  // berbahaya); pelapor bisa menghapus laporannya sendiri selama
  // masih Baru; warga lain tidak bisa.
  var pengurus = canLaporan_(me);
  var pelaporBaru = x.pelaporWargaId === me.id && status === "baru";
  if (!pengurus && !pelaporBaru) {
    throw new Error(x.pelaporWargaId === me.id
      ? "Laporan Anda sudah " + status + ", tidak bisa dihapus " +
        "sendiri lagi. Hubungi pengurus bila memang harus dihapus."
      : "Hanya pengurus laporan atau pelapornya (selama masih " +
        "Baru) yang bisa menghapus laporan ini.");
  }
  var kategori = rows_("KategoriLaporan").filter(function (k) {
    return k.id === x.kategoriId; })[0];
  var namaKategori = kategori ? kategori.nama : "Laporan lingkungan";
  // Foto ke trash dulu: bila Drive gagal, baris tetap ada dan
  // pengurus bisa mencoba lagi (setTrashed aman diulang).
  var riwayatRows = rows_("RiwayatStatusLaporan").filter(
    function (r) { return r.laporanId === id; });
  var fileIds = [x.fotoDriveFileId, x.fotoSesudahDriveFileId]
    .concat(riwayatRows.map(function (r) {
      return r.fotoDriveFileId; }))
    .filter(function (f, i, arr) {
      return f && arr.indexOf(f) === i; });
  fileIds.forEach(function (f) { sampahDrive_(f); });
  var komentarIds = rows_("KomentarLaporan").filter(function (k) {
    return komentarTargetJenis_(k) === "laporan" &&
      komentarTargetId_(k) === id;
  }).map(function (k) { return k.id; });
  hapusSukaTarget_("komentar", komentarIds);
  hapusSukaTarget_("laporan", [id]);
  if (komentarIds.length) {
    deleteRowsByIds_("KomentarLaporan", komentarIds);
  }
  var riwayatIds = riwayatRows.map(function (r) { return r.id; });
  if (riwayatIds.length) {
    deleteRowsByIds_("RiwayatStatusLaporan", riwayatIds);
  }
  deleteRowsByIds_("LaporanLingkungan", [id]);
  audit_(me, "hapus_laporan_lingkungan", id,
    namaKategori + " di " + (x.lokasi || "") + " status " + status +
    " sejak " + String(x.updatedAt || "").slice(0, 10) +
    ", foto Drive ke trash (" + fileIds.length + " file), " +
    komentarIds.length + " komentar + " + riwayatIds.length +
    " riwayat status ikut dibersihkan, oleh " + me.nama +
    (pengurus ? " (pengurus)" : " (pelapor, masih Baru)"));
  return { status: "ok", id: id,
    badges: badgeLaporanLingkungan_(me),
    message: "Laporan di " + (x.lokasi || "") +
      " dihapus dari umpan beserta foto, komentar, dan " +
      "riwayatnya." };
}


/* ===== v0.1.0-beta: Status warga + umpan kabar Beranda =====
   Beranda = umpan gaya Facebook: status warga + laporan
   lingkungan (+ polling) tercampur urut waktu terbaru di atas.
   Perubahan status laporan menjadi entri BARU dari
   RiwayatStatusLaporan (tidak menimpa kartu awal); menu Laporan
   tetap satu baris keadaan terakhir. Komentar/suka memakai tabel
   yang sama dengan targetJenis "status"/"laporan". */
var BATAS_VIDEO_STATUS_BYTES = 20 * 1024 * 1024; // 20 MB
var BATAS_FOTO_STATUS_BYTES = 1572864; // 1,5 MB sesudah kompres
function komentarTargetJenis_(k) {
  return String((k && k.targetJenis) || "laporan");
}
function komentarTargetId_(k) {
  return String((k && (k.targetId || k.laporanId)) || "");
}
function petaKomentarPerTarget_(me, petaSuka, fotoProfilMap) {
  var peta = {};
  rows_("KomentarLaporan").slice().sort(function (a, b) {
    return String(a.createdAt).localeCompare(String(b.createdAt));
  }).forEach(function (k) {
    var kunci = komentarTargetJenis_(k) + "|" +
      komentarTargetId_(k);
    (peta[kunci] = peta[kunci] || [])
      .push(komentarLaporanOut_(k, me, petaSuka, fotoProfilMap));
  });
  return peta;
}
/* v0.1.0-beta: waktu aktivitas terakhir untuk urutan umpan Beranda.
   SEMUA aktivitas menaikkan selama masih ada di umpan: komentar,
   balasan, dan suka baru (suka komentar menaikkan kabar induknya).
   Batal suka menghapus baris suka, jadi tidak menaikkan. */
function petaAktivitasUmpan_() {
  var peta = {};
  function catat(kunci, waktu, jenis) {
    waktu = String(waktu || "");
    if (waktu && (!peta[kunci] || waktu > peta[kunci].waktu)) {
      peta[kunci] = { waktu: waktu, jenis: jenis };
    }
  }
  var indukKomentar = {};
  rows_("KomentarLaporan").forEach(function (k) {
    indukKomentar[k.id] = komentarTargetJenis_(k) + "|" +
      komentarTargetId_(k);
    catat(indukKomentar[k.id], k.createdAt, "komentar");
  });
  rows_("SukaUmpan").forEach(function (r) {
    var kunci = r.targetJenis === "komentar"
      ? indukKomentar[r.targetId]
      : String(r.targetJenis || "") + "|" + String(r.targetId || "");
    if (kunci) catat(kunci, r.createdAt, "suka");
  });
  return peta;
}
function aktivitasLaporan_(x, peta) {
  var dasar = String(x.updatedAt || x.createdAt || "");
  var akt = (peta || {})["laporan|" + x.id];
  return akt && String(akt.waktu) > dasar ? String(akt.waktu) : dasar;
}
function urlVideoStatus_(x) {
  var url = String((x && x.mediaUrl) || "");
  if (!x || x.mediaJenis !== "video") return url;
  var id = String(x.mediaFileId || "");
  if (!id) {
    var cocok = /[?&]id=([A-Za-z0-9_-]+)/.exec(url) ||
      /\/file\/d\/([A-Za-z0-9_-]+)/.exec(url);
    id = cocok ? cocok[1] : "";
  }
  // Status lama ber-URL uc?export=download ikut diperbaiki di
  // keluaran, jadi tidak perlu dihapus manual.
  return id ? "https://drive.usercontent.google.com/download?id=" +
    id + "&export=download&confirm=t" : url;
}
function statusWargaOut_(x, me, petaSuka, fotoProfilMap) {
  var sk = sukaTarget_(petaSuka || petaSukaUmpan_(me),
    "status", x.id);
  return { id: x.id, wargaId: x.wargaId, nama: x.nama || "",
    teks: x.teks || "", mediaJenis: x.mediaJenis || "",
    mediaUrl: urlVideoStatus_(x),
    mediaThumbnailUrl: x.mediaThumbnailUrl || "",
    mimeType: x.mimeType || "", ukuran: num_(x.ukuran),
    fotoProfilUrl: fotoProfilMap
      ? (fotoProfilMap[x.wargaId] || "") : "",
    fotoSampulUrl: fotoSampulMap_
      ? (fotoSampulMap_[x.wargaId] || "") : "",
    punyaSaya: x.wargaId === me.id, createdAt: x.createdAt,
    aktivitasTerakhirAt: x.createdAt, aktivitasJenis: "",
    mediaTerhapusAt: x.mediaTerhapusAt || "",
    jumlahSuka: sk.jumlah, sayaSuka: sk.saya, komentar: [] };
}
function daftarStatusWargaOut_(me, petaSuka, fotoProfilMap,
                               petaKomentar, batas) {
  var aktivitas = petaAktivitasUmpan_();
  function waktuStatus(x) {
    var akt = aktivitas["status|" + x.id];
    return akt && String(akt.waktu) > String(x.createdAt || "")
      ? String(akt.waktu) : String(x.createdAt || "");
  }
  return rows_("StatusWarga").slice().sort(function (a, b) {
    return waktuStatus(b).localeCompare(waktuStatus(a));
  }).slice(0, batas || 100).map(function (x) {
    var out = statusWargaOut_(x, me, petaSuka, fotoProfilMap);
    out.aktivitasTerakhirAt = waktuStatus(x);
    var aktStatus = aktivitas["status|" + x.id];
    out.aktivitasJenis = aktStatus &&
      String(aktStatus.waktu) > String(x.createdAt || "")
      ? aktStatus.jenis : "";
    out.komentar = (petaKomentar || {})["status|" + x.id] || [];
    return out;
  });
}
function riwayatStatusOut_(r) {
  return { id: r.id, laporanId: r.laporanId,
    status: statusLaporanNormal_(r.status),
    catatan: r.catatan || "", fotoUrl: r.fotoUrl || "",
    fotoThumbnailUrl: r.fotoThumbnailUrl || "",
    olehWargaId: r.olehWargaId || "", olehNama: r.olehNama || "",
    mediaTerhapusAt: r.mediaTerhapusAt || "",
    createdAt: r.createdAt };
}
/* Entri laporan untuk umpan: kartu awal (waktu dibuat) + satu
   entri baru per perubahan status (waktu perubahan). Laporan lama
   tanpa riwayat = satu entri dari status terakhirnya. id tetap id
   laporan agar komentar/suka menyatu; entriKey membedakan kartu. */
function entriLaporanUmpanOut_(me, batas, petaSuka, fotoProfilMap,
                               petaKomentar) {
  var kategoriMap = {}, kegiatanMap = {};
  rows_("KategoriLaporan").forEach(function (k) {
    kategoriMap[k.id] = k; });
  rows_("Kegiatan").forEach(function (k) { kegiatanMap[k.id] = k; });
  var riwayatPerLaporan = {};
  rows_("RiwayatStatusLaporan").slice().sort(function (a, b) {
    return String(a.createdAt).localeCompare(String(b.createdAt));
  }).forEach(function (r) {
    (riwayatPerLaporan[r.laporanId] =
      riwayatPerLaporan[r.laporanId] || []).push(r);
  });
  var aktivitasUmpan = petaAktivitasUmpan_();
  var entri = [];
  rows_("LaporanLingkungan").forEach(function (x) {
    var dasar = laporanLingkunganOut_(x, me, kategoriMap,
                                      kegiatanMap, fotoProfilMap);
    dasar.komentar = (petaKomentar || {})["laporan|" + x.id] || [];
    var sk = sukaTarget_(petaSuka, "laporan", x.id);
    dasar.jumlahSuka = sk.jumlah; dasar.sayaSuka = sk.saya;
    var riwayat = riwayatPerLaporan[x.id] || [];
    var awal = Object.assign({}, dasar, {
      entriId: "", entriKey: x.id + "|awal", entriJenis: "awal",
      entriStatus: riwayat.length ? "baru" : dasar.status,
      entriCatatan: "", entriOlehNama: "",
      entriCreatedAt: x.createdAt, laporanCreatedAt: x.createdAt,
      aktivitasTerakhirAt: x.createdAt, aktivitasJenis: "",
      createdAt: x.createdAt,
      catatanStatus: riwayat.length ? "" : dasar.catatanStatus,
      fotoSesudahUrl: !riwayat.length &&
        dasar.status === "selesai"
        ? dasar.fotoSesudahUrl : "",
      fotoSesudahThumbnailUrl: !riwayat.length &&
        dasar.status === "selesai"
        ? dasar.fotoSesudahThumbnailUrl : "" });
    entri.push(awal);
    riwayat.forEach(function (r) {
      var e = Object.assign({}, dasar, {
        entriId: r.id, entriKey: x.id + "|" + r.id,
        entriJenis: "status",
        entriStatus: statusLaporanNormal_(r.status),
        entriCatatan: r.catatan || "",
        catatanStatus: r.catatan || "",
        entriOlehNama: r.olehNama || "",
        entriCreatedAt: r.createdAt,
        aktivitasTerakhirAt: r.createdAt, aktivitasJenis: "",
        laporanCreatedAt: x.createdAt, createdAt: r.createdAt });
      e.fotoSesudahUrl =
        statusLaporanNormal_(r.status) === "selesai"
          ? (r.fotoUrl || "") : "";
      e.fotoSesudahThumbnailUrl =
        statusLaporanNormal_(r.status) === "selesai"
          ? (r.fotoThumbnailUrl || r.fotoUrl || "") : "";
      if (r.mediaTerhapusAt) e.mediaTerhapusAt = r.mediaTerhapusAt;
      entri.push(e);
    });
    // v0.1.0-beta: aktivitas baru (komentar/balasan/suka) menaikkan
    // entri TERAKHIR laporan ini saja; entri perjalanan yang
    // lebih lama tetap di tempatnya.
    var aktEntri = aktivitasUmpan["laporan|" + x.id];
    if (aktEntri) {
      var milik = entri.filter(function (e) { return e.id === x.id; });
      var terakhir = milik[milik.length - 1];
      if (terakhir &&
          String(aktEntri.waktu) >
            String(terakhir.entriCreatedAt || "")) {
        terakhir.aktivitasTerakhirAt = aktEntri.waktu;
        terakhir.aktivitasJenis = aktEntri.jenis;
      }
    }
  });
  // Pemilihan slice memprioritaskan entri terakhir laporan
  // mendesak/baru; hasil akhir tetap urut waktu untuk umpan.
  var terakhirPerLap = {};
  entri.forEach(function (e) {
    var lamaE = terakhirPerLap[e.id];
    if (!lamaE || String(e.entriCreatedAt || "") >=
        String(lamaE.entriCreatedAt || "")) {
      terakhirPerLap[e.id] = e;
    }
  });
  function peringkatEntri(e) {
    if (terakhirPerLap[e.id] !== e) return 3;
    var stE = statusLaporanNormal_(e.status);
    if (e.mendesak && stE !== "selesai" && stE !== "ditolak") {
      return 0;
    }
    if (stE === "baru") return 1;
    return 2;
  }
  function waktuEntri(e) {
    return String(e.aktivitasTerakhirAt || e.entriCreatedAt ||
                  e.createdAt || "");
  }
  return entri.sort(function (a, b) {
    var bedaE = peringkatEntri(a) - peringkatEntri(b);
    if (bedaE) return bedaE;
    return waktuEntri(b).localeCompare(waktuEntri(a));
  }).slice(0, batas || 30).sort(function (a, b) {
    return waktuEntri(b).localeCompare(waktuEntri(a));
  });
}
function umpanBerandaOut_(me, batas) {
  var petaSuka = petaSukaUmpan_(me);
  var fotoProfilMap = fotoProfilMap_();
  muatFotoSampulMap_();
  var petaKomentar = petaKomentarPerTarget_(me, petaSuka,
                                            fotoProfilMap);
  var kegiatanMap = {};
  rows_("Kegiatan").forEach(function (k) { kegiatanMap[k.id] = k; });
  var ceritaFoto = rows_("FotoKegiatan").filter(function (f) {
    return f.status === "disetujui" && (f.thumbnailUrl || f.url);
  }).sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  }).slice(0, 10).map(function (f) {
    var keg = kegiatanMap[f.kegiatanId];
    return { src: f.thumbnailUrl || f.url,
      judul: keg ? keg.judul : "Kegiatan",
      kegiatanId: f.kegiatanId };
  });
  // Kegiatan baru ikut aliran umpan (kartu + foto bila ada).
  var fotoPerKegiatan = {};
  rows_("FotoKegiatan").filter(function (f) {
    return f.status === "disetujui" && (f.thumbnailUrl || f.url);
  }).sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  }).forEach(function (f) {
    if (!fotoPerKegiatan[f.kegiatanId]) {
      fotoPerKegiatan[f.kegiatanId] = f.thumbnailUrl || f.url;
    }
  });
  var kegiatanUmpan = rows_("Kegiatan").filter(function (k) {
    return String(k.aktif) === "1";
  }).sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  }).slice(0, batas).map(function (k) {
    var out = kegiatanRingkas_(k, me);
    out.createdAt = k.createdAt;
    out.fotoUrl = fotoPerKegiatan[k.id] || "";
    return out;
  });
  return {
    statusWarga: daftarStatusWargaOut_(me, petaSuka, fotoProfilMap,
                                       petaKomentar, batas),
    entriLaporan: entriLaporanUmpanOut_(me, batas, petaSuka,
                                        fotoProfilMap, petaKomentar),
    poling: daftarPolingOut_(me, petaSuka, fotoProfilMap)
      .slice(0, batas),
    kegiatan: kegiatanUmpan,
    ceritaFoto: ceritaFoto, bolehKelola: canLaporan_(me),
    diambilPada: nowIso_(),
    batasUmpan: { perJenis: batas || 30,
      totalStatus: rows_("StatusWarga").length,
      totalLaporan: rows_("LaporanLingkungan").length,
      totalPoling: rows_("Poling").length } };
}
function pesanVideoTerlaluBesar_(ukuran) {
  var mb = ukuran ? (ukuran / 1048576).toFixed(1)
    .replace(".", ",") : "";
  return "Video terlalu besar" + (mb ? " (" + mb + " MB)" : "") +
    ". Batas video status 20 MB. Perkecil/kompres atau potong " +
    "videonya dulu, lalu unggah lagi.";
}
/* Unggah media status ke Drive RT folder WargaKu/Status Warga.
   Foto JPEG/PNG maks 1,5 MB (sudah dikompres aplikasi); video
   MP4/WebM/MOV maks 20 MB. Ukuran diperiksa dari panjang base64
   SEBELUM decode agar video raksasa tidak didecode sia-sia, lalu
   diperiksa lagi dari byte sebenarnya. */
function unggahMediaStatusDrive_(dataMentah, mimeDimintaMentah,
                                 jenis, namaDasar) {
  var data = String(dataMentah || "").trim();
  var mimeDariData = "";
  var cocokData = /^data:([^;,]+);base64,(.*)$/.exec(data);
  if (cocokData) { mimeDariData = cocokData[1]; data = cocokData[2]; }
  data = data.replace(/\s+/g, "");
  if (!data) {
    throw new Error(jenis === "video"
      ? "Video wajib dipilih dari galeri/kamera"
      : "Foto wajib dipilih dari galeri/kamera");
  }
  var batas = jenis === "video" ? BATAS_VIDEO_STATUS_BYTES
                                : BATAS_FOTO_STATUS_BYTES;
  var estimasi = Math.floor(data.length * 3 / 4);
  if (estimasi > batas + 1024) {
    throw new Error(jenis === "video"
      ? pesanVideoTerlaluBesar_(estimasi)
      : "Ukuran foto melebihi batas 1,5 MB. " +
        "Perkecil/kompres foto dulu lalu unggah lagi.");
  }
  var bytes;
  try { bytes = Utilities.base64Decode(data); }
  catch (e) { throw new Error("Data media tidak valid (base64 rusak)"); }
  var ukuran = bytes ? bytes.length : 0;
  if (!ukuran) throw new Error("Data media kosong");
  if (ukuran > batas) {
    throw new Error(jenis === "video"
      ? pesanVideoTerlaluBesar_(ukuran)
      : "Ukuran foto melebihi batas 1,5 MB. " +
        "Perkecil/kompres foto dulu lalu unggah lagi.");
  }
  function byteKe(i) { return bytes[i] & 0xff; }
  var mime = "", ekstensi = "";
  if (jenis === "foto") {
    if (ukuran >= 3 && byteKe(0) === 0xff && byteKe(1) === 0xd8 &&
        byteKe(2) === 0xff) { mime = "image/jpeg"; ekstensi = ".jpg"; }
    else if (ukuran >= 4 && byteKe(0) === 0x89 &&
             byteKe(1) === 0x50 && byteKe(2) === 0x4e &&
             byteKe(3) === 0x47) { mime = "image/png"; ekstensi = ".png"; }
    if (!mime) throw new Error("Foto harus berformat JPEG atau PNG");
  } else {
    if (ukuran >= 4 && byteKe(0) === 0x1a && byteKe(1) === 0x45 &&
        byteKe(2) === 0xdf && byteKe(3) === 0xa3) {
      mime = "video/webm"; ekstensi = ".webm";
    } else if (ukuran >= 12 && byteKe(4) === 0x66 &&
               byteKe(5) === 0x74 && byteKe(6) === 0x79 &&
               byteKe(7) === 0x70) {
      var merek = String.fromCharCode(byteKe(8), byteKe(9),
                                      byteKe(10), byteKe(11));
      if (merek.indexOf("qt") === 0) {
        mime = "video/quicktime"; ekstensi = ".mov";
      } else { mime = "video/mp4"; ekstensi = ".mp4"; }
    }
    if (!mime) {
      throw new Error("Video harus berformat MP4, WebM, atau MOV " +
        "agar bisa diputar di aplikasi");
    }
  }
  var mimeDiminta = String(mimeDimintaMentah || mimeDariData || "")
    .toLowerCase();
  if (mimeDiminta === "image/jpg") mimeDiminta = "image/jpeg";
  if (mimeDiminta === "video/x-m4v") mimeDiminta = "video/mp4";
  if (mimeDiminta && mimeDiminta !== mime) {
    throw new Error("Format media tidak sesuai: data terbaca " + mime);
  }
  var file = null;
  try {
    if (typeof DriveApp === "undefined") {
      throw new Error("DriveApp tidak tersedia");
    }
    var folder = folderDrive_(folderDrive_(null, "WargaKu"),
                              "Status Warga");
    var namaFile = namaAmanDrive_(namaDasar, 60) + "-" +
      Utilities.formatDate(new Date(), TIMEZONE, "yyyyMMdd-HHmmss") +
      "-" + uid_().slice(0, 8) + ekstensi;
    file = folder.createFile(Utilities.newBlob(bytes, mime, namaFile));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,
                    DriveApp.Permission.VIEW);
  } catch (e) {
    if (file) { try { file.setTrashed(true); } catch (e2) {} }
    throw new Error("Google Drive tidak tersedia untuk menyimpan " +
      "media status. Pastikan izin Google Drive sudah disetujui " +
      "pengurus saat deploy versi baru Apps Script, lalu coba " +
      "lagi. (" + String(e && e.message || e) + ")");
  }
  var fileId = String(file.getId());
  var url;
  if (jenis === "video") {
    // Tautan langsung agar pemutar asli Android di aplikasi
    // (v0.1.0-beta) bisa memutarnya; berkas siapa pun dengan
    // tautan boleh melihat (setSharing ANYONE_WITH_LINK VIEW
    // di atas wajib dipertahankan). BUKAN uc?export=download:
    // itu sering membalas halaman perantara Drive (HTML).
    // usercontent + confirm=t = berkas langsung streaming;
    // pemutar native mencobanya dulu, lalu varian uc sebagai
    // cadangan dari fileId yang sama.
    url = "https://drive.usercontent.google.com/download?id=" +
      fileId + "&export=download&confirm=t";
  } else {
    try { url = file.getUrl(); }
    catch (e) {
      url = "https://drive.google.com/file/d/" + fileId + "/view";
    }
  }
  return { driveFileId: fileId, url: url,
    thumbnailUrl: "https://drive.google.com/thumbnail?id=" + fileId +
      "&sz=" + (jenis === "video" ? "w600" : "w1200"),
    mimeType: mime, ukuran: ukuran };
}
function buatStatusWarga_(req, me) {
  var ref = clientRef_(req);
  if (ref) {
    var lamaRef = cariByClientRef_("StatusWarga", ref);
    if (lamaRef) {
      return { status: "ok", duplikat: true, id: lamaRef.id,
        statusWarga: statusWargaOut_(lamaRef, me),
        message: "Status ini sudah terposting sebelumnya." };
    }
  }
  var teks = String(req.teks || "").trim();
  if (teks.length > 2000) {
    throw new Error("Status terlalu panjang (maks 2000 karakter)");
  }
  var mediaData = req.mediaBase64 || req.dataBase64 ||
    req.base64 || req.fotoBase64 || req.videoBase64 || "";
  var mimeDiminta = String(req.mediaMimeType || req.mimeType || "");
  var mediaJenis = String(req.mediaJenis || "").trim().toLowerCase();
  if (mediaJenis && mediaJenis !== "foto" &&
      mediaJenis !== "video") {
    throw new Error("Jenis media status harus foto atau video");
  }
  if (!mediaJenis && String(mediaData).trim()) {
    mediaJenis = mimeDiminta.toLowerCase().indexOf("video/") === 0
      ? "video" : "foto";
  }
  // v0.1.0-beta: media yang dinyatakan wajib tidak boleh hilang
  // diam-diam menjadi status teks saja.
  if (!mediaJenis && (req.mediaWajib ||
      num_(req.ukuranMedia || req.ukuran) > 0)) {
    throw new Error("Media yang dilampirkan tidak sampai ke " +
      "server, jadi status tidak diposting. Pilih lagi " +
      "foto/videonya lalu coba posting ulang.");
  }
  if (!teks && !mediaJenis) {
    throw new Error("Tulis status atau lampirkan foto/video dulu, " +
      "baru tekan Posting");
  }
  if (mediaJenis && !String(mediaData).trim()) {
    throw new Error(mediaJenis === "video"
      ? "Video belum dipilih. Pilih video dari galeri/kamera dulu " +
        "(maks 20 MB)."
      : "Foto belum dipilih. Pilih foto dari galeri/kamera dulu.");
  }
  var ukuranDinyatakan = num_(req.ukuranMedia || req.ukuran);
  if (mediaJenis === "video" &&
      ukuranDinyatakan > BATAS_VIDEO_STATUS_BYTES) {
    throw new Error(pesanVideoTerlaluBesar_(ukuranDinyatakan));
  }
  var unggah = null;
  if (mediaJenis) {
    unggah = unggahMediaStatusDrive_(mediaData, mimeDiminta,
      mediaJenis,
      mediaJenis + "-" + namaAmanDrive_(me.nama, 40));
  }
  var row = { id: uid_(), wargaId: me.id, nama: me.nama,
    teks: teks, mediaJenis: mediaJenis,
    mediaUrl: unggah ? unggah.url : "",
    mediaFileId: unggah ? unggah.driveFileId : "",
    mediaThumbnailUrl: unggah ? unggah.thumbnailUrl : "",
    mimeType: unggah ? unggah.mimeType : "",
    ukuran: unggah ? unggah.ukuran : 0,
    createdAt: nowIso_(), clientRef: ref };
  try { append_("StatusWarga", row); }
  catch (e) {
    if (unggah) {
      try { sampahDrive_(unggah.driveFileId); } catch (e2) {}
    }
    throw e;
  }
  audit_(me, "buat_status_warga", row.id,
    "Status " + me.nama +
    (mediaJenis ? " (" + mediaJenis + ")" : "") +
    (teks ? ": " + teks.slice(0, 120) : ""));
  // Notifikasi umum: semua warga berakun aktif selain pengirim,
  // langsung tampil tanpa persetujuan.
  pushKe_(semuaWargaAktifIds_(), me, "Status warga baru",
    me.nama + (teks ? ": " + teks.slice(0, 120)
      : mediaJenis === "video" ? " membagikan video."
      : " membagikan foto."), "beranda");
  return { status: "ok", id: row.id,
    statusWarga: statusWargaOut_(row, me),
    message: "Status terposting di Beranda." };
}
function hapusStatusWarga_(req, me) {
  var id = String(req.id || req.statusId || "");
  if (!id) throw new Error("Status yang akan dihapus tidak disebut");
  var x = rows_("StatusWarga").filter(function (r) {
    return r.id === id; })[0];
  if (!x) {
    return { status: "ok", id: id, duplikat: true,
      message: "Status sudah tidak ada (sudah terhapus)." };
  }
  if (x.wargaId !== me.id && !canLaporan_(me)) {
    throw new Error("Hanya penulis status atau pengurus laporan " +
      "yang bisa menghapus status ini");
  }
  // Media ke sampah Drive dulu: bila Drive gagal, baris tetap ada
  // dan bisa dicoba lagi.
  if (x.mediaFileId) sampahDrive_(x.mediaFileId);
  var komentarIds = rows_("KomentarLaporan").filter(function (k) {
    return komentarTargetJenis_(k) === "status" &&
      komentarTargetId_(k) === id;
  }).map(function (k) { return k.id; });
  hapusSukaTarget_("komentar", komentarIds);
  hapusSukaTarget_("status", [id]);
  if (komentarIds.length) {
    deleteRowsByIds_("KomentarLaporan", komentarIds);
  }
  deleteRowsByIds_("StatusWarga", [id]);
  audit_(me, "hapus_status_warga", id,
    "Status " + (x.nama || "") + " dihapus oleh " + me.nama +
    (x.mediaJenis ? " (media " + x.mediaJenis + " ke sampah)" : "") +
    (x.teks ? ": " + String(x.teks).slice(0, 120) : ""));
  return { status: "ok", id: id,
    message: "Status dihapus dari Beranda." };
}

/* v0.1.0-beta: media Drive tidak menumpuk. Foto laporan
   Selesai/Ditolak >90 hari (sejak status ditetapkan/updatedAt,
   termasuk foto di riwayat perubahan status), video laporan
   bila ada >30 hari sesudah Selesai/Ditolak, dan foto/video
   status warga umur >30 hari dihapus otomatis ke sampah Drive;
   teks + riwayat tetap, baris ditandai mediaTerhapusAt
   (idempoten). Foto profil/sampul/kegiatan dan media laporan
   belum selesai TIDAK dihapus. */
var MEDIA_STATUS_KEDALUWARSA_MS = 30 * 86400000;
var MEDIA_FOTO_LAPORAN_KEDALUWARSA_MS = 90 * 86400000;
var MEDIA_VIDEO_LAPORAN_KEDALUWARSA_MS = 30 * 86400000;
function bersihkanMediaKedaluwarsa_(paksa) {
  var kini = Date.now();
  if (!paksa) {
    var terakhir = Number(propGet_("MEDIA_BERSIH_TERAKHIR") || 0);
    if (terakhir && kini - terakhir < 6 * 3600000) {
      return { status: "ok", dilewati: true, statusDibersihkan: 0,
        laporanDibersihkan: 0 };
    }
  }
  propSet_("MEDIA_BERSIH_TERAKHIR", String(kini));
  try { bersihkanDataLama_(paksa); } catch (e) {}
  var batasStatus = kini - MEDIA_STATUS_KEDALUWARSA_MS;
  var batasFotoLaporan = kini -
    MEDIA_FOTO_LAPORAN_KEDALUWARSA_MS;
  var batasVideoLaporan = kini -
    MEDIA_VIDEO_LAPORAN_KEDALUWARSA_MS;
  var sekarang = nowIso_();
  var statusDibersihkan = 0, laporanDibersihkan = 0, gagal = 0;
  rows_("StatusWarga").forEach(function (x) {
    if (!x.mediaJenis || !x.mediaFileId || x.mediaTerhapusAt) return;
    var t = Date.parse(x.createdAt || "");
    if (!isFinite(t) || t >= batasStatus) return;
    try {
      sampahDrive_(x.mediaFileId);
      updateRow_("StatusWarga", x.id, {
        mediaTerhapusAt: sekarang, mediaUrl: "",
        mediaThumbnailUrl: "" });
      statusDibersihkan++;
    } catch (e) { gagal++; }
  });
  rows_("LaporanLingkungan").forEach(function (x) {
    var status = statusLaporanNormal_(x.status);
    if (status !== "selesai" && status !== "ditolak") return;
    var t = Date.parse(x.updatedAt || "");
    if (!isFinite(t)) return;
    // Video laporan (bila ada) kedaluwarsa 30 hari, foto 90 hari:
    // video dibersihkan tanpa menandai foto ikut terhapus.
    if (t < batasVideoLaporan && x.videoDriveFileId) {
      try {
        sampahDrive_(x.videoDriveFileId);
        updateRow_("LaporanLingkungan", x.id, {
          videoUrl: "", videoThumbnailUrl: "" });
        laporanDibersihkan++;
      } catch (e) { gagal++; }
    }
    if (x.mediaTerhapusAt) return;
    if (t >= batasFotoLaporan) return;
    var fileIds = [x.fotoDriveFileId, x.fotoSesudahDriveFileId]
      .filter(function (f, i, arr) {
        return f && arr.indexOf(f) === i; });
    if (!fileIds.length && !x.fotoUrl && !x.fotoSesudahUrl) return;
    try {
      fileIds.forEach(function (f) { sampahDrive_(f); });
      updateRow_("LaporanLingkungan", x.id, {
        mediaTerhapusAt: sekarang, fotoUrl: "",
        fotoThumbnailUrl: "", fotoSesudahUrl: "",
        fotoSesudahThumbnailUrl: "" });
      // Entri riwayat laporan ini ikut ditandai (foto sesudah
      // yang sama sudah ke sampah di atas).
      rows_("RiwayatStatusLaporan").forEach(function (r) {
        if (r.laporanId !== x.id || r.mediaTerhapusAt) return;
        try {
          if (r.fotoDriveFileId &&
              fileIds.indexOf(r.fotoDriveFileId) < 0) {
            sampahDrive_(r.fotoDriveFileId);
          }
          updateRow_("RiwayatStatusLaporan", r.id, {
            mediaTerhapusAt: sekarang, fotoUrl: "",
            fotoThumbnailUrl: "" });
        } catch (e2) { gagal++; }
      });
      laporanDibersihkan++;
    } catch (e) { gagal++; }
  });
  if (statusDibersihkan || laporanDibersihkan) {
    audit_(null, "bersihkan_media_kedaluwarsa", "",
      "Media kedaluwarsa ke sampah Drive (foto laporan 90 hari, " +
      "status/video 30 hari): " + statusDibersihkan +
      " status warga, " + laporanDibersihkan +
      " laporan selesai/ditolak" +
      (gagal ? ", " + gagal + " gagal (dicoba lagi berikutnya)"
             : ""));
  }
  return { status: "ok", dilewati: false,
    statusDibersihkan: statusDibersihkan,
    laporanDibersihkan: laporanDibersihkan, gagal: gagal };
}
/* Pembersihan data lama yang aman (agar sheet tidak makin berat):
   HANYA data teknis dan umpan lama yang dihapus. Data kas,
   tabungan, tagihan, pembayaran, mutasi, warga, KK, dan jabatan
   TIDAK PERNAH disentuh. Aturan retensi:
   - Sesi login kedaluwarsa: hapus.
   - Perangkat nonaktif tidak terlihat > 6 bulan: hapus.
   - Status warga > 6 bulan: hapus beserta komentar/sukanya
     (medianya sudah dibersihkan pada umur 30 hari).
   - Laporan Selesai/Ditolak > 6 bulan: hapus beserta riwayat,
     komentar, dan sukanya.
   - Polling ditutup > 6 bulan: hapus beserta suara, komentar,
     dan sukanya.
   - Kehadiran/pengecualian ronda > 6 bulan: hapus.
   - Audit > 6 bulan: hapus.
   Maksimal 300 baris per jalan agar tidak timeout; sisanya
   menyusul pada jalan berikutnya. Berjalan harian lewat trigger
   dan malas (maksimal sekali sehari) saat permintaan masuk. */
function bersihkanDataLama_(paksa) {
  var kini = Date.now();
  if (!paksa) {
    var terakhir = Number(propGet_("DATA_BERSIH_TERAKHIR") || 0);
    if (terakhir && kini - terakhir < 24 * 3600000) {
      return { status: "ok", dilewati: true, terhapus: 0 };
    }
  }
  propSet_("DATA_BERSIH_TERAKHIR", String(kini));
  var HARI = 24 * 3600000;
  var batas6Bulan = kini - 182 * HARI;
  var sisa = 300, rincian = {};
  function lama(nilai, batas) {
    var t = Date.parse(String(nilai || ""));
    return isFinite(t) && t < batas;
  }
  function hapus(namaSheet, ids) {
    if (!ids.length || sisa <= 0) return;
    var ambil = ids.slice(0, sisa);
    var n = deleteRowsByIds_(namaSheet, ambil);
    if (n) { rincian[namaSheet] = (rincian[namaSheet] || 0) + n; sisa -= n; }
  }
  function idLama(namaSheet, saring) {
    return rows_(namaSheet).filter(saring).map(function (x) { return x.id; });
  }
  // Sesi kedaluwarsa (id = tokenHash di kolom pertama).
  hapus("Sesi", rows_("Sesi").filter(function (x) {
    return lama(x.expiresAt, kini);
  }).map(function (x) { return x.tokenHash; }));
  hapus("Perangkat", idLama("Perangkat", function (x) {
    return String(x.aktif) !== "1" &&
      lama(x.lastSeenAt || x.updatedAt, batas6Bulan);
  }));
  // Status warga lama + komentar/suka terkait.
  var statusIds = idLama("StatusWarga", function (x) {
    return lama(x.createdAt, batas6Bulan);
  }).slice(0, Math.max(sisa, 0));
  if (statusIds.length) {
    var setStatus = {};
    statusIds.forEach(function (id) { setStatus[id] = true; });
    hapus("KomentarLaporan", idLama("KomentarLaporan", function (x) {
      return x.targetJenis === "status" && setStatus[x.targetId];
    }));
    hapus("SukaUmpan", idLama("SukaUmpan", function (x) {
      return x.targetJenis === "status" && setStatus[x.targetId];
    }));
    hapus("StatusWarga", statusIds);
  }
  // Laporan selesai/ditolak lama + riwayat/komentar/suka terkait.
  var laporanIds = idLama("LaporanLingkungan", function (x) {
    var st = statusLaporanNormal_(x.status);
    return (st === "selesai" || st === "ditolak") &&
      lama(x.updatedAt || x.createdAt, batas6Bulan);
  }).slice(0, Math.max(sisa, 0));
  if (laporanIds.length) {
    var setLap = {};
    laporanIds.forEach(function (id) { setLap[id] = true; });
    hapus("RiwayatStatusLaporan",
      idLama("RiwayatStatusLaporan", function (x) {
        return setLap[x.laporanId];
      }));
    hapus("KomentarLaporan", idLama("KomentarLaporan", function (x) {
      return setLap[x.laporanId] ||
        (x.targetJenis === "laporan" && setLap[x.targetId]);
    }));
    hapus("SukaUmpan", idLama("SukaUmpan", function (x) {
      return x.targetJenis === "laporan" && setLap[x.targetId];
    }));
    hapus("LaporanLingkungan", laporanIds);
  }
  // Polling ditutup lama + suara/komentar/suka terkait.
  var polingIds = idLama("Poling", function (x) {
    return String(x.status || "").toLowerCase() === "ditutup" &&
      lama(x.updatedAt || x.createdAt, batas6Bulan);
  }).slice(0, Math.max(sisa, 0));
  if (polingIds.length) {
    var setPol = {};
    polingIds.forEach(function (id) { setPol[id] = true; });
    hapus("SuaraPoling", idLama("SuaraPoling", function (x) {
      return setPol[x.polingId];
    }));
    hapus("KomentarLaporan", idLama("KomentarLaporan", function (x) {
      return x.targetJenis === "poling" && setPol[x.targetId];
    }));
    hapus("SukaUmpan", idLama("SukaUmpan", function (x) {
      return x.targetJenis === "poling" && setPol[x.targetId];
    }));
    hapus("Poling", polingIds);
  }
  hapus("RondaKehadiran", idLama("RondaKehadiran", function (x) {
    return lama(x.tanggal || x.createdAt, batas6Bulan);
  }));
  hapus("RondaPengecualian", idLama("RondaPengecualian", function (x) {
    return x.status !== "menunggu" &&
      lama(x.tanggal || x.createdAt, batas6Bulan);
  }));
  hapus("Audit", idLama("Audit", function (x) {
    return lama(x.timestamp, batas6Bulan);
  }));
  var total = Object.keys(rincian).reduce(function (a, k) {
    return a + rincian[k];
  }, 0);
  if (total) {
    audit_(null, "bersihkan_data_lama", "",
      "Pembersihan otomatis data lama (kas/tabungan tidak " +
      "disentuh): " + Object.keys(rincian).map(function (k) {
        return k + " " + rincian[k];
      }).join(", "));
  }
  return { status: "ok", dilewati: false, terhapus: total,
    rincian: rincian };
}
/* Arsip Periode (manual, khusus Ketua RT, untuk serah terima):
   data keuangan lama disalin dulu ke spreadsheet arsip terpisah,
   saldo akhir kas/tabungan dicatat sebagai saldo awal, baru
   detail lama dihapus dari sheet utama. Tagihan belum/sebagian
   lunas, pembayaran menunggu verifikasi, transaksi tabungan
   menunggu, dan serah terima menunggu TIDAK ikut dihapus.
   Bila spreadsheet arsip gagal dibuat, tidak ada yang dihapus. */
function arsipPeriode_(req, me) {
  if (!isAdminUtama_(me)) {
    throw new Error("Arsip Periode hanya bisa dilakukan Ketua RT");
  }
  var batas = tglStr_(req.batasTanggal || "");
  if (!validTanggalKetat_(batas) || batas >= tanggalHariIni_()) {
    throw new Error("Tanggal batas arsip tidak valid; pilih tanggal " +
      "yang sudah lewat, mis. 5 tahun lalu");
  }
  function lama(x) {
    var t = tglStr_(x.createdAt || x.tanggal || "");
    return t && t < batas;
  }
  var tagihanTahan = {};
  rows_("Tagihan").forEach(function (t) {
    if (t.status === "belum" || t.status === "sebagian") {
      tagihanTahan[t.id] = true;
    }
  });
  var rencana = {
    Tagihan: rows_("Tagihan").filter(function (t) {
      return lama(t) && !tagihanTahan[t.id];
    }),
    Pembayaran: rows_("Pembayaran").filter(function (p) {
      return lama(p) && p.status !== "menunggu_verifikasi" &&
        !tagihanTahan[p.tagihanId];
    }),
    KasMutasi: rows_("KasMutasi").filter(lama),
    SerahTerima: rows_("SerahTerima").filter(function (x) {
      return lama(x) && x.status !== "menunggu";
    }),
    JanjiBayar: rows_("JanjiBayar").filter(lama),
    TransaksiTabungan: rows_("TransaksiTabungan").filter(function (t) {
      return lama(t) && t.status === "tercatat";
    }),
    PencocokanTabungan: rows_("PencocokanTabungan").filter(lama)
  };
  var total = Object.keys(rencana).reduce(function (a, k) {
    return a + rencana[k].length;
  }, 0);
  if (!total) {
    throw new Error("Tidak ada data keuangan sebelum " + batas +
      " yang bisa diarsipkan");
  }
  if (typeof SpreadsheetApp === "undefined" ||
      !SpreadsheetApp.create) {
    throw new Error("Spreadsheet arsip tidak bisa dibuat di " +
      "lingkungan ini; tidak ada data yang dihapus");
  }
  var namaArsip = "Arsip WargaKu s.d. " + batas;
  var ssArsip = SpreadsheetApp.create(namaArsip);
  var ringkasan = ssArsip.getSheets()[0];
  ringkasan.setName("Ringkasan");
  var barisRingkas = [["Arsip Periode WargaKu"], ["Batas tanggal", batas],
    ["Dibuat", nowIso_()], ["Oleh", me.nama || "Ketua RT"], []];
  Object.keys(rencana).forEach(function (namaSheet) {
    var daftar = rencana[namaSheet];
    barisRingkas.push([namaSheet, daftar.length + " baris"]);
    if (!daftar.length) return;
    var sh = ssArsip.insertSheet(namaSheet);
    var headers = SCHEMA[namaSheet];
    var nilai = [headers].concat(daftar.map(function (x) {
      return headers.map(function (h) {
        var v = x[h];
        return v === undefined || v === null ? "" : String(v);
      });
    }));
    for (var i = 0; i < nilai.length; i += 1000) {
      var potong = nilai.slice(i, i + 1000);
      sh.getRange(i + 1, 1, potong.length, headers.length)
        .setValues(potong);
    }
  });
  ringkasan.getRange(1, 1, barisRingkas.length, 2)
    .setValues(barisRingkas.map(function (r) {
      return [r[0] || "", r[1] || ""];
    }));
  var urlArsip = ssArsip.getUrl ? ssArsip.getUrl() : "";
  // Saldo awal kas per jenis iuran (idempoten via clientRef).
  var saldoKas = {};
  rencana.KasMutasi.forEach(function (m) {
    var delta = (m.jenis === "pengeluaran" ||
      m.jenis === "transfer_keluar") ? -num_(m.jumlah) : num_(m.jumlah);
    saldoKas[m.programId] = (saldoKas[m.programId] || 0) + delta;
  });
  Object.keys(saldoKas).forEach(function (programId) {
    if (!saldoKas[programId]) return;
    var ref = "arsip-periode-" + batas + "-kas-" + programId;
    if (rows_("KasMutasi").some(function (m) {
      return m.clientRef === ref;
    })) return;
    append_("KasMutasi", { id: uid_(), programId: programId,
      jenis: "koreksi", jumlah: saldoKas[programId],
      keterangan: "Saldo awal arsip periode s.d. " + batas,
      refType: "arsip_periode", refId: "", actorId: me.id,
      actorNama: me.nama || "Ketua RT",
      createdAt: batas + "T00:00:00.000Z", clientRef: ref });
  });
  // Saldo awal tabungan per jenis + KK (idempoten via clientRef).
  var saldoTab = {};
  rencana.TransaksiTabungan.forEach(function (t) {
    var kunci = t.programId + "|" + t.kkId;
    saldoTab[kunci] = (saldoTab[kunci] || 0) + num_(t.jumlah);
  });
  Object.keys(saldoTab).forEach(function (kunci) {
    if (!saldoTab[kunci]) return;
    var bagian = kunci.split("|");
    var ref = "arsip-periode-" + batas + "-tab-" + kunci;
    if (rows_("TransaksiTabungan").some(function (t) {
      return t.clientRef === ref;
    })) return;
    append_("TransaksiTabungan", { id: uid_(),
      programId: bagian[0], kkId: bagian[1], jenis: "koreksi",
      jumlah: saldoTab[kunci], status: "tercatat", metodeId: "",
      metodeNama: "", metodeJenis: "", buktiRef: "",
      keterangan: "Saldo awal arsip periode s.d. " + batas,
      alasan: "Arsip periode", dicatatOlehId: me.id,
      dicatatOlehNama: me.nama || "Ketua RT", diverifikasiOleh: "",
      diverifikasiAt: "", refTransaksiId: "", darurat: "",
      createdAt: batas + "T00:00:00.000Z",
      updatedAt: nowIso_(), clientRef: ref, sumber: "arsip_periode" });
  });
  var terhapus = {};
  Object.keys(rencana).forEach(function (namaSheet) {
    terhapus[namaSheet] = deleteRowsByIds_(namaSheet,
      rencana[namaSheet].map(function (x) { return x.id; }));
  });
  audit_(me, "arsip_periode", batas,
    "Arsip s.d. " + batas + " ke " + namaArsip + " (" + urlArsip +
    "): " + Object.keys(terhapus).map(function (k) {
      return k + " " + terhapus[k];
    }).join(", "));
  return { status: "ok", batasTanggal: batas, arsipUrl: urlArsip,
    terhapus: terhapus,
    message: "Arsip Periode selesai. Data sebelum " + batas +
      " tersimpan di spreadsheet \"" + namaArsip +
      "\", saldo awal sudah dicatat, dan detail lama dibersihkan " +
      "dari sheet utama." };
}
function bersihkanMediaKedaluwarsaAction_(req, me) {
  if (!isAdminUtama_(me) && !punyaHak_(me, "kelola_pengaturan") &&
      !punyaHak_(me, "kelola_laporan")) {
    throw new Error("Hanya pengurus yang bisa menjalankan " +
      "pembersihan media");
  }
  var hasil = bersihkanMediaKedaluwarsa_(true);
  hasil.message = "Pembersihan media selesai: " +
    hasil.statusDibersihkan + " status, " +
    hasil.laporanDibersihkan + " laporan dibersihkan.";
  return hasil;
}
/* Trigger harian Apps Script agar pembersihan jalan tanpa
   pengurus membuka aplikasi. Idempoten: trigger yang sudah ada
   tidak didobel. Perlu scope script.scriptapp (ada di
   appsscript.json pendamping); setujui izin saat deploy. */
function bersihkanMediaHarianWargaKu() {
  resetRequestCache_();
  ensureDatabase_();
  return bersihkanMediaKedaluwarsa_(true);
}
// Pengingat otomatis jam 18.00: push hanya ke petugas yang bertugas
// malam itu (yang punya akun aktif), sekali per tanggal per RT
// (dedupe Audit "pengingat_ronda_jam18"). Hari kosong/libur/RT
// tanpa ronda: tidak ada notifikasi. Pengingat manual pengurus
// kurang dari 1 jam sebelumnya juga menahan kiriman ini agar tidak
// dobel membingungkan. Aman diulang.
function pengingatRondaJam18WargaKu() {
  resetRequestCache_();
  ensureDatabase_();
  var tanggal = tanggalHariIni_();
  var auditHariIni = rows_("Audit").filter(function (a) {
    return String(a.target || "") === tanggal &&
      (a.action === "pengingat_ronda_jam18" ||
       a.action === "kirim_pengingat_ronda");
  });
  if (auditHariIni.some(function (a) {
        return a.action === "pengingat_ronda_jam18"; })) {
    return { status: "ok", duplikat: true, terkirim: 0 };
  }
  var manualTerakhir = auditHariIni.sort(function (a, b) {
    return String(b.timestamp).localeCompare(String(a.timestamp));
  })[0];
  if (manualTerakhir) {
    var jeda = Date.now() -
      Date.parse(String(manualTerakhir.timestamp || ""));
    if (!isNaN(jeda) && jeda >= 0 && jeda < 3600000) {
      return { status: "ok", duplikat: true, terkirim: 0,
        message: "Pengingat manual baru dikirim; otomatis dilewati." };
    }
  }
  var ronda = rondaEfektif_(tanggal);
  if (ronda.libur || !ronda.kkIds.length) {
    return { status: "ok", terkirim: 0, penerima: 0,
      libur: ronda.libur };
  }
  var penerima = wargaAktifDariKK_(ronda.kkIds);
  if (!penerima.length) {
    return { status: "ok", terkirim: 0, penerima: 0 };
  }
  var namaRegu = ronda.nama.join(", ");
  var isi = "Anda bertugas ronda malam ini bersama " + namaRegu + "." +
    (ronda.ketuaNama
      ? " Ketua regu " + ronda.ketuaNama + " ⭐⭐⭐." : "");
  var hasil = pushKe_(penerima, null, "🌙 Ronda Malam Ini", isi,
    "ronda");
  audit_(null, "pengingat_ronda_jam18", tanggal,
    "penerima " + penerima.length + " terkirim " +
    num_(hasil && hasil.terkirim) + ": " + namaRegu);
  return { status: "ok", terkirim: num_(hasil && hasil.terkirim),
    penerima: penerima.length, tanggal: tanggal };
}
function pasangTriggerHarianWargaKu_(req, me) {
  if (me && !isAdminUtama_(me) &&
      !punyaHak_(me, "kelola_pengaturan")) {
    throw new Error("Hanya Ketua RT/pengurus pengaturan yang " +
      "bisa memasang trigger harian");
  }
  if (typeof ScriptApp === "undefined") {
    return { status: "ok", terpasang: false,
      message: "Trigger harian tidak tersedia di lingkungan ini; " +
        "pembersihan malas saat aplikasi dibuka tetap jalan." };
  }
  // Dua trigger harian, idempoten: pembersihan media jam 03.00 dan
  // pengingat ronda jam 18.00. Jam mengikuti zona waktu proyek
  // Apps Script RT (seharusnya Asia/Jakarta).
  var terpasang = {};
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction) terpasang[t.getHandlerFunction()] = true;
  });
  var baru = [];
  if (!terpasang["bersihkanMediaHarianWargaKu"]) {
    ScriptApp.newTrigger("bersihkanMediaHarianWargaKu")
      .timeBased().everyDays(1).atHour(3).create();
    baru.push("pembersihan media jam 03.00");
  }
  if (!terpasang["pengingatRondaJam18WargaKu"]) {
    ScriptApp.newTrigger("pengingatRondaJam18WargaKu")
      .timeBased().everyDays(1).atHour(18).create();
    baru.push("pengingat ronda jam 18.00");
  }
  if (baru.length) {
    audit_(me, "pasang_trigger_harian", "",
      "Trigger harian dipasang: " + baru.join(", "));
  }
  return { status: "ok", terpasang: true,
    sudahAda: baru.length === 0,
    message: baru.length
      ? "Trigger harian terpasang: " + baru.join(", ") + "."
      : "Trigger harian (pembersihan media + pengingat ronda " +
        "jam 18.00) sudah terpasang." };
}

/* v0.1.0-beta: Suka umpan gaya Facebook untuk laporan, polling, dan
   komentar. Satu akun satu suka per target, ketuk lagi membatalkan.
   Nama penyuka tidak pernah dikirim ke klien, hanya jumlah +
   sayaSuka. Tanpa notifikasi (hindari spam). */
function petaSukaUmpan_(me) {
  var peta = {}, lihatWarga = {};
  rows_("SukaUmpan").forEach(function (r) {
    var kunci = r.targetJenis + "|" + r.targetId;
    var e = peta[kunci] || (peta[kunci] = { jumlah: 0, saya: false });
    var kunciWarga = kunci + "|" + r.wargaId;
    if (!lihatWarga[kunciWarga]) {
      lihatWarga[kunciWarga] = true;
      e.jumlah++;
    }
    if (r.wargaId === me.id) e.saya = true;
  });
  return peta;
}
function sukaTarget_(peta, jenis, id) {
  return (peta && peta[jenis + "|" + id]) ||
    { jumlah: 0, saya: false };
}
function hapusSukaTarget_(jenis, ids) {
  var set = {};
  (ids || []).forEach(function (id) { set[id] = true; });
  var hapus = rows_("SukaUmpan").filter(function (r) {
    return r.targetJenis === jenis && set[r.targetId];
  }).map(function (r) { return r.id; });
  if (hapus.length) deleteRowsByIds_("SukaUmpan", hapus);
}
function toggleSukaUmpan_(req, me) {
  var jenis = String(req.targetJenis || "").trim().toLowerCase();
  var targetId = String(req.targetId || req.id || "");
  var tabel = { laporan: "LaporanLingkungan", poling: "Poling",
    komentar: "KomentarLaporan", status: "StatusWarga" }[jenis];
  if (!tabel || !targetId) {
    throw new Error("Target suka tidak valid");
  }
  var target = rows_(tabel).filter(function (r) {
    return r.id === targetId; })[0];
  if (!target) throw new Error("Yang disukai sudah tidak ada");
  var refSuka = clientRef_(req);
  var barisSaya = rows_("SukaUmpan").filter(function (r) {
    return r.targetJenis === jenis && r.targetId === targetId &&
      r.wargaId === me.id; });
  var lama = barisSaya[0] || null;
  // Keadaan tujuan dari klien baru; klien lama tanpa tujuan =
  // toggle seperti dulu. Tujuan yang sama diulang (retry/klik
  // dobel dengan clientRef sama) tidak mengubah apa pun lagi.
  var tujuanMentah = req.sayaSuka !== undefined ? req.sayaSuka
    : req.suka !== undefined ? req.suka : req.tujuanSuka;
  var suka = tujuanMentah === undefined
    ? !lama
    : (tujuanMentah === true || String(tujuanMentah) === "1" ||
       String(tujuanMentah).toLowerCase() === "true");
  var berubahSuka = suka !== !!lama;
  if (suka && !lama) {
    append_("SukaUmpan", { id: uid_(), targetJenis: jenis,
      targetId: targetId, wargaId: me.id, createdAt: nowIso_() });
  } else if (!suka && lama) {
    deleteRowsByIds_("SukaUmpan",
      barisSaya.map(function (r) { return r.id; }));
  } else if (barisSaya.length > 1) {
    // Bersihkan baris suka dobel lama, sisakan satu.
    deleteRowsByIds_("SukaUmpan",
      barisSaya.slice(1).map(function (r) { return r.id; }));
  }
  var wargaPenyuka = {};
  rows_("SukaUmpan").forEach(function (r) {
    if (r.targetJenis === jenis && r.targetId === targetId) {
      wargaPenyuka[r.wargaId] = true;
    }
  });
  var jumlah = Object.keys(wargaPenyuka).length;
  if (suka && berubahSuka) {
    // Suka baru: kabari pemiliknya saja (nama penyuka disebut,
    // seperti Facebook; daftar penyuka tetap tidak tampil di
    // umpan). Batal suka dan suka sendiri tanpa notifikasi.
    var pemilikId = jenis === "laporan" ? target.pelaporWargaId
      : jenis === "poling" ? target.pembuatId : target.wargaId;
    var apa = jenis === "laporan" ? "laporan lingkungan Anda"
      : jenis === "poling" ? "polling Anda"
      : jenis === "status" ? "status Anda" : "komentar Anda";
    var menuSuka = (jenis === "status" ||
      (jenis === "komentar" &&
       komentarTargetJenis_(target) === "status"))
      ? "beranda" : "laporan_lingkungan";
    pushKe_([pemilikId], me, "Suka baru",
      me.nama + " menyukai " + apa + ".", menuSuka);
  }
  return { status: "ok", targetJenis: jenis, targetId: targetId,
    suka: suka, sayaSuka: suka, jumlahSuka: jumlah,
    clientRef: refSuka, duplikat: !berubahSuka,
    message: suka ? "Disukai." : "Suka dibatalkan." };
}

/* v0.1.0-beta: komentar/saran warga di kartu laporan (ala umpan).
   Nama penulis komentar tampil untuk semua warga (diskusi
   terbuka); nama pelapor laporan tetap hanya pengurus/pelapor. */
function komentarLaporanOut_(k, me, petaSuka, fotoProfilMap) {
  var sk = sukaTarget_(petaSuka || petaSukaUmpan_(me),
    "komentar", k.id);
  return { id: k.id, laporanId: k.laporanId || "",
    targetJenis: komentarTargetJenis_(k),
    targetId: komentarTargetId_(k), wargaId: k.wargaId,
    indukId: k.indukId || "",
    nama: k.nama || "", teks: k.teks || "",
    fotoProfilUrl: fotoProfilMap
      ? (fotoProfilMap[k.wargaId] || "") : "",
    fotoSampulUrl: fotoSampulMap_
      ? (fotoSampulMap_[k.wargaId] || "") : "",
    createdAt: k.createdAt, punyaSaya: k.wargaId === me.id,
    jumlahSuka: sk.jumlah, sayaSuka: sk.saya };
}
function tambahKomentarLaporan_(req, me) {
  // v0.1.0-beta: komentar umum untuk laporan DAN status warga.
  // Klien lama tanpa targetJenis = laporan (perilaku lama utuh).
  // Komentar dari entri perubahan status menempel ke laporan yang
  // sama (targetId = id laporan), diskusi menyatu.
  var targetJenis = String(req.targetJenis || "laporan")
    .trim().toLowerCase();
  if (targetJenis !== "laporan" && targetJenis !== "status") {
    throw new Error("Target komentar tidak valid");
  }
  var laporanId = String(req.targetId || req.laporanId ||
                         req.id || "");
  var laporan = targetJenis === "status"
    ? rows_("StatusWarga").filter(function (r) {
        return r.id === laporanId; })[0]
    : rows_("LaporanLingkungan").filter(function (r) {
        return r.id === laporanId; })[0];
  if (!laporan) {
    throw new Error(targetJenis === "status"
      ? "Status warga tidak ditemukan"
      : "Laporan lingkungan tidak ditemukan");
  }
  var ref = clientRef_(req);
  if (ref) {
    var lamaRef = cariByClientRef_("KomentarLaporan", ref);
    if (lamaRef) {
      return { status: "ok", duplikat: true, id: lamaRef.id,
        komentar: komentarLaporanOut_(lamaRef, me),
        message: "Komentar ini sudah terkirim sebelumnya." };
    }
  }
  var teks = String(req.teks || "").trim();
  if (!teks) throw new Error("Komentar tidak boleh kosong");
  if (teks.length > 500) {
    throw new Error("Komentar terlalu panjang (maks 500 karakter)");
  }
  // v0.1.0-beta: balasan satu tingkat. Balasan ke balasan menempel
  // ke komentar induk teratas.
  var induk = null, indukId = String(req.indukId || "").trim();
  if (indukId) {
    induk = rows_("KomentarLaporan").filter(function (r) {
      return r.id === indukId &&
        komentarTargetJenis_(r) === targetJenis &&
        komentarTargetId_(r) === laporanId; })[0];
    if (!induk) {
      throw new Error("Komentar yang dibalas sudah tidak ada");
    }
    if (induk.indukId) {
      var teratas = rows_("KomentarLaporan").filter(function (r) {
        return r.id === induk.indukId; })[0];
      if (teratas) induk = teratas;
      indukId = induk.id;
    }
  }
  var row = { id: uid_(),
    laporanId: targetJenis === "laporan" ? laporanId : "",
    wargaId: me.id,
    nama: me.nama, teks: teks, createdAt: nowIso_(),
    clientRef: ref, indukId: induk ? induk.id : "",
    targetJenis: targetJenis, targetId: laporanId };
  append_("KomentarLaporan", row);
  audit_(me, induk ? "balas_komentar_laporan"
                   : "tambah_komentar_laporan", row.id,
    (induk ? "Balasan komentar " + (induk.nama || "") + " di"
           : "Komentar di") +
    (targetJenis === "status"
      ? " status " + (laporan.nama || "")
      : " laporan " + (laporan.lokasi || "")) +
    ": " + teks.slice(0, 120));
  // Push penerima eksplisit tanpa dobel: penulis komentar induk
  // (untuk balasan) + pelapor + pengurus kelola_laporan, selain
  // penulis sendiri. Satu push saja.
  // Komentar/balasan bersifat umum: semua warga berakun aktif
  // selain penulisnya.
  if (targetJenis === "status") {
    pushKe_(semuaWargaAktifIds_(), me,
      induk ? "Balasan komentar di status warga"
            : "Komentar baru di status warga",
      me.nama + (induk ? " membalas komentar di status "
                       : " berkomentar di status ") +
        (laporan.nama || "warga") + ": " + teks.slice(0, 100),
      "beranda");
  } else {
    pushKe_(semuaWargaAktifIds_(), me,
      induk ? "Balasan komentar di laporan lingkungan"
            : "Komentar baru di laporan lingkungan",
      me.nama + (induk ? " membalas komentar di laporan "
                       : " berkomentar di laporan ") +
        (laporan.lokasi || "") + ": " + teks.slice(0, 100),
      "laporan_lingkungan");
  }
  return { status: "ok", id: row.id,
    komentar: komentarLaporanOut_(row, me),
    message: "Komentar terkirim." };
}
function hapusKomentarLaporan_(req, me) {
  var id = String(req.id || req.komentarId || "");
  if (!id) throw new Error("Komentar yang akan dihapus tidak disebut");
  var k = rows_("KomentarLaporan").filter(function (r) {
    return r.id === id; })[0];
  if (!k) {
    return { status: "ok", id: id, duplikat: true,
      message: "Komentar sudah tidak ada (sudah terhapus)." };
  }
  if (k.wargaId !== me.id && !canLaporan_(me)) {
    throw new Error("Hanya penulis komentar atau pengurus laporan " +
      "yang bisa menghapus komentar ini");
  }
  // Hapus induk ikut menghapus balasannya + suka komentar terkait.
  var idsHapus = [id].concat(rows_("KomentarLaporan")
    .filter(function (r) { return r.indukId === id; })
    .map(function (r) { return r.id; }));
  hapusSukaTarget_("komentar", idsHapus);
  deleteRowsByIds_("KomentarLaporan", idsHapus);
  audit_(me, "hapus_komentar_laporan", id,
    "Komentar " + (k.nama || "") + " di " +
    komentarTargetJenis_(k) + " " + komentarTargetId_(k) +
    " dihapus oleh " + me.nama + ": " +
    String(k.teks || "").slice(0, 120));
  return { status: "ok", id: id, message: "Komentar dihapus." };
}


/* v0.1.0-beta: polling warga di umpan Laporan. Satu akun satu suara,
   memilih lagi mengganti suara selama belum tutup. Nama pemilih
   tidak pernah dikirim ke klien, hanya jumlah per pilihan. */
function polingDitutup_(x) {
  if (String(x.status || "") === "ditutup") return true;
  if (x.tutupPada) {
    var t = Date.parse(String(x.tutupPada).slice(0, 10) +
      "T23:59:59+07:00");
    if (isFinite(t) && Date.now() > t) return true;
  }
  return false;
}
function polingOut_(x, me, suaraSemua, petaSuka, fotoProfilMap) {
  if (!petaSuka) petaSuka = petaSukaUmpan_(me);
  var pilihan = [];
  try { pilihan = JSON.parse(x.pilihanJson || "[]"); } catch (e) {}
  if (!Array.isArray(pilihan)) pilihan = [];
  var hasil = pilihan.map(function () { return 0; });
  var suaraSaya = -1, total = 0, suaraTerakhir = "";
  var sukaTerakhir = "";
  rows_("SukaUmpan").forEach(function (r) {
    if (r.targetJenis === "poling" && r.targetId === x.id &&
        String(r.createdAt || "") > sukaTerakhir) {
      sukaTerakhir = String(r.createdAt || "");
    }
  });
  (suaraSemua || []).forEach(function (v) {
    if (v.polingId !== x.id) return;
    var waktuSuara = String(v.updatedAt || v.createdAt || "");
    if (waktuSuara > suaraTerakhir) suaraTerakhir = waktuSuara;
    var idx = Number(v.pilihanIndex);
    if (idx >= 0 && idx < hasil.length) { hasil[idx]++; total++; }
    if (v.wargaId === me.id) suaraSaya = idx;
  });
  return { id: x.id, pembuatId: x.pembuatId,
    namaPembuat: x.namaPembuat || "",
    fotoProfilUrl: fotoProfilMap
      ? (fotoProfilMap[x.pembuatId] || "") : "",
    fotoSampulUrl: fotoSampulMap_
      ? (fotoSampulMap_[x.pembuatId] || "") : "",
    pertanyaan: x.pertanyaan || "",
    pilihan: pilihan, hasil: hasil, totalSuara: total,
    suaraSaya: suaraSaya, tutupPada: x.tutupPada || "",
    ditutup: polingDitutup_(x),
    jumlahSuka: sukaTarget_(petaSuka, "poling", x.id).jumlah,
    sayaSuka: sukaTarget_(petaSuka, "poling", x.id).saya,
    punyaSaya: x.pembuatId === me.id, createdAt: x.createdAt,
    aktivitasTerakhirAt: aktivitasPoling_(x, suaraTerakhir,
                                          sukaTerakhir),
    aktivitasJenis: jenisAktivitasPoling_(x, suaraTerakhir,
                                          sukaTerakhir) };
}
function aktivitasPoling_(x, suaraTerakhir, sukaTerakhir) {
  var waktu = String(x.createdAt || "");
  if (String(suaraTerakhir || "") > waktu) waktu = suaraTerakhir;
  if (String(sukaTerakhir || "") > waktu) waktu = sukaTerakhir;
  if (String(x.updatedAt || "") > waktu) waktu = x.updatedAt;
  return waktu;
}
function jenisAktivitasPoling_(x, suaraTerakhir, sukaTerakhir) {
  var aktivitas = aktivitasPoling_(x, suaraTerakhir, sukaTerakhir);
  if (aktivitas <= String(x.createdAt || "")) return "";
  if (polingDitutup_(x) &&
      String(x.updatedAt || "") >= String(suaraTerakhir || "") &&
      String(x.updatedAt || "") >= String(sukaTerakhir || "")) {
    return "ditutup";
  }
  if (String(sukaTerakhir || "") > String(suaraTerakhir || "") &&
      String(sukaTerakhir || "") >= String(x.updatedAt || "")) {
    return "suka";
  }
  return "suara";
}
function daftarPolingOut_(me, petaSuka, fotoProfilMap) {
  var suara = rows_("SuaraPoling");
  var peta = petaSuka || petaSukaUmpan_(me);
  var suaraTerakhirPerPoling = {}, sukaTerakhirPerPoling = {};
  suara.forEach(function (v) {
    var waktu = String(v.updatedAt || v.createdAt || "");
    if (waktu > String(suaraTerakhirPerPoling[v.polingId] || "")) {
      suaraTerakhirPerPoling[v.polingId] = waktu;
    }
  });
  rows_("SukaUmpan").forEach(function (r) {
    if (r.targetJenis !== "poling") return;
    if (String(r.createdAt || "") >
        String(sukaTerakhirPerPoling[r.targetId] || "")) {
      sukaTerakhirPerPoling[r.targetId] = String(r.createdAt || "");
    }
  });
  return rows_("Poling").slice().sort(function (a, b) {
    var bedaTutup = (polingDitutup_(a) ? 1 : 0) -
      (polingDitutup_(b) ? 1 : 0);
    if (bedaTutup) return bedaTutup;
    return String(aktivitasPoling_(b,
      suaraTerakhirPerPoling[b.id], sukaTerakhirPerPoling[b.id]))
      .localeCompare(String(aktivitasPoling_(a,
        suaraTerakhirPerPoling[a.id],
        sukaTerakhirPerPoling[a.id])));
  }).slice(0, 100).map(function (x) {
    return polingOut_(x, me, suara, peta, fotoProfilMap); });
}
function buatPoling_(req, me) {
  var ref = clientRef_(req);
  if (ref) {
    var lamaRef = cariByClientRef_("Poling", ref);
    if (lamaRef) {
      return { status: "ok", duplikat: true, id: lamaRef.id,
        poling: polingOut_(lamaRef, me, rows_("SuaraPoling")),
        message: "Polling ini sudah dibuat sebelumnya." };
    }
  }
  var pertanyaan = String(req.pertanyaan || "").trim();
  if (!pertanyaan) throw new Error("Pertanyaan polling wajib diisi");
  if (pertanyaan.length > 200) {
    throw new Error("Pertanyaan polling terlalu panjang " +
      "(maks 200 karakter)");
  }
  var pilihanMentah = Array.isArray(req.pilihan) ? req.pilihan : [];
  var pilihan = [], lihat = {};
  pilihanMentah.forEach(function (t) {
    t = String(t || "").trim();
    if (!t) return;
    if (t.length > 80) {
      throw new Error("Setiap pilihan polling maksimal " +
        "80 karakter");
    }
    if (lihat[t.toLowerCase()]) {
      throw new Error("Pilihan polling \"" + t + "\" dobel; " +
        "setiap pilihan harus berbeda");
    }
    lihat[t.toLowerCase()] = true; pilihan.push(t);
  });
  if (pilihan.length < 2 || pilihan.length > 6) {
    throw new Error("Polling harus punya 2 sampai 6 pilihan jawaban");
  }
  var tutupPada = String(req.tutupPada || "").trim().slice(0, 10);
  if (tutupPada && !validTanggal_(tutupPada)) {
    throw new Error("Tanggal tutup polling tidak valid");
  }
  if (tutupPada && tutupPada < tanggalHariIni_()) {
    throw new Error("Tanggal tutup polling tidak boleh " +
      "tanggal lampau");
  }
  var row = { id: uid_(), pembuatId: me.id, namaPembuat: me.nama,
    pertanyaan: pertanyaan, pilihanJson: JSON.stringify(pilihan),
    tutupPada: tutupPada, status: "aktif", createdAt: nowIso_(),
    clientRef: ref, updatedAt: "" };
  row.updatedAt = row.createdAt;
  append_("Poling", row);
  audit_(me, "buat_poling", row.id, pertanyaan);
  var penerima = rows_("Warga").filter(function (w) {
    return w.status === "aktif" && w.id !== me.id;
  }).map(function (w) { return w.id; });
  kirimPush_(penerima, "Polling baru untuk warga",
    me.nama + " membuat polling: " + pertanyaan.slice(0, 100),
    "polling");
  return { status: "ok", id: row.id,
    poling: polingOut_(row, me, []),
    message: "Polling diterbitkan di menu Polling." };
}
function pilihPoling_(req, me) {
  var polingId = String(req.polingId || req.id || "");
  var x = rows_("Poling").filter(function (r) {
    return r.id === polingId; })[0];
  if (!x) throw new Error("Polling tidak ditemukan");
  if (polingDitutup_(x)) {
    throw new Error("Polling ini sudah ditutup, suara tidak bisa " +
      "diubah lagi");
  }
  var pilihan = [];
  try { pilihan = JSON.parse(x.pilihanJson || "[]"); } catch (e) {}
  var idx = Number(req.pilihanIndex);
  if (!isFinite(idx) || idx < 0 || idx >= pilihan.length ||
      Math.floor(idx) !== idx) {
    throw new Error("Pilihan polling tidak valid");
  }
  var lama = rows_("SuaraPoling").filter(function (v) {
    return v.polingId === polingId && v.wargaId === me.id; })[0];
  var now = nowIso_();
  if (lama) {
    updateRow_("SuaraPoling", lama.id,
      { pilihanIndex: idx, updatedAt: now });
  } else {
    append_("SuaraPoling", { id: uid_(), polingId: polingId,
      wargaId: me.id, pilihanIndex: idx, createdAt: now,
      updatedAt: now });
  }
  updateRow_("Poling", polingId, { updatedAt: now });
  x.updatedAt = now;
  audit_(me, lama ? "ganti_suara_poling" : "pilih_poling", polingId,
    "Pilihan " + (idx + 1) + ": " + pilihan[idx]);
  return { status: "ok", id: polingId,
    poling: polingOut_(x, me, rows_("SuaraPoling")),
    message: lama ? "Suara Anda diganti." : "Suara Anda tercatat." };
}
function bolehKelolaPoling_(x, me) {
  return x.pembuatId === me.id || canLaporan_(me);
}
function tutupPoling_(req, me) {
  var id = String(req.id || req.polingId || "");
  var x = rows_("Poling").filter(function (r) {
    return r.id === id; })[0];
  if (!x) throw new Error("Polling tidak ditemukan");
  if (!bolehKelolaPoling_(x, me)) {
    throw new Error("Hanya pembuat polling atau pengurus laporan " +
      "yang bisa menutup polling ini");
  }
  if (!polingDitutup_(x)) {
    var nowTutup = nowIso_();
    updateRow_("Poling", id,
      { status: "ditutup", updatedAt: nowTutup });
    x.status = "ditutup"; x.updatedAt = nowTutup;
    audit_(me, "tutup_poling", id, x.pertanyaan);
    var suara = rows_("SuaraPoling").filter(function (v) {
      return v.polingId === id; });
    var pilihanPol = parseJsonArray_(x.pilihanJson);
    var hitung = pilihanPol.map(function () { return 0; });
    suara.forEach(function (v) {
      var idx = Number(v.pilihanIndex);
      if (idx >= 0 && idx < hitung.length) hitung[idx]++;
    });
    var terbanyak = -1, maksSuara = 0;
    hitung.forEach(function (n, i) {
      if (n > maksSuara) { maksSuara = n; terbanyak = i; }
    });
    pushKe_(semuaWargaAktifIds_(), me, "Polling ditutup",
      "Polling \u201c" + x.pertanyaan + "\u201d ditutup. " +
        (suara.length
          ? "Hasil terbanyak: " + pilihanPol[terbanyak] + " (" +
            maksSuara + " dari " + suara.length + " suara)."
          : "Belum ada suara masuk."),
      "polling");
  }
  return { status: "ok", id: id,
    poling: polingOut_(x, me, rows_("SuaraPoling")),
    message: "Polling ditutup. Hasil akhir tetap tampil." };
}
function hapusPoling_(req, me) {
  var id = String(req.id || req.polingId || "");
  if (!id) throw new Error("Polling yang akan dihapus tidak disebut");
  var x = rows_("Poling").filter(function (r) {
    return r.id === id; })[0];
  if (!x) {
    return { status: "ok", id: id, duplikat: true,
      message: "Polling sudah tidak ada (sudah terhapus)." };
  }
  if (!bolehKelolaPoling_(x, me)) {
    throw new Error("Hanya pembuat polling atau pengurus laporan " +
      "yang bisa menghapus polling ini");
  }
  var suaraIds = rows_("SuaraPoling").filter(function (v) {
    return v.polingId === id; }).map(function (v) { return v.id; });
  if (suaraIds.length) deleteRowsByIds_("SuaraPoling", suaraIds);
  hapusSukaTarget_("poling", [id]);
  deleteRowsByIds_("Poling", [id]);
  audit_(me, "hapus_poling", id,
    x.pertanyaan + " (" + suaraIds.length + " suara ikut terhapus)");
  return { status: "ok", id: id,
    message: "Polling dihapus beserta suaranya." };
}

/* ================= v0.1.0-beta: Relay push terpusat =================
 * Server RT ini TIDAK memegang kredensial Firebase. Push dikirim
 * lewat relay WargaKu (server/WargaKu-Relay.gs, akun pemilik
 * Firebase wargaku-2027) dengan kunci rahasia acak per RT yang
 * dibuat sekali di server ini (ScriptProperties + sheet
 * Pengaturan) dan TIDAK PERNAH dikirim ke APK/warga/bootstrap.
 * Semua panggilan relay best-effort: gagal relay tidak
 * menggagalkan aksi utama, hanya dicatat di audit. */
function relayUrl_() {
  return String(pengaturanMap_().relayUrl || "").trim();
}
function validUrlRelay_(url) {
  return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{30,}\/exec$/
    .test(String(url || "").trim());
}
function kunciRelay_() {
  var kunci = propGet_("RELAY_KUNCI") ||
    String(pengaturanMap_().relayKunci || "").trim();
  if (!kunci) {
    kunci = sha256Hex_(uid_() + ":" + uid_() + ":" + nowIso_());
    simpanPengaturan_("relayKunci", kunci, null);
  }
  if (propGet_("RELAY_KUNCI") !== kunci) propSet_("RELAY_KUNCI", kunci);
  return kunci;
}
function relayFetch_(payload) {
  var url = relayUrl_();
  if (!url) return { status: "error", code: "RELAY_BELUM_DIATUR",
    message: "Relay push belum diatur" };
  if (!validUrlRelay_(url)) {
    // Kunci RT tidak pernah dikirim ke URL sembarang.
    return { status: "error", code: "RELAY_URL_TIDAK_VALID",
      message: "URL relay tidak valid (harus " +
        "https://script.google.com/macros/s/.../exec)" };
  }
  if (typeof UrlFetchApp === "undefined") {
    return { status: "error", code: "RELAY_TIDAK_TERSEDIA",
      message: "UrlFetchApp tidak tersedia" };
  }
  try {
    // Redirect diikuti manual dan hanya ke host Google Apps
    // Script: /exec membalas 302 ke script.googleusercontent.com
    // (echo hasil). Redirect ke host lain ditolak agar kunci RT
    // + token tidak bocor ke server pihak ketiga.
    var resp = UrlFetchApp.fetch(url, {
      method: "post", contentType: "application/json",
      payload: JSON.stringify(payload), muteHttpExceptions: true,
      followRedirects: false });
    for (var lompat = 0; lompat < 3; lompat++) {
      var kodeHttp = resp.getResponseCode();
      if ([301, 302, 303, 307, 308].indexOf(kodeHttp) < 0) break;
      var kepala = {};
      try {
        kepala = (resp.getAllHeaders && resp.getAllHeaders()) || {};
      } catch (eKepala) { kepala = {}; }
      var lokasi = String(kepala.Location || kepala.location || "");
      if (!/^https:\/\/(script\.google\.com|script\.googleusercontent\.com)\//
          .test(lokasi)) {
        return { status: "error", code: "RELAY_REDIRECT_DITOLAK",
          message: "Relay mengalihkan ke alamat yang tidak dikenal" };
      }
      resp = UrlFetchApp.fetch(lokasi, {
        method: "get", muteHttpExceptions: true,
        followRedirects: false });
    }
    var teks = resp.getContentText();
    try { return JSON.parse(teks); }
    catch (e) {
      return { status: "error", code: "RELAY_RESPONS_RUSAK",
        message: "Respons relay tidak valid (HTTP " +
          resp.getResponseCode() + ")" };
    }
  } catch (e) {
    return { status: "error", code: "RELAY_GAGAL",
      message: String(e && e.message || e) };
  }
}
function catatStatusRelay_(ok) {
  var p = pengaturanMap_();
  var nilai = ok ? "1" : "0";
  if (String(p.relayTerhubung || "") !== nilai) {
    simpanBanyakPengaturan_({ relayTerhubung: nilai,
      relayTerakhirSinkron: nowIso_() }, null);
  }
}
function tokenPerangkatAktif_(hanyaAktif) {
  // Sinkron penuh menyertakan warga MENUNGGU: token pendaftar
  // harus ada di relay agar push keputusan persetujuan sampai,
  // termasuk sesudah relay dipasang ulang. jumlahTokenAktif di
  // status relay tetap menghitung warga aktif saja.
  var wargaLayak = {};
  rows_("Warga").forEach(function (w) {
    if (w.status === "aktif" ||
        (!hanyaAktif && w.status === "menunggu")) {
      wargaLayak[w.id] = true;
    }
  });
  return rows_("Perangkat").filter(function (p) {
    return String(p.aktif) === "1" && p.token && wargaLayak[p.wargaId];
  }).map(function (p) {
    return { wargaId: p.wargaId, token: String(p.token),
             platform: p.platform || "android" }; });
}
function sinkronTokenKeRelay_(tokens, actor) {
  if (!relayUrl_()) return { status: "error",
    code: "RELAY_BELUM_DIATUR" };
  var daftar = tokens || tokenPerangkatAktif_();
  // Chunk 200: relay menolak >1000 token sekaligus dan tiap
  // token diproses baris-per-baris di sheet relay; RT besar
  // tidak boleh gagal total / timeout dalam satu panggilan.
  var hasil = { status: "ok", terdaftar: 0 };
  for (var i = 0; i < Math.max(daftar.length, 1); i += 200) {
    var potong = daftar.slice(i, i + 200);
    hasil = relayFetch_({ action: "daftarToken", rtId: rtId_(),
      kunci: kunciRelay_(), tokens: potong });
    if (hasil.status !== "ok" &&
        hasil.code === "RT_TIDAK_TERDAFTAR") {
      // Relay belum kenal RT ini (mis. relay baru dipasang):
      // daftar dulu lalu sinkron ulang sekali.
      var daftarRt = daftarRTKeRelay_(actor, true);
      if (daftarRt.status === "ok") {
        hasil = relayFetch_({ action: "daftarToken", rtId: rtId_(),
          kunci: kunciRelay_(), tokens: potong });
      }
    }
    if (hasil.status !== "ok") break;
  }
  catatStatusRelay_(hasil.status === "ok");
  if (hasil.status !== "ok") {
    audit_(actor, "relay_gagal", "daftarToken",
      String(hasil.message || hasil.code || ""));
  }
  return hasil;
}
function daftarRTKeRelay_(actor, tanpaSinkron) {
  if (!relayUrl_()) return { status: "error",
    code: "RELAY_BELUM_DIATUR",
    message: "Relay push belum diatur" };
  var hasil = relayFetch_({ action: "daftarRT", rtId: rtId_(),
    namaWilayah: wilayah_().namaWilayah, kunci: kunciRelay_() });
  catatStatusRelay_(hasil.status === "ok");
  if (hasil.status === "ok") {
    audit_(actor, "relay_daftar", rtId_(),
      wilayah_().namaWilayah);
    if (!tanpaSinkron) sinkronTokenKeRelay_(null, actor);
  } else {
    audit_(actor, "relay_gagal", "daftarRT",
      String(hasil.message || hasil.code || ""));
  }
  return hasil;
}
function cabutTokenKeRelay_(wargaIds, tokens, actor) {
  if (!relayUrl_()) return { status: "error",
    code: "RELAY_BELUM_DIATUR" };
  var ids = wargaIds || [], toks = tokens || [];
  var hasil = { status: "ok", dicabut: 0 };
  for (var i = 0; i < Math.max(ids.length, toks.length, 1);
       i += 200) {
    hasil = relayFetch_({ action: "cabutToken", rtId: rtId_(),
      kunci: kunciRelay_(), wargaIds: ids.slice(i, i + 200),
      tokens: toks.slice(i, i + 200) });
    if (hasil.status !== "ok") break;
  }
  if (hasil.status !== "ok" &&
      hasil.code !== "RT_TIDAK_TERDAFTAR") {
    audit_(actor, "relay_gagal", "cabutToken",
      String(hasil.message || hasil.code || ""));
  }
  return hasil;
}
function kirimPush_(penerimaWargaIds, judul, isi, menu) {
  // Best-effort, penerima SELALU eksplisit (tidak ada broadcast).
  try {
    var penerima = [], lihat = {};
    (penerimaWargaIds || []).forEach(function (id) {
      id = String(id || "");
      if (id && !lihat[id]) { lihat[id] = true; penerima.push(id); }
    });
    if (!penerima.length || !relayUrl_()) {
      return { status: "ok", terkirim: 0, dilewati: true };
    }
    var namaWilayah = wilayah_().namaWilayah;
    var judulFinal = String(judul || "WargaKu");
    if (namaWilayah && judulFinal.indexOf(namaWilayah) < 0) {
      judulFinal = namaWilayah + " — " + judulFinal;
    }
    // Chunk 100 penerima: relay mengirim FCM satu-per-satu,
    // satu panggilan raksasa mudah timeout Apps Script dan
    // seluruh kiriman dianggap gagal. Hasil digabung; berhenti
    // pada rate limit (chunk berikutnya pasti ditolak juga).
    var hasil = { status: "ok", terkirim: 0, gagal: 0,
      penerima: penerima.length, tanpaToken: 0, tokenMati: 0 };
    for (var i = 0; i < penerima.length; i += 100) {
      var potong = relayFetch_({ action: "kirim", rtId: rtId_(),
        kunci: kunciRelay_(), judul: judulFinal,
        isi: String(isi || ""),
        data: { menu: String(menu || ""), rtId: rtId_() },
        penerimaWargaIds: penerima.slice(i, i + 100) });
      if (potong.status !== "ok") {
        hasil.status = "error";
        hasil.code = potong.code || "RELAY_GAGAL";
        hasil.message = potong.message || "";
        hasil.gagal += penerima.length - i;
        break;
      }
      hasil.terkirim += Number(potong.terkirim) || 0;
      hasil.gagal += Number(potong.gagal) || 0;
      hasil.tanpaToken += Number(potong.tanpaToken) || 0;
      hasil.tokenMati += Number(potong.tokenMati) || 0;
    }
    if (hasil.status !== "ok") {
      catatStatusRelay_(false);
      audit_(null, "relay_gagal", "kirim:" + String(menu || ""),
        String(hasil.message || hasil.code || ""));
    }
    return hasil;
  } catch (e) {
    try {
      audit_(null, "relay_gagal", "kirim:" + String(menu || ""),
        String(e && e.message || e));
    } catch (e2) {}
    return { status: "error", code: "RELAY_GAGAL",
      message: String(e && e.message || e) };
  }
}
function statusRelayOut_() {
  var p = pengaturanMap_();
  var url = String(p.relayUrl || "").trim();
  return { terhubung: !!url && String(p.relayTerhubung || "") === "1",
    relayUrl: url, rtId: rtId_(),
    namaWilayah: wilayah_().namaWilayah,
    jumlahTokenAktif: tokenPerangkatAktif_(true).length,
    terakhirSinkron: p.relayTerakhirSinkron || "" };
}
function requirePengurus_(me) {
  if (!isAdminUtama_(me) &&
      !parseJsonArray_(me.jabatanIds).length) {
    throw new Error("Hanya pengurus yang bisa melihat status relay");
  }
}
function statusRelay_(me) {
  requirePengurus_(me);
  var out = statusRelayOut_();
  out.status = "ok";
  return out;
}
function saveRelayPengaturan_(req, me) {
  requireHak_(me, "kelola_pengaturan");
  var url = String(req.relayUrl || "").trim();
  if (url && !validUrlRelay_(url)) {
    throw new Error("URL relay harus " +
      "https://script.google.com/macros/s/.../exec");
  }
  var lama = relayUrl_();
  if (url !== lama) {
    simpanPengaturan_("relayUrl", url, me);
    audit_(me, "atur_relay", "",
      url ? "Relay push diatur" : "Relay push dimatikan");
  }
  var hasilDaftar = null;
  if (url) {
    hasilDaftar = daftarRTKeRelay_(me);
  } else {
    catatStatusRelay_(false);
  }
  var out = statusRelayOut_();
  out.status = "ok";
  out.message = !url ? "Relay push dimatikan."
    : hasilDaftar && hasilDaftar.status === "ok"
      ? "Terhubung ke relay. Token perangkat warga tersinkron."
      : "URL relay tersimpan, tetapi belum terhubung: " +
        String((hasilDaftar && hasilDaftar.message) || "gagal") +
        ". Periksa URL /exec relay lalu simpan lagi.";
  return out;
}
function tesNotifikasiRelay_(req, me) {
  if (!isAdminUtama_(me) && !punyaHak_(me, "kelola_pengaturan")) {
    throw new Error("Hanya Ketua RT/pengurus pengaturan yang " +
      "bisa mengirim tes notifikasi");
  }
  if (!relayUrl_()) {
    throw new Error("Relay push belum diatur. Isi URL relay dulu.");
  }
  var daftar = daftarRTKeRelay_(me);
  if (daftar.status !== "ok") {
    throw new Error("Belum terhubung ke relay: " +
      String(daftar.message || daftar.code || "gagal"));
  }
  var hasil = kirimPush_([me.id], "Tes notifikasi",
    "Notifikasi WargaKu " + wilayah_().namaWilayah +
      " berfungsi.", "beranda");
  if (hasil.status !== "ok") {
    throw new Error("Tes notifikasi gagal: " +
      String(hasil.message || hasil.code || "gagal"));
  }
  audit_(me, "tes_notifikasi_relay", me.id,
    "terkirim " + num_(hasil.terkirim));
  return { status: "ok", terkirim: num_(hasil.terkirim),
    penerima: 1,
    message: num_(hasil.terkirim) > 0
      ? "Tes notifikasi terkirim ke HP Anda."
      : "Relay terhubung, tetapi belum ada token perangkat aktif " +
        "untuk akun Anda. Buka aplikasi di HP dan izinkan " +
        "notifikasi, lalu tes lagi." };
}
function kirimPengingatRonda_(req, me) {
  requireHak_(me, "kelola_ronda");
  var ref = clientRef_(req);
  if (ref) {
    var lama = rows_("Audit").filter(function (a) {
      return a.action === "kirim_pengingat_ronda" &&
        String(a.detail || "").indexOf("ref:" + ref) >= 0;
    })[0];
    if (lama) {
      return { status: "ok", duplikat: true, terkirim: 0,
        message: "Pengingat ronda ini sudah dikirim." };
    }
  }
  var hariIni = tanggalHariIni_();
  var efektif = rondaEfektif_(hariIni);
  if (efektif.libur) {
    return { status: "ok", terkirim: 0, penerima: 0, libur: true,
      message: "Ronda malam ini libur" +
        (efektif.alasanLibur ? ": " + efektif.alasanLibur : "") +
        ". Pengingat tidak dikirim." };
  }
  var pengingatTerakhir = rows_("Audit").filter(function (a) {
    return (a.action === "kirim_pengingat_ronda" ||
            a.action === "pengingat_ronda_jam18") &&
      String(a.target || "") === hariIni;
  }).sort(function (a, b) {
    return String(b.timestamp).localeCompare(String(a.timestamp));
  })[0];
  if (pengingatTerakhir) {
    var jeda = Date.now() -
      Date.parse(String(pengingatTerakhir.timestamp || ""));
    if (!isNaN(jeda) && jeda >= 0 && jeda < 3600000) {
      return { status: "ok", duplikat: true, terkirim: 0,
        penerima: 0, tanggal: hariIni,
        message: "Pengingat ronda malam ini sudah dikirim kurang " +
          "dari 1 jam lalu. Coba lagi nanti agar warga tidak " +
          "kebanjiran notifikasi." };
    }
  }
  var penerima = wargaAktifDariKK_(efektif.kkIds).filter(function (id) {
    return String(id) !== String(me.id);
  });
  var hasil = pushKe_(penerima, me, "Pengingat ronda malam ini",
    "Regu " + efektif.namaHari + " (" + hariIni +
      ") bertugas ronda malam ini.", "ronda");
  audit_(me, "kirim_pengingat_ronda", hariIni,
    "penerima " + penerima.length + " terkirim " +
    num_(hasil && hasil.terkirim) + (ref ? " ref:" + ref : ""));
  return { status: "ok", terkirim: num_(hasil && hasil.terkirim),
    penerima: penerima.length, libur: false,
    tanggal: hariIni, namaHari: efektif.namaHari,
    message: penerima.length
      ? "Pengingat terkirim ke regu malam ini yang punya akun."
      : "Regu malam ini belum ada yang punya akun aplikasi." };
}
