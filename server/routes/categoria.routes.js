import express from 'express';
import {
    crearCategoria,
    obtenerCategoriasPorProveedor,
    obtenerTodasCategorias,
    actualizarCategoria,
    eliminarCategoria
} from '../controllers/categoria.controller.js';

const router = express.Router();

// Rutas de categorías
router.post('/proveedor/:proveedorId', crearCategoria);
router.get('/proveedor/:proveedorId', obtenerCategoriasPorProveedor);
router.get('/', obtenerTodasCategorias);
router.put('/:categoriaId', actualizarCategoria);
router.delete('/:categoriaId', eliminarCategoria);

export default router;
