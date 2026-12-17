// Cloudflare Pages Function: POST /api/create-payment
// Mencipta bil ToyyibPay berdasarkan troli pembeli.
// Harga diambil daripada CATALOG di bawah (dalam sen), BUKAN daripada browser.
// Pastikan setiap ID dan harga di sini sama dengan products.js.
//
// Pemboleh ubah persekitaran (Cloudflare Pages > Settings > Variables and Secrets):
//   TOYYIBPAY_SECRET_KEY     (Secret)
//   TOYYIBPAY_CATEGORY_CODE
//   TOYYIBPAY_MODE           sandbox | live
//   SITE_URL                 contoh https://nama-kedai.pages.dev

const CATALOG = {
  "ebook-01": { name: "Affiliate Marketing", price: 1000 },
  "ebook-02": { name: "Menjahit Dari Rumah", price: 1000 },
  "ebook-03": { name: "Resepi Pantai Timur", price: 1000 },
  "ebook-04": { name: "Hubungan Suami Isteri", price: 1000 },
  "ebook-05": { name: "WhatsApp Bisnes", price: 1000 },
  "ebook-06": { name: "Berniaga Dari Rumah", price: 1000 },
  "game-01": { name: "Jom Belajar English", price: 1000 },
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

const clean = (v, max) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  if (!env.TOYYIBPAY_SECRET_KEY || !env.TOYYIBPAY_CATEGORY_CODE || !env.SITE_URL) {
    return json({ error: "Sistem bayaran belum disediakan. Sila hubungi pihak kedai." }, 503);
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Permintaan tidak sah." }, 400);
  }

  const name = clean(data.name, 80);
  const email = clean(data.email, 120);
  const phone = clean(data.phone, 20).replace(/[^0-9+]/g, "");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 9) {
    return json({ error: "Sila isi nama, e-mel dan nombor telefon yang sah." }, 400);
  }

  const items = Array.isArray(data.items) ? data.items : [];
  let total = 0;
  const lines = [];
  for (const it of items) {
    const p = CATALOG[it?.id];
    const q = Math.floor(Number(it?.quantity));
    if (!p || !Number.isFinite(q) || q < 1 || q > 20) {
      return json({ error: "Troli mengandungi produk atau kuantiti yang tidak sah." }, 400);
    }
    total += p.price * q;
    lines.push(`${p.name} x${q}`);
  }
  if (!lines.length || total <= 0) return json({ error: "Troli kosong." }, 400);

  const base = env.TOYYIBPAY_MODE === "live" ? "https://toyyibpay.com" : "https://dev.toyyibpay.com";
  const site = env.SITE_URL.replace(/\/+$/, "");
  const ref = "KEA-" + Date.now().toString(36).toUpperCase() + "-" + crypto.randomUUID().slice(0, 6).toUpperCase();

  const form = new URLSearchParams({
    userSecretKey: env.TOYYIBPAY_SECRET_KEY,
    categoryCode: env.TOYYIBPAY_CATEGORY_CODE,
    billName: "KEDAI EBOOK ANDA".slice(0, 30),
    billDescription: clean(lines.join(", "), 100),
    billPriceSetting: "1",
    billPayorInfo: "1",
    billAmount: String(total),
    billReturnUrl: `${site}/payment-result.html`,
    billExternalReferenceNo: ref,
    billTo: name,
    billEmail: email,
    billPhone: phone,
    billPaymentChannel: "0",
  });

  let result;
  try {
    const res = await fetch(`${base}/index.php/api/createBill`, { method: "POST", body: form });
    result = await res.json();
  } catch {
    return json({ error: "Tidak dapat menghubungi ToyyibPay. Sila cuba lagi." }, 502);
  }

  const billCode = Array.isArray(result) && result[0]?.BillCode;
  if (!billCode) return json({ error: "ToyyibPay tidak dapat mencipta bil. Sila cuba lagi." }, 502);

  return json({ paymentUrl: `${base}/${billCode}`, reference: ref });
}
