import { Router } from 'express';
import { createHold, createReservation } from '../controllers/booking.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// User must be logged in to book
router.post('/hold', requireAuth, createHold);
router.post('/reserve', requireAuth, createReservation);

export default router;