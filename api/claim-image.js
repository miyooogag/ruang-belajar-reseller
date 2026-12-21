import sharp from 'sharp';

const esc = s => String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

// Gambar claim key gaya template "MADE BY ...":
// nama yang claim di papan atas, tanggal+jam claim di bawahnya,
// jam di jam meja sama dengan jam claim, key di layar komputer tengah,
// foto profil yang claim di layar komputer kiri.
export async function makeClaimImage({ name, key, profileBuffer }) {
  const W = 1472, H = 838; // 2x dari template 736x419
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 3600 * 1000);
  const pad = n => String(n).padStart(2, '0');
  const clock = pad(wib.getUTCHours()) + ':' + pad(wib.getUTCMinutes());
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const dateText = wib.getUTCDate() + ' ' + months[wib.getUTCMonth()] + ' ' + wib.getUTCFullYear() + ' • ' + clock + ' WIB';
  const displayName = esc(String(name || 'Kakak').slice(0, 18).toUpperCase());

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sign" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7dd3fc"/><stop offset="0.5" stop-color="#f9a8d4"/><stop offset="1" stop-color="#60a5fa"/>
    </linearGradient>
  </defs>
  <!-- papan MADE BY -->
  <rect x="330" y="62" width="812" height="150" rx="18" fill="#1e1b4b" stroke="url(#sign)" stroke-width="8"/>
  <text x="736" y="162" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="84" fill="url(#sign)" letter-spacing="2">MADE BY ${displayName}</text>
  <!-- bar tanggal -->
  <rect x="380" y="210" width="712" height="58" rx="10" fill="#e0e7ff"/>
  <text x="736" y="248" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="30" fill="#3730a3">${esc(dateText)}</text>
  <!-- jam meja -->
  <rect x="250" y="348" width="126" height="42" rx="8" fill="#2a1245"/>
  <text x="313" y="380" text-anchor="middle" font-family="monospace" font-weight="700" font-size="34" fill="#fda4af">${clock}</text>
  <!-- layar komputer tengah: key -->
  <rect x="598" y="408" width="286" height="218" rx="12" fill="#f8fafc"/>
  <text x="741" y="478" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="30" fill="#7c4dff">🔑 KEY KAMU</text>
  <text x="741" y="545" text-anchor="middle" font-family="monospace" font-weight="900" font-size="36" fill="#1e1b4b">${esc(key)}</text>
  <text x="741" y="592" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#64748b">selamat belajar 🎀</text>
</svg>`;

  const baseRes = await fetch('https://ruang-belajar-reseller.vercel.app/assets/claim-template.jpg');
  const base = Buffer.from(await baseRes.arrayBuffer());
  const layers = [{ input: Buffer.from(svg), top: 0, left: 0 }];
  if (profileBuffer) {
    const photo = await sharp(profileBuffer).resize(150, 118, { fit: 'cover' }).png().toBuffer();
    layers.push({ input: photo, top: 452, left: 152 });
  }
  return sharp(base).resize(W, H).composite(layers).jpeg({ quality: 90 }).toBuffer();
}
