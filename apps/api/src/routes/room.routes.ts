import { Router } from 'express';
import { createRoomType, getRoomTypes } from '../controllers/room.controller';
import { requireAuth, requireRole } from '../middlewares/auth.middleware';

// mergeParams true is important so we can get :propertyId from parent route
const router = Router({ mergeParams: true });

router.get('/', getRoomTypes);
router.post('/', requireAuth, requireRole(['PROPERTY_MANAGER', 'ADMIN']), createRoomType);

export default router;