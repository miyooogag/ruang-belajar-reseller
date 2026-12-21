import { list } from '@vercel/blob';

const POLLS = [
  ['📱 APK premium apa yang paling pengen kalian pelajari?', ['Canva Pro', 'Netflix', 'CapCut Pro', 'Alight Motion']],
  ['❓ Kalian sudah paham bedanya famplan sama indplan belum?', ['Sudah paham', 'Masih bingung', 'Baru dengar']],
  ['💰 Menurut kalian harga Canva Pro 1 bulan yang pas berapa?', ['Rp1.000', 'Rp2.000', 'Rp5.000', 'Di atas Rp5.000']],
  ['✨ Materi APK premium apa yang mau dibahas duluan?', ['Istilah-istilahnya', 'Cara beli di supplier', 'Cara atur harga', 'Cara promosi']],
  ['🛒 Kalian biasanya beli stok APK premium di mana?', ['Bot Telegram', 'Website supplier', 'Teman/reseller lain', 'Belum pernah']],
  ['⚠️ Yang paling bikin takut jualan APK premium apa?', ['Akun kena back', 'Pembeli komplain', 'Supplier kabur', 'Nggak ada yang beli']],
  ['🎬 Kalian sudah nonton materi video di web belum?', ['Sudah semua', 'Baru sebagian', 'Belum sempat']]
 ];

// Dijadwalkan Vercel Cron tiap hari 19.00 WIB: kirim polling anonim ke grup.
export default async function handler(req, res) {
  try {
    let groupId = process.env.TELEGRAM_GROUP_ID;
    if (!groupId) {
      const { blobs } = await list({ prefix: 'data/telegram-group.json' });
      const f = blobs.find(b => b.pathname === 'data/telegram-group.json');
      if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); groupId = (await r.json()).groupId; }
    }
    if (!groupId || !process.env.TELEGRAM_BOT_TOKEN) return res.status(200).json({ ok: false, error: 'grup belum tersambung' });
    const day = Math.floor(Date.now() / 86400000);
    const [q, opts] = POLLS[day % POLLS.length];
    const r = await fetch('https://api.telegram.org/bot' + process.env.TELEGRAM_BOT_TOKEN + '/sendPoll', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: groupId, question: q, options: opts, is_anonymous: true })
    });
    const j = await r.json();
    return res.status(200).json({ ok: !!j.ok });
  } catch (e) {
    return res.status(200).json({ ok: false });
  }
}
