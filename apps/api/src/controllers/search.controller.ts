import { Request, Response } from 'express';
import prisma from '../lib/prisma';

// 1. Search Properties by City
export const searchProperties = async (req: Request, res: Response): Promise<void> => {
  try {
    const { city } = req.query;

    if (!city || typeof city !== 'string') {
      res.status(400).json({ error: 'City query parameter is required' });
      return;
    }

    const properties = await prisma.property.findMany({
      where: {
        city: { contains: city, mode: 'insensitive' },
      },
      include: {
        roomTypes: true,
      },
    });

    res.status(200).json({ properties });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. Check Availability & Create Hold (The Tricky Part!)
export const checkAvailability = async (req: Request, res: Response): Promise<void> => {
  try {
    const roomTypeId = req.params.roomTypeId as string;
    const { checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
      res.status(400).json({ error: 'checkIn and checkOut dates are required (YYYY-MM-DD)' });
      return;
    }

    const startDate = new Date(checkIn as string);
    const endDate = new Date(checkOut as string);

    if (startDate >= endDate) {
      res.status(400).json({ error: 'checkOut date must be after checkIn date' });
      return;
    }

    // Find existing confirmed reservations for these dates
    const overlappingReservations = await prisma.reservation.findMany({
      where: {
        roomTypeId,
        status: 'CONFIRMED',
        OR: [
          { checkIn: { lte: endDate }, checkOut: { gte: startDate } }
        ],
      },
    });

    // Find existing active holds for these dates
    const activeHolds = await prisma.hold.findMany({
      where: {
        roomTypeId,
        status: 'ACTIVE',
        expiresAt: { gt: new Date() },
        OR: [
          { checkIn: { lte: endDate }, checkOut: { gte: startDate } }
        ],
      },
    });

    // For simplicity, let's say a room type has 1 physical room for now (we'll expand this later)
    const totalRooms = 1;
    const bookedRooms = overlappingReservations.length + activeHolds.length;

    if (bookedRooms >= totalRooms) {
      res.status(400).json({ error: 'Room is not available for these dates' });
      return;
    }

    res.status(200).json({ 
      message: 'Room is available!', 
      roomTypeId, 
      checkIn, 
      checkOut,
      availableRooms: totalRooms - bookedRooms
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
