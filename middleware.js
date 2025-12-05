import { NextResponse } from 'next/server';
import { decryptData } from './lib/crypto';

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Admin Frontend සහ Admin API යන දෙකටම මෙය බලපායි
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    
    // Login page එක මඟ හරින්න
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }

    const idCookie = request.cookies.get('id')?.value;
    const keyCookie = request.cookies.get('key')?.value;

    // Cookies නැත්නම්
    if (!idCookie || !keyCookie) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    try {
        // 1. Cookies Decrypt කරගන්න
        const cookieUsername = decryptData(idCookie);
        const cookiePassword = decryptData(keyCookie);

        // 2. Firebase Database එකෙන් admin details ගන්න (REST API හරහා)
        // ඔබේ DB URL එක මෙතැනට හරියටම දාන්න (.json අගට එකතු කරන්න ඕන)
        const dbRes = await fetch('https://chani-6346b-default-rtdb.firebaseio.com/admin.json');
        const dbData = await dbRes.json();

        // Database එකේ admin/un සහ admin/pw ලෙස save වී ඇති බව උපකල්පනය කර ඇත
        // 3. Cookie Data සහ Database Data සසඳන්න
        if (dbData && cookieUsername === dbData.un && cookiePassword === dbData.pw) {
          return NextResponse.next(); // දත්ත හරි නම් යන්න දෙනවා
        }

    } catch (e) {
        console.error("Middleware Auth Error:", e);
    }

    // Login අසාර්ථක නම් (Data match වුනේ නැත්නම්)
    if (pathname.startsWith('/api/')) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
}

export const config = {
  matcher: [
    '/admin/:path*',     
    '/api/admin/:path*'  
  ],
};