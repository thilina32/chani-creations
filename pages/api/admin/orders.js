import db from '@/lib/db';

export default async function handler(req, res) {
  const { method } = req;
  const ordersRef = db.ref('orders');

  try {
    // ============================================================
    // 1. GET: සියලුම Orders ලබා ගැනීම
    // ============================================================
    if (method === 'GET') {
      const snapshot = await ordersRef.once('value');
      const data = snapshot.val();

      if (!data) {
        return res.status(200).json([]);
      }

      const ordersArray = Object.values(data);

      // Sort by Date (Newest first)
      ordersArray.sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      return res.status(200).json(ordersArray);
    }

    // ============================================================
    // 2. PUT: Order එකක් Update කිරීම (Status වෙනස් කිරීම ආදිය)
    // ============================================================
    if (method === 'PUT') {
      const { id, ...updateData } = req.body; // id එක වෙන් කරගන්නවා, ඉතුරු ටික updateData ලෙස ගන්නවා

      if (!id) {
        return res.status(400).json({ error: 'Order ID is required' });
      }

      // අදාල ID එකට අදාල දත්ත update කිරීම (උදා: status: 'completed')
      await ordersRef.child(id).update(updateData);

      return res.status(200).json({ message: 'Order updated successfully' });
    }

    // ============================================================
    // 3. DELETE: Order එකක් Delete කිරීම
    // ============================================================
    if (method === 'DELETE') {
      const { id } = req.query; // URL එකෙන් ID එක ගන්නවා (?id=...)

      if (!id) {
        return res.status(400).json({ error: 'Order ID is required' });
      }

      await ordersRef.child(id).remove();

      return res.status(200).json({ message: 'Order deleted successfully' });
    }

    // වෙනත් methods
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    return res.status(405).json({ error: `Method ${method} Not Allowed` });

  } catch (error) {
    console.error("Orders API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}