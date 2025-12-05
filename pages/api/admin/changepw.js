import db from '@/lib/db';
import { encryptData } from '@/lib/crypto'; // ඔබේ crypto file path එක
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ error: 'Password cannot be empty' });
    }

    // 1. Database එකේ Password එක update කිරීම (admin/pw)
    await db.ref('admin').update({ pw: newPassword });

    // 2. අලුත් Password එක Cookie එකක් ලෙස set කිරීම (වැදගත්ම කොටස)
    // මේක කලේ නැත්නම් Middleware එකෙන් බලද්දි පරණ cookie එක තියෙන නිසා mismatch වෙලා logout වෙනවා.
    const encryptedPw = encryptData(newPassword);

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 1 Day
      path: '/',
    };

    res.setHeader('Set-Cookie', serialize('key', encryptedPw, cookieOptions));

    return res.status(200).json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error("Change PW Error:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}