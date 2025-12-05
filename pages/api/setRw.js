import db from '@/lib/db';

export default async function handler(req, res) {
  const { method } = req;

  try {
    // ============================================================
    // 2. POST: අලුත් Review එකක් Add කිරීම
    // ============================================================
    if (method === 'POST') {
      const data = req.body;
      const sid= Date.now()
      // 'review/{id}' path එකට save කිරීම
      await db.ref(`review/${sid}`).set({...data,id:sid});

      return res.status(200).json({ message: 'Review added successfully', data });
    }
    return res.status(405).json({ error: 'Method Not Allowed' });

  } catch (error) {
    console.error("Banner API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}