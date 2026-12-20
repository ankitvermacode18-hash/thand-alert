import { Router } from 'express';
import { getCities, getDashboard, getStats } from '../controllers/dashboard.controller.js';
import { listShelters } from '../controllers/shelters.controller.js';
import { getOverview } from '../controllers/volunteer.controller.js';
import { getHealth, getMapTileHandler } from '../controllers/system.controller.js';
import requestsRoutes from './requests.routes.js';
import donationsRoutes from './donations.routes.js';
import alertsRoutes from './alerts.routes.js';
import assistantRoutes from './assistant.routes.js';

const router = Router();

router.get('/health', getHealth);
router.get('/cities', getCities);
router.get('/dashboard', getDashboard);
router.get('/stats', getStats);
router.get('/shelters', listShelters);
router.get('/volunteer/overview', getOverview);
router.get('/maps/tiles/:z/:x/:y', getMapTileHandler);

router.use('/requests', requestsRoutes);
router.use('/donations', donationsRoutes);
router.use('/alerts', alertsRoutes);
router.use('/assistant', assistantRoutes);

export default router;
