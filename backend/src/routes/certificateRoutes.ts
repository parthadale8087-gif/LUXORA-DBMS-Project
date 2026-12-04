import { Router } from 'express';
import {
  getCertificates,
  createCertificate,
} from '../controllers/certificateController';
import { authenticate, requireRole, optionalAuthenticate } from '../middleware/authMiddleware';

const router = Router();

router.get('/', optionalAuthenticate, getCertificates);
router.post('/', authenticate, requireRole('admin'), createCertificate);

export default router;
