import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';

const holdSchema = z.object({
  roomTypeId: z.string().uuid(),
  checkIn: z.string(),
  checkOut: z.string(),
});

const reserveSchema = z.object({
  holdId: z.string().uuid(),
  guestName: z.string(),
  guestEmail: z.string().email().optional(),
});

// 1. Create a Hold (Locks the room for 15 mins)
export const createHold = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = holdSchema.parse(req.body);
    const checkInDate = new Date(data.checkIn);
    const checkOutDate = new Date(data.checkOut);

    if (checkInDate >= checkOutDate) {
      res.status(400).json({ error: 'checkOut must be after checkIn' });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${data.roomTypeId}))`;

      const existingRes = await tx.reservation.findMany({
        where: {
          roomTypeId: data.roomTypeId,
          status: 'CONFIRMED',
          OR: [{ checkIn: { lte: checkOutDate }, checkOut: { gte: checkInDate } }],
        },
      });

      const existingHolds = await tx.hold.findMany({
        where: {
          roomTypeId: data.roomTypeId,
          status: 'ACTIVE',
          expiresAt: { gt: new Date() },
          OR: [{ checkIn: { lte: checkOutDate }, checkOut: { gte: checkInDate } }],
        },
      });

      if (existingRes.length > 0 || existingHolds.length > 0) {
        throw new Error('ROOM_NOT_AVAILABLE');
      }

      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      const hold = await tx.hold.create({
        data: {
          roomTypeId: data.roomTypeId,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          expiresAt,
          status: 'ACTIVE',
        },
      });

      return hold;
    });

    res.status(201).json({ 
      message: 'Room held successfully for 15 minutes', 
      holdId: result.id,
      expiresAt: result.expiresAt
    });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
      return;
    }
    if (error.message === 'ROOM_NOT_AVAILABLE') {
      res.status(409).json({ error: 'Room is already booked or held for these dates' });
      return;
    }
    console.error('HOLD_ERROR:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. Confirm Reservation using Hold & Python Pricing Engine
export const createReservation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = reserveSchema.parse(req.body);
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const hold = await tx.hold.findUnique({
        where: { id: data.holdId },
        include: { roomType: true }
      });

      if (!hold || hold.status !== 'ACTIVE' || hold.expiresAt < new Date()) {
        throw new Error('HOLD_EXPIRED');
      }

      // Call Python Pricing Service
      const pricingRes = await fetch('http://pricing:8012/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base_price: Number(hold.roomType.basePrice),
          check_in: hold.checkIn.toISOString().split('T')[0],
          check_out: hold.checkOut.toISOString().split('T')[0],
          guests: 1
        })
      });

      if (!pricingRes.ok) {
        throw new Error('PRICING_SERVICE_FAILED');
      }

      const pricingData = await pricingRes.json();
      const totalAmount = pricingData.total_amount;

      // Create Reservation
      const newReservation = await tx.reservation.create({
        data: {
          userId,
          roomTypeId: hold.roomTypeId,
          checkIn: hold.checkIn,
          checkOut: hold.checkOut,
          status: 'PENDING',
          totalAmount,
          currency: 'INR',
        },
      });

      // Create Guest separately
      await tx.guest.create({
        data: {
          reservationId: newReservation.id,
          name: data.guestName,
          email: data.guestEmail,
        }
      });

      // Update Hold status
      await tx.hold.update({
        where: { id: hold.id },
        data: { status: 'CONVERTED' },
      });

      return newReservation;
    });

    res.status(201).json({ 
      message: 'Reservation created successfully. Proceed to payment.', 
      reservation: result 
    });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
      return;
    }
    if (error.message === 'HOLD_EXPIRED') {
      res.status(400).json({ error: 'Hold has expired or is invalid. Please try again.' });
      return;
    }
    if (error.message === 'PRICING_SERVICE_FAILED') {
      res.status(500).json({ error: 'Failed to calculate pricing from external service' });
      return;
    }
    console.error('RESERVE_ERROR:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. Get User's Bookings
export const getUserBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const bookings = await prisma.reservation.findMany({
      where: { userId },
      include: {
        roomType: {
          include: { property: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};