import express from 'express';
import { getTesoreria } from '../controllers/tesoreria.controller.js';
import { verifyToken, isAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

// Ruta para obtener el estado de la tesorería (Solo Admin)
router.get('/', verifyToken, isAdmin, getTesoreria);

export default router;
