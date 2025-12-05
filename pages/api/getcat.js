import db from '@/lib/db';

export default async function handler(req, res) {
  // GET method එක පමණක් allow කිරීම
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // URL එකෙන් parameter ලබා ගැනීම. 
    // onlycat හෝ onlyCat යන දෙකම වැඩ කරන විදියට ගමු (Case sensitivity ගැන නොසිතා)
    const { id, onlycat, onlyCat } = req.query; 
    
    // onlycat=1 තිබේදැයි පරීක්ෂා කිරීම (variable දෙකෙන් ඕනම එකක් 1 නම් true වේ)
    const isOnlyCat = (onlycat === '1' || onlyCat === '1');

    // ---------------------------------------------------------
    // Helper Function: Data Clean කරන කොටස
    // ---------------------------------------------------------
    const normalizeCategory = (catData) => {
      // 1. onlycat=1 ලෙස එවා ඇත්නම් items අයින් කරන්න
      if (isOnlyCat) {
        delete catData.items; // Object එකෙන් items key එක මකා දමයි
        return catData;
      }

      // 2. නැත්නම් පරණ විදියටම items array එකක් දැයි බලන්න
      if (!catData.items) {
        catData.items = [];
      } 
      else if (!Array.isArray(catData.items)) {
        // Firebase Object එක Array එකක් බවට හරවන්න
        catData.items = Object.values(catData.items);
      }
      
      return catData;
    };

    // ==========================================
    // 1. තනි Category එකක් ලබා ගැනීම (?id=xxxx)
    // ==========================================
    if (id) {
      const ref = db.ref(`cat/${id}`);
      const snapshot = await ref.once('value');
      let data = snapshot.val();

      if (!data) {
        return res.status(404).json({ error: 'Category not found' });
      }
      
      // Helper function එකෙන් data clean කරගන්නවා
      data = normalizeCategory(data);
      
      return res.status(200).json(data);
    }

    // ==========================================
    // 2. සියලුම Categories ලබා ගැනීම (All)
    // ==========================================
    const ref = db.ref('cat');
    const snapshot = await ref.once('value');
    const data = snapshot.val();

    // Data නැත්නම් හිස් array එකක් යවන්න
    if (!data) {
      return res.status(200).json([]);
    }

    // Object එක Array එකක් කරලා, හැම එකටම normalizeCategory එක call කරනවා
    const categoriesArray = Object.values(data).map(category => normalizeCategory(category));

    return res.status(200).json(categoriesArray);

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}