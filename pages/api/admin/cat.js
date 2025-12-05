import db from '../../../lib/db'; // අපි කලින් හදපු firebase admin setup එක

export default async function handler(req, res) {
  const { method } = req;

  try {
    // ============================================================
    // 1. POST: අලුත් එකක් Add කිරීම (Create)
    // ============================================================
    if (method === 'POST') {
      const data = req.body;

      // ID එක අනිවාර්යයි
      if (!data.id) {
        return res.status(400).json({ error: 'ID is required' });
      }

      // විශේෂ කරුණ: items: [] array එක අලුතින් එකතු කිරීම
      const newCategory = {
        ...data,      // id, title, description, image
        items: []     // Empty array එකක්
      };

      // Firebase 'cat/{id}' path එකට save කිරීම
      await db.ref(`cat/${data.id}`).set(newCategory);

      return res.status(200).json({ message: 'Category added successfully', data: newCategory });
    }

    // ============================================================
    // 2. PUT: තියෙන එකක් වෙනස් කිරීම (Edit/Update)
    // ============================================================
    if (method === 'PUT') {
      const data = req.body;

      if (!data.id) {
        return res.status(400).json({ error: 'ID is required for update' });
      }

      // items array එක overwrite නොවී අනිත් ටික update වෙන්න 'update' function එක පාවිච්චි කරමු
      await db.ref(`cat/${data.id}`).update(data);

      return res.status(200).json({ message: 'Category updated successfully' });
    }

    // ============================================================
    // 3. DELETE: අයින් කිරීම (Remove)
    // ============================================================
    if (method === 'DELETE') {
      const { id } = req.query; // URL එකෙන් ID එක ගන්නවා (?id=123)

      if (!id) {
        return res.status(400).json({ error: 'ID is required for delete' });
      }

      await db.ref(`cat/${id}`).remove();

      return res.status(200).json({ message: 'Category deleted successfully' });
    }

    // වෙනත් method ආවොත්
    return res.status(405).json({ error: 'Method Not Allowed' });

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}