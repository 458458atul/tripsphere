import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';

const cancelSchema = z.object({
  reason: z.string().optional(),
});

// Cancel a Reservation & Process Refund
export const cancelReservation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reservationId = req.params.reservationId as string;
    const userId = req.user?.id;
    const data = cancelSchema.parse(req.body);

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const reservation = await tx.reservation.findUnique({
        where: { id: reservationId },
        include: { payments: true },
      });

      if (!reservation) {
        throw new Error('NOT_FOUND');
      }

      if (reservation.userId !== userId && req.user?.role !== 'ADMIN') {
        throw new Error('FORBIDDEN');
      }

      if (reservation.status === 'CANCELLED') {
        throw new Error('ALREADY_CANCELLED');
      }
      
      const successfulPayment = reservation.payments.find((p: any) => p.status === 'SUCCESS');
      
      let refundAmount = 0;
      if (successfulPayment && reservation.status === 'CONFIRMED') {
        refundAmount = Number(successfulPayment.amount);
      }

      const updatedReservation = await tx.reservation.update({
        where: { id: reservationId },
        data: { status: 'CANCELLED' },
      });

      await tx.cancellation.create({
        data: {
          reservationId: reservation.id,
          refundAmount,
          reason: data.reason || 'No reason provided',
        },
      });

      if (successfulPayment) {
        await tx.payment.update({
          where: { id: successfulPayment.id },
          data: { status: 'REFUNDED' },
        });
      }

      return { updatedReservation, refundAmount };
    });

    res.status(200).json({
      message: 'Reservation cancelled successfully',
      reservation: result.updatedReservation,
      refundAmount: result.refundAmount,
    });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
      return;
    }
    if (error.message === 'NOT_FOUND') {
      res.status(404).json({ error: 'Reservation not found' });
      return;
    }
    if (error.message === 'FORBIDDEN') {
      res.status(403).json({ error: 'You do not have permission to cancel this reservation' });
      return;
    }
    if (error.message === 'ALREADY_CANCELLED') {
      res.status(400).json({ error: 'Reservation is already cancelled' });
      return;
    }
    console.error('CANCEL_ERROR:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};