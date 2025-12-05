import db from '@/lib/db';

export default async function handler(req, res) {
  const { method } = req;

  try {
    const msgRef = db.ref('msg');

    // ============================================================
    // 1. GET: සියලුම Messages ලබා ගැනීම
    // ============================================================
    if (method === 'GET') {
      const snapshot = await msgRef.once('value');
      const data = snapshot.val();

      if (!data) {
        return res.status(200).json([]);
      }

      const messagesArray = Object.values(data);
      // අලුත්ම ඒවා උඩට එන්න reverse කරනවා
      return res.status(200).json(messagesArray.reverse());
    }

    // ============================================================
    // 2. PUT: Message Status (Read/Unread) Update කිරීම
    // ============================================================
    if (method === 'PUT') {
      const { id, read } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Message ID is required' });
      }

      await msgRef.child(id).update({ read: read });
      return res.status(200).json({ message: 'Status updated successfully' });
    }

    // ============================================================
    // 3. DELETE: Message එකක් Delete කිරීම (NEW)
    // ============================================================
    if (method === 'DELETE') {
      // URL එකෙන් ID එක ලබා ගැනීම (req.query මගින්)
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: 'Message ID is required in URL' });
      }

      // Firebase එකෙන් අදාල ID එක ඇති record එක remove කිරීම
      await msgRef.child(id).remove();

      return res.status(200).json({ message: 'Message deleted successfully' });
    }

    // වෙනත් Method එකක් ආවොත්
    return res.status(405).json({ error: 'Method Not Allowed' });

  } catch (error) {
    console.error("Admin Msg API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}