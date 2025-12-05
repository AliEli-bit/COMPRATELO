import Categoria from '../models/Categoria.model.js';
import Proveedor from '../models/Proveedor.model.js';

// Crear una nueva categoría
export const crearCategoria = async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;
        const { proveedorId } = req.params;

        // Validar que el proveedor existe
        const proveedor = await Proveedor.findById(proveedorId);
        if (!proveedor) {
            return res.status(404).json({ message: 'Proveedor no encontrado' });
        }

        // Verificar si ya existe una categoría con ese nombre para este proveedor
        const categoriaExistente = await Categoria.findOne({
            nombre: nombre.toLowerCase().trim(),
            proveedor: proveedorId
        });

        if (categoriaExistente) {
            return res.status(400).json({
                message: 'Ya existe una categoría con ese nombre'
            });
        }

        // Crear la categoría
        const nuevaCategoria = new Categoria({
            nombre: nombre.toLowerCase().trim(),
            descripcion,
            proveedor: proveedorId
        });

        await nuevaCategoria.save();

        res.status(201).json({
            message: 'Categoría creada exitosamente',
            categoria: nuevaCategoria
        });
    } catch (error) {
        console.error('Error al crear categoría:', error);
        res.status(500).json({
            message: 'Error al crear la categoría',
            error: error.message
        });
    }
};

// Obtener todas las categorías de un proveedor
export const obtenerCategoriasPorProveedor = async (req, res) => {
    try {
        const { proveedorId } = req.params;

        const categorias = await Categoria.find({
            proveedor: proveedorId,
            estado: 'activa'
        }).sort({ nombre: 1 });

        res.json(categorias);
    } catch (error) {
        console.error('Error al obtener categorías:', error);
        res.status(500).json({
            message: 'Error al obtener las categorías',
            error: error.message
        });
    }
};

// Obtener todas las categorías (para admin o listados generales)
export const obtenerTodasCategorias = async (req, res) => {
    try {
        const categorias = await Categoria.find({ estado: 'activa' })
            .populate('proveedor', 'nombre')
            .sort({ nombre: 1 });

        res.json(categorias);
    } catch (error) {
        console.error('Error al obtener categorías:', error);
        res.status(500).json({
            message: 'Error al obtener las categorías',
            error: error.message
        });
    }
};

// Actualizar una categoría
export const actualizarCategoria = async (req, res) => {
    try {
        const { categoriaId } = req.params;
        const { nombre, descripcion, estado } = req.body;

        const categoria = await Categoria.findById(categoriaId);
        if (!categoria) {
            return res.status(404).json({ message: 'Categoría no encontrada' });
        }

        // Si se está cambiando el nombre, verificar que no exista otra con ese nombre
        if (nombre && nombre.toLowerCase().trim() !== categoria.nombre) {
            const categoriaExistente = await Categoria.findOne({
                nombre: nombre.toLowerCase().trim(),
                proveedor: categoria.proveedor,
                _id: { $ne: categoriaId }
            });

            if (categoriaExistente) {
                return res.status(400).json({
                    message: 'Ya existe una categoría con ese nombre'
                });
            }
        }

        // Actualizar campos
        if (nombre) categoria.nombre = nombre.toLowerCase().trim();
        if (descripcion !== undefined) categoria.descripcion = descripcion;
        if (estado) categoria.estado = estado;

        await categoria.save();

        res.json({
            message: 'Categoría actualizada exitosamente',
            categoria
        });
    } catch (error) {
        console.error('Error al actualizar categoría:', error);
        res.status(500).json({
            message: 'Error al actualizar la categoría',
            error: error.message
        });
    }
};

// Eliminar (desactivar) una categoría
export const eliminarCategoria = async (req, res) => {
    try {
        const { categoriaId } = req.params;

        const categoria = await Categoria.findById(categoriaId);
        if (!categoria) {
            return res.status(404).json({ message: 'Categoría no encontrada' });
        }

        // En lugar de eliminar, desactivamos
        categoria.estado = 'inactiva';
        await categoria.save();

        res.json({
            message: 'Categoría eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar categoría:', error);
        res.status(500).json({
            message: 'Error al eliminar la categoría',
            error: error.message
        });
    }
};
