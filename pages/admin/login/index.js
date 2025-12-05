// pages/admin/login/index.tsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import SEOHeader from '@/components/SEOHeader'

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();

    // API Route එකට data යැවීම
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (res.ok && data.success) {
      router.push('/admin'); // සාර්ථක නම් admin පිටුවට
    } else {
      setError('Username හෝ Password වැරදියි!');
    }
  };

  return (
    <>
        <SEOHeader title="Log-in"/>
    <div className="flex h-screen items-center justify-center bg-gray-900">
      <form onSubmit={handleLogin} className="p-8 bg-gray-800 rounded shadow-md">
        <h1 className="text-2xl mb-4 font-bold">Admin Login</h1>
        {error && <p className="text-red-500 mb-2">{error}</p>}
        
        <div className="mb-4">
          <label className="block mb-1">Username</label>
          <input
            type="text"
            className="border p-2 w-full"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        
        <div className="mb-4">
          <label className="block mb-1">Password</label>
          <input
            type="password"
            className="border p-2 w-full"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        
        <button type="submit" className="bg-blue-600 text-white p-2 w-full rounded cursor-pointer">
          Login
        </button>
      </form>
    </div>
    </>
  );
}