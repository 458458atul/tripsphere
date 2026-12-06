import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';

const paymentSchema = z.object({
  reservationId: z.string().uuid(),
});

// 1. Create Payment Intent (Sandbox simulation)
export const createPaymentIntent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = paymentSchema.parse(req.body);
    const userId = req.user?.id;

    const reservation = await prisma.reservation.findUnique({
      where: { id: data.reservationId },
    });

    if (!reservation || reservation.userId !== userId) {
      res.status(404).json({ error: 'Reservation not found' });
      return;
    }

    if (reservation.status !== 'PENDING') {
      res.status(400).json({ error: 'Reservation is not pending payment' });
      return;
    }

    // Create a pending payment record
    const payment = await prisma.payment.create({
      data: {
        reservationId: reservation.id,
        amount: reservation.totalAmount,
        currency: reservation.currency,
        provider: 'SANDBOX',
        status: 'PENDING',
      },
    });

    // Generate a fake provider reference
    const providerRef = `mock_${payment.id}`;

    res.status(201).json({
      message: 'Payment intent created',
      paymentId: payment.id,
      amount: payment.amount,
      providerRef,
      checkoutUrl: `http://localhost:4011/api/v1/payments/checkout/${payment.id}`, // Sandbox URL
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. Simulate Payment Success (Webhook / Callback)
export const simulatePaymentSuccess = async (req: Request, res: Response): Promise<void> => {
  try {
    const paymentId = req.params.paymentId as string;

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment || payment.status !== 'PENDING') {
      res.status(404).json({ error: 'Payment not found or already processed' });
      return;
    }

    // Transaction: Update Payment + Confirm Reservation
    await prisma.$transaction(async (tx) => {
      // 1. Mark payment as success
      await tx.payment.update({
        where: { id: paymentId },
        data: { status: 'SUCCESS', providerRef: `mock_webhook_${Date.now()}` },
      });

      // 2. Confirm the reservation
      await tx.reservation.update({
        where: { id: payment.reservationId },
        data: { status: 'CONFIRMED' },
      });
    });

    res.status(200).json({ message: 'Payment successful, reservation confirmed!' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
