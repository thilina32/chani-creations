import db from '@/lib/db'; // ඔබේ firebase db file එක

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { selectedOder, selectedCat, data } = req.body;

    // Validation
    if (!selectedOder || !selectedCat || !data?.contact) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // අලුත් Order එකට unique ID එකක් සහ timestamp එකක් හදමු
    // Firebase push() භාවිතා කලොත් auto ID එකක් හැදෙනවා, 
    // නැත්නම් Date.now() පාවිච්චි කරමු (සරලව)
    
    // ක්‍රමය 1: Firebase Auto ID (Recommended)
    const ordersRef = db.ref('orders');
    const newOrderRef = ordersRef.push();
    const orderId = newOrderRef.key;

    const newOrder = {
      id: orderId,
      itemTitle: selectedOder, // Selected Item Name
      category: selectedCat,   // Category Name
      contact: data.contact,
      notes: data.notes || '',
      status: 'pending',       // Default status
      createdAt: new Date().toISOString()
    };

    // Data Save කිරීම
    await newOrderRef.set(newOrder);

    // සාර්ථක වූ පසු ID එක යවන්න
    return res.status(200).json({ orderId: orderId, message: 'Order placed successfully' });

  } catch (error) {
    console.error("Order API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}