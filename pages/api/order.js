import db from '@/lib/db'; // ඔබේ firebase db file එක
import { sendOrderNotification } from '@/lib/sendNotification'; // ඔබේ firebase db file එක
import { waitUntil } from '@vercel/functions';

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
    async function send(){
      await sendOrderNotification({
        text: `🔔 *New Order Received!*\n\n📦 *Item:* ${newOrder.itemTitle}\n📂 *Category:* ${newOrder.category}\n👤 *Customer:* ${newOrder.contact}\n📝 *Notes:* ${newOrder.notes}`,
        img: "https://cdn-icons-png.flaticon.com/512/3500/3500833.png", // කැමති පින්තූරයක් දාන්න (හෝ item image එක)
      })
      await sendOrderNotification({
        text: `🆔 *Order ID:* ${newOrder.id}`,
        buttons: [
            { 
                url: 'https://chani-creations.vercel.app/admin', 
                text: "Go to Dashboard" 
            },
            { 
                copy: newOrder.id, 
                text: "Copy Order ID" 
            }
        ]
      })
    }
    waitUntil(send());

    // සාර්ථක වූ පසු ID එක යවන්න
    return res.status(200).json({ orderId: orderId, message: 'Order placed successfully' });

  } catch (error) {
    console.error("Order API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}