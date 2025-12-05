import db from '../../../lib/db';

export default async function handler(req, res) {
  const { method } = req;
  const { catId, itemId } = req.query; // URL එකෙන් catId සහ itemId (delete සදහා) ගන්නවා

  // 1. Cat ID එක අනිවාර්යයි
  if (!catId) {
    return res.status(400).json({ error: 'Category ID (catId) is required' });
  }

  try {
    // ============================================================
    // 1. POST: අලුත් Item එකක් Add කිරීම
    // ============================================================
    if (method === 'POST') {
      const data = req.body;

      // Item ID එක අනිවාර්යයි
      if (!data.id) {
        return res.status(400).json({ error: 'Item ID is required' });
      }

      // Path: cat -> {catId} -> items -> {itemId}
      // කෙලින්ම ID එක යටතේ Save කරනවා. (Array push වලට වඩා මෙය update/delete වලට ලෙසියි)
      await db.ref(`cat/${catId}/items/${data.id}`).set(data);

      return res.status(200).json({ message: 'Item added successfully', data });
    }

    // ============================================================
    // 2. PUT: Item එකක් Update කිරීම
    // ============================================================
    if (method === 'PUT') {
      const data = req.body;

      if (!data.id) {
        return res.status(400).json({ error: 'Item ID is required for update' });
      }

      // අදාල item එක update කරනවා
      await db.ref(`cat/${catId}/items/${data.id}`).update(data);

      return res.status(200).json({ message: 'Item updated successfully' });
    }

    // ============================================================
    // 3. DELETE: Item එකක් Delete කිරීම
    // ============================================================
    if (method === 'DELETE') {
      // Delete කරන්න itemId එකත් URL එකේ එන්න ඕන (?catId=...&itemId=...)
      if (!itemId) {
        return res.status(400).json({ error: 'Item ID (itemId) is required for delete' });
      }

      await db.ref(`cat/${catId}/items/${itemId}`).remove();

      return res.status(200).json({ message: 'Item deleted successfully' });
    }

    // වෙනත් method එකක් ආවොත්
    return res.status(405).json({ error: 'Method Not Allowed' });

  } catch (error) {
    console.error("Admin Items API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}