# Button (Tombol Tindakan)

Komponen `Button` digunakan untuk memicu tindakan utama maupun sekunder di dalam antarmuka Komerce Design System. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh dibaca langsung dari file skenario asli saat waktu build.

## 1. Pemakaian Dasar (`button/basic`)

Klik tombol di bawah untuk memverifikasi bahwa komponen telah terpasang secara native dan menjalankan *event handler* secara langsung.

::scenario{id="button/basic"}

## 2. Pemicu Notifikasi (`toast/basic`)

Tombol sering dipakai untuk memicu umpan balik melalui `createOverlayController` dan `ToastViewport`. Notifikasi muncul di sudut kanan atas *viewport* browser, bukan terkurung di dalam kotak demo.

::scenario{id="toast/basic"}

## 3. Pemicu Konfirmasi (`alert-dialog/basic`)

Untuk tindakan destruktif seperti menghapus produk, tombol membuka `AlertDialog`. Dialog menutupi seluruh layar, mengunci *scroll* halaman, menjebak fokus (*focus trap*), menutup saat tombol `Escape` ditekan, dan mengembalikan fokus ke tombol pemicu.

::scenario{id="alert-dialog/basic"}
