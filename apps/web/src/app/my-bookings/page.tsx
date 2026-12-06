'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

const API_URL = 'http://localhost:4012/api/v1';

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await axios.get(`${API_URL}/bookings/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data.bookings);
    } catch (err) {
      console.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handlePayment = async (reservationId: string) => {
    setPayingId(reservationId);
    const token = localStorage.getItem('token');
    
    try {
      const intentRes = await axios.post(`${API_URL}/payments/intent`, 
        { reservationId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const paymentId = intentRes.data.paymentId;

      await axios.post(`${API_URL}/payments/checkout/${paymentId}`);
      
      alert('Payment Successful! Booking Confirmed.');
      fetchBookings();
    } catch (err: any) {
      alert('Payment failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setPayingId(null);
    }
  };

  const handleCancel = async (reservationId: string) => {
    if (!confirm('Are you sure you want to cancel this booking? Your payment will be refunded.')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/reservations/${reservationId}/cancel`, 
        { reason: 'User cancelled' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Backend se refund amount nikalna
      const refundAmount = res.data.refundAmount;
      
      if (refundAmount > 0) {
        alert(`Booking Cancelled successfully. ₹${refundAmount} has been refunded to your account.`);
      } else {
        alert('Booking Cancelled successfully.');
      }
      
      fetchBookings();
    } catch (err: any) {
      alert('Cancel failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-black">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">My Itineraries</h1>
          <a href="/" className="text-blue-600 hover:underline">Back to Home</a>
        </div>
        
        {loading ? (
          <p className="text-center text-gray-500">Loading your trips...</p>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <p className="text-gray-500 mb-4">You don't have any bookings yet.</p>
            <a href="/" className="text-blue-600 hover:underline">Start exploring</a>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white p-6 rounded-xl shadow border-l-4 border-blue-500 flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                  <h3 className="text-xl font-bold">{booking.roomType.property.name}</h3>
                  <p className="text-gray-600">{booking.roomType.name}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    {new Date(booking.checkIn).toLocaleDateString()} to {new Date(booking.checkOut).toLocaleDateString()}
                  </p>
                </div>
                <div className="mt-4 md:mt-0 text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                    booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 
                    booking.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {booking.status}
                  </span>
                  <p className="mt-2 text-xl font-bold text-gray-800">₹{booking.totalAmount}</p>
                  
                  {booking.status === 'PENDING' && (
                    <button
                      onClick={() => handlePayment(booking.id)}
                      disabled={payingId === booking.id}
                      className="mt-2 px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:bg-gray-400"
                    >
                      {payingId === booking.id ? 'Processing...' : 'Pay Now'}
                    </button>
                  )}

                  {booking.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleCancel(booking.id)}
                      className="mt-2 ml-2 px-4 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                    >
                      Cancel & Refund
                    </button>
                  )}

                  {booking.status === 'CANCELLED' && (
                    <p className="mt-2 text-sm font-semibold text-red-600">Refunded Successfully</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}