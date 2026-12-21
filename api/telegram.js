import { put, list } from '@vercel/blob';
import crypto from 'crypto';
import { makeChatGif } from './chat-image.js';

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


async function gameState(read) {
  const { blobs } = await list({ prefix: 'data/game-state.json' });
  const f = blobs.find(b => b.pathname === 'data/game-state.json');
  let state = {};
  if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); state = await r.json(); if (!state || typeof state !== 'object') state = {}; }
  if (!read) await put('data/game-state.json', JSON.stringify(state), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
  return state;
}
const gameMenu = { inline_keyboard: [
  [{ text: '✂️ Suit', callback_data: 'game_suit' }, { text: '🎲 Tebak Angka', callback_data: 'game_tebak' }],
  [{ text: '🎰 Slot', callback_data: 'game_slot' }, { text: '🐰 Tangkap Kelinci', callback_data: 'game_card' }],
  [{ text: '🔑 Ambil Key', callback_data: 'ambil_key' }]
]};
async function gameAction(cb) {
  const uid = cb.from.id, data = cb.data || '';
  const send = (text, markup) => tg('sendMessage', { chat_id: uid, text, parse_mode: 'Markdown', reply_markup: markup || gameMenu });
  if (data === 'game_menu') {
    return send('✦ ── ✧ ── ✦ ── ✧ ── ✦\n   🎮 *Main Game* 🎮\n✦ ── ✧ ── ✦ ── ✧ ── ✦\n\n   ♡ hai kak~ 🐰\n   ♡ mau main yang mana?');
  }
  if (data === 'game_card') {
    const r = await tg('sendGame', { chat_id: uid, game_short_name: 'tangkap_kelinci' });
    if (!r || !r.ok) return send('🐰 gamenya lagi disiapkan, coba lagi nanti ya kak~');
    return;
  }
  if (data === 'game_suit') {
    return send('✂️ *Suit* ✂️\n\npilih jagoanmu, kak~', { inline_keyboard: [[
      { text: '🪨 Batu', callback_data: 'suit_batu' },
      { text: '📄 Kertas', callback_data: 'suit_kertas' },
      { text: '✂️ Gunting', callback_data: 'suit_gunting' }
    ]] });
  }
  if (data.startsWith('suit_')) {
    const mine = data.slice(5);
    const opts = ['batu', 'kertas', 'gunting'];
    const bot = opts[Math.floor(Math.random() * 3)];
    const icon = { batu: '🪨 Batu', kertas: '📄 Kertas', gunting: '✂️ Gunting' };
    const win = { batu: 'gunting', kertas: 'batu', gunting: 'kertas' };
    const hasil = mine === bot ? '🤝 Seri!' : (win[mine] === bot ? '🎉 Kamu menang!' : '😝 Bot menang!');
    return send('✂️ *Suit* ✂️\n\nkamu: ' + icon[mine] + '\nbot: ' + icon[bot] + '\n\n' + hasil);
  }
  if (data === 'game_tebak') {
    const state = await gameState(true);
    state[uid] = { n: 1 + Math.floor(Math.random() * 10), tries: 0 };
    await gameState(false).catch(() => {});
    const st2 = await gameState(true); st2[uid] = state[uid];
    await put('data/game-state.json', JSON.stringify(st2), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
    const rows = [];
    for (let r = 0; r < 2; r++) { const row = []; for (let c = 1; c <= 5; c++) row.push({ text: String(r * 5 + c), callback_data: 'tebak_' + (r * 5 + c) }); rows.push(row); }
    return send('🎲 *Tebak Angka* 🎲\n\naku mikirin angka 1 sampai 10,\ntebak ya kak~ 🐰', { inline_keyboard: rows });
  }
  if (data.startsWith('tebak_')) {
    const guess = parseInt(data.slice(6), 10);
    const state = await gameState(true);
    const g = state[uid];
    if (!g) return send('🎲 gamenya belum mulai, tekan Tebak Angka dulu ya kak~');
    g.tries++;
    if (guess === g.n) {
      delete state[uid];
      await put('data/game-state.json', JSON.stringify(state), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
      return send('🎉 *Bener!* 🎉\n\nangkanya ' + g.n + ', ketebak dalam ' + g.tries + ' kali coba.\nhebat kak~ 🐰💖');
    }
    state[uid] = g;
    await put('data/game-state.json', JSON.stringify(state), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
    const rows = [];
    for (let r = 0; r < 2; r++) { const row = []; for (let c = 1; c <= 5; c++) row.push({ text: String(r * 5 + c), callback_data: 'tebak_' + (r * 5 + c) }); rows.push(row); }
    return send((guess < g.n ? '⬆️ kekecilan, coba yang lebih besar~' : '⬇️ kegedean, coba yang lebih kecil~') + '\n(sudah ' + g.tries + ' kali coba)', { inline_keyboard: rows });
  }
  if (data === 'game_slot') {
    const sym = ['🍓', '🍋', '🍇', '🐰', '🎀', '⭐'];
    const a = sym[Math.floor(Math.random() * sym.length)], b = sym[Math.floor(Math.random() * sym.length)], c = sym[Math.floor(Math.random() * sym.length)];
    const hasil = (a === b && b === c) ? '🎉 JACKPOT! Tiga-tiganya sama!' : (a === b || b === c || a === c) ? '✨ Dua sama, lumayan!' : '😝 Belum beruntung, coba lagi~';
    return send('🎰 *Slot* 🎰\n\n╭━━━━━━━━━━╮\n┃  ' + a + '  ' + b + '  ' + c + '  ┃\n╰━━━━━━━━━━╯\n\n' + hasil);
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
          caption: '╭─🎀 *Welcome* 🎀─╮\n   ' + mention + '\n╰──────────────╯\n\nhai kak~ 🐰\nselamat datang di grup kami 💖\n\n✿ follow saluran whatsapp kami ya\n✿ ambil key di @Kumoicg_bot\n✿ buka web belajarnya, masukin key\n\ndi sini kita belajar jualan\nbareng dari nol, santai aja~\njangan malu bertanya ya ✨',
          parse_mode: 'Markdown'
        });
      }
      return res.status(200).json({ ok: true });
    }
    // Ngobrol virtual: tiap pesan di grup jadi bubble di atas karakter bergantian
    if (msg && msg.chat && msg.chat.type !== 'private' && msg.text && !msg.from.is_bot && !/^\//.test(msg.text)) {
      try {
        const { blobs } = await list({ prefix: 'data/chat-turn.json' });
        const f = blobs.find(b => b.pathname === 'data/chat-turn.json');
        let turn = 0;
        if (f) { const r = await fetch(f.url + '?v=' + Date.now(), { cache: 'no-store' }); turn = (await r.json()).turn || 0; }
        await put('data/chat-turn.json', JSON.stringify({ turn: turn + 1 }), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
        const img = await makeChatGif({ name: msg.from.first_name || msg.from.username || 'kak', text: msg.text, turn });
        const form = new FormData();
        form.append('chat_id', String(msg.chat.id));
        form.append('animation', new Blob([img], { type: 'image/gif' }), 'ngobrol.gif');
        await fetch('https://api.telegram.org/bot' + process.env.TELEGRAM_BOT_TOKEN + '/sendAnimation', { method: 'POST', body: form });
      } catch (e) { /* gagal gambar tidak apa-apa */ }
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
      else await gameAction(cb);
      return res.status(200).json({ ok: true });
    }
    if (!msg || !msg.from || msg.chat.type !== 'private') return res.status(200).json({ ok: true });
    if (/^\/start/.test(msg.text || '')) {
      await tg('sendMessage', {
        chat_id: msg.from.id,
        text: '╭─🎀 *Reseller Learning Class* 🎀─╮\n\nhai kak~ 🐰\ntekan tombol di bawah buat\nambil key web belajarnya ya ✨',
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: [[{ text: '🔑 Ambil Key', callback_data: 'ambil_key' }], [{ text: '🎮 Main Game', callback_data: 'game_menu' }]] }
      });
      return res.status(200).json({ ok: true });
    }
    await claimKey(msg.from);
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: true });
  }
}
