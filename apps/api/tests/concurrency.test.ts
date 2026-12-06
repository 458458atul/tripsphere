import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import prisma from '../src/lib/prisma';

describe('Concurrency Test: Double Booking Prevention', () => {
  let token = '';
  let dynamicRoomId = '';

  beforeAll(async () => {
    // 1. Database saaf karo (order maintain karna zaroori hai)
    await prisma.guest.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.cancellation.deleteMany({});
    await prisma.hold.deleteMany({});
    await prisma.reservation.deleteMany({});
    await prisma.roomType.deleteMany({});
    await prisma.property.deleteMany({});
    await prisma.user.deleteMany({});

    // 2. Ek fresh manager account banao
    const managerRes = await request(app).post('/api/v1/auth/register').send({
      email: 'manager_ci@test.com',
      password: 'password123',
      firstName: 'CI',
      lastName: 'Manager',
      role: 'PROPERTY_MANAGER'
    });
    const managerToken = managerRes.body.token;

    // 3. Ek property aur room banao
    const propertyRes = await request(app).post('/api/v1/properties')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ name: 'CI Test Hotel', city: 'Test City', address: 'Test', country: 'Test' });
    
    const roomRes = await request(app).post(`/api/v1/properties/${propertyRes.body.property.id}/rooms`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ name: 'CI Test Room', basePrice: 1000 });
      
    dynamicRoomId = roomRes.body.roomType.id;

    // 4. Ek traveler account banao aur uska token le lo
    const travelerRes = await request(app).post('/api/v1/auth/register').send({
      email: 'traveler_ci@test.com',
      password: 'password123',
      firstName: 'CI',
      lastName: 'Traveler',
      role: 'TRAVELER'
    });
    token = travelerRes.body.token;
  });

  it('should prevent two users from booking the same room simultaneously', async () => {
    const promise1 = request(app)
      .post('/api/v1/bookings/hold')
      .set('Authorization', `Bearer ${token}`)
      .send({ roomTypeId: dynamicRoomId, checkIn: '2027-11-01', checkOut: '2027-11-05' });

    const promise2 = request(app)
      .post('/api/v1/bookings/hold')
      .set('Authorization', `Bearer ${token}`)
      .send({ roomTypeId: dynamicRoomId, checkIn: '2027-11-01', checkOut: '2027-11-05' });

    const [res1, res2] = await Promise.all([promise1, promise2]);

    console.log('Response 1:', res1.status, res1.body);
    console.log('Response 2:', res2.status, res2.body);

    // Check karo ki ek 201 hai aur dusra 409
    expect([res1.status, res2.status]).toContain(201);
    expect([res1.status, res2.status]).toContain(409);
  });
});