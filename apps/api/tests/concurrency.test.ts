import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import prisma from '../src/lib/prisma';

describe('Concurrency Test: Double Booking Prevention', () => {
  
  // Test se pehle database saaf karo (sahi order mein)
  beforeAll(async () => {
    await prisma.guest.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.cancellation.deleteMany({});
    await prisma.hold.deleteMany({});
    await prisma.reservation.deleteMany({});
  });

  it('should prevent two users from booking the same room simultaneously', async () => {
    const roomTypeId = '2665c789-5fbc-47ad-a17d-6aaca6227bf6';
    // Apna latest token yahan daalo
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImQzN2Q1MzMyLWZkODAtNGI1NC05NGQyLTQ2N2EzNzRiNTk0ZCIsInJvbGUiOiJUUkFWRUxFUiIsImlhdCI6MTc5NjU1MTg2OSwiZXhwIjoxNzk2NjM4MjY5fQ.orIwYawBu4GwH03qfnG9-AFx8_CCzqNACKtShYdlT4I';

    // Ek hi date ke liye do parallel requests bhejo
    const promise1 = request(app)
      .post('/api/v1/bookings/hold')
      .set('Authorization', `Bearer ${token}`)
      .send({ roomTypeId, checkIn: '2027-11-01', checkOut: '2027-11-05' });

    const promise2 = request(app)
      .post('/api/v1/bookings/hold')
      .set('Authorization', `Bearer ${token}`)
      .send({ roomTypeId, checkIn: '2027-11-01', checkOut: '2027-11-05' });

    // Dono requests ek saath bhejo
    const [res1, res2] = await Promise.all([promise1, promise2]);

    console.log('Response 1:', res1.status, res1.body);
    console.log('Response 2:', res2.status, res2.body);

    // Ek request 201 (Created) honi chahiye, dusri 409 (Conflict)
    expect([res1.status, res2.status]).toContain(201);
    expect([res1.status, res2.status]).toContain(409);
  });
});