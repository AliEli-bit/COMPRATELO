import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
        unique: true
    },
    saldoDisponible: {
        type: Number,
        default: 0,
        min: 0
    },
    limiteCredito: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },
    saldoUtilizado: {
        type: Number,
        default: 0,
        min: 0
    },
    credit_status: {
        type: String,
        enum: ['NONE', 'ACTIVE', 'BLOCKED'],
        default: 'NONE'
    },
    // Nuevo campo para tiendas: balance de dinero recibido
    balanceTienda: {
        type: Number,
        default: 0,
        min: 0,
        comment: 'Balance de dinero que la tienda ha recibido por ventas'
    },
    // Historial de transacciones de la tienda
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
        referencia: String, // ID de Orden
        fecha: {
            type: Date,
            default: Date.now
        }
    }],
    fechaActualizacion: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Middleware para calcular saldoUtilizado automáticamente
walletSchema.pre('save', function (next) {
    // Asegurar que saldoUtilizado = limiteCredito - saldoDisponible
    if (this.limiteCredito > 0) {
        this.saldoUtilizado = this.limiteCredito - this.saldoDisponible;
    }

    // Validar que saldoDisponible nunca sea mayor que limiteCredito
    if (this.saldoDisponible > this.limiteCredito) {
        this.saldoDisponible = this.limiteCredito;
    }

    // Validar que saldoUtilizado no sea negativo
    if (this.saldoUtilizado < 0) {
        this.saldoUtilizado = 0;
    }

    next();
});

export default mongoose.model('Wallet', walletSchema);
