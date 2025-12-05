import mongoose from 'mongoose';

const planPagoSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    orden: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Orden',
        required: true
    },
    montoTotal: {
        type: Number,
        required: true,
        min: 0
    },
    montoFinanciado: {
        type: Number,
        required: true,
        min: 0
    },
    numeroCuotas: {
        type: Number,
        required: true,
        default: 3, // 3 cuotas mensuales por defecto
        min: 1
    },
    cuotas: [{
        numeroCuota: {
            type: Number,
            required: true
        },
        monto: {
            type: Number,
            required: true,
            min: 0
        },
        fechaVencimiento: {
            type: Date,
            required: true
        },
        estado: {
            type: String,
            enum: ['pendiente', 'pagada', 'vencida'],
            default: 'pendiente'
        },
        fechaPago: {
            type: Date
        },
        metodoPago: {
            type: String
        }
    }],
    estado: {
        type: String,
        enum: ['activo', 'completado', 'vencido', 'cancelado'],
        default: 'activo'
    },
    tasaInteres: {
        type: Number,
        default: 0, // Sin intereses para MVP
        min: 0
    },
    fechaCreacion: {
        type: Date,
        default: Date.now
    },
    fechaActualizacion: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Middleware para actualizar fechaActualizacion
planPagoSchema.pre('save', function (next) {
    this.fechaActualizacion = new Date();
    next();
});

// Método para verificar si hay cuotas vencidas
planPagoSchema.methods.verificarCuotasVencidas = function () {
    const ahora = new Date();
    let hayVencidas = false;

    this.cuotas.forEach(cuota => {
        if (cuota.estado === 'pendiente' && cuota.fechaVencimiento < ahora) {
            cuota.estado = 'vencida';
            hayVencidas = true;
        }
    });

    if (hayVencidas) {
        this.estado = 'vencido';
    }

    return hayVencidas;
};

// Método para marcar una cuota como pagada
planPagoSchema.methods.pagarCuota = function (numeroCuota, metodoPago = 'automatico') {
    const cuota = this.cuotas.find(c => c.numeroCuota === numeroCuota);

    if (!cuota) {
        throw new Error('Cuota no encontrada');
    }

    if (cuota.estado === 'pagada') {
        throw new Error('La cuota ya está pagada');
    }

    cuota.estado = 'pagada';
    cuota.fechaPago = new Date();
    cuota.metodoPago = metodoPago;

    // Verificar si todas las cuotas están pagadas
    const todasPagadas = this.cuotas.every(c => c.estado === 'pagada');
    if (todasPagadas) {
        this.estado = 'completado';
    }

    return cuota;
};

// Método estático para generar plan de pagos
planPagoSchema.statics.generarPlan = function (usuario, ordenId, montoTotal, montoFinanciado, numeroCuotas = 3) {
    const cuotas = [];
    const montoPorCuota = Math.round((montoFinanciado / numeroCuotas) * 100) / 100;
    const fechaBase = new Date();

    for (let i = 1; i <= numeroCuotas; i++) {
        const fechaVencimiento = new Date(fechaBase);
        fechaVencimiento.setMonth(fechaVencimiento.getMonth() + i);

        // Ajustar el último pago para cubrir cualquier diferencia por redondeo
        const monto = i === numeroCuotas
            ? Math.round((montoFinanciado - (montoPorCuota * (numeroCuotas - 1))) * 100) / 100
            : montoPorCuota;

        cuotas.push({
            numeroCuota: i,
            monto: monto,
            fechaVencimiento: fechaVencimiento,
            estado: 'pendiente'
        });
    }

    return this.create({
        usuario,
        orden: ordenId,
        montoTotal: montoTotal,
        montoFinanciado,
        numeroCuotas,
        cuotas,
        tasaInteres: 0 // Sin intereses por ahora
    });
};

export default mongoose.model('PlanPago', planPagoSchema);
