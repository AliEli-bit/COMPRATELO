import express from 'express';
import {
    obtenerPlanesPago,
    obtenerPlanPagoPorId,
    pagarCuota
} from '../controllers/planPago.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';

const router = express.Router();

// Obtener todos los planes de pago del usuario
router.get('/mis-planes', verifyToken, obtenerPlanesPago);

// Obtener un plan de pago específico
router.get('/:id', verifyToken, obtenerPlanPagoPorId);

// Pagar una cuota
router.post('/:id/pagar-cuota/:numeroCuota', verifyToken, pagarCuota);

export default router;
