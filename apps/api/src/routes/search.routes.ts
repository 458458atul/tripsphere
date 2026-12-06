import { Router } from 'express';
import { searchProperties, checkAvailability } from '../controllers/search.controller';

const router = Router();

router.get('/properties', searchProperties);
router.get('/availability/:roomTypeId', checkAvailability);

export default router;