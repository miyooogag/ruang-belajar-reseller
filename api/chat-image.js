import sharp from 'sharp';

const esc = s => String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
// Posisi kepala 9 karakter di GIF 500x288
const HEADS = [45, 85, 130, 180, 245, 305, 365, 420, 465];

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
  return lines.slice(0, 3);
}

// GIF ngobrol virtual: gambarnya bergerak seperti video aslinya,
// bubble pixel kecil di atas karakter yang bergantian tiap pesan,
// isinya nama pengirim + pesan yang dia kirim di grup.
export async function makeChatGif({ name, text, turn }) {
  const W = 500, H = 288;
  const cx = HEADS[Math.abs(turn) % HEADS.length];
  const lines = wrap(String(text || '').slice(0, 70), 16);
  const bw = Math.max(110, Math.min(220, Math.max(...lines.map(l => l.length), String(name).length) * 8 + 24));
  const bh = 30 + lines.length * 17;
  const bx = Math.max(4, Math.min(W - bw - 4, cx - bw / 2));
  const by = Math.max(6, 128 - bh);
  const tspans = lines.map((l, i) => `<text x="${bx + bw / 2}" y="${by + 44 + i * 17}" text-anchor="middle" font-family="monospace" font-weight="700" font-size="13" fill="#2b1b4b">${esc(l)}</text>`).join('');
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${bx + 4}" y="${by}" width="${bw - 8}" height="${bh}" fill="#fff8e6"/>
  <rect x="${bx}" y="${by + 4}" width="${bw}" height="${bh - 8}" fill="#fff8e6"/>
  <rect x="${bx + 4}" y="${by}" width="${bw - 8}" height="3" fill="#2b1b4b"/>
  <rect x="${bx + 4}" y="${by + bh - 3}" width="${bw - 8}" height="3" fill="#2b1b4b"/>
  <rect x="${bx}" y="${by + 4}" width="3" height="${bh - 8}" fill="#2b1b4b"/>
  <rect x="${bx + bw - 3}" y="${by + 4}" width="3" height="${bh - 8}" fill="#2b1b4b"/>
  <polygon points="${cx - 6},${by + bh} ${cx + 6},${by + bh} ${cx},${by + bh + 10}" fill="#fff8e6"/>
  <text x="${bx + bw / 2}" y="${by + 21}" text-anchor="middle" font-family="monospace" font-weight="900" font-size="12" fill="#c2417a">${esc(String(name || 'kak').slice(0, 20))}</text>
  ${tspans}
</svg>`;
  const baseRes = await fetch('https://ruang-belajar-reseller.vercel.app/assets/chat-scene.gif');
  const base = Buffer.from(await baseRes.arrayBuffer());
  return sharp(base, { animated: true })
    .composite([{ input: Buffer.from(svg), tile: true, top: 0, left: 0 }])
    .gif({ loop: 0 })
    .toBuffer();
}
