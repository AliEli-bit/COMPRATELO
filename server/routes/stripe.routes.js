import express from 'express';
import {
    crearPaymentIntent,
    confirmarPago
} from '../controllers/stripe.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';

const router = express.Router();

// Crear un PaymentIntent para una cuota
router.post('/create-payment-intent', verifyToken, crearPaymentIntent);

// Confirmar el pago y actualizar el sistema
router.post('/confirm-payment', verifyToken, confirmarPago);

export default router;
