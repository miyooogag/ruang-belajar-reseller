import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';

const esc = s => String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
// Kepala 3 karakter kafe di GIF 500x300: cewek, rambut hijau, rambut gelap
const HEADS = [186, 321, 383];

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

// Bubble kecil putih garis hitam persis gaya video welcome,
// pas di atas kepala karakter, huruf muncul satu-satu.
function bubbleSvg(W, H, cx, shownText) {
  const lines = wrap(shownText, 18);
  const bw = Math.max(70, Math.min(150, Math.max(...lines.map(l => l.length), 6) * 6.4 + 18));
  const bh = 14 + Math.max(1, lines.length) * 14;
  const bx = Math.max(4, Math.min(W - bw - 4, cx - bw / 2));
  const by = 96 - bh;
  const tspans = lines.map((l, i) => `<text x="${bx + bw / 2}" y="${by + 20 + i * 14}" text-anchor="middle" font-family="monospace" font-weight="700" font-size="11" fill="#111">${esc(l)}</text>`).join('');
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#fff" stroke="#111" stroke-width="2"/>
  <polygon points="${cx - 5},${by + bh} ${cx + 5},${by + bh} ${cx},${by + bh + 8}" fill="#fff" stroke="#111" stroke-width="2"/>
  <rect x="${cx - 5}" y="${by + bh - 2}" width="10" height="3" fill="#fff"/>
  ${tspans}
</svg>`;
}

export async function makeChatGif({ name, text, turn }) {
  const W = 500, H = 300;
  const cx = HEADS[Math.abs(turn) % HEADS.length];
  const full = String(text || '').slice(0, 80);
  const baseRes = await fetch('https://ruang-belajar-reseller.vercel.app/assets/chat-scene.gif');
  const base = Buffer.from(await baseRes.arrayBuffer());
  const meta = await sharp(base, { animated: true }).metadata();
  const pages = meta.pages || 1;
  const encoder = new GIFEncoder(W, H, 'neuquant', true);
  encoder.setDelay(100);
  encoder.setRepeat(0);
  encoder.start();
  for (let i = 0; i < pages; i++) {
    const frame = await sharp(base, { page: i }).resize(W, H).png().toBuffer();
    const reveal = Math.min(full.length, Math.ceil(full.length * (i + 1) / Math.max(1, pages * 0.65)));
    const svg = bubbleSvg(W, H, cx, full.slice(0, reveal));
    const composed = await sharp(frame).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]).ensureAlpha().raw().toBuffer();
    encoder.addFrame(composed);
  }
  encoder.finish();
  return encoder.out.getData();
}
