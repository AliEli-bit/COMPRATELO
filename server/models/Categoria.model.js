import mongoose from 'mongoose';

const categoriaSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    descripcion: {
        type: String,
        trim: true
    },
    proveedor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Proveedor',
        required: true
    },
    estado: {
        type: String,
        enum: ['activa', 'inactiva'],
        default: 'activa'
    }
}, {
    timestamps: true
});

// Índice compuesto para evitar categorías duplicadas por proveedor
categoriaSchema.index({ nombre: 1, proveedor: 1 }, { unique: true });

const Categoria = mongoose.models.Categoria || mongoose.model('Categoria', categoriaSchema);

export default Categoria;
