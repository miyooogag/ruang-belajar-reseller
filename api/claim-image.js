import sharp from 'sharp';

const esc = s => String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

// Gambar claim key mengikuti template aslinya persis:
// tulisan lama dihapus lalu diganti di posisi yang sama persis —
// MADE BY + nama di papan neon, tanggal+jam claim di bar bawah papan,
// jam meja sama dengan jam claim, key di layar komputer tengah,
// foto profil yang claim di layar komputer kiri.
export async function makeClaimImage({ name, key, profileBuffer }) {
  const W = 1472, H = 838; // 2x template 736x419, semua koordinat di bawah = 2x posisi asli
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 3600 * 1000);
  const pad = n => String(n).padStart(2, '0');
  const clock = pad(wib.getUTCHours()) + ':' + pad(wib.getUTCMinutes());
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const dateText = wib.getUTCDate() + ' ' + months[wib.getUTCMonth()] + ' ' + wib.getUTCFullYear() + ' • ' + clock + ' WIB';
  const displayName = esc(String(name || 'Kakak').slice(0, 16).toUpperCase());

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="neon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#a5e3ff"/><stop offset="0.45" stop-color="#ffd3ec"/><stop offset="1" stop-color="#9fd0ff"/>
    </linearGradient>
    <linearGradient id="signBg" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3b6fd4"/><stop offset="0.5" stop-color="#c86bb8"/><stop offset="1" stop-color="#3b6fd4"/>
    </linearGradient>
  </defs>
  <!-- papan neon: hapus tulisan lama, ganti sejajar di dalam papannya -->
  <rect x="330" y="88" width="812" height="128" rx="14" fill="url(#signBg)" opacity="1"/>
  <text x="736" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="76" fill="url(#neon)" stroke="#eaf6ff" stroke-width="1.5" letter-spacing="3">${displayName}</text>
  <!-- bar bawah papan: tanggal + jam claim, sejajar bar aslinya -->
  <rect x="405" y="220" width="662" height="46" rx="8" fill="#dbeafe"/>
  <text x="736" y="252" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="29" fill="#312e81">${esc(dateText)}</text>
  <!-- jam meja: tepat di atas jam aslinya -->
  <rect x="268" y="356" width="118" height="42" rx="6" fill="#3b1454"/>
  <text x="327" y="388" text-anchor="middle" font-family="monospace" font-weight="700" font-size="32" fill="#fda4af">${clock}</text>
  <!-- layar komputer tengah: key menyatu di layarnya, tanpa kartu melayang -->
  <rect x="610" y="430" width="262" height="192" rx="8" fill="#f4f7ff"/>
  <text x="741" y="486" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="27" fill="#7c4dff">KEY KAMU</text>
  <text x="741" y="548" text-anchor="middle" font-family="monospace" font-weight="900" font-size="38" fill="#1e1b4b">${esc(key)}</text>
  <text x="741" y="590" text-anchor="middle" font-family="Arial, sans-serif" font-size="23" fill="#64748b">selamat belajar</text>
</svg>`;

  const baseRes = await fetch('https://ruang-belajar-reseller.vercel.app/assets/claim-template.jpg');
  const base = Buffer.from(await baseRes.arrayBuffer());
  const layers = [{ input: Buffer.from(svg), top: 0, left: 0 }];
  if (profileBuffer) {
    // foto profil pas di layar komputer kiri
    const photo = await sharp(profileBuffer).resize(146, 106, { fit: 'cover' }).png().toBuffer();
    layers.push({ input: photo, top: 458, left: 158 });
  }
  return sharp(base).resize(W, H).composite(layers).jpeg({ quality: 92 }).toBuffer();
}
