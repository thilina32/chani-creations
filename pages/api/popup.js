import db from '@/lib/db'; // අපි කලින් හදපු lib/db.js එක import කරගන්න

export default async function handler(req, res) {
  const ref = db.ref('popup');

  try {
    // ---------------------------------------------------------
    // 1. GET Request - Count එක ලබා ගැනීම
    // ---------------------------------------------------------
    if (req.method === 'GET') {
      const snapshot = await ref.once('value');
      const data = snapshot.val();
      
      return res.status(200).json(data || { 
            visible: false, 
            link: "" 
          } 
      );
    }
    // වෙනත් method එකක් ආවොත්
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}