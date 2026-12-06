import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';

const propertySchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
  description: z.string().optional(),
});

export const createProperty = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = propertySchema.parse(req.body);
    const managerId = req.user?.id; // From middleware

    if (!managerId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const property = await prisma.property.create({
      data: {
        ...data,
        managerId: managerId
      }
    });

    res.status(201).json({ message: 'Property created', property });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getProperties = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const properties = await prisma.property.findMany({
      include: { manager: { select: { firstName: true, lastName: true, email: true } } }
    });
    res.status(200).json({ properties });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
