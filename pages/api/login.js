import db from '@/lib/db'; // ඔබේ firebase db file path එක
import { encryptData } from '@/lib/crypto';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { username, password } = req.body;

  try {
    // 1. Database එකෙන් Admin විස්තර ලබා ගැනීම
    const adminRef = db.ref('admin');
    const snapshot = await adminRef.once('value');
    const adminData = snapshot.val();

    // Database එකේ Data නැත්නම් හෝ වැරදි නම්
    if (!adminData) {
        return res.status(500).json({ success: false, message: 'Admin setup not found in database' });
    }

    // 2. Database එකේ ඇති username (un) සහ password (pw) සමග සසඳා බැලීම
    if (username === adminData.un && password === adminData.pw) {
      
      const encryptedUser = encryptData(username);
      const encryptedKey = encryptData(password);

      // Cookies සකස් කිරීම
      const cookieOptions = {
        httpOnly: true,
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24, // 1 day
        sameSite: 'strict',
      };

      // Header එක හරහා කුකීස් යැවීම
      res.setHeader('Set-Cookie', [
        serialize('id', encryptedUser, cookieOptions),
        serialize('key', encryptedKey, cookieOptions),
      ]);

      return res.status(200).json({ success: true });
    } else {
      // වැරදි නම්
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

  } catch (error) {
    console.error("Login API Error:", error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
}