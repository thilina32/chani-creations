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
    // ============================================================
    // 2. POST: අලුත් Banner එකක් Add කිරීම
    // ============================================================
    if (method === 'POST') {
      const data = req.body;

      // ID එක අනිවාර්යයි
      if (!data.id) {
        return res.status(400).json({ error: 'Banner ID is required' });
      }

      // 'banner/{id}' path එකට save කිරීම
      await db.ref(`${type}/${data.id}`).set(data);

      return res.status(200).json({ message: 'Banner added successfully', data });
    }

    // ============================================================
    // 3. DELETE: Banner එකක් මැකීම
    // ============================================================
    if (method === 'DELETE') {
      const { id } = req.query; // URL එකෙන් id එක ගන්නවා (?id=...)

      if (!id) {
        return res.status(400).json({ error: 'Banner ID is required for delete' });
      }

      await db.ref(`${type}/${id}`).remove();

      return res.status(200).json({ message: 'Banner deleted successfully' });
    }

    // ============================================================
    // 4. PUT: Banner එකක් Update කිරීම (Optional)
    // ============================================================
    if (method === 'PUT') {
        const data = req.body;
        if (!data.id) return res.status(400).json({ error: 'ID required' });
        
        await db.ref(`${type}/${data.id}`).update(data);
        return res.status(200).json({ message: 'Banner updated successfully' });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });

  } catch (error) {
    console.error("Banner API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}