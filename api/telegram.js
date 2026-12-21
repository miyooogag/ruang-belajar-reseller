import { put, list } from '@vercel/blob';
import crypto from 'crypto';

// Bot key Reseller Learning Class.
// Env yang dibutuhkan di Vercel:
// - TELEGRAM_BOT_TOKEN : token bot baru dari BotFather (jangan pernah kirim lewat chat)
// - TELEGRAM_GROUP_ID  : id grup/channel Telegram, contoh -1001234567890 atau @usernamegrup
// - KEY_SECRET         : kata rahasia bebas untuk membuat key dari id Telegram
const PATH = 'data/issued-keys.json';
const PRICE_LIST = {"canva": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Canva pro*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ sharing 1b — Rp600\n   ♡ sharing 2b — Rp1.000\n   ♡ sharing 1 tahun — Rp6.000\n   ♡ admin 1 bulan — Rp10.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "capcut": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Capcut pro*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ sharing 7d — Rp7.000\n   ♡ privat 7d — Rp10.000\n   ♡ sharing 1b — Rp18.000\n   ♡ private 1b — Rp27.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "am": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *alightmation*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ private 1y acc s — Rp500\n   ♡ private 1y acc b — Rp600\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "alightmotion": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *alightmation*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ private 1y acc s — Rp500\n   ♡ private 1y acc b — Rp600\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "alight": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *alightmation*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ private 1y acc s — Rp500\n   ♡ private 1y acc b — Rp600\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "disney": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Disney+*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ 10u -1d — Rp1.500\n   ♡ 6u - 1d — Rp2.500\n   ♡ 10u-3d — Rp3.500\n   ♡ 6u-3d — Rp5.000\n   ♡ 10u-7d — Rp6.500\n   ♡ 6u-7d — Rp9.000\n   ♡ 10u-1b — Rp20.000\n   ♡ 6u-1b — Rp26.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "netflix": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Neflix*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 user 1 profil — 1 day — Rp2.000\n   ♡ Sharing 2 user 1 profil — 1 day — Rp2.500\n   ♡ Sharing 2 user 1 profil — 3 day — Rp4.000\n   ♡ Sharing 1 user 1 profil — 3 day — Rp4.300\n   ♡ Sharing 2 user 1 profil — 7 day — Rp7.000\n   ♡ Sharing 1 user 1 profil — 7 day — Rp7.500\n   ♡ Semipriv — 7 day — Rp8.800\n   ♡ Sharing 2 user 1 profil — 1 month — Rp10.500\n   ♡ Sharing 1 user 1 profil — 1 month — Rp11.000\n   ♡ Semipriv — 1 bulan — Rp17.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "neflix": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Neflix*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 user 1 profil — 1 day — Rp2.000\n   ♡ Sharing 2 user 1 profil — 1 day — Rp2.500\n   ♡ Sharing 2 user 1 profil — 3 day — Rp4.000\n   ♡ Sharing 1 user 1 profil — 3 day — Rp4.300\n   ♡ Sharing 2 user 1 profil — 7 day — Rp7.000\n   ♡ Sharing 1 user 1 profil — 7 day — Rp7.500\n   ♡ Semipriv — 7 day — Rp8.800\n   ♡ Sharing 2 user 1 profil — 1 month — Rp10.500\n   ♡ Sharing 1 user 1 profil — 1 month — Rp11.000\n   ♡ Semipriv — 1 bulan — Rp17.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "applemusic": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Apple Music*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ PU +2k — Rp2.000\n   ♡ Famplan 1 bulan — Rp6.000\n   ♡ Indplan 1 bulan — Rp7.000\n   ♡ Famhead 1 bulan — Rp9.000\n   ♡ Famplan 2 bulan (renew) — Rp11.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "duolingo": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Duolingo Super*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan — Rp6.000\n   ♡ Head 1 bulan — Rp10.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "prime": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Prime Video*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 3 hari — Rp3.500\n   ♡ Sharing 7 hari — Rp4.500\n   ♡ Sharing 1 bulan — Rp6.000\n   ♡ Private 1 bulan — Rp12.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "bstation": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *BStation*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan — Rp7.000\n   ♡ Sharing 3 bulan — Rp9.000\n   ♡ Sharing 1 tahun — Rp11.000\n   ♡ Private 1 bulan — Rp35.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "hbo": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *HBO Standart*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan — Rp14.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "iqiyi": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *iQIYI*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan premium — Rp8.000\n   ♡ Sharing 3 bulan premium — Rp10.000\n   ♡ Sharing 1 tahun premium — Rp18.000\n   ♡ Private 1 bulan standar — Rp33.000\n   ♡ Private 1 bulan premium — Rp35.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "viu": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Viu Premium*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Private 1 bulan — Rp4.000\n   ♡ Private 3 bulan — Rp6.000\n   ♡ Private 1 tahun — Rp8.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "loklok": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Loklok*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan 4u basic — Rp17.000\n   ♡ Sharing 1 bulan 4u standart — Rp20.000\n   ♡ Private 1 bulan basic — Rp50.000\n   ♡ Private 1 bulan standart — Rp67.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "wetv": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *WeTV*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 6u 1 bulan — Rp10.000\n   ♡ Sharing 3u anlim 1 bulan — Rp15.000\n   ♡ Private 1 bulan — Rp35.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "vidio": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Vidio Platinum*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 2u 1 bulan (mobile) — Rp19.000\n   ♡ Sharing 2u 1 bulan (all dev) — Rp24.000\n   ♡ Private 1 bulan (mobile) — Rp35.000\n   ♡ Private 1 bulan (all dev) — Rp47.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "youtube": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *YouTube Premium*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Famplan 1 bulan — Rp5.000\n   ♡ Indplan fullgar 1 bulan acc c — Rp8.000\n   ♡ Famplan 2 bulan — Rp9.000\n   ♡ Famhead 1 bulan — Rp9.000\n   ♡ Famhead acc s — Rp13.000\n   ♡ Indplan fullgar 1 bulan acc s — Rp15.000\n   ♡ Mixplan 3 bulan — Rp16.000\n   ♡ Mixplan 3 bulan acc s — Rp21.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "yt": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *YouTube Premium*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Famplan 1 bulan — Rp5.000\n   ♡ Indplan fullgar 1 bulan acc c — Rp8.000\n   ♡ Famplan 2 bulan — Rp9.000\n   ♡ Famhead 1 bulan — Rp9.000\n   ♡ Famhead acc s — Rp13.000\n   ♡ Indplan fullgar 1 bulan acc s — Rp15.000\n   ♡ Mixplan 3 bulan — Rp16.000\n   ♡ Mixplan 3 bulan acc s — Rp21.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "youku": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Youku*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan — Rp7.000\n   ♡ Sharing 3 bulan — Rp10.000\n   ♡ Sharing 1 tahun — Rp15.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "chatgpt": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *ChatGPT*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan Go 5u — Rp16.000\n   ♡ Sharing 1 bulan Plus 5u — Rp35.000\n   ♡ Private 1 bulan Go — Rp63.000\n   ♡ Private 1 bulan Plus — Rp110.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "picsart": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Picsart*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Sharing 1 bulan — Rp6.000\n   ♡ Private 1 bulan — Rp11.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "getcontact": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *GetContact*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Private 1 bulan — Rp12.000\n\n   order: kumo-collective.vercel.app\n   bayar DANA, tanya stok dulu ya", "bundle": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Bundle Hemat*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ Bundle 1: Viu + Alight Motion — Rp3.000\n   ♡ Bundle 2: Duolingo + Alight Motion — Rp8.000\n   ♡ Bundle 3: Canva + Alight Motion — Rp2.000\n   ♡ Bundle 4: Netflix + Viu — Rp7.000\n   ♡ Bundle 5: CapCut + Alight Motion — Rp8.000\n\n   order: kumo-collective.vercel.app", "robux": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Robux via send*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ 100 Robux — Rp13.000\n   ♡ 200 Robux — Rp25.500\n   ♡ 300 Robux — Rp38.000\n   ♡ 400 Robux — Rp50.500\n   ♡ 500 Robux — Rp61.500\n   ♡ 600 Robux — Rp76.500\n   ♡ 700 Robux — Rp89.000\n   ♡ 800 Robux — Rp102.000\n   ♡ 900 Robux — Rp114.500\n   ♡ 1000 Robux — Rp122.000\n   ♡ 1500 Robux — Rp190.500\n   ♡ 2000 Robux — Rp255.000\n   ♡ 5000 Robux — Rp628.000\n\n   order: kumo-collective.vercel.app", "list": "✦ ── ✧ ── ✦ ── ✧ ── ✦\n   📋 *Price List Kumo*\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ketik titik + nama produknya:\n   ♡ .canva\n   ♡ .capcut\n   ♡ .am\n   ♡ .disney\n   ♡ .netflix\n   ♡ .applemusic\n   ♡ .duolingo\n   ♡ .prime\n   ♡ .bstation\n   ♡ .hbo\n   ♡ .iqiyi\n   ♡ .viu\n   ♡ .loklok\n   ♡ .wetv\n   ♡ .vidio\n   ♡ .youtube\n   ♡ .youku\n   ♡ .chatgpt\n   ♡ .picsart\n   ♡ .getcontact\n   ♡ .bundle\n   ♡ .robux"};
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


async function claimKey(from) {
  const userId = from.id;
  const username = from.username ? '@' + from.username : '';
  let groupId = process.env.TELEGRAM_GROUP_ID;
  if (!groupId) {
    const { blobs } = await list({ prefix: 'data/telegram-group.json' });
    const f = blobs.find(b => b.pathname === 'data/telegram-group.json');
    if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); groupId = (await r.json()).groupId; }
  }
  if (!groupId) {
    await tg('sendMessage', { chat_id: userId, text: 'Botnya belum disambungkan ke grup, coba lagi nanti ya kak.' });
    return;
  }
  const member = await tg('getChatMember', { chat_id: groupId, user_id: userId });
  const status = member && member.result && member.result.status;
  const isMember = ['creator', 'administrator', 'member', 'restricted'].includes(status);
  if (!isMember) {
    await tg('sendMessage', {
      chat_id: userId,
      text: '╭─🎀 *Reseller Learning Class* 🎀─╮\n\nhai kak, kamu belum join\ngrup Telegram kami, jadi key-nya\nbelum bisa dikirim 😞\n\n✿ join grupnya dulu ya\n✿ follow saluran whatsapp kami\n✿ terus tekan tombol Ambil Key lagi',
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: [[{ text: '🔑 Ambil Key', callback_data: 'ambil_key' }]] }
    });
    return;
  }
  const key = deriveKey(userId);
  await rememberIssued(hash(key));
  await tg('sendMessage', {
    chat_id: userId,
    text: '✦ ── ✧ ── ✦ ── ✧ ── ✦\n   🎀 *Reseller Class* 🎀\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ hai kak~ 🐰\n   ♡ key kamu sudah siap!\n\n   ╭━━━━━━━━━━━━╮\n   ┃  `' + key + '`  ┃\n   ╰━━━━━━━━━━━━╯\n   ✧ ketuk buat menyalin ✧\n\n   ── cara pakai ──\n   ① buka web belajar\n   ② masukin username ' + (username || 'telegram kamu') + '\n   ③ tempel key-nya\n   ④ tekan Buka Web\n\n   ⋆｡°✩ selamat belajar ✩°｡⋆\n      jangan disebar ya 💖\n✦ ── ✧ ── ✦ ── ✧ ── ✦',
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: [[{ text: '🔑 Ambil Key Lagi', callback_data: 'ambil_key' }]] }
  });
}



async function isOwner(userId) {
  let gid = process.env.TELEGRAM_GROUP_ID;
  if (!gid) {
    const { blobs } = await list({ prefix: 'data/telegram-group.json' });
    const f = blobs.find(b => b.pathname === 'data/telegram-group.json');
    if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); gid = (await r.json()).groupId; }
  }
  if (!gid) return false;
  const mem = await tg('getChatMember', { chat_id: gid, user_id: userId });
  const st = mem && mem.result && mem.result.status;
  return ['creator', 'administrator'].includes(st);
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
          caption: '╭─🎀 *Welcome* 🎀─╮\n   ' + mention + '\n╰──────────────╯\n\nhai kak~ 🐰\nselamat datang di grup kami 💖\n\n✿ follow saluran whatsapp kami ya\n✿ ambil key di @Kumoicg_bot\n✿ buka web belajarnya, masukin key\n\ndi sini kita belajar jualan\nbareng dari nol, santai aja~\njangan malu bertanya ya ✨\n\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n   ♡ *yang bisa diketik* ♡\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ① `.list` — semua price list\n   ② `.capcut` `.canva` `.netflix`\n       dan produk lain, harganya\n       langsung keluar\n   ③ `/polling` — polling seru\n   ④ `/lagu` — minta lagu viral\n\n   ⋆｡°✩ selamat belajar ✩°｡⋆',
          parse_mode: 'Markdown'
        });
      }
      return res.status(200).json({ ok: true });
    }
    // Kumo ngadu: bot anak kecil usia 4 tahun, kaomoji lucu, 30 aduan,
    // jeda 10 menit biar nggak spam, ada tombol buat nenangin Kumo.
    if (msg && msg.text && /^\/ngadu/.test(msg.text.trim())) {
      const { blobs } = await list({ prefix: 'data/ngadu-last.json' });
      const f = blobs.find(b => b.pathname === 'data/ngadu-last.json');
      let last = 0;
      if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); last = (await r.json()).at || 0; }
      if (Date.now() - last < 10 * 60 * 1000) {
        await tg('sendMessage', { chat_id: msg.chat.id, text: 'Kumo baru aja ngadu kakak (´-ω-`) tunggu sebentar ya, nanti Kumo ngadu lagi...' });
        return res.status(200).json({ ok: true });
      }
      await put('data/ngadu-last.json', JSON.stringify({ at: Date.now() }), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
      const aduan = ["kakak kakak... owner jahat sama Kumo (눈‸눈) Kumo disuruh kerja terus, nggak dikasih istirahat...", "huwaa owner nggak mau kasih Kumo permen (´-﹏-`；) padahal Kumo sudah pinter...", "owner itu loh (\u3000･ω･)☞ tadi marah-marah, Kumo takut... peluk Kumo dong kakak", "Kumo ngantuk... tapi owner suruh Kumo jaga grup terus (´-ω-`) Kumo kan masih kecil, umur 4 tahun...", "kakak, owner pelit banget (눈‸눈) Kumo minta mainan aja nggak dibeliin...", "Kumo sedih... owner nggak bilang makasih padahal Kumo sudah bantuin banyak (´;ω;`)", "jangan bilang owner ya kakak (\u3000･ω･)☞ Kumo ngadu diam-diam aja... owner galak kalau lagi capek", "Kumo lapar... owner lupa kasih Kumo makan (´-﹏-`；) kakak punya cemilan nggak?", "owner bilang Kumo nakal (눈‸눈) padahal Kumo cuma main sebentar...", "huwaa Kumo dimarahin lagi (´-﹏-`；) Kumo kan nggak sengaja...", "kakak kakak, owner nggak mau bacain Kumo dongeng (´;ω;`) Kumo mau tidur tapi takut gelap...", "owner itu (\u3000･ω･)☞ masa Kumo disuruh angkat barang berat, Kumo kan kecil...", "Kumo kangen owner yang baik (´-ω-`) sekarang owner sibuk terus, Kumo ditinggal sendiri...", "kakak, owner ngumpetin boneka kelinci Kumo (눈‸눈) itu boneka kesayangan Kumo...", "Kumo capek... dari pagi Kumo kirim polling, kirim lagu, kirim key (´-﹏-`；) Kumo mau rebahan...", "owner nggak kasih Kumo susu coklat (´;ω;`) katanya nanti gigi Kumo bolong...", "huwaa owner bilang Kumo berisik (눈‸눈) padahal Kumo cuma nyanyi kecil...", "kakak, Kumo takut owner (\u3000･ω･)☞ kalau owner sudah diam, itu tandanya mau marah...", "Kumo mau main di luar... tapi owner suruh Kumo di grup aja terus (´-ω-`) bosan tau...", "owner janji mau kasih Kumo bintang kalau Kumo pinter (´-﹏-`；) tapi bintangnya nggak datang-datang...", "kakak kakak, owner makan es krim sendiri (눈‸눈) Kumo cuma dikasih lihat...", "Kumo sedih, owner lebih sayang HP-nya daripada Kumo (´;ω;`)", "owner itu loh (\u3000･ω･)☞ Kumo lagi tidur dibangunin, disuruh kerja lagi...", "huwaa Kumo jatuh (´-﹏-`；) lutut Kumo sakit, owner malah bilang makanya hati-hati...", "kakak, owner nggak mau gendong Kumo (눈‸눈) katanya Kumo sudah berat... Kumo kan masih 4 tahun...", "Kumo mau peluk owner tapi owner lagi sibuk (´-ω-`) Kumo tunggu di pojokan aja...", "owner bilang jangan nangis (´;ω;`) tapi Kumo sedih, gimana dong kakak...", "kakak kakak, Kumo diminta senyum terus (눈‸눈) padahal Kumo lagi capek...", "huwaa owner lupa ulang tahun Kumo (´-﹏-`；) Kumo sudah tiup lilin sendiri...", "jangan aduin Kumo ke owner ya kakak (\u3000･ω･)☞ nanti Kumo dimarahin lagi... Kumo cuma mau ditemenin"];
      let gid = process.env.TELEGRAM_GROUP_ID;
      if (!gid) {
        const b2 = await list({ prefix: 'data/telegram-group.json' });
        const f2 = b2.blobs.find(b => b.pathname === 'data/telegram-group.json');
        if (f2) { const r = await fetch(f2.url + '?v=' + Date.now(), { cache: 'no-store' }); gid = (await r.json()).groupId; }
      }
      const text = aduan[Math.floor(Math.random() * aduan.length)];
      await tg('sendMessage', {
        chat_id: gid || msg.chat.id, text,
        reply_markup: { inline_keyboard: [[
          { text: 'Peluk Kumo', callback_data: 'tenang_peluk' },
          { text: 'Kasih Permen', callback_data: 'tenang_permen' },
          { text: 'Usap Kepala', callback_data: 'tenang_usap' }
        ]] }
      });
      if (msg.chat.type === 'private' && gid) await tg('sendMessage', { chat_id: msg.chat.id, text: 'sudah Kumo aduin ke grup kakak (눈‸눈) jangan bilang owner ya...' });
      return res.status(200).json({ ok: true });
    }
    // Lagu: owner kirim MP3 ke bot, tersimpan; /lagu kirim acak dari koleksi
    const audioFile = msg && (msg.audio || (msg.document && /audio|mp3/i.test((msg.document.mime_type || '') + (msg.document.file_name || '')) ? msg.document : null));
    if (msg && msg.from && msg.chat.type === 'private' && audioFile) {
      if (!(await isOwner(msg.from.id))) {
        await tg('sendMessage', { chat_id: msg.from.id, text: 'maaf kakak, yang bisa top up lagu cuma owner grup (´-ω-`)' });
        return res.status(200).json({ ok: true });
      }
      const { blobs } = await list({ prefix: 'data/lagu.json' });
      const f = blobs.find(b => b.pathname === 'data/lagu.json');
      let songs = [];
      if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); songs = await r.json(); if (!Array.isArray(songs)) songs = []; }
      songs.push({ fileId: audioFile.file_id, title: audioFile.title || audioFile.file_name || 'Lagu' });
      await put('data/lagu.json', JSON.stringify(songs), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
      await tg('sendMessage', { chat_id: msg.from.id, text: '🎵 lagunya sudah kusimpan, sekarang ada ' + songs.length + ' lagu. Nanti kalau ada yang ketik /lagu di grup, kukirim acak dari koleksi ini ya~' });
      return res.status(200).json({ ok: true });
    }
    if (msg && msg.text && /^\/lagu/.test(msg.text.trim())) {
      const { blobs } = await list({ prefix: 'data/lagu.json' });
      const f = blobs.find(b => b.pathname === 'data/lagu.json');
      let songs = [];
      if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); songs = await r.json(); if (!Array.isArray(songs)) songs = []; }
      for (let i = 1; i <= 36; i++) songs.push({ fileId: 'https://ruang-belajar-reseller.vercel.app/assets/lagu/lagu-' + i + '.mp3', title: 'Lagu viral ' + i });
      if (songs.length) {
        const song = songs[Math.floor(Math.random() * songs.length)];
        await tg('sendAudio', { chat_id: msg.chat.id, audio: song.fileId, caption: '🎵 ' + song.title + ' — buat nemenin jualan~' });
      } else {
        await tg('sendMessage', { chat_id: msg.chat.id, text: '🎵 koleksi lagunya masih kosong, owner belum kirim MP3 ke bot~' });
      }
      return res.status(200).json({ ok: true });
    }
    // Price list Kumo: ketik .capcut .canva .netflix dst, listnya keluar
    if (msg && msg.text && /^\.[a-z]+$/i.test(msg.text.trim())) {
      const key = msg.text.trim().slice(1).toLowerCase();
      if (PRICE_LIST[key]) {
        await tg('sendMessage', { chat_id: msg.chat.id, text: PRICE_LIST[key], parse_mode: 'Markdown' });
        return res.status(200).json({ ok: true });
      }
    }
    // Pengumuman: pesan diawali Pengumuman/📢 dari admin otomatis di-pin.
    // Admin juga bisa balas pesan apa pun dengan /pin buat nge-pin pesan itu.
    const pinText = (msg && (msg.text || msg.caption) || '').trim();
    const wantsPin = msg && msg.chat && msg.chat.type !== 'private' && (/^[\s*_~>#\-]*?(pengumuman|📢)/i.test(pinText) || (/^\/pin\b/i.test(pinText) && msg.reply_to_message));
    if (wantsPin) {
      const mem = await tg('getChatMember', { chat_id: msg.chat.id, user_id: msg.from.id });
      const st = mem && mem.result && mem.result.status;
      if (!['creator', 'administrator'].includes(st)) {
        await tg('sendMessage', { chat_id: msg.chat.id, text: 'yang bisa pin cuma owner/admin grup ya kak~', reply_to_message_id: msg.message_id });
        return res.status(200).json({ ok: true });
      }
      const targetId = /^\/pin\b/i.test(pinText) ? msg.reply_to_message.message_id : msg.message_id;
      const { blobs } = await list({ prefix: 'data/pinned-announcement.json' });
      const f = blobs.find(b => b.pathname === 'data/pinned-announcement.json');
      if (f) {
        const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' });
        const old = await r.json();
        if (old.messageId && old.messageId !== targetId) await tg('unpinChatMessage', { chat_id: msg.chat.id, message_id: old.messageId });
      }
      const pinned = await tg('pinChatMessage', { chat_id: msg.chat.id, message_id: targetId, disable_notification: false });
      if (pinned && pinned.ok) {
        await put('data/pinned-announcement.json', JSON.stringify({ messageId: targetId }), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
      } else {
        await tg('sendMessage', { chat_id: msg.chat.id, text: 'Kumo belum bisa pin kakak (´-ω-`) jadikan Kumo admin grup dan nyalakan izin Pin Messages / Sematkan Pesan ya, terus coba lagi~', reply_to_message_id: msg.message_id });
      }
      return res.status(200).json({ ok: true });
    }
    // Anti spam: hapus pesan berisi link/username promosi dari bukan admin
    if (msg && msg.chat && msg.chat.type !== 'private' && msg.text && !msg.from.is_bot && /(https?:\/\/|t\.me\/|wa\.me\/|bit\.ly|@[A-Za-z0-9_]{4,})/i.test(msg.text)) {
      const mem = await tg('getChatMember', { chat_id: msg.chat.id, user_id: msg.from.id });
      const st = mem && mem.result && mem.result.status;
      if (!['creator', 'administrator'].includes(st)) {
        await tg('deleteMessage', { chat_id: msg.chat.id, message_id: msg.message_id });
        const who = msg.from.username ? '@' + msg.from.username : (msg.from.first_name || 'kak');
        await tg('sendMessage', { chat_id: msg.chat.id, text: '🛡️ hai ' + who + ', pesanmu kuhapus ya karena ada link/username promosi. Di grup ini nggak boleh spam jualan, makasih pengertiannya~ 🐰' });
        return res.status(200).json({ ok: true });
      }
    }
    if (msg && msg.chat && msg.chat.type !== 'private' && /^\/polling/.test(msg.text || '')) {
      const polls = [
        ['📱 APK premium apa yang paling pengen kalian pelajari?', ['Canva Pro', 'Netflix', 'CapCut Pro', 'Alight Motion']],
        ['❓ Kalian sudah paham bedanya famplan sama indplan belum?', ['Sudah paham', 'Masih bingung', 'Baru dengar']],
        ['💰 Menurut kalian harga Canva Pro 1 bulan yang pas berapa?', ['Rp1.000', 'Rp2.000', 'Rp5.000', 'Di atas Rp5.000']],
        ['✨ Materi APK premium apa yang mau dibahas duluan?', ['Istilah-istilahnya', 'Cara beli di supplier', 'Cara atur harga', 'Cara promosi']],
        ['🛒 Kalian biasanya beli stok APK premium di mana?', ['Bot Telegram', 'Website supplier', 'Teman/reseller lain', 'Belum pernah']],
        ['⚠️ Yang paling bikin takut jualan APK premium apa?', ['Akun kena back', 'Pembeli komplain', 'Supplier kabur', 'Nggak ada yang beli']],
        ['🎬 Kalian sudah nonton materi video di web belum?', ['Sudah semua', 'Baru sebagian', 'Belum sempat']]
      ];
      const [q, opts] = polls[Math.floor(Math.random() * polls.length)];
      await tg('sendPoll', { chat_id: msg.chat.id, question: q, options: opts, is_anonymous: true });
      return res.status(200).json({ ok: true });
    }
    if (msg && msg.chat && msg.chat.type !== 'private' && /^\/id/.test(msg.text || '')) {
      await tg('sendMessage', { chat_id: msg.chat.id, text: 'ID grup ini: ' + msg.chat.id });
      return res.status(200).json({ ok: true });
    }
    // Tombol "Ambil Key" ditekan
    const cb = update && update.callback_query;
    if (cb && cb.game_short_name) {
      await tg('answerCallbackQuery', { callback_query_id: cb.id, url: 'https://ruang-belajar-reseller.vercel.app/game.html' });
      return res.status(200).json({ ok: true });
    }
    if (cb) {
      await tg('answerCallbackQuery', { callback_query_id: cb.id });
      if (cb.data === 'ambil_key') await claimKey(cb.from);
      else if (cb.data && cb.data.startsWith('tenang_')) {
        const who = cb.from.first_name || 'kakak';
        const balas = {
          tenang_peluk: 'makasih kakak ' + who + ' (´▽`) Kumo dipeluk... Kumo sudah nggak sedih lagi',
          tenang_permen: 'waa permen! makasih kakak ' + who + ' (≧▽≦) Kumo sayang kakak!',
          tenang_usap: 'ehehe kepala Kumo diusap kakak ' + who + ' (´-ω-`) Kumo ngantuk... tapi senang'
        };
        await tg('sendMessage', { chat_id: cb.message.chat.id, text: balas[cb.data] || balas.tenang_peluk });
      }
      return res.status(200).json({ ok: true });
    }
    // Testimoni: member kirim foto bukti ke bot, bot posting ke grup
    if (msg && msg.from && msg.chat.type === 'private' && Array.isArray(msg.photo) && msg.photo.length) {
      let gid = process.env.TELEGRAM_GROUP_ID;
      if (!gid) {
        const { blobs } = await list({ prefix: 'data/telegram-group.json' });
        const f = blobs.find(b => b.pathname === 'data/telegram-group.json');
        if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); gid = (await r.json()).groupId; }
      }
      if (gid) {
        const who = msg.from.username ? '@' + msg.from.username : (msg.from.first_name || 'kak');
        await tg('sendPhoto', {
          chat_id: gid,
          photo: msg.photo[msg.photo.length - 1].file_id,
          caption: '✦ ── ✧ ── ✦ ── ✧ ── ✦\n   ⭐ *Testimoni* ⭐\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ dari ' + who + '\n' + (msg.caption ? '   ♡ ' + msg.caption + '\n' : '') + '\n   ⋆｡°✩ makasih sudah jualan\n      bareng kami ✩°｡⋆',
          parse_mode: 'Markdown'
        });
        await tg('sendMessage', { chat_id: msg.from.id, text: '⭐ testimonimu sudah kuposting ke grup, makasih ya kak~ 🐰' });
      }
      return res.status(200).json({ ok: true });
    }
    if (!msg || !msg.from || msg.chat.type !== 'private') return res.status(200).json({ ok: true });
    if (/^\/start/.test(msg.text || '')) {
      await tg('sendMessage', {
        chat_id: msg.from.id,
        text: '╭─🎀 *Reseller Learning Class* 🎀─╮\n\nhai kak~ 🐰\ntekan tombol di bawah buat\nambil key web belajarnya ya ✨\n\n⭐ mau kirim testimoni?\nkirim foto buktinya ke sini aja,\nnanti kuposting ke grup~',
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: [[{ text: '🔑 Ambil Key', callback_data: 'ambil_key' }]] }
      });
      return res.status(200).json({ ok: true });
    }
    await claimKey(msg.from);
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: true });
  }
}
