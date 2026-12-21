import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';

const esc = s => String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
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

function bubbleSvg(W, H, cx, name, shownText) {
  const lines = wrap(shownText, 20);
  const bw = Math.max(96, Math.min(176, Math.max(...lines.map(l => l.length), String(name).length, 8) * 7 + 20));
  const bh = 26 + Math.max(1, lines.length) * 15;
  const bx = Math.max(4, Math.min(W - bw - 4, cx - bw / 2));
  const by = Math.max(6, 126 - bh);
  const tspans = lines.map((l, i) => `<text x="${bx + bw / 2}" y="${by + 40 + i * 15}" text-anchor="middle" font-family="monospace" font-weight="700" font-size="11.5" fill="#3a2a5e">${esc(l)}</text>`).join('');
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${bx + 3}" y="${by}" width="${bw - 6}" height="${bh}" fill="rgba(255,246,222,0.88)"/>
  <rect x="${bx}" y="${by + 3}" width="${bw}" height="${bh - 6}" fill="rgba(255,246,222,0.88)"/>
  <rect x="${bx + 3}" y="${by}" width="${bw - 6}" height="2" fill="rgba(90,60,120,0.75)"/>
  <rect x="${bx + 3}" y="${by + bh - 2}" width="${bw - 6}" height="2" fill="rgba(90,60,120,0.75)"/>
  <rect x="${bx}" y="${by + 3}" width="2" height="${bh - 6}" fill="rgba(90,60,120,0.75)"/>
  <rect x="${bx + bw - 2}" y="${by + 3}" width="2" height="${bh - 6}" fill="rgba(90,60,120,0.75)"/>
  <polygon points="${cx - 5},${by + bh} ${cx + 5},${by + bh} ${cx},${by + bh + 8}" fill="rgba(255,246,222,0.88)"/>
  <text x="${bx + bw / 2}" y="${by + 18}" text-anchor="middle" font-family="monospace" font-weight="900" font-size="10.5" fill="#c2417a">${esc(String(name || 'kak').slice(0, 18))}</text>
  ${tspans}
</svg>`;
}

// GIF ngobrol virtual: bergerak seperti video aslinya, bubble pixel kecil
// menyatu dengan background, hurufnya muncul satu-satu seperti lagi ngetik,
// karakter yang ngomong bergantian tiap pesan.
export async function makeChatGif({ name, text, turn }) {
  const W = 500, H = 288;
  const cx = HEADS[Math.abs(turn) % HEADS.length];
  const full = String(text || '').slice(0, 80);
  const baseRes = await fetch('https://ruang-belajar-reseller.vercel.app/assets/chat-scene.gif');
  const base = Buffer.from(await baseRes.arrayBuffer());
  const meta = await sharp(base, { animated: true }).metadata();
  const pages = meta.pages || 1;
  const frames = [];
  for (let i = 0; i < pages; i++) {
    const frame = await sharp(base, { page: i }).png().toBuffer();
    const reveal = Math.min(full.length, Math.ceil(full.length * (i + 1) / Math.max(1, pages * 0.65)));
    const svg = bubbleSvg(W, H, cx, name, full.slice(0, reveal));
    frames.push(await sharp(frame).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]).png().toBuffer());
  }
  const encoder = new GIFEncoder(W, H, 'neuquant', true);
  encoder.setDelay(100);
  encoder.setRepeat(0);
  encoder.start();
  for (const f of frames) {
    const raw = await sharp(f).ensureAlpha().raw().toBuffer();
    encoder.addFrame(raw);
  }
  encoder.finish();
  return encoder.out.getData();
}
