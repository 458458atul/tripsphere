'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

const API_URL = 'http://localhost:4012/api/v1';

export default function OwnerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role !== 'PROPERTY_MANAGER' && parsedUser.role !== 'ADMIN') {
        router.push('/');
      }
      setUser(parsedUser);
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/properties`, 
        { name, city, address, country: 'India', description: 'New Hotel' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Property Added Successfully!');
      setName(''); setCity(''); setAddress('');
    } catch (err) {
      alert('Failed to add property');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-black">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Owner Dashboard</h1>
        <div className="bg-white p-6 rounded-xl shadow mb-8">
          <h2 className="text-xl font-bold mb-4">Add New Hotel</h2>
          <form onSubmit={handleAddProperty} className="space-y-4">
            <input type="text" placeholder="Hotel Name" required className="w-full p-2 border rounded" value={name} onChange={e => setName(e.target.value)} />
            <input type="text" placeholder="City" required className="w-full p-2 border rounded" value={city} onChange={e => setCity(e.target.value)} />
            <input type="text" placeholder="Address" required className="w-full p-2 border rounded" value={address} onChange={e => setAddress(e.target.value)} />
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Add Hotel</button>
          </form>
        </div>
      </div>
    </div>
  );
}