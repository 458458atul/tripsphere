'use client';

import { useState, Suspense } from 'react';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';

const API_URL = 'http://localhost:4012/api/v1';

function BookingForm() {
  const router = useRouter();
  const params = useParams();
  const roomTypeId = params.roomTypeId as string;

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      // 1. Create Hold
      const holdRes = await axios.post(`${API_URL}/bookings/hold`, 
        { roomTypeId, checkIn, checkOut },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const holdId = holdRes.data.holdId;

      // 2. Confirm Reservation
      const res = await axios.post(`${API_URL}/bookings/reserve`, 
        { holdId, guestName, guestEmail },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Booking Successful! Check console for details.');
      console.log(res.data);
      router.push('/booking-success');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
      <h2 className="text-2xl font-bold text-center mb-6">Book Your Stay</h2>
      {error && <p className="text-red-500 text-center mb-4">{error}</p>}
      
      <form onSubmit={handleBook} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Check-In Date</label>
          <input type="date" required className="mt-1 w-full p-2 border rounded-md" 
            value={checkIn} onChange={e => setCheckIn(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Check-Out Date</label>
          <input type="date" required className="mt-1 w-full p-2 border rounded-md" 
            value={checkOut} onChange={e => setCheckOut(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Guest Name</label>
          <input type="text" required className="mt-1 w-full p-2 border rounded-md" 
            value={guestName} onChange={e => setGuestName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Guest Email</label>
          <input type="email" required className="mt-1 w-full p-2 border rounded-md" 
            value={guestEmail} onChange={e => setGuestEmail(e.target.value)} />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400">
          {loading ? 'Processing...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}

export default function BookRoomPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-black">
      <Suspense fallback={<div className="text-xl font-bold">Loading...</div>}>
        <BookingForm />
      </Suspense>
    </div>
  );
}