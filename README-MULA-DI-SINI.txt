KEDAI EBOOK ANDA — STARTER KIT CLOUDFLARE PAGES + TOYYIBPAY

PENTING
- Ini ialah starter kit kedai dengan troli dan fungsi menjana bil ToyyibPay.
- Pembayaran sebenar BELUM diaktifkan sehingga anda memasukkan kategori dan secret key ToyyibPay di Cloudflare.
- Jangan masukkan Secret Key dalam HTML, products.js atau mana-mana fail yang boleh dilihat pengunjung.
- Halaman status pulang bukan bukti muktamad wang telah diterima. Semak transaksi di akaun ToyyibPay sebelum menyerahkan ebook secara automatik.
- Untuk penghantaran ebook automatik, perlu tambah storan pesanan dan callback yang disahkan serta sistem penghantaran fail. Belum disertakan dalam starter kit ini.

STRUKTUR
- index.html / styles.css / store.js: kedai dan troli
- products.js: senarai produk yang boleh dikemas kini
- functions/api/create-payment.js: backend Cloudflare Pages untuk cipta bil ToyyibPay
- payment-result.html: paparan selepas kembali daripada ToyyibPay
- assets/products/: letak imej produk

LANGKAH 1 — TOYYIBPAY
1. Daftar/log masuk akaun ToyyibPay dan lengkapkan pengesahan akaun.
2. Cipta satu Category bernama KEDAI EBOOK ANDA.
3. Salin Category Code.
4. Dapatkan User Secret Key daripada akaun ToyyibPay.
5. Uji dahulu menggunakan akaun sandbox di https://dev.toyyibpay.com. Untuk sandbox, tetapkan TOYYIBPAY_MODE=sandbox.

LANGKAH 2 — CLOUDflare PAGES
1. Muat naik keseluruhan folder projek ini ke GitHub sebagai satu repository.
2. Cloudflare Dashboard > Workers & Pages > Create > Pages > Connect to Git.
3. Pilih repository.
4. Framework preset: None. Build command: kosong. Build output directory: / (root).
5. Deploy.
6. Pages project > Settings > Variables and Secrets > Add:
   TOYYIBPAY_SECRET_KEY = Secret Key ToyyibPay (tandakan sebagai Secret)
   TOYYIBPAY_CATEGORY_CODE = Category Code
   TOYYIBPAY_MODE = sandbox atau live
   SITE_URL = URL kedai, contoh https://nama-kedai.pages.dev
7. Redeploy selepas menambah/mengubah variables.

PRODUK YANG TELAH DIMASUKKAN
Enam ebook (ebook-01 hingga ebook-06) dan satu produk game (game-01: Jom Belajar English, 20 game kanak-kanak). Setiap satu berharga RM10.00.
Gambar produk berada dalam assets/products/.

PENGHANTARAN GAME (game-01)
- Game berada di alamat rahsia: /games/jbe-7d8cf7e1c08364299aef/
  Contoh: https://nama-kedai.pages.dev/games/jbe-7d8cf7e1c08364299aef/
- JANGAN letak alamat ini di laman kedai, Telegram awam atau media sosial.
- Selepas pembeli membayar, SEMAK transaksi di akaun ToyyibPay dahulu, kemudian hantar alamat ini kepada pembeli melalui e-mel, WhatsApp atau Telegram peribadi.
- Sesiapa yang ada alamat ini boleh membuka game. Jika alamat tersebar, tukar nama folder games/jbe-7d8cf7e1c08364299aef kepada nama rawak baharu dan berikan alamat baharu kepada pembeli sah.

LANGKAH 3 — TAMBAH / UBAH PRODUK
Edit products.js:
{id:"ebook-07",name:"Nama ebook",description:"Penerangan",price:10.00,image:"/assets/products/ebook-07.jpg",badge:"EBOOK"}

Untuk produk baharu, tambah ID dan harga yang sama dalam catalog di:
functions/api/create-payment.js
Harga di backend mesti sepadan dengan harga di products.js. Bagi enam produk sedia ada, harga RM10.00 (1000 sen) telah diselaraskan. Backend ialah sumber harga sebenar bagi mengelakkan pelanggan mengubah harga dari browser.
Letak gambar dalam assets/products/ dan pastikan nama fail sama seperti nilai image.
Bagi produk baharu, pastikan ID unik. Elakkan memadam ID produk lama jika ada pesanan terdahulu.

LANGKAH 4 — UJIAN
1. Jalankan ujian menggunakan sandbox dahulu.
2. Cuba tambah satu produk, ubah kuantiti, dan buat checkout.
3. Pastikan bil ToyyibPay menunjukkan amaun yang betul.
4. Uji bayaran berjaya, gagal dan dibatalkan.
5. Sebelum live, tukar TOYYIBPAY_MODE kepada live dan masukkan secret/category code akaun live.

CATATAN TEKNIKAL
- Endpoint create-payment menggunakan harga produk dari katalog backend, bukan jumlah yang dihantar browser.
- Payment channel ditetapkan kepada FPX (billPaymentChannel=0). Tukar hanya selepas semak saluran yang diaktifkan pada akaun ToyyibPay.
- Callback pembayaran dan pengesahan transaksi server-to-server belum dipasang. Jangan jadikan query status_id pada return URL sebagai satu-satunya pengesahan pembayaran.
- Starter kit ini tidak menyimpan rekod pesanan dan tidak menghantar fail ebook secara automatik.
