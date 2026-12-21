import { put, list } from '@vercel/blob';
import crypto from 'crypto';
import { makeClaimImage } from './claim-image.js';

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
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    return res.status(501).json({ error: 'Bot belum disetup' });
  }
  try {
    const update = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    // Bot baru dimasukkan ke grup: simpan id grupnya otomatis
    if (update && update.my_chat_member && update.my_chat_member.chat) {
      const gid = update.my_chat_member.chat.id;
      await put('data/telegram-group.json', JSON.stringify({ groupId: gid }), {
        access: 'public', addRandomSuffix: false, allowOverwrite: true,
        contentType: 'application/json', cacheControlMaxAge: 0
      });
      return res.status(200).json({ ok: true });
    }
    const msg = update && update.message;
    // Member baru masuk grup: kirim video welcome + sebut namanya
    if (msg && Array.isArray(msg.new_chat_members) && msg.new_chat_members.length) {
      for (const m of msg.new_chat_members) {
        if (m.is_bot) continue;
        const mention = m.username ? '@' + m.username : '[' + (m.first_name || 'kakak') + '](tg://user?id=' + m.id + ')';
        await tg('sendVideo', {
          chat_id: msg.chat.id,
          video: 'https://ruang-belajar-reseller.vercel.app/assets/welcome-grup-kumo.mp4',
          caption: '╭─🎀 *Welcome* 🎀─╮\n   ' + mention + '\n╰──────────────╯\n\nhai kakak manis~ 🐰\nselamat datang di grup kami 💖\n\n✿ follow saluran whatsapp kami ya\n✿ ambil key di @Kumoicg_bot\n✿ buka web belajarnya, masukin key\n\ndi sini kita belajar jualan\nbareng dari nol, santai aja~\njangan malu bertanya ya ✨',
          parse_mode: 'Markdown'
        });
      }
      return res.status(200).json({ ok: true });
    }
    if (msg && msg.chat && msg.chat.type !== 'private' && /^\/id/.test(msg.text || '')) {
      await tg('sendMessage', { chat_id: msg.chat.id, text: 'ID grup ini: ' + msg.chat.id });
      return res.status(200).json({ ok: true });
    }
    if (!msg || !msg.from || msg.chat.type !== 'private') return res.status(200).json({ ok: true });
    const userId = msg.from.id;
    const username = msg.from.username ? '@' + msg.from.username : '';
    let groupId = process.env.TELEGRAM_GROUP_ID;
    if (!groupId) {
      const { blobs } = await list({ prefix: 'data/telegram-group.json' });
      const f = blobs.find(b => b.pathname === 'data/telegram-group.json');
      if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); groupId = (await r.json()).groupId; }
    }
    if (!groupId) {
      await tg('sendMessage', { chat_id: userId, text: 'Botnya belum disambungkan ke grup, coba lagi nanti ya kak.' });
      return res.status(200).json({ ok: true });
    }
    const member = await tg('getChatMember', { chat_id: groupId, user_id: userId });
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
    // Gambar claim: MADE BY nama, tanggal+jam claim, key + foto profil di komputer
    try {
      let profileBuffer = null;
      const photos = await tg('getUserProfilePhotos', { user_id: userId, limit: 1 });
      const fileId = photos && photos.result && photos.result.photos && photos.result.photos[0] && photos.result.photos[0][0] && photos.result.photos[0][0].file_id;
      if (fileId) {
        const f = await tg('getFile', { file_id: fileId });
        if (f && f.result && f.result.file_path) {
          const r = await fetch('https://api.telegram.org/file/bot' + process.env.TELEGRAM_BOT_TOKEN + '/' + f.result.file_path);
          profileBuffer = Buffer.from(await r.arrayBuffer());
        }
      }
      const img = await makeClaimImage({ name: msg.from.first_name || username, key, profileBuffer });
      const form = new FormData();
      form.append('chat_id', String(userId));
      form.append('photo', new Blob([img], { type: 'image/jpeg' }), 'claim-key.jpg');
      form.append('caption', '🎀 Key berhasil di-claim, ' + (username || msg.from.first_name || 'kak') + '! 🎀');
      await fetch('https://api.telegram.org/bot' + process.env.TELEGRAM_BOT_TOKEN + '/sendPhoto', { method: 'POST', body: form });
    } catch (e) { /* gambar gagal tidak apa-apa, key tetap terkirim lewat teks */ }
    await tg('sendMessage', {
      chat_id: userId,
      text: '🎀 Reseller Learning Class 🎀\n\nHalo kak, ini key buat buka web belajarnya ya:\n\n🔑 ' + key + '\n\nCara pakainya:\n1. Buka https://ruang-belajar-reseller.vercel.app\n2. Masukin username Telegram kamu (' + (username || 'username kamu') + ') dan key di atas\n3. Tekan Buka Web\n\nKey ini khusus buat akun Telegram kamu, jangan disebar ya kak. Kalau hilang, tekan /start lagi di sini, nanti dikirim key yang sama. Selamat belajar! 🐰'
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: true });
  }
}
