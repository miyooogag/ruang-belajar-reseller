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
          caption: '╭─🎀 *Welcome* 🎀─╮\n   ' + mention + '\n╰──────────────╯\n\nhai kak~ 🐰\nselamat datang di grup kami 💖\n\n✿ follow saluran whatsapp kami ya\n✿ ambil key di @Kumoicg_bot\n✿ buka web belajarnya, masukin key\n\ndi sini kita belajar jualan\nbareng dari nol, santai aja~\njangan malu bertanya ya ✨',
          parse_mode: 'Markdown'
        });
      }
      return res.status(200).json({ ok: true });
    }
    // Pengumuman: pesan diawali Pengumuman/📢 dari admin otomatis di-pin,
    // pin pengumuman lama dilepas, jadi yang nempel cuma yang terbaru.
    if (msg && msg.chat && msg.chat.type !== 'private' && msg.text && /^(pengumuman|📢)/i.test(msg.text.trim())) {
      const mem = await tg('getChatMember', { chat_id: msg.chat.id, user_id: msg.from.id });
      const st = mem && mem.result && mem.result.status;
      if (['creator', 'administrator'].includes(st)) {
        const { blobs } = await list({ prefix: 'data/pinned-announcement.json' });
        const f = blobs.find(b => b.pathname === 'data/pinned-announcement.json');
        if (f) {
          const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' });
          const old = await r.json();
          if (old.messageId) await tg('unpinChatMessage', { chat_id: msg.chat.id, message_id: old.messageId });
        }
        await tg('pinChatMessage', { chat_id: msg.chat.id, message_id: msg.message_id, disable_notification: false });
        await put('data/pinned-announcement.json', JSON.stringify({ messageId: msg.message_id }), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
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
