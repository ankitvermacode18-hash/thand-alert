import { Router } from 'express';
import {
  createDonation,
  listDonations,
  recentDonations,
  updateDonationStatus,
} from '../controllers/donations.controller.js';

const router = Router();

router.post('/', createDonation);
router.get('/', listDonations);
router.get('/recent', recentDonations);
router.patch('/:id/status', updateDonationStatus);

export default router;
