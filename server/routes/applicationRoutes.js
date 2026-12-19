import express from 'express';
import {
  getApplications,
  getStats,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';

const router = express.Router();

router.get('/stats', getStats);
router.route('/').get(getApplications).post(createApplication);
router.route('/:id').put(updateApplication).delete(deleteApplication);

export default router;