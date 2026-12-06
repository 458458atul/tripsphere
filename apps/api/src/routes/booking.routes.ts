import { Router } from 'express';
import { createHold, createReservation, getUserBookings } from '../controllers/booking.controller'; // import update kiya
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.post('/hold', requireAuth, createHold);
router.post('/reserve', requireAuth, createReservation);
router.get('/my-bookings', requireAuth, getUserBookings); // Naya route

export default router;