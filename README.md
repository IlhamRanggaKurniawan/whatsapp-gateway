# WA Gateway Login (Baileys)

Halaman login custom untuk WhatsApp gateway. Tampilan dibuat dengan HTML/CSS/JavaScript biasa,
terhubung ke library [Baileys](https://github.com/WhiskeySockets/Baileys) lewat server Node.js.

## Cara menjalankan

Syarat: Node.js 20 atau lebih baru (`node -v`) dan koneksi internet.

```
npm install
npm start
```

Buka http://127.0.0.1:3000 di browser.

## Cara menggunakan

1. **Login lewat QR:** di HP buka WhatsApp -> Perangkat tertaut -> Tautkan perangkat -> arahkan kamera ke QR di halaman.
2. **Login lewat kode pairing:** buka tab "Kode Pairing", isi nomor WhatsApp (62xxxxxxxxxx atau 08xxxxxxxxxx), klik "Dapatkan kode".
   Di WhatsApp pilih Tautkan perangkat -> Tautkan dengan nomor telepon -> ketik kodenya.
3. Setelah berhasil, halaman berubah menjadi "Berhasil terhubung" dan menampilkan nama dan nomor akun.
4. **Logout:** tombol Logout menghapus sesi dan menampilkan QR baru.

Sesi login disimpan di folder `auth_info/`, jadi setelah server dimatikan dan dijalankan lagi, tidak perlu scan ulang.
Hapus folder itu (atau klik Logout) untuk login dengan akun lain. Jangan membagikan atau meng-commit folder ini.

## Struktur

| File | Fungsi |
|---|---|
| `wa.js` | Koneksi Baileys: socket, QR, pairing code, reconnect, logout |
| `server.js` | Server Express: menyajikan halaman dan mengirim status ke browser (SSE) |
| `public/index.html`, `style.css`, `app.js` | Tampilan login custom |

## Catatan

- Baileys adalah library tidak resmi. Pakai nomor cadangan, bukan nomor utama, dan jangan untuk spam.
- Server hanya bisa diakses dari komputer ini (127.0.0.1) dan tidak memakai password.
  Jangan dibuka ke internet tanpa menambah autentikasi.
