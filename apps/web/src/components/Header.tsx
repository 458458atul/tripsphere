'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <header className="bg-blue-600 p-4 shadow-md text-white">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold tracking-wide hover:text-blue-100">
          TripSphere
        </Link>
        <div className="flex items-center gap-6">
          {user ? (
            <>
              {user.role === 'PROPERTY_MANAGER' && (
                <Link href="/owner" className="text-sm font-semibold hover:text-blue-200">
                  Owner Dashboard
                </Link>
              )}
              <Link href="/my-bookings" className="text-sm font-semibold hover:text-blue-200">
                My Bookings
              </Link>
              <div className="flex items-center gap-3 border-l border-blue-400 pl-6">
                <span className="text-sm">
                  Hi, {user.firstName} <span className="text-xs bg-blue-500 px-2 py-1 rounded ml-1">{user.role}</span>
                </span>
                <button onClick={handleLogout} className="text-sm bg-red-500 hover:bg-red-600 px-3 py-1 rounded transition">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold hover:text-blue-200">Login</Link>
              <Link href="/register" className="text-sm font-semibold bg-white text-blue-600 px-4 py-1 rounded hover:bg-gray-100 transition">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}