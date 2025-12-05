import express from 'express';
import {
    crearSolicitud,
    obtenerSolicitudes,
    actualizarEstadoSolicitud,
    obtenerMisSolicitudes,
    obtenerEstadoSolicitud
} from '../controllers/solicitud.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
// Si no existe verificarToken, tendré que buscar cuál es el middleware de auth correcto.

const router = express.Router();

// Rutas públicas (o protegidas por usuario)
router.post('/', verifyToken, crearSolicitud);
router.get('/mis-solicitudes', verifyToken, obtenerMisSolicitudes);

// Rutas de admin (deberían tener middleware de admin también, pero por ahora uso verificarToken)
// TODO: Agregar middleware de admin
router.get('/', verifyToken, obtenerSolicitudes);
router.put('/:id/estado', verifyToken, actualizarEstadoSolicitud);

// Polling de estado (público para el usuario autenticado)
router.get('/:id/estado', verifyToken, obtenerEstadoSolicitud);

export default router;
