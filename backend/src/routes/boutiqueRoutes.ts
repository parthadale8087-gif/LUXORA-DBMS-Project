import { Router } from 'express';
import { getBoutiques, getBoutiqueById } from '../controllers/boutiqueController';

const router = Router();

router.get('/', getBoutiques);
router.get('/:id', getBoutiqueById);

export default router;
