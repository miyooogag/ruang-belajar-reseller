import { put, list } from '@vercel/blob';

// Data materi disimpan publik di Vercel Blob (data/materials.json)
// supaya semua pengunjung melihat materi + video yang sama.
const PATH = 'data/materials.json';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    if (req.method === 'GET') return res.status(501).json({ error: 'setup', message: 'Vercel Blob belum terhubung' });
    return res.status(501).json({ error: 'Penyimpanan belum diaktifkan. Hubungkan Vercel Blob di dashboard Vercel (Storage > Blob) lalu redeploy.' });
  }
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: PATH });
      const found = blobs.find(b => b.pathname === PATH);
      if (!found) return res.status(404).json({ error: 'empty' });
      const r = await fetch(found.url + '?v=' + Date.now(), { cache: 'no-store' });
      const j = await r.json();
      return res.status(200).json(j);
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || body.user !== (process.env.ADMIN_USER||'miyoo') || body.pass !== (process.env.ADMIN_PASS||'987654')) {
        return res.status(401).json({ error: 'Nama atau password admin salah' });
      }
      const data = body.data;
      if (!data || !Array.isArray(data.materials)) return res.status(400).json({ error: 'Data materi tidak valid' });
      // Tolak video dataURL lama agar tidak membengkakkan JSON / hanya lokal
      for (const m of data.materials) {
        if (m.video && String(m.video).startsWith('data:')) m.video = '';
      }
      if (data.bots !== undefined) {
        if (!Array.isArray(data.bots)) return res.status(400).json({ error: 'Data bot tidak valid' });
        for (const b of data.bots) {
          if (b.img && String(b.img).startsWith('data:')) b.img = '';
        }
      }
      if (data.lapak !== undefined) {
        if (!Array.isArray(data.lapak)) return res.status(400).json({ error: 'Data lapak tidak valid' });
        for (const b of data.lapak) {
          if (b.img && String(b.img).startsWith('data:')) b.img = '';
        }
      }
      if (data.suppliers !== undefined) {
        if (!Array.isArray(data.suppliers)) return res.status(400).json({ error: 'Data supplier tidak valid' });
        for (const b of data.suppliers) {
          if (b.img && String(b.img).startsWith('data:')) b.img = '';
        }
      }
      const blob = await put(PATH, JSON.stringify(data, null, 2), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 0,
      });
      return res.status(200).json({ ok: true, url: blob.url });
    }
    return res.status(405).json({ error: 'Method tidak didukung' });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Gagal' });
  }
}
