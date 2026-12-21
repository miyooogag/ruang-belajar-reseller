import sharp from 'sharp';

const esc = s => String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
// Posisi kepala 9 karakter di gambar 500x288, diskalakan 2x jadi 1000x576
const HEADS = [90, 170, 260, 360, 490, 610, 730, 840, 930];

function wrap(text, per) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > per && line) { lines.push(line); line = w; }
    else line = (line + ' ' + w).trim();
    while (line.length > per) { lines.push(line.slice(0, per)); line = line.slice(per); }
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

// Gambar ngobrol virtual: bubble pixel di atas karakter yang bergantian,
// isinya nama pengirim + pesan yang dia kirim di grup.
export async function makeChatImage({ name, text, turn }) {
  const W = 1000, H = 576;
  const cx = HEADS[Math.abs(turn) % HEADS.length];
  const lines = wrap(String(text || '').slice(0, 90), 18);
  const bw = Math.max(210, Math.min(430, Math.max(...lines.map(l => l.length), String(name).length) * 17 + 44));
  const bh = 58 + lines.length * 34;
  const bx = Math.max(8, Math.min(W - bw - 8, cx - bw / 2));
  const by = Math.max(10, 250 - bh);
  const tspans = lines.map((l, i) => `<text x="${bx + bw / 2}" y="${by + 84 + i * 34}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="27" fill="#2b1b4b">${esc(l)}</text>`).join('');
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="34" fill="rgba(255,255,255,0.96)" stroke="#ff96be" stroke-width="6"/>
  <polygon points="${cx - 18},${by + bh - 4} ${cx + 18},${by + bh - 4} ${cx},${by + bh + 26}" fill="rgba(255,255,255,0.96)"/>
  <text x="${bx + bw / 2}" y="${by + 42}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="26" fill="#c2417a">${esc(String(name || 'kak').slice(0, 20))}</text>
  ${tspans}
</svg>`;
  const baseRes = await fetch('https://ruang-belajar-reseller.vercel.app/assets/chat-scene.jpg');
  const base = Buffer.from(await baseRes.arrayBuffer());
  return sharp(base).resize(W, H).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]).jpeg({ quality: 92 }).toBuffer();
}
