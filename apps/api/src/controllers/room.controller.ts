import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';

const roomSchema = z.object({
  name: z.string().min(1),
  basePrice: z.number().positive(),
  capacity: z.number().int().positive().optional(),
  description: z.string().optional(),
});

// Create a Room Type inside a Property
export const createRoomType = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const propertyId = req.params.propertyId as string;
    const data = roomSchema.parse(req.body);
    const managerId = req.user?.id;

    // Verify this manager owns the property
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }

    if (property.managerId !== managerId && req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden: You do not own this property' });
      return;
    }

    const roomType = await prisma.roomType.create({
      data: {
        ...data,
        propertyId,
      },
    });

    res.status(201).json({ message: 'Room type created', roomType });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all room types of a property
export const getRoomTypes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const propertyId = req.params.propertyId as string;
    
    const roomTypes = await prisma.roomType.findMany({
      where: { propertyId },
    });

    res.status(200).json({ roomTypes });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};