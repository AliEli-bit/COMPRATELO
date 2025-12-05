import mongoose from 'mongoose';

const tesoreriaSchema = new mongoose.Schema({
    nombre: {
        type: String,
        default: 'Master Wallet',
        unique: true
    },
    saldo: {
        type: Number,
        default: 10000, // Capital semilla
        min: 0
    },
    transacciones: [{
        tipo: {
            type: String,
            enum: ['ingreso', 'egreso']
        },
        monto: {
            type: Number,
            required: true
        },
        descripcion: String,
        referencia: String, // ID Orden o ID Transacción Externa
        fecha: {
            type: Date,
            default: Date.now
        },
        entidadRelacionada: String // Nombre de tienda o usuario
    }]
}, {
    timestamps: true
});

export default mongoose.model('Tesoreria', tesoreriaSchema);
