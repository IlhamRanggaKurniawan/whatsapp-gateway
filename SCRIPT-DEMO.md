# Script kasar demo (3-4 menit)

Ucapkan dengan kata-katamu sendiri, ini hanya kerangka.

**Sebelum merekam:** `npm install` sudah selesai, folder `auth_info` dihapus (supaya mulai dari QR),
HP dengan WhatsApp siap, perekam layar penuh sudah dites.

1. **Pembuka (15 dtk).** Sebut nama dan tugas: "Tugas 3, halaman login custom untuk WhatsApp gateway dengan Baileys."
2. **Jalankan (15 dtk).** Di terminal ketik `npm start`, lalu buka http://127.0.0.1:3000.
3. **Login QR (45 dtk).** Tunjukkan halaman dan QR. Jelaskan: QR datang dari event `connection.update` milik Baileys,
   dikirim ke browser lewat SSE. Scan dari HP (Perangkat tertaut -> Tautkan perangkat).
   Halaman berubah ke "Berhasil terhubung" beserta nama dan nomor.
4. **Sesi tersimpan (30 dtk).** Tunjukkan folder `auth_info`. Matikan server (Ctrl+C), jalankan lagi, refresh:
   langsung "Terhubung" tanpa scan. Jelaskan `creds.update` dan `saveCreds`.
5. **Logout (15 dtk).** Klik Logout: sesi dihapus, QR baru muncul.
6. **Kode pairing (45 dtk, opsional).** Tab "Kode Pairing", isi nomor, ambil kode, ketik di WhatsApp
   (Tautkan dengan nomor telepon).
7. **Jelaskan kode (60-90 dtk).** Buka tiga file:
   - `wa.js`: `makeWASocket`, event `connection.update` (qr, open, close), reconnect, logout.
   - `server.js`: endpoint `/api/events` (SSE), `/api/pair`, `/api/logout`.
   - `app.js`: fungsi `render()` mengubah tampilan sesuai status dari server.
8. **Penutup (10 dtk).** Sebut bahwa demo memakai video karena proses Node harus terus berjalan.

**Siapkan jawaban untuk:** kenapa SSE dan bukan polling? Kenapa harus `saveCreds`? Kenapa sambung ulang
setelah scan pertama (kode 515)? Apa isi `auth_info` dan kenapa tidak boleh dibagikan?
