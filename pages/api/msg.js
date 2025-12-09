
import db from '@/lib/db';
import { sendOrderNotification } from '@/lib/sendNotification'; // ඔබේ firebase db file එක
import { waitUntil } from '@vercel/functions';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { name, contact, message } = req.body;

    // Validation
    if (!name || !message) {
      return res.status(400).json({ error: 'Name and Message are required' });
    }

    // 1. Timezone (Sri Lanka)
    const timeOptions = { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit', hour12: true };
    const dateOptions = { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' };
    
    const now = new Date();

    // 2. Date සහ Time වෙන වෙනම සකසා ගැනීම
    // Date Format: YYYY-MM-DD (ISO string එකෙන් කොටසක් ගැනීම වඩා ලේසියි)
    // නමුත් Local time එකට හරියන්න හදමු:
    const dateStr = now.toLocaleDateString('en-CA', dateOptions); 

    const timeStr = now.toLocaleTimeString('en-US', timeOptions); // 10:30 AM

    // 3. මුලින්ම Reference එක හදාගන්න (ID එක ගන්න)
    const msgRef = db.ref('msg').push();
    const generatedId = msgRef.key; // Firebase එකෙන් දෙන Unique Key එක (-Nx7s...)

    // 4. ඔබ ඉල්ලූ Format එකට Object එක හැදීම
    const newMessage = {
      id: generatedId,        // Key එක ID ලෙස
      name: name,
      contact: contact,
      message: message,
      date: dateStr,          // "2023-10-25"
      time: timeStr,          // "10:30 AM"
      read: false             // Default false
    };

    await msgRef.set(newMessage);
    async function send(){
      await sendOrderNotification({
        text: `📩 *New Message Received*\n━━━━━━━━━━━━━━\n\n👤 *Name:* ${newMessage.name}\n📞 *Contact:* ${newMessage.contact}\n\n💬 *Message:* \n_${newMessage.message}_\n\n━━━━━━━━━━━━━━`,
        img: "https://cdn-icons-png.flaticon.com/512/724/724715.png", 
      });
    }
    waitUntil(send());
    // 5. Data එක set කිරීම

    return res.status(200).json({ message: 'Message saved successfully', data: newMessage });

  } catch (error) {
    console.error("Msg API Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}