import { Router } from 'express';
import { createRequest, listRequests, trackRequest, updateRequestStatus } from '../controllers/requests.controller.js';

const router = Router();

router.post('/', createRequest);
router.get('/', listRequests);
router.get('/:id', trackRequest);
router.patch('/:id/status', updateRequestStatus);

export default router;
