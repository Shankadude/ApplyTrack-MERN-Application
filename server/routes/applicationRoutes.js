import express from 'express';
import {
  getApplications,
  getStats,
  createApplication,
  updateApplication,
  deleteApplication,
  getApplicationById,
} from '../controllers/applicationController.js';

const router = express.Router();

router.get('/stats', getStats);
router.route('/').get(getApplications).post(createApplication);
router.route('/:id').get(getApplicationById).put(updateApplication).delete(deleteApplication);

export default router;
