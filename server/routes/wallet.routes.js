import express from 'express';
import { obtenerMiWallet, processPayment, obtenerWalletTienda } from '../controllers/wallet.controller.js';
import { verifyToken, isProveedor } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/mi-wallet', verifyToken, obtenerMiWallet);
router.post('/pago', verifyToken, processPayment);

// Ruta para que las tiendas vean su wallet
router.get('/tienda', verifyToken, isProveedor, obtenerWalletTienda);

export default router;
