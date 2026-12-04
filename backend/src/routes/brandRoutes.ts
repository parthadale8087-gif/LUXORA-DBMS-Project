import { Router } from 'express';
import {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../controllers/brandController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', getBrands);
router.get('/:id', getBrandById);
router.post('/', authenticate, requireRole('admin'), createBrand);
router.put('/:id', authenticate, requireRole('admin'), updateBrand);
router.delete('/:id', authenticate, requireRole('admin'), deleteBrand);

export default router;
