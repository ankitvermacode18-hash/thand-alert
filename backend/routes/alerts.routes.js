import { Router } from 'express';
import {
  confirmSubscription,
  getSampleMessage,
  subscribe,
  unsubscribe,
} from '../controllers/alerts.controller.js';

const router = Router();

router.get('/sample', getSampleMessage);
router.post('/subscribe', subscribe);
router.post('/confirm/:token', confirmSubscription);
router.post('/unsubscribe', unsubscribe);

export default router;
