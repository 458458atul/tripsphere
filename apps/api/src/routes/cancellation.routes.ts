import { Router } from 'express';
import { cancelReservation } from '../controllers/cancellation.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.post('/:reservationId/cancel', requireAuth, cancelReservation);

export default router;