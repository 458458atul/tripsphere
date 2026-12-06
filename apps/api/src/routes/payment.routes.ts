import { Router } from 'express';
import { createPaymentIntent, simulatePaymentSuccess } from '../controllers/payment.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// User must be logged in to make payment
router.post('/intent', requireAuth, createPaymentIntent);

// This is our fake webhook (Sandbox simulating external provider)
router.post('/checkout/:paymentId', simulatePaymentSuccess);

export default router;