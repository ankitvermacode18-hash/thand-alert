import { Router } from 'express';
import { generateAlert, speakAlert } from '../controllers/assistant.controller.js';

const router = Router();

router.post('/', generateAlert);
router.post('/speech', speakAlert);

export default router;
