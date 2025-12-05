import express from 'express';
import {
    getOrdenesProveedor,
    getOrdenById,
    getOrdenesUsuario,
    getAllOrdenes,
    liberarPagoOrden,
    actualizarEstadoEnvioOrden
} from '../controllers/orden.controller.js';
import { verifyToken, isProveedor, isAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

// Ruta para obtener órdenes de un usuario
router.get('/usuario', verifyToken, getOrdenesUsuario);
router.get('/mis-ordenes', verifyToken, getOrdenesUsuario); // Alias amigable

// Rutas para ADMIN
router.get('/admin/todas', verifyToken, isAdmin, getAllOrdenes);
router.put('/:id/liberar-pago', verifyToken, isAdmin, liberarPagoOrden);

// Ruta para obtener órdenes de un proveedor (solo lectura)
router.get('/proveedor', verifyToken, isProveedor, getOrdenesProveedor);

// Ruta para que el proveedor actualice el estado de envío
router.put('/:id/estado-envio', verifyToken, isProveedor, actualizarEstadoEnvioOrden);

// Ruta para obtener una orden específica por ID
router.get('/:id', verifyToken, getOrdenById);

export default router; 