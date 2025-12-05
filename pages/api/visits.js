import db from '../../lib/db'; // අපි කලින් හදපු lib/db.js එක import කරගන්න

export default async function handler(req, res) {
  const ref = db.ref('visits');

  try {
    // ---------------------------------------------------------
    // 1. GET Request - Count එක ලබා ගැනීම
    // ---------------------------------------------------------
    if (req.method === 'GET') {
      const snapshot = await ref.once('value');
      const data = snapshot.val();
      
      // Data තිබේ නම් count එක යවන්න, නැත්නම් 0 යවන්න
      return res.status(200).json({ 
        count: data?.count || 0 
      });
    }

    // ---------------------------------------------------------
    // 2. POST Request - Count එක වැඩි කිරීම හෝ Reset කිරීම
    // ---------------------------------------------------------
    if (req.method === 'POST') {
      // අද දිනය ලබා ගැනීම (Format: YYYY-MM-DD)
      // සටහන: මෙය Server Time (UTC) අනුව දිනය ගනී.
      const today = new Date().toISOString().split('T')[0];

      await ref.transaction((currentData) => {
        // 1. Database එකේ තාම කිසිම ඩේටා එකක් නැත්නම් (First run)
        if (currentData === null) {
          return { count: 1, date: today };
        }

        // 2. Database එකේ තියෙන දිනය අද දිනයම නම් (Increment)
        if (currentData.date === today) {
          return { 
            count: (currentData.count || 0) + 1, 
            date: today 
          };
        }

        // 3. Database එකේ තියෙන්නේ පරණ දිනයක් නම් (New Day Reset)
        // අලුත් දවසක් නිසා count එක 1 සිට පටන් ගනී
        return { 
          count: 1, 
          date: today 
        };
      });

      // Update වූ පසු අලුත් අගය ලබාගෙන යවන්න
      const updatedSnapshot = await ref.once('value');
      return res.status(200).json(updatedSnapshot.val());
    }

    // වෙනත් method එකක් ආවොත්
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}