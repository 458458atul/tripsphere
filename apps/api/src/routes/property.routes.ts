import { Router } from 'express';
import { createProperty, getProperties } from '../controllers/property.controller';
import { requireAuth, requireRole } from '../middlewares/auth.middleware';

const router = Router();

// Public route to see all hotels
router.get('/', getProperties);

// Only Property Managers can create a hotel
router.post('/', requireAuth, requireRole(['PROPERTY_MANAGER', 'ADMIN']), createProperty);

export default router;