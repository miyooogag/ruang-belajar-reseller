import { put, list } from '@vercel/blob';
import crypto from 'crypto';

// Bot key Reseller Learning Class.
// Env yang dibutuhkan di Vercel:
// - TELEGRAM_BOT_TOKEN : token bot baru dari BotFather (jangan pernah kirim lewat chat)
// - TELEGRAM_GROUP_ID  : id grup/channel Telegram, contoh -1001234567890 atau @usernamegrup
// - KEY_SECRET         : kata rahasia bebas untuk membuat key dari id Telegram
const PATH = 'data/issued-keys.json';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function deriveKey(tgId) {
  const h = crypto.createHmac('sha256', process.env.KEY_SECRET || 'kumo-secret')
    .update('tg:' + tgId).digest();
  let s = '';
  for (let i = 0; i < 6; i++) s += ALPHA[h[i] % ALPHA.length];
  return 'KUMO-' + s;
}
const hash = s => crypto.createHash('sha256').update(String(s).trim().toUpperCase()).digest('hex');

async function tg(method, payload) {
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  return r.json();
}

async function rememberIssued(keyHash) {
  const { blobs } = await list({ prefix: PATH });
  const found = blobs.find(b => b.pathname === PATH);
  let issued = [];
  if (found) {
    const r = await fetch(found.url + '?v=' + Date.now(), { cache: 'no-store' });
    issued = await r.json();
    if (!Array.isArray(issued)) issued = [];
  }
  if (!issued.includes(keyHash)) {
    issued.push(keyHash);
    await put(PATH, JSON.stringify(issued), {
      access: 'public', addRandomSuffix: false, allowOverwrite: true,
      contentType: 'application/json', cacheControlMaxAge: 0
    });
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak didukung' });
  if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_GROUP_ID) {
    return res.status(501).json({ error: 'Bot belum disetup' });
  }
  try {
    const update = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const msg = update && update.message;
    if (!msg || !msg.from || msg.chat.type !== 'private') return res.status(200).json({ ok: true });
    const userId = msg.from.id;
    const username = msg.from.username ? '@' + msg.from.username : '';
    const member = await tg('getChatMember', { chat_id: process.env.TELEGRAM_GROUP_ID, user_id: userId });
    const status = member && member.result && member.result.status;
    const isMember = ['creator', 'administrator', 'member', 'restricted'].includes(status);
    if (!isMember) {
      await tg('sendMessage', {
        chat_id: userId,
        text: 'Halo kak 🎀\n\nKamu belum join grup Telegram kami, jadi key-nya belum bisa dikirim.\n\nJoin dulu ya, terus tekan /start lagi di sini.\nJangan lupa follow saluran WhatsApp kami juga ya!'
      });
      return res.status(200).json({ ok: true });
    }
    const key = deriveKey(userId);
    await rememberIssued(hash(key));
    await tg('sendMessage', {
      chat_id: userId,
      text: '🎀 Reseller Learning Class 🎀\n\nHalo kak, ini key buat buka web belajarnya ya:\n\n🔑 ' + key + '\n\nCara pakainya:\n1. Buka https://ruang-belajar-reseller.vercel.app\n2. Masukin username Telegram kamu (' + (username || 'username kamu') + ') dan key di atas\n3. Tekan Buka Web\n\nKey ini khusus buat akun Telegram kamu, jangan disebar ya kak. Kalau hilang, tekan /start lagi di sini, nanti dikirim key yang sama. Selamat belajar! 🐰'
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: true });
  }
}
