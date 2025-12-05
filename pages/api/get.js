import db from '@/lib/db';

export default async function handler(req, res) {
  const { method } = req;
  const { type } = req.query;
  try {
    if(!type){
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
    if(!(['banner','review','portfolio'].includes(type))){
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
    const ref = db.ref(type);

    // ============================================================
    // 1. GET: සියලුම Banners ලබා ගැනීම
    // ============================================================
    if (method === 'GET') {
      const snapshot = await ref.once('value');
      const data = snapshot.val();

      // Data නැත්නම් හිස් array එකක්
      if (!data) return res.status(200).json([]);

      // Firebase Object එක Array එකක් බවට හරවා යැවීම
      return res.status(200).json(Object.values(data));
    }
    return res.status(405).json({ error: 'Method Not Allowed' });

  } catch (error) {
    console.error("Banner API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}