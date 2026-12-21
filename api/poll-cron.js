import { list } from '@vercel/blob';

const POLLS = [
  ['📱 APK apa yang paling laku minggu ini?', ['Canva', 'Netflix', 'CapCut', 'Alight Motion']],
  ['💰 Kalian jualan paling sering di mana?', ['WhatsApp', 'Telegram', 'Facebook', 'TikTok']],
  ['🎀 Materi apa yang mau dibahas duluan?', ['Cara promosi', 'Cara cari supplier', 'Cara atur harga']],
  ['🌙 Kalian aktif jualan jam berapa?', ['Pagi', 'Siang', 'Malam', 'Tengah malam']],
  ['🐰 Tim mana nih?', ['Tim rebahan', 'Tim kerja keras']],
  ['✨ Hari ini sudah dapat orderan belum?', ['Sudah dong', 'Belum, masih usaha', 'Baru mau mulai']],
  ['💖 Kalian lebih suka jualan apa?', ['APK premium', 'Top up game', 'Robux', 'Pulsa & kuota']]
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
