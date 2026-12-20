import { handleUpload } from '@vercel/blob/client';

// Endpoint ini hanya memberi izin upload setelah nama+password admin benar.
// File video dikirim langsung dari HP ke Vercel Blob (bukan lewat function),
// jadi tidak kena batas ukuran body serverless dan langsung tayang publik.
export default async function handler(req, res) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(501).json({ error: 'Penyimpanan video belum diaktifkan. Hubungkan Vercel Blob di dashboard Vercel (Storage > Blob) lalu redeploy.' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let cred = {};
        try { cred = JSON.parse(clientPayload || '{}'); } catch (e) {}
        if (cred.user !== (process.env.ADMIN_USER||'miyoo') || cred.pass !== (process.env.ADMIN_PASS||'987654')) {
          throw new Error('Nama atau password admin salah');
        }
        const isBotImage = cred.kind === 'bot-image';
        return {
          allowedContentTypes: isBotImage
            ? ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/*']
            : ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska', 'video/*'],
          maximumSizeInBytes: isBotImage ? 2 * 1024 * 1024 : 20 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ pathname }),
        };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(json);
  } catch (e) {
    return res.status(400).json({ error: e.message || 'Upload gagal' });
  }
}
