import { put, list } from '@vercel/blob';
import crypto from 'crypto';
// Key sekali pakai: yang disimpan hanya hash-nya, bukan key asli.
const HASHES=["76aeb032184e05fa1033a28ec9b0ed8d033047a0ffb343a49d4e4f81b6a6a806", "8e53c2f2b0ba72b0406294be92ccf595bcb8dcf5ece4fb090dc8d96d9ef39401", "31a907a67c4686cff31648ff1223c486f4aa59c05668e623e950d72069daf635", "1722620928d8926cb72535b3bae034a3dc79483a4ebbfde0137e9a70bfaed65b", "9dc5f812e60beb0cdabf78135ad3cff8c47e9cc0583607a2caff85cce37bd2d9", "4eed7040fb74aa1c824d3fac5f335b7a4a9e3ba4cab8e7440ad4e42ab4a3725d"];
const OWNER_HASH='4eed7040fb74aa1c824d3fac5f335b7a4a9e3ba4cab8e7440ad4e42ab4a3725d';
const PATH='data/used-keys.json';
const ISSUED_PATH='data/issued-keys.json';
const BIND_PATH='data/key-bindings.json';
const hash=s=>crypto.createHash('sha256').update(String(s||'').trim().toUpperCase()).digest('hex');
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).json({error:'Method tidak didukung'});
  const body=typeof req.body==='string'?JSON.parse(req.body||'{}'):req.body;
  const h=hash(body&&body.key);
  const username=String((body&&body.username)||'').trim().replace(/^@/,'').toLowerCase();
  if(h===OWNER_HASH) return res.status(200).json({ok:true,owner:true});
  if(!HASHES.includes(h)){
    // Key dari bot Telegram: harus sudah diterbitkan bot + username sama dengan pemiliknya
    try{
      const {blobs}=await list({prefix:'data/'});
      const getJson=async(path,dflt)=>{const f=blobs.find(b=>b.pathname===path);if(!f)return dflt;const r=await fetch(f.url+'?v='+Date.now(),{cache:'no-store'});return r.json();};
      const issued=await getJson(ISSUED_PATH,[]);
      if(!Array.isArray(issued)||!issued.includes(h)) return res.status(401).json({error:'Key salah. Ambil key dari bot Telegram dulu ya, atau join saluran WhatsApp buat dapet key.'});
      if(!username) return res.status(400).json({error:'Masukin username Telegram kamu juga ya.'});
      const bindings=await getJson(BIND_PATH,{});
      if(bindings[h]&&bindings[h]!==username) return res.status(409).json({error:'Key ini punya akun Telegram lain. Ambil key kamu sendiri dari bot ya.'});
      if(!bindings[h]){bindings[h]=username;await put(BIND_PATH,JSON.stringify(bindings),{access:'public',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json',cacheControlMaxAge:0});}
      return res.status(200).json({ok:true});
    }catch(e){ return res.status(500).json({error:'Gagal cek key, coba lagi ya.'}); }
  }
  if(!process.env.BLOB_READ_WRITE_TOKEN) return res.status(501).json({error:'Penyimpanan belum aktif, coba lagi nanti ya.'});
  try{
    const {blobs}=await list({prefix:PATH});
    const found=blobs.find(b=>b.pathname===PATH);
    let used=[];
    if(found){ const r=await fetch(found.url+'?v='+Date.now(),{cache:'no-store'}); used=await r.json(); if(!Array.isArray(used)) used=[]; }
    if(used.includes(h)) return res.status(409).json({error:'Key ini sudah dipakai orang lain. Minta key baru ke admin ya.'});
    used.push(h);
    await put(PATH,JSON.stringify(used),{access:'public',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json',cacheControlMaxAge:0});
    return res.status(200).json({ok:true});
  }catch(e){ return res.status(500).json({error:'Gagal cek key, coba lagi ya.'}); }
}
