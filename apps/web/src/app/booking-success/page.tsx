'use client';

import Link from 'next/link';

export default function BookingSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-black">
      <div className="bg-white p-10 rounded-xl shadow-lg text-center max-w-md w-full">
        <div className="text-green-500 text-6xl mb-4">✅</div>
        <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
        <p className="text-gray-600 mb-6">Your reservation has been successfully created. Get ready for your trip!</p>
        
        <div className="space-y-4">
          <Link href="/my-bookings" className="block w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition">
            View My Bookings
          </Link>
          <Link href="/" className="block w-full bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 transition">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}