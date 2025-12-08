import db from '@/lib/db'; // අපි කලින් හදපු lib/db.js එක import කරගන්න

export default async function handler(req, res) {
  const ref = db.ref('siteSettings');

  try {
    // ---------------------------------------------------------
    // 1. GET Request 
    // ---------------------------------------------------------
    if (req.method === 'GET') {
      const snapshot = await ref.once('value');
      const data = snapshot.val();
      
      // Data තිබේ නම් count එක යවන්න, නැත්නම් 0 යවන්න
      return res.status(200).json(data || {
        bgEnabled: true,
        bgType: 'bg3',
        effectEnabled: false,
        effectType: 'none'
      });
    }
    return res.status(405).end(`Method ${req.method} Not Allowed`);

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}